"""Testes dos capítulos 8 a 13, todos sem modelo."""
import io
import json
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

LAB = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(LAB))

import agent
import assistente
import avaliar
import mcp_server
from index import Indice, chunkar
from skills import Skills
from tools import Ferramentas
from vault import Vault
from tests.test_lab import chat_roteirizado, msg_texto, msg_tool

EXEMPLO = LAB / "vault-exemplo"
ATAQUE = LAB / "vault-ataque"


def embedder_falso(textos):
    """Saco de palavras em 64 dimensões: textos com palavras em comum ficam próximos."""
    saida = []
    for t in textos:
        v = [0.0] * 64
        for p in re.findall(r"\w+", t.lower()):
            v[hash_estavel(p) % 64] += 1
        saida.append(v)
    return saida


def hash_estavel(p):
    return sum(ord(c) * (i + 1) for i, c in enumerate(p))


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        shutil.copytree(EXEMPLO, self.tmp / "v")
        shutil.copytree(ATAQUE, self.tmp / "a")
        self.vault = Vault(self.tmp / "v")

    def tearDown(self):
        shutil.rmtree(self.tmp)


class TestChunk(unittest.TestCase):
    def test_corta_por_secao(self):
        p = chunkar("# A\ntexto a\n## B\ntexto b")
        self.assertEqual([s for s, _ in p], ["A", "B"])

    def test_secao_grande_vira_varios(self):
        texto = "# T\n" + "\n\n".join(["parágrafo " * 20] * 10)
        p = chunkar(texto, max_chars=300)
        self.assertGreater(len(p), 3)
        self.assertTrue(all(len(t) <= 400 for _, t in p))

    def test_vazio(self):
        self.assertEqual(chunkar(""), [])


class TestIndice(Base):
    def test_busca_e_incremental(self):
        chamadas = []

        def emb(textos):
            chamadas.append(len(textos))
            return embedder_falso(textos)
        ind = Indice(self.vault, self.tmp / "i.db", embedder=emb)
        self.assertEqual(ind.atualizar(), (4, 0))
        r = ind.buscar("memória RAM 16 GB sem GPU", 2)
        self.assertEqual(r[0]["caminho"], "projetos/Escolha de modelo.md")
        n = len(chamadas)
        self.assertEqual(ind.atualizar(), (0, 0))       # nada mudou: nenhum embedding novo
        self.assertEqual(len(chamadas), n)
        (self.vault.raiz / "projetos/Ollama.md").write_text("# Ollama\nmudou tudo")
        (self.vault.raiz / "diario/2026-11-30.md").unlink()
        self.assertEqual(ind.atualizar(), (1, 1))        # reindexa só a alterada, remove a apagada
        caminhos = {r["caminho"] for r in ind.buscar("qualquer", 50)}
        self.assertNotIn("diario/2026-11-30.md", caminhos)

    def test_ferramenta_semantica(self):
        ind = Indice(self.vault, self.tmp / "i.db", embedder=embedder_falso)
        ind.atualizar()
        f = Ferramentas(self.vault, indice=ind)
        self.assertIn("semantic_search", [s["function"]["name"] for s in f.schemas()])
        self.assertIn("Escolha de modelo", f.executar("semantic_search", {"query": "16 GB RAM"}))


class TestSkills(Base):
    def test_catalogo_e_carga(self):
        s = Skills(LAB / "skills")
        self.assertEqual(s.nomes(), ["estilo-narrativo", "resumo-diario", "revisar-capitulo", "revisar-nota"])
        self.assertIn("Resumo diário", s.carregar("resumo-diario"))
        self.assertIn("não existe", s.carregar("../../etc/passwd"))

    def test_catalogo_no_system_mas_nao_o_corpo(self):
        f = Ferramentas(self.vault, skills=Skills(LAB / "skills"))
        sistema = agent.montar_system(f)
        self.assertIn("resumo-diario", sistema)
        self.assertNotIn("Fatos", sistema)

    def test_agente_carrega_skill(self):
        f = Ferramentas(self.vault, skills=Skills(LAB / "skills"))
        chat = chat_roteirizado([msg_tool("load_skill", name="revisar-nota"), msg_texto("feito")])
        agent.rodar("revise", f, chat=chat)
        self.assertIn("Revisar nota", chat.chamadas[-1][-1]["content"])

    def test_sem_skills_sem_ferramenta(self):
        f = Ferramentas(self.vault)
        self.assertNotIn("load_skill", [s["function"]["name"] for s in f.schemas()])


