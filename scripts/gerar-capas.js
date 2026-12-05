/**
 * Gera as capas (pôsteres) em SVG usadas pela vitrine: public/capas/<nome>.svg
 * Cada capa é desenhada pelo código, com cores próprias e o título do filme.
 * Uso:  node scripts/gerar-capas.js
 */
const fs = require("fs");
const path = require("path");

const FILMES = [
  ["o-rei-leao", "O Rei Leão", 1994, "#B45309", "#7C2D12"],
  ["matrix", "Matrix", 1999, "#052E16", "#16A34A"],
  ["cidade-de-deus", "Cidade de Deus", 2002, "#7F1D1D", "#B45309"],
  ["central-do-brasil", "Central do Brasil", 1998, "#0F766E", "#164E63"],
  ["interestelar", "Interestelar", 2014, "#0B1F4B", "#4338CA"],
  ["toy-story", "Toy Story", 1995, "#1D4ED8", "#F59E0B"],
  ["clube-da-luta", "Clube da Luta", 1999, "#831843", "#1F2937"],
  ["o-auto-da-compadecida", "O Auto da Compadecida", 2000, "#A16207", "#7C2D12"],
  ["jurassic-park", "Jurassic Park", 1993, "#14532D", "#3F6212"],
  ["os-incriveis", "Os Incríveis", 2004, "#B91C1C", "#1E3A8A"],
  ["tropa-de-elite", "Tropa de Elite", 2007, "#111827", "#4B5563"],
  ["de-volta-para-o-futuro", "De Volta para o Futuro", 1985, "#1E40AF", "#0E7490"],
  ["o-senhor-dos-aneis", "O Senhor dos Anéis: A Sociedade do Anel", 2001, "#3F6212", "#78350F"],
  ["parasita", "Parasita", 2019, "#374151", "#065F46"],
  ["shrek", "Shrek", 2001, "#4D7C0F", "#854D0E"],
];

function escapar(texto) {
  return texto.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Quebra o título em linhas de, no máximo, `limite` caracteres. */
function quebrarEmLinhas(titulo, limite) {
  const linhas = [];
  let atual = "";
  for (const palavra of titulo.split(" ")) {
    if ((atual + " " + palavra).trim().length > limite && atual) {
      linhas.push(atual);
      atual = palavra;
    } else {
      atual = (atual + " " + palavra).trim();
    }
  }
  if (atual) linhas.push(atual);
  return linhas;
}

function desenharCapa([slug, titulo, ano, cor1, cor2], indice) {
  const linhas = quebrarEmLinhas(titulo, 14);
  const tamanho = linhas.length > 3 ? 50 : 60;
  const alturaLinha = tamanho * 1.18;
  const alturaPainel = linhas.length * alturaLinha + 70;
  const topoPainel = 900 - alturaPainel;

  // Formas decorativas: variam de posição conforme o índice do filme.
  const cx = 120 + ((indice * 97) % 360);
  const cy = 170 + ((indice * 53) % 220);
  const raio = 150 + ((indice * 29) % 90);

  const textos = linhas
    .map((linha, i) => `<tspan x="40" y="${topoPainel + 52 + i * alturaLinha}">${escapar(linha)}</tspan>`)
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 900" role="img" aria-label="Capa do filme ${escapar(titulo)}">
  <defs>
    <linearGradient id="fundo" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${cor1}"/>
      <stop offset="1" stop-color="${cor2}"/>
    </linearGradient>
  </defs>
  <rect width="600" height="900" fill="url(#fundo)"/>
  <circle cx="${cx}" cy="${cy}" r="${raio}" fill="#fff" fill-opacity="0.10"/>
  <circle cx="${cx}" cy="${cy}" r="${raio * 0.62}" fill="#fff" fill-opacity="0.10"/>
  <circle cx="${600 - cx / 2}" cy="${cy + 330}" r="${raio * 0.5}" fill="#000" fill-opacity="0.14"/>
  <text x="40" y="80" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="700" fill="#fff" fill-opacity="0.9">${ano}</text>
  <rect x="0" y="${topoPainel}" width="600" height="${alturaPainel}" fill="#000" fill-opacity="0.52"/>
  <text font-family="Arial, Helvetica, sans-serif" font-size="${tamanho}" font-weight="800" fill="#fff">${textos}</text>
  <text x="40" y="${900 - 22}" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" fill="#fff" fill-opacity="0.85">UniFECAF Flix</text>
</svg>
`;
}

const pasta = path.join(__dirname, "..", "public", "capas");
fs.mkdirSync(pasta, { recursive: true });
FILMES.forEach((filme, i) => {
  fs.writeFileSync(path.join(pasta, `${filme[0]}.svg`), desenharCapa(filme, i), "utf8");
});
console.log(`${FILMES.length} capas geradas em ${pasta}`);
