/**
 * Middlewares de validação: conferem os dados de entrada ANTES de o
 * Controller trabalhar. Se algo estiver errado, respondem 400 (Bad Request)
 * com uma mensagem que explica como corrigir.
 */
const filmeView = require("../views/filmeView");

const ID_MAXIMO = 2147483647; // maior número inteiro aceito pelo banco (INT)
const TAMANHO_MAXIMO_DA_BUSCA = 100;

/** Valida o parâmetro de rota :id (inteiro positivo). */
function validarId(req, res, next) {
  const texto = req.params.id;
  const id = Number(texto);

  if (!/^\d+$/.test(texto) || id < 1 || id > ID_MAXIMO) {
    return res
      .status(400)
      .json(
        filmeView.erro(
          400,
          "O ID informado não é válido. Envie um número inteiro maior que zero.",
          "Exemplo: /v1/controle-filmes/filme/1"
        )
      );
  }

  req.idValidado = id;
  next();
}

/** Valida o parâmetro de consulta ?nome= (texto obrigatório, até 100 caracteres). */
function validarTermoDeBusca(req, res, next) {
  const exemplo = "Exemplo: /v1/controle-filmes/filtro/filme?nome=matrix";
  const bruto = req.query.nome;

  if (bruto !== undefined && typeof bruto !== "string") {
    return res
      .status(400)
      .json(filmeView.erro(400, "Envie apenas um valor de texto para o parâmetro nome.", exemplo));
  }

  const termo = (bruto || "").trim();

  if (termo === "") {
    return res
      .status(400)
      .json(
        filmeView.erro(
          400,
          "Para buscar, informe o parâmetro nome com pelo menos uma letra ou palavra.",
          exemplo
        )
      );
  }

  if (termo.length > TAMANHO_MAXIMO_DA_BUSCA) {
    return res
      .status(400)
      .json(
        filmeView.erro(
          400,
          `O termo de busca é grande demais. Use até ${TAMANHO_MAXIMO_DA_BUSCA} caracteres.`
        )
      );
  }

  req.termoValidado = termo;
  next();
}

module.exports = { validarId, validarTermoDeBusca };