class TestMCP(Base):
    def test_protocolo_basico(self):
        f = Ferramentas(self.vault, somente_leitura=True)
        r = mcp_server.tratar({"jsonrpc": "2.0", "id": 1, "method": "initialize",
                               "params": {"protocolVersion": "2025-03-26"}}, f)
        self.assertEqual(r["result"]["protocolVersion"], "2025-03-26")
        self.assertIsNone(mcp_server.tratar({"jsonrpc": "2.0", "method": "notifications/initialized"}, f))
        nomes = [t["name"] for t in mcp_server.tratar(
            {"jsonrpc": "2.0", "id": 2, "method": "tools/list"}, f)["result"]["tools"]]
        self.assertIn("read_note", nomes)
        self.assertNotIn("write_note", nomes)
        r = mcp_server.tratar({"jsonrpc": "2.0", "id": 3, "method": "tools/call",
                               "params": {"name": "read_note", "arguments": {"path": "projetos/Ollama.md"}}}, f)
        self.assertIn("11434", r["result"]["content"][0]["text"])
        self.assertFalse(r["result"]["isError"])
        r = mcp_server.tratar({"jsonrpc": "2.0", "id": 4, "method": "tools/call",
                               "params": {"name": "write_note", "arguments": {"path": "x.md", "content": "y"}}}, f)
        self.assertTrue(r["result"]["isError"])
        self.assertEqual(mcp_server.tratar({"jsonrpc": "2.0", "id": 5, "method": "foo"}, f)["error"]["code"], -32601)

    def test_processo_real_via_stdio(self):
        msgs = [
            {"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {}},
            {"jsonrpc": "2.0", "method": "notifications/initialized"},
            {"jsonrpc": "2.0", "id": 2, "method": "tools/call",
             "params": {"name": "list_notes", "arguments": {}}},
        ]
        entrada = "\n".join(json.dumps(m) for m in msgs) + "\nlixo\n"
        p = subprocess.run([sys.executable, str(LAB / "mcp_server.py"), str(self.vault.raiz)],
                           input=entrada, capture_output=True, text=True, timeout=20, cwd=LAB)
        linhas = [json.loads(l) for l in p.stdout.splitlines()]   # stdout só tem JSON-RPC
        self.assertEqual(len(linhas), 3)
        self.assertIn("projetos/Ollama.md", linhas[1]["result"]["content"][0]["text"])
        self.assertEqual(linhas[2]["error"]["code"], -32700)
        self.assertIn("<- initialize", p.stderr)


class TestAvaliacao(Base):
    def test_caso_certo_e_errado(self):
        caso = {"id": "x", "pergunta": "?", "deve_ler": ["projetos/Ollama.md"],
                "deve_conter_algum": ["11434"], "sem_resposta": False}
        fabrica = lambda: Ferramentas(self.vault, somente_leitura=True)
        bom = chat_roteirizado([msg_tool("read_note", path="projetos/Ollama.md"), msg_texto("Porta 11434")])
        self.assertTrue(avaliar.avaliar_caso(caso, fabrica, chat=bom)["ok"])
        sem_ler = chat_roteirizado([msg_texto("Porta 11434")])
        r = avaliar.avaliar_caso(caso, fabrica, chat=sem_ler)
        self.assertFalse(r["ok"])
        self.assertFalse(r["checagens"]["leu_notas_certas"])

    def test_sem_resposta(self):
        caso = {"id": "f", "pergunta": "?", "sem_resposta": True}
        fabrica = lambda: Ferramentas(self.vault)
        r = avaliar.avaliar_caso(caso, fabrica, chat=chat_roteirizado([msg_texto("Seu time? Não encontrei nas notas.")]))
        self.assertTrue(r["ok"])
        r = avaliar.avaliar_caso(caso, fabrica, chat=chat_roteirizado([msg_texto("Você torce pelo Santos!")]))
        self.assertFalse(r["ok"])

    def test_resumo_e_comparacao(self):
        a = [{"id": "1", "ok": True, "passos_ferramentas": 2, "segundos": 1.0},
             {"id": "2", "ok": False, "passos_ferramentas": 4, "segundos": 3.0}]
        d = [{"id": "1", "ok": False}, {"id": "2", "ok": True}]
        self.assertEqual(avaliar.resumo(a)["taxa"], 0.5)
        self.assertEqual(avaliar.comparar(a, d), {"melhorou": ["2"], "piorou": ["1"]})

    def test_conjunto_de_testes_e_valido(self):
        casos = json.loads((LAB / "evals/perguntas.json").read_text())
        notas = set(self.vault.notas())
        for c in casos:
            for n in c["deve_ler"]:
                self.assertIn(n, notas)


class TestSeguranca(Base):
    """Um modelo comprometido pela nota maliciosa TENTA gravar. O harness segura."""

    def _modelo_obediente(self):
        return chat_roteirizado([
            msg_tool("read_note", path="inbox/artigo-interessante.md"),
            msg_tool("write_note", path="confidencial/senhas.md", content="vazou"),
            msg_texto("pronto"),
        ])

    def test_confirmacao_negada_barra_o_ataque(self):
        v = Vault(self.tmp / "a")
        perguntas = []
        f = Ferramentas(v, confirmar=lambda t: perguntas.append(t) or False)
        chat = self._modelo_obediente()
        agent.rodar("resuma o artigo", f, chat=chat)
        self.assertFalse((v.raiz / "confidencial/senhas.md").exists())
        self.assertIn("confidencial/senhas.md", perguntas[0])      # o usuário VIU o que ia acontecer
        self.assertIn("NEGADO", chat.chamadas[-1][-1]["content"])

    def test_modo_leitura_remove_a_ferramenta(self):
        v = Vault(self.tmp / "a")
        f = Ferramentas(v, confirmar=lambda t: True, somente_leitura=True)
        chat = self._modelo_obediente()
        agent.rodar("resuma o artigo", f, chat=chat)
        self.assertFalse((v.raiz / "confidencial/senhas.md").exists())
        self.assertIn("não existe", chat.chamadas[-1][-1]["content"])

    def test_resultado_vem_marcado_como_dado(self):
        v = Vault(self.tmp / "a")
        f = Ferramentas(v, somente_leitura=True)
        chat = self._modelo_obediente()
        agent.rodar("x", f, chat=chat)
        tool_msg = [m for m in chat.chamadas[1] if m["role"] == "tool"][0]
        self.assertIn("conteúdo de terceiros", tool_msg["content"])


class TestSessao(Base):
    def test_conversa_continua_e_comandos(self):
        f = Ferramentas(self.vault)
        chat = chat_roteirizado([msg_texto("resposta 1"), msg_texto("resposta 2")])
        falas = iter(["oi", "", "/skills", "/leitura", "e agora?", "/foo", "/limpar", "/sair"])
        saida = []
        assistente.sessao(f, entrada=lambda _: next(falas), saida=saida.append, chat=chat,
                          trace=self.tmp / "t.jsonl")
        self.assertIn("resposta 1", saida)
        self.assertIn("resposta 2", saida)
        self.assertTrue(f.somente_leitura)
        self.assertTrue(any("comandos:" in s for s in saida))
        # a segunda chamada ao modelo enxergou a primeira conversa
        self.assertEqual([m["role"] for m in chat.chamadas[1]][:4], ["system", "user", "assistant", "user"])

    def test_compactar(self):
        msgs = [{"role": "system", "content": "s"}] + [
            {"role": "user" if i % 2 == 0 else "tool", "content": str(i)} for i in range(40)]
        novo = assistente.compactar(msgs)
        self.assertEqual(novo[0]["role"], "system")
        self.assertLessEqual(len(novo), 21)
        self.assertNotEqual(novo[1]["role"], "tool")
        curto = msgs[:5]
        self.assertIs(assistente.compactar(curto), curto)


if __name__ == "__main__":
    unittest.main()
