/**
 * Tratadores globais: o que fazer quando a rota não existe, quando o método
 * HTTP não é permitido e quando acontece um erro inesperado.
 */
const filmeView = require("../views/filmeView");

/** 405: o endereço existe, mas só aceita GET. */
function metodoNaoPermitido(req, res) {
  res
    .set("Allow", "GET")
    .status(405)
    .json(
      filmeView.erro(
        405,
        "Este endereço só aceita requisições do tipo GET.",
        `Você usou ${req.method}. Tente novamente com GET.`
      )
    );
}

/** 404: nenhuma rota combinou com o endereço pedido. */
function rotaNaoEncontrada(req, res) {
  res
    .status(404)
    .json(
      filmeView.erro(
        404,
        "Não encontramos este endereço.",
        "Confira a URL. Para começar, experimente GET /v1/controle-filmes/filme"
      )
    );
}

/** Reconhece falhas de comunicação com o banco (servidor desligado, rede, etc.). */
function ehErroDeBanco(erro) {
  const texto = `${erro.code || ""} ${erro.cause?.code || ""} ${erro.name || ""} ${erro.message || ""}`;
  return /ECONNREFUSED|ETIMEDOUT|ENOTFOUND|ECONNRESET|PROTOCOL_CONNECTION_LOST|P1001|P1002|P1017|P2024|P2039|pool timeout|connect/i.test(
    texto
  );
}

/** 500/503: qualquer erro inesperado. Detalhes técnicos ficam só no log do servidor. */
// eslint-disable-next-line no-unused-vars
function tratadorDeErros(erro, req, res, next) {
  console.error(`[erro] ${req.method} ${req.originalUrl} ->`, erro.code || "", erro.message);

  if (ehErroDeBanco(erro)) {
    return res
      .status(503)
      .json(
        filmeView.erro(
          503,
          "Estamos com dificuldade para acessar o banco de dados agora.",
          "Tente novamente em instantes."
        )
      );
  }

  res
    .status(500)
    .json(
      filmeView.erro(
        500,
        "Ops! Algo deu errado do nosso lado.",
        "Tente novamente em instantes. Se o problema continuar, avise a equipe."
      )
    );
}

module.exports = { metodoNaoPermitido, rotaNaoEncontrada, tratadorDeErros };
