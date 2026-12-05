/**
 * MODEL: é a única camada que conversa com o banco de dados.
 *
 * Aqui ficam as consultas. O Model não sabe nada sobre HTTP (req, res ou
 * status): ele recebe valores simples e devolve os dados do banco.
 */
const prisma = require("../config/database");

/** Devolve todos os filmes do acervo, na ordem de cadastro. */
async function listarTodos() {
  return prisma.filme.findMany({
    orderBy: { id: "asc" },
  });
}

/** Devolve o filme com o ID informado, ou null se ele não existir. */
async function buscarPorId(id) {
  return prisma.filme.findUnique({
    where: { id },
  });
}

/**
 * Devolve os filmes cujo NOME ou SINOPSE contenham o termo (busca parcial).
 * O "contains" vira um LIKE '%termo%' no MySQL, que ignora maiúsculas/minúsculas
 * e acentos por causa da collation utf8mb4_unicode_ci definida no script SQL.
 */
async function filtrarPorNomeOuSinopse(termo) {
  const textoSeguro = escaparCuringasDoLike(termo);

  return prisma.filme.findMany({
    where: {
      OR: [{ nome: { contains: textoSeguro } }, { sinopse: { contains: textoSeguro } }],
    },
    orderBy: { nome: "asc" },
  });
}

/**
 * No LIKE do MySQL, "%" e "_" são curingas. Para que uma busca por "%" procure
 * mesmo o caractere "%" (e não "qualquer coisa"), colocamos uma barra antes deles.
 */
function escaparCuringasDoLike(texto) {
  return texto.replace(/[\\%_]/g, "\\$&");
}

module.exports = { listarTodos, buscarPorId, filtrarPorNomeOuSinopse };
