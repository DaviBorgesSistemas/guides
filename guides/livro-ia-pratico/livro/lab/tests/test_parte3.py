"""Testes da Parte III (histórias), sem modelo."""
import json
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
from datetime import date
from pathlib import Path

LAB = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(LAB))

import comparar_modelos
import continuidade
import escritor
import historia
from vault import Vault

PLANO = {
    "titulo": "O Farol de Marina", "tom": "melancólico e tenso",
    "personagens": [
        {"nome": "Marina Alves", "descricao": "faroleira", "objetivo": "proteger o farol"},
        {"nome": "Tiago", "descricao": "pescador", "objetivo": "descobrir a verdade"}],
    "capitulos": [{"titulo": "A Luz", "resumo": "Marina nota algo no mar."},
                  {"titulo": "A Maré", "resumo": "Tiago traz notícias."},
                  {"titulo": "O Fim", "resumo": "Marina enfrenta o mar."}],
}


def modelo_falso(plano=PLANO, falha_no_capitulo=None, motivo_final="stop", registro=None):
    registro = registro if registro is not None else []

    def chat_texto(mensagens, format=None, model=None, **kw):
        ultimo = mensagens[-1]["content"]
        if format:
            registro.append("plano")
            return json.dumps(plano), "stop"
        if ultimo.startswith("Resuma"):
            registro.append("resumo")
            return "Marina fez algo importante.", "stop"
        n = int(re.search(r"Escreva o capítulo (\d+)", ultimo).group(1))
        if n == falha_no_capitulo:
            falha_no_capitulo_ref[0] = None
            raise RuntimeError("modelo caiu")
        registro.append(f"cap{n}")
        return (f"Marina olhou o mar no capítulo {n}. " * 12), motivo_final
    falha_no_capitulo_ref = [falha_no_capitulo]
    chat_texto.registro = registro
    return chat_texto


