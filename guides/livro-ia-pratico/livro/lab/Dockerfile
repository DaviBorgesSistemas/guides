# Imagem do laboratório: só Python e o código do livro. O Ollama NÃO fica aqui:
# ele roda no seu computador, onde tem acesso direto à memória (e à GPU, se houver).
FROM python:3.12-slim

ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1

# usuário comum, sem privilégios (o agente não deve rodar como root)
RUN useradd --create-home --uid 1000 app
WORKDIR /app
COPY --chown=app:app . /app
USER app

# diretório de trabalho gravável para trace.jsonl, .indice.db e uso.jsonl
WORKDIR /work

CMD ["python3", "/app/assistente.py", "/vault"]
