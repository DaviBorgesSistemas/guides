"""Testes que rodam SEM modelo: um Ollama falso responde com um roteiro.
Rode com:  python -m unittest discover -s tests -v   (dentro da pasta lab)"""
import json
import shutil
import sys
import tempfile
import threading
import unittest
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import agent
import extrair
import ollama_client
from tools import Ferramentas
from vault import CaminhoInvalido, Vault, links_da_nota, parse_nota

EXEMPLO = Path(__file__).resolve().parent.parent / "vault-exemplo"


def msg_tool(nome, **args):
    return {"role": "assistant", "content": "",
            "tool_calls": [{"function": {"name": nome, "arguments": args}}]}


def msg_texto(t):
    return {"role": "assistant", "content": t}


def chat_roteirizado(respostas):
    fila = list(respostas)
    chamadas = []

    def chat(mensagens, **kw):
        chamadas.append(json.loads(json.dumps(mensagens)))
        return fila.pop(0)
    chat.chamadas = chamadas
    return chat


class TestVault(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        shutil.copytree(EXEMPLO, self.tmp / "v")
        self.vault = Vault(self.tmp / "v")

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def test_frontmatter_e_links(self):
        meta, corpo = parse_nota(self.vault.ler("projetos/Agente local.md"))
        self.assertEqual(meta["status"], "em andamento")
        self.assertEqual(meta["tags"], ["ia", "agentes", "ollama"])
        self.assertTrue(corpo.startswith("# Agente local"))
        self.assertEqual(links_da_nota(corpo), ["Escolha de modelo", "Ollama"])

    def test_frontmatter_lista_com_hifen(self):
        meta, _ = parse_nota("---\ntags:\n  - a\n  - b\n---\ncorpo")
        self.assertEqual(meta["tags"], ["a", "b"])

    def test_sem_frontmatter(self):
        self.assertEqual(parse_nota("só texto"), ({}, "só texto"))

    def test_busca_prioriza_titulo(self):
        r = self.vault.buscar("ollama")
        self.assertEqual(r[0]["caminho"], "projetos/Ollama.md")

    def test_busca_termos_curtos(self):
        r = self.vault.buscar("16 GB")
        self.assertEqual(r[0]["caminho"], "projetos/Escolha de modelo.md")

    def test_backlinks(self):
        self.assertIn("projetos/Agente local.md", self.vault.backlinks("projetos/Ollama.md"))

    def test_bloqueia_fuga_do_vault(self):
        for ruim in ["../fora.md", "/etc/passwd", "projetos/../../x.md"]:
            with self.assertRaises(CaminhoInvalido):
                self.vault.ler(ruim)

    def test_bloqueia_pasta_interna(self):
        (self.vault.raiz / ".obsidian").mkdir()
        (self.vault.raiz / ".obsidian" / "x.md").write_text("segredo")
        with self.assertRaises(CaminhoInvalido):
            self.vault.ler(".obsidian/x.md")

    def test_bloqueia_symlink_para_fora(self):
        fora = self.tmp / "fora.md"
        fora.write_text("segredo")
        (self.vault.raiz / "atalho.md").symlink_to(fora)
        with self.assertRaises(CaminhoInvalido):
            self.vault.ler("atalho.md")


class TestFerramentas(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        shutil.copytree(EXEMPLO, self.tmp / "v")
        self.vault = Vault(self.tmp / "v")

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def test_erro_vira_texto(self):
        f = Ferramentas(self.vault)
        self.assertIn("não existe", f.executar("apagar_tudo", {}))
        self.assertIn("ERRO", f.executar("read_note", {"path": "../x.md"}))
        self.assertIn("argumentos inválidos", f.executar("read_note", {"caminho": "a"}))
        self.assertIn("ERRO", f.executar("read_note", "texto solto"))

    def test_escrita_negada_por_padrao(self):
        f = Ferramentas(self.vault)
        r = f.executar("write_note", {"path": "nova.md", "content": "oi"})
        self.assertIn("NEGADO", r)
        self.assertFalse((self.vault.raiz / "nova.md").exists())

    def test_escrita_confirmada(self):
        f = Ferramentas(self.vault, confirmar=lambda _: True)
        self.assertIn("OK", f.executar("write_note", {"path": "x/nova.md", "content": "oi"}))
        self.assertEqual((self.vault.raiz / "x/nova.md").read_text(), "oi")

    def test_nao_sobrescreve_sem_flag_e_faz_backup(self):
        f = Ferramentas(self.vault, confirmar=lambda _: True)
        self.assertIn("já existe", f.executar("write_note", {"path": "projetos/Ollama.md", "content": "novo"}))
        r = f.executar("write_note", {"path": "projetos/Ollama.md", "content": "novo", "overwrite": True})
        self.assertIn("OK", r)
        backups = list((self.vault.raiz / ".agent-backups").iterdir())
        self.assertEqual(len(backups), 1)
        self.assertIn("Programa que roda modelos", backups[0].read_text())

    def test_so_markdown(self):
        f = Ferramentas(self.vault, confirmar=lambda _: True)
        self.assertIn("ERRO", f.executar("write_note", {"path": "script.py", "content": "x"}))

    def test_resultado_grande_e_cortado(self):
        (self.vault.raiz / "grande.md").write_text("a" * 20000)
        r = Ferramentas(self.vault).executar("read_note", {"path": "grande.md"})
        self.assertLess(len(r), 6200)
        self.assertIn("cortado", r)


class TestAgente(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        shutil.copytree(EXEMPLO, self.tmp / "v")
        self.f = Ferramentas(Vault(self.tmp / "v"))

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def test_fluxo_busca_le_responde(self):
        chat = chat_roteirizado([
            msg_tool("search_notes", query="16 GB"),
            msg_tool("read_note", path="projetos/Escolha de modelo.md"),
            msg_texto("<think>hmm</think>Modelos de 4B a 8B. Fonte: projetos/Escolha de modelo.md"),
        ])
        trace = self.tmp / "t.jsonl"
        r = agent.rodar("Que modelo cabe na minha máquina?", self.f, chat=chat, trace=trace)
        self.assertTrue(r.startswith("Modelos de 4B"))
        ultima = chat.chamadas[-1]
        self.assertEqual(ultima[-1]["role"], "tool")
        self.assertIn("4B a 8B", ultima[-1]["content"])
        linhas = [json.loads(l) for l in trace.read_text().splitlines()]
        self.assertEqual([l["ferramenta"] for l in linhas if "ferramenta" in l],
                         ["search_notes", "read_note"])

    def test_para_no_limite_de_passos(self):
        chat = chat_roteirizado([msg_tool("list_notes")] * 3)
        r = agent.rodar("loop", self.f, max_passos=3, chat=chat)
        self.assertIn("parei após 3 passos", r)

    def test_ferramenta_inexistente_nao_derruba(self):
        chat = chat_roteirizado([msg_tool("hackear"), msg_texto("ok, sem isso")])
        self.assertEqual(agent.rodar("x", self.f, chat=chat), "ok, sem isso")
        self.assertIn("não existe", chat.chamadas[-1][-1]["content"])

    def test_argumentos_como_texto_json(self):
        resp = {"role": "assistant", "content": "", "tool_calls": [
            {"function": {"name": "read_note", "arguments": '{"path": "projetos/Ollama.md"}'}}]}
        chat = chat_roteirizado([resp, msg_texto("lido")])
        agent.rodar("x", self.f, chat=chat)
        self.assertIn("Programa que roda", chat.chamadas[-1][-1]["content"])


class TestExtrair(unittest.TestCase):
    def test_retenta_ate_valido(self):
        ruim = {"role": "assistant", "content": json.dumps(
            {"titulo": "t", "resumo": "r", "tags": [], "tem_tarefas": False})}
        bom = {"role": "assistant", "content": json.dumps(
            {"titulo": "t", "resumo": "r", "tags": ["ia"], "tem_tarefas": True})}
        chat = chat_roteirizado([ruim, bom])
        d = extrair.extrair("texto", chat=lambda m, **kw: chat(m, **kw))
        self.assertEqual(d["tags"], ["ia"])
        self.assertIn("tags deve ser lista", chat.chamadas[1][-1]["content"])

    def test_desiste_depois_de_tentativas(self):
        lixo = {"role": "assistant", "content": "não é json"}
        chat = chat_roteirizado([lixo] * 3)
        with self.assertRaises(ValueError):
            extrair.extrair("t", chat=lambda m, **kw: chat(m, **kw))


class OllamaFalso(BaseHTTPRequestHandler):
    recebido = []

    def log_message(self, *a):
        pass

    def do_POST(self):
        corpo = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        OllamaFalso.recebido.append((self.path, corpo))
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        if self.path == "/api/embed":
            self.wfile.write(json.dumps({"embeddings": [[0.1, 0.2]] * len(corpo["input"])}).encode())
        elif corpo["stream"]:
            for i, p in enumerate(["Olá", ", ", "mundo"]):
                self.wfile.write((json.dumps({"message": {"content": p}, "done": False}) + "\n").encode())
            self.wfile.write((json.dumps({"message": {"content": ""}, "done": True}) + "\n").encode())
        else:
            self.wfile.write(json.dumps({"message": {"role": "assistant", "content": "oi"}}).encode())


class TestCliente(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.srv = HTTPServer(("127.0.0.1", 0), OllamaFalso)
        threading.Thread(target=cls.srv.serve_forever, daemon=True).start()
        ollama_client.HOST = f"http://127.0.0.1:{cls.srv.server_port}"

    @classmethod
    def tearDownClass(cls):
        cls.srv.shutdown()

    def test_chat_e_payload(self):
        m = ollama_client.chat([{"role": "user", "content": "x"}], format={"type": "object"})
        self.assertEqual(m["content"], "oi")
        _, corpo = OllamaFalso.recebido[-1]
        self.assertEqual(corpo["stream"], False)
        self.assertEqual(corpo["options"]["num_ctx"], ollama_client.NUM_CTX)
        self.assertEqual(corpo["format"], {"type": "object"})

    def test_stream(self):
        self.assertEqual("".join(ollama_client.chat_stream([{"role": "user", "content": "x"}])), "Olá, mundo")

    def test_embed(self):
        self.assertEqual(len(ollama_client.embed(["a", "b"])), 2)

    def test_erro_amigavel_sem_servidor(self):
        antigo = ollama_client.HOST
        ollama_client.HOST = "http://127.0.0.1:1"
        try:
            with self.assertRaisesRegex(ollama_client.OllamaError, "ollama serve"):
                ollama_client.chat([{"role": "user", "content": "x"}])
        finally:
            ollama_client.HOST = antigo


if __name__ == "__main__":
    unittest.main()
