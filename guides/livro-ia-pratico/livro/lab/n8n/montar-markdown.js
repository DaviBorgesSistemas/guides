// Conteúdo do nó "Code" do n8n (modo: Run Once for Each Item, linguagem: JavaScript).
// Entrada: a resposta do Ollama (message.content, model, done_reason) e o titulo do nó anterior.
// Saída: markdown (texto do arquivo) e arquivo (nome do arquivo).
function slug(titulo) {
  return titulo
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'sem-titulo';
}

function montar(titulo, texto, modelo, dia, truncada) {
  const md = [
    '---',
    `titulo: "${titulo}"`,
    `data: ${dia}`,
    `modelo: ${modelo}`,
    ...(truncada ? ['truncada: true'] : []),
    'tags: [historia]',
    '---',
    '',
    `# ${titulo}`,
    '',
    texto.trim(),
    '',
  ].join('\n');
  return { markdown: md, arquivo: `${dia}-${slug(titulo)}.md` };
}

// --- dentro do n8n, use apenas isto: ---
// const titulo = $('Definir história').first().json.titulo;
// const dia = new Date().toISOString().slice(0, 10);
// const truncada = $json.done_reason === 'length';
// return { json: montar(titulo, $json.message.content, $json.model, dia, truncada) };

if (typeof module !== 'undefined') module.exports = { slug, montar };
