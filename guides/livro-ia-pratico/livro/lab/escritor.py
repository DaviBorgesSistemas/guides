"""Escreve uma história longa, capítulo a capítulo, dentro de um vault (Capítulo 15).

Pipeline:  premissa -> plano (JSON) -> bíblia + fichas de personagem ->
           capítulo 1 -> resumo -> capítulo 2 (vendo o resumo) -> ...
Tudo vira notas do Obsidian, ligadas por [[wikilinks]].
Pode ser interrompido e retomado: o progresso fica em _estado.json.

Uso:
  python escritor.py ../meu-vault "Uma faroleira descobre que o farol atrai algo do mar" --capitulos 4
"""
import argparse
import json
import re
import sys
from pathlib import Path

import ollama_client
from historia import PERSONA, slug

ESQUEMA_PLANO = {
    "type": "object",
    "properties": {
        "titulo": {"type": "string", "description": "Título da história"},
        "tom": {"type": "string", "description": "Tom e estilo em uma frase"},
        "personagens": {"type": "array", "items": {
            "type": "object",
            "properties": {
                "nome": {"type": "string", "description": "Nome próprio, curto e único"},
                "descricao": {"type": "string"},
                "objetivo": {"type": "string", "description": "O que quer nesta história"}},
            "required": ["nome", "descricao", "objetivo"]}},
        "capitulos": {"type": "array", "items": {
            "type": "object",
            "properties": {
                "titulo": {"type": "string"},
                "resumo": {"type": "string", "description": "O que acontece, em 1 a 2 frases"}},
            "required": ["titulo", "resumo"]}},
    },
    "required": ["titulo", "tom", "personagens", "capitulos"],
}


def validar_plano(plano, n_capitulos):
    """Devolve a lista de problemas (vazia = plano válido)."""
    erros = []
    caps = plano.get("capitulos", [])
    if len(caps) != n_capitulos:
        erros.append(f"o plano deve ter exatamente {n_capitulos} capítulos, tem {len(caps)}")
    pers = plano.get("personagens", [])
    nomes = [p.get("nome", "").strip() for p in pers]
    if not nomes or not all(nomes):
        erros.append("todo personagem precisa de nome")
    if len({n.lower() for n in nomes}) != len(nomes):
        erros.append("nomes de personagens devem ser únicos")
    if any(not c.get("resumo", "").strip() for c in caps):
        erros.append("todo capítulo precisa de resumo")
    return erros


def nome_seguro(nome):
    """Nome utilizável como arquivo e como [[wikilink]]."""
    return re.sub(r'[\\/:*?"<>|\[\]#^]', "", nome).strip()


def planejar(premissa, n_capitulos, chat_texto, tentativas=3):
    instrucao = (
        f"Planeje uma história curta em {n_capitulos} capítulos a partir da premissa. "
        "Crie 2 a 4 personagens com nomes próprios únicos. Cada capítulo avança a trama. "
        "Responda só com JSON neste esquema:\n"
        + json.dumps(ESQUEMA_PLANO, ensure_ascii=False))
    mensagens = [{"role": "system", "content": "Você é um roteirista. Responda em português do Brasil."},
                 {"role": "user", "content": f"{instrucao}\n\nPREMISSA: {premissa}"}]
    erros = []
    for _ in range(tentativas):
        texto, _ = chat_texto(mensagens, format=ESQUEMA_PLANO, temperature=0.7)
        try:
            plano = json.loads(texto)
            erros = validar_plano(plano, n_capitulos)
        except json.JSONDecodeError:
            plano, erros = None, ["a resposta não era JSON válido"]
        if not erros:
            for p in plano["personagens"]:
                p["nome"] = nome_seguro(p["nome"])
            return plano
        mensagens += [{"role": "assistant", "content": texto},
                      {"role": "user", "content": "Corrija e responda de novo: " + "; ".join(erros)}]
    raise ValueError(f"não consegui um plano válido em {tentativas} tentativas: {erros}")


