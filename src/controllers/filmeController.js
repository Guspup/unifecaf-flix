/**
 * CONTROLLER: recebe a requisição, chama o Model e devolve a resposta (View).
 *
 * A validação das entradas (ID e termo de busca) já foi feita pelos
 * middlewares antes de chegar aqui, então o Controller fica enxuto e só
 * decide qual status HTTP devolver em cada situação.
 */
const filmeModel = require("../models/filmeModel");
const filmeView = require("../views/filmeView");
const capturarErros = require("../middlewares/capturarErros");

/** GET /v1/controle-filmes/filme  ->  200 com a lista de filmes. */
const listar = capturarErros(async (req, res) => {
  const filmes = await filmeModel.listarTodos();
  res.status(200).json(filmeView.listaDeFilmes(filmes, req));
});

/** GET /v1/controle-filmes/filme/:id  ->  200 se achar, 404 se não existir. */
const buscarPorId = capturarErros(async (req, res) => {
  const id = req.idValidado;
  const filme = await filmeModel.buscarPorId(id);

  if (!filme) {
    return res
      .status(404)
      .json(
        filmeView.erro(
          404,
          `Não encontramos nenhum filme com o ID ${id}.`,
          "Que tal conferir a lista completa em /v1/controle-filmes/filme?"
        )
      );
  }

  res.status(200).json(filmeView.filmeEncontrado(filme, req));
});

/** GET /v1/controle-filmes/filtro/filme?nome=xxx  ->  200 se achar, 404 se nada combinar. */
const filtrarPorNome = capturarErros(async (req, res) => {
  const termo = req.termoValidado;
  const filmes = await filmeModel.filtrarPorNomeOuSinopse(termo);

  if (filmes.length === 0) {
    return res
      .status(404)
      .json(
        filmeView.erro(
          404,
          `Não encontramos filmes que combinem com "${termo}".`,
          "Tente outra palavra ou apenas uma parte do nome ou da sinopse."
        )
      );
  }

  res.status(200).json(filmeView.resultadoDaBusca(filmes, termo, req));
});

module.exports = { listar, buscarPorId, filtrarPorNome };