class TestHistoria(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def test_slug(self):
        self.assertEqual(historia.slug("A Cidade que Esqueceu o Sol"), "a-cidade-que-esqueceu-o-sol")
        self.assertEqual(historia.slug("Ação & Reação: o início!"), "acao-reacao-o-inicio")
        self.assertEqual(historia.slug("  "), "sem-titulo")

    def test_slug_igual_ao_do_n8n(self):
        """O JavaScript do n8n e o Python precisam gerar os mesmos nomes de arquivo."""
        casos = ["A Cidade que Esqueceu o Sol", "Ação & Reação: o início!", "   ", "Árvore-Mãe"]
        script = ("const {slug}=require(%r);console.log(JSON.stringify(%s.map(slug)))"
                  % (str(LAB / "n8n/montar-markdown.js"), json.dumps(casos, ensure_ascii=False)))
        try:
            p = subprocess.run(["node", "-e", script], capture_output=True, text=True, timeout=20)
        except FileNotFoundError:
            self.skipTest("node não instalado")
        self.assertEqual(json.loads(p.stdout), [historia.slug(c) for c in casos])

    def test_gera_arquivo_e_parametros(self):
        recebido = {}

        def chat(mensagens, model=None, temperature=None, opcoes=None, **kw):
            recebido.update(modelo=model, temp=temperature, opcoes=opcoes, msgs=mensagens)
            return "Era uma vez.", "stop"
        alvo, trunc = historia.gerar_historia("Meu Conto", "escreva", self.tmp, modelo="dolphin3",
                                              criatividade="alta", seed=7, chat_texto=chat,
                                              hoje=date(2026, 12, 1))
        self.assertFalse(trunc)
        self.assertEqual(alvo.name, "2026-12-01-meu-conto.md")
        self.assertEqual(recebido["modelo"], "dolphin3")
        self.assertEqual(recebido["temp"], 1.1)
        self.assertEqual(recebido["opcoes"]["seed"], 7)
        self.assertIn("num_predict", recebido["opcoes"])
        self.assertEqual(recebido["msgs"][0]["role"], "system")
        texto = alvo.read_text()
        self.assertIn("modelo: dolphin3", texto)
        self.assertIn("# Meu Conto", texto)
        self.assertNotIn("truncada", texto)

    def test_nao_sobrescreve_e_marca_truncada(self):
        chat = lambda m, **kw: ("Texto cortado", "length")
        a, t1 = historia.gerar_historia("X", "p", self.tmp, chat_texto=chat, hoje=date(2026, 12, 1))
        b, _ = historia.gerar_historia("X", "p", self.tmp, chat_texto=chat, hoje=date(2026, 12, 1))
        self.assertTrue(t1)
        self.assertNotEqual(a, b)
        self.assertEqual(b.name, "2026-12-01-x-2.md")
        self.assertIn("truncada: true", a.read_text())


class TestEscritor(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.log = []

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def rodar(self, chat, n=3, premissa="Uma faroleira e o mar"):
        return escritor.escrever_historia(premissa, n, self.tmp, palavras=100,
                                          chat_texto=chat, log=self.log.append)

    def test_estrutura_de_notas_e_links(self):
        pasta = self.rodar(modelo_falso())
        nomes = sorted(p.name for p in pasta.rglob("*.md"))
        self.assertEqual(nomes, ["00-biblia.md", "01-a-luz.md", "02-a-mare.md", "03-o-fim.md",
                                 "Marina Alves.md", "Tiago.md"])
        v = Vault(self.tmp)
        rel = continuidade.verificar(v, "historias/uma-faroleira-e-o-mar")
        self.assertTrue(rel["tem_biblia"])
        self.assertEqual(rel["links_quebrados"], {})
        cap = (pasta / "01-a-luz.md").read_text()
        self.assertIn("[[Marina Alves]]", cap)
        self.assertNotIn("[[Tiago]]", cap)     # não aparece no texto do capítulo
        self.assertIn("[[01-a-luz|A Luz]]", (pasta / "00-biblia.md").read_text())

    def test_contexto_chega_ao_capitulo_seguinte(self):
        vistos = []

        def chat(mensagens, format=None, model=None, **kw):
            vistos.append(mensagens[-1]["content"])
            return modelo_falso()(mensagens, format=format, model=model, **kw)
        self.rodar(chat)
        cap2 = [m for m in vistos if "Escreva o capítulo 2" in m][0]
        self.assertIn("Cap. 1: Marina fez algo importante.", cap2)
        self.assertIn("Marina olhou o mar no capítulo 1.", cap2)       # final do capítulo anterior
        self.assertIn("Não conclua a história", cap2)
        cap3 = [m for m in vistos if "Escreva o capítulo 3" in m][0]
        self.assertIn("conclua a história", cap3)

    def test_retomada_nao_repete_capitulos(self):
        reg = []
        falhando = modelo_falso(falha_no_capitulo=2, registro=reg)
        with self.assertRaises(RuntimeError):
            self.rodar(falhando)
        self.assertEqual(reg, ["plano", "cap1", "resumo"])
        saudavel = modelo_falso(registro=[])
        pasta = self.rodar(saudavel)
        self.assertEqual(saudavel.registro, ["cap2", "resumo", "cap3", "resumo"])   # sem replanejar, sem refazer o 1
        self.assertTrue((pasta / "03-o-fim.md").exists())
        self.assertTrue(any("retomando: 1" in l for l in self.log))

    def test_capitulo_truncado_e_sem_personagem(self):
        plano = json.loads(json.dumps(PLANO))
        plano["personagens"] = [{"nome": "Zoroastro", "descricao": "d", "objetivo": "o"}]
        pasta = self.rodar(modelo_falso(plano=plano, motivo_final="length"))
        meta = (pasta / "01-a-luz.md").read_text()
        self.assertIn("truncado: true", meta)
        self.assertIn("alerta:", meta)
        rel = continuidade.verificar(Vault(self.tmp), "historias/uma-faroleira-e-o-mar")
        self.assertEqual(sorted(rel["alertas"]["historias/uma-faroleira-e-o-mar/01-a-luz.md"]),
                         ["alerta", "truncado"])

    def test_plano_invalido_e_corrigido(self):
        ruim = dict(PLANO, capitulos=PLANO["capitulos"][:1])
        respostas = [json.dumps(ruim), "isso não é json", json.dumps(PLANO)]
        mensagens_vistas = []

        def chat(mensagens, format=None, **kw):
            mensagens_vistas.append(list(mensagens))
            return respostas.pop(0), "stop"
        plano = escritor.planejar("x", 3, chat)
        self.assertEqual(len(plano["capitulos"]), 3)
        self.assertIn("exatamente 3 capítulos", mensagens_vistas[1][-1]["content"])

    def test_plano_nunca_valido_desiste(self):
        chat = lambda m, **kw: ("lixo", "stop")
        with self.assertRaises(ValueError):
            escritor.planejar("x", 3, chat, tentativas=2)

    def test_validar_plano(self):
        dup = dict(PLANO, personagens=[{"nome": "Ana", "descricao": "", "objetivo": ""},
                                       {"nome": "ana", "descricao": "", "objetivo": ""}])
        self.assertTrue(any("únicos" in e for e in escritor.validar_plano(dup, 3)))

    def test_nome_seguro_e_resumos(self):
        self.assertEqual(escritor.nome_seguro('Ana/Maria [a]: "x"'), "AnaMaria a x")
        longos = ["x" * 1000] * 6
        self.assertLessEqual(len(escritor.juntar_resumos(longos, 2500)), 2600)
        self.assertTrue(escritor.juntar_resumos(longos, 2500).startswith("Cap. "))
        self.assertIn("Cap. 6", escritor.juntar_resumos(longos, 2500))   # mantém os mais novos


class TestContinuidade(unittest.TestCase):
    def test_nomes_suspeitos(self):
        texto = ("Ela chegou cedo. Depois Marina falou com Rodrigo sobre o farol. "
                 "Mais tarde viu Rodrigo de novo. Marina sorriu. Em Portugal chovia, ou melhor, em Portugal ventava.")
        sus = continuidade.nomes_proprios_suspeitos(texto, ["Marina Alves"])
        self.assertIn("Rodrigo", sus)
        self.assertNotIn("Marina", sus)
        self.assertNotIn("Depois", sus)      # início de frase não conta

    def test_link_quebrado(self):
        tmp = Path(tempfile.mkdtemp())
        try:
            (tmp / "historias/h/personagens").mkdir(parents=True)
            (tmp / "historias/h/00-biblia.md").write_text("# B")
            (tmp / "historias/h/personagens/Ana.md").write_text("# Ana")
            (tmp / "historias/h/01-a.md").write_text("---\ncapitulo: 1\n---\nTexto [[Ana]] e [[Fantasma]]")
            rel = continuidade.verificar(Vault(tmp), "historias/h")
            self.assertEqual(rel["links_quebrados"], {"historias/h/01-a.md": ["Fantasma"]})
            self.assertIn("Fantasma", continuidade.formatar(rel))
        finally:
            shutil.rmtree(tmp)


class TestComparar(unittest.TestCase):
    def test_cegas_e_gabarito(self):
        tmp = Path(tempfile.mkdtemp())
        try:
            chat = lambda m, model=None, **kw: (f"texto de {model}", "stop")
            letras = comparar_modelos.comparar("p", ["dolphin3", "qwen3:8b"], tmp, chat_texto=chat, seed=1)
            self.assertEqual(letras, ["A", "B"])
            gab = comparar_modelos.revelar(tmp)
            self.assertEqual(sorted(gab.values()), ["dolphin3", "qwen3:8b"])
            self.assertNotIn("dolphin3", (tmp / "A.md").read_text().split("\n")[0])   # cabeçalho não revela
            self.assertIn(f"texto de {gab['A']}", (tmp / "A.md").read_text())
        finally:
            shutil.rmtree(tmp)


class TestArquivosDoN8n(unittest.TestCase):
    def test_compose_valido(self):
        try:
            import yaml
        except ImportError:
            self.skipTest("PyYAML ausente")
        d = yaml.safe_load((LAB / "n8n/docker-compose.yml").read_text())
        svc = d["services"]["n8n"]
        self.assertIn("5678:5678", svc["ports"])
        self.assertTrue(any(".n8n-files" in v for v in svc["volumes"]))
        self.assertIn("host.docker.internal:host-gateway", svc["extra_hosts"])

    def test_js_monta_markdown(self):
        script = ("const {montar}=require(%r);"
                  "console.log(JSON.stringify(montar('Título X',' texto ','dolphin3','2026-12-01')))"
                  % str(LAB / "n8n/montar-markdown.js"))
        try:
            p = subprocess.run(["node", "-e", script], capture_output=True, text=True, timeout=20)
        except FileNotFoundError:
            self.skipTest("node não instalado")
        r = json.loads(p.stdout)
        self.assertEqual(r["arquivo"], "2026-12-01-titulo-x.md")
        self.assertTrue(r["markdown"].startswith('---\ntitulo: "Título X"'))


if __name__ == "__main__":
    unittest.main()