def personagens_citados(texto, plano):
    """Nomes do plano que aparecem no texto (nome completo ou primeiro nome)."""
    baixo = texto.lower()
    achados = []
    for p in plano["personagens"]:
        nome = p["nome"]
        primeiro = nome.split()[0].lower()
        if nome.lower() in baixo or primeiro in baixo:
            achados.append(nome)
    return achados


def juntar_resumos(resumos, max_chars=2500):
    """Resumo rolante: se passar do limite, descarta os mais antigos."""
    linhas = [f"Cap. {i}: {r}" for i, r in enumerate(resumos, 1)]
    while len("\n".join(linhas)) > max_chars and len(linhas) > 1:
        linhas.pop(0)
    return "\n".join(linhas)


def prompt_capitulo(plano, i, resumos, fim_anterior, palavras):
    pers = "\n".join(f"- {p['nome']}: {p['descricao']} (quer: {p['objetivo']})"
                     for p in plano["personagens"])
    caps = "\n".join(f"{n}. {c['titulo']}: {c['resumo']}"
                     for n, c in enumerate(plano["capitulos"], 1))
    cap = plano["capitulos"][i - 1]
    ultimo = i == len(plano["capitulos"])
    return (
        f"HISTÓRIA: {plano['titulo']}\nTOM: {plano['tom']}\n\nPERSONAGENS:\n{pers}\n\n"
        f"PLANO DOS CAPÍTULOS:\n{caps}\n\n"
        f"O QUE JÁ ACONTECEU:\n{juntar_resumos(resumos) or '(é o início da história)'}\n\n"
        f"FINAL DO CAPÍTULO ANTERIOR:\n{fim_anterior or '(não há)'}\n\n"
        f"TAREFA: Escreva o capítulo {i} (\"{cap['titulo']}\") com cerca de {palavras} palavras, "
        f"seguindo o plano dele. Mantenha nomes, fatos e tom. Não repita o que já aconteceu. "
        + ("Este é o último capítulo: conclua a história. " if ultimo
           else "Não conclua a história: ela continua. ")
        + "Entregue só o texto do capítulo.")


def prompt_resumo(texto):
    return ("Resuma o capítulo abaixo em 2 ou 3 frases, citando nomes e os fatos decisivos "
            "(quem fez o quê, o que mudou). Responda só com o resumo.\n\n" + texto)


def md(frontmatter, corpo):
    linhas = ["---"] + [f"{k}: {v}" for k, v in frontmatter.items()] + ["---", "", corpo.strip(), ""]
    return "\n".join(linhas)


def escrever_biblia(pasta, plano, premissa, modelo, nomes_cap):
    (pasta / "personagens").mkdir(parents=True, exist_ok=True)
    for p in plano["personagens"]:
        (pasta / "personagens" / f"{p['nome']}.md").write_text(md(
            {"tags": "[personagem]", "historia": f'"{plano["titulo"]}"'},
            f"# {p['nome']}\n\n{p['descricao']}\n\n**Quer:** {p['objetivo']}"), encoding="utf-8")
    pers = "\n".join(f"- [[{p['nome']}]]: {p['descricao']}" for p in plano["personagens"])
    caps = "\n".join(f"{n}. [[{arq}|{c['titulo']}]]: {c['resumo']}"
                     for n, (arq, c) in enumerate(zip(nomes_cap, plano["capitulos"]), 1))
    (pasta / "00-biblia.md").write_text(md(
        {"titulo": f'"{plano["titulo"]}"', "modelo": modelo, "capitulos": len(plano["capitulos"]),
         "tags": "[historia, biblia]"},
        f"# Bíblia: {plano['titulo']}\n\n## Premissa\n{premissa}\n\n## Tom\n{plano['tom']}\n\n"
        f"## Personagens\n{pers}\n\n## Capítulos\n{caps}"), encoding="utf-8")


