# Minha biblioteca de STLs

Biblioteca pessoal de peças para impressão 3D. Responda em português.

## Estrutura
- `index.html`: página com galeria por categoria e página de cada modelo (3D em WebGL, sem dependências; abas Detalhes e Arquivos). Abre direto no navegador.
- `pecas/<id>.js`: uma peça por arquivo, `PECAS.push({...})`, com a ficha e o STL em base64.
- `modelos.js`: agrupa arquivos relacionados em um modelo (categoria, descrição, `materiais`, `dicas` = passos de instalação, tags, autor, licença). Materiais e passos aparecem ao lado do visualizador 3D.
- `montagens/<id do modelo>.js`: vista montada opcional (partes com cor), gerada pelo script em `fontes/` e incluída no `index.html`.
- `stl/`: os STLs originais.
- `fontes/`: scripts que geram as peças feitas aqui.

## Como adicionar uma peça
1. Coloque o STL em `stl/`.
2. Meça a malha (dimensões, volume, corpos, arestas abertas) com um script; não estime.
3. Crie `pecas/<id>.js` seguindo os existentes (`arquivo` é o nome do STL; `stl` é o mesmo arquivo em base64; só STL binário).
4. Adicione o `<script src="pecas/<id>.js">` no `index.html`.
5. Em `modelos.js`, inclua o id num modelo existente ou crie um novo. Sem isso a peça não aparece.

A página não tem abas de comentários, remixes, modelos relacionados, coleções nem arquivos de usuários: não criar.

Campos opcionais: `plano: true` para peças deitadas (vista de cima); `rel: <z>` pinta acima dessa altura com outra cor; `link` para a página de origem.

## Regras das fichas
- Diga de onde veio cada valor (perfil do autor, medido no STL, sugestão ou teste real).
- Status começa como "Não testado(a)" e só muda quando eu informar o resultado da impressão.
- Registre autor e licença dos modelos baixados.

## Estado atual
- Tampa de pilhas do Game Boy Color (MakerWorld 156105, CC BY-SA 4.0): malha com 3 corpos e 10 arestas abertas; não testada.
- Chaveiros Viva Igreja Cristã, com e sem fundo: 3 mm de base + 1 mm de relevo; não testados.
- Suporte de caneta BIC Cristal e anéis (plotter na Ender 3 V2, com CR Touch): não testados; falta o gerador de G-code. A capa do usuário é a arredondada (grade na lateral direita): o suporte v2 usa braço e aba presa no carro, com medidas estimadas (FOLGA_GRADE, RECUO, ABA no script). O v2 foi descartado (a aba empurra o hotend). O v3 prende nos 2 parafusos M3 do suporte do CR Touch (lado esquerdo), com medidas estimadas.