def escrever_historia(premissa, n_capitulos, vault_dir, palavras=500, modelo=None,
                      chat_texto=None, log=print):
    chat_texto = chat_texto or ollama_client.chat_texto
    modelo_nome = modelo or ollama_client.MODEL
    pasta = Path(vault_dir) / "historias" / slug(premissa)[:40]
    pasta.mkdir(parents=True, exist_ok=True)
    arq_estado = pasta / "_estado.json"

    if arq_estado.exists():
        estado = json.loads(arq_estado.read_text(encoding="utf-8"))
        log(f"retomando: {len(estado['feitos'])} capítulo(s) já escrito(s)")
    else:
        log("planejando...")
        plano = planejar(premissa, n_capitulos, lambda m, **kw: chat_texto(m, model=modelo, **kw))
        estado = {"premissa": premissa, "plano": plano, "feitos": []}
        arq_estado.write_text(json.dumps(estado, ensure_ascii=False, indent=1), encoding="utf-8")
    plano = estado["plano"]
    nomes_cap = [f"{n:02d}-{slug(c['titulo'])}" for n, c in enumerate(plano["capitulos"], 1)]
    escrever_biblia(pasta, plano, premissa, modelo_nome, nomes_cap)

    for i in range(len(estado["feitos"]) + 1, len(plano["capitulos"]) + 1):
        log(f"escrevendo capítulo {i}/{len(plano['capitulos'])}...")
        resumos = [f["resumo"] for f in estado["feitos"]]
        fim = estado["feitos"][-1]["fim"] if estado["feitos"] else ""
        texto, motivo = chat_texto(
            [{"role": "system", "content": PERSONA},
             {"role": "user", "content": prompt_capitulo(plano, i, resumos, fim, palavras)}],
            model=modelo, temperature=0.9,
            opcoes={"repeat_penalty": 1.1, "num_predict": int(palavras * 3)})
        resumo, _ = chat_texto([{"role": "user", "content": prompt_resumo(texto)}],
                               model=modelo, temperature=0.3)
        citados = personagens_citados(texto, plano)
        meta = {"titulo": f'"{plano["capitulos"][i - 1]["titulo"]}"',
                "historia": f'"{plano["titulo"]}"', "capitulo": i, "modelo": modelo_nome,
                "palavras": len(texto.split())}
        if motivo == "length":
            meta["truncado"] = "true"
            log(f"  AVISO: capítulo {i} cortado pelo limite de tokens")
        if not citados:
            meta["alerta"] = '"nenhum personagem do plano aparece neste capítulo"'
            log(f"  AVISO: capítulo {i} não cita nenhum personagem do plano")
        meta["tags"] = "[historia, capitulo]"
        rodape = ("\n\n**Personagens neste capítulo:** " + ", ".join(f"[[{n}]]" for n in citados)
                  if citados else "")
        (pasta / f"{nomes_cap[i - 1]}.md").write_text(
            md(meta, f"# Capítulo {i}: {plano['capitulos'][i - 1]['titulo']}\n\n{texto.strip()}{rodape}"),
            encoding="utf-8")
        estado["feitos"].append({"arquivo": nomes_cap[i - 1], "resumo": resumo.strip(),
                                 "fim": " ".join(texto.split()[-120:])})
        arq_estado.write_text(json.dumps(estado, ensure_ascii=False, indent=1), encoding="utf-8")
    log(f"pronto: {pasta}")
    return pasta


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("vault")
    ap.add_argument("premissa")
    ap.add_argument("--capitulos", type=int, default=3)
    ap.add_argument("--palavras", type=int, default=500)
    ap.add_argument("--modelo")
    a = ap.parse_args(argv)
    try:
        escrever_historia(a.premissa, a.capitulos, a.vault, a.palavras, a.modelo)
    except (ollama_client.OllamaError, ValueError) as e:
        print(f"ERRO: {e}")
        sys.exit(1)


if __name__ == "__main__":
    main()
