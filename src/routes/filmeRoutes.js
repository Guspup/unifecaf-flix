/**
 * ROTAS: ligam cada endereço (URL + método HTTP) a uma função do Controller.
 * O prefixo /v1/controle-filmes é definido no app.js.
 */
const express = require("express");
const filmeController = require("../controllers/filmeController");
const { validarId, validarTermoDeBusca } = require("../middlewares/validacoes");
const { metodoNaoPermitido } = require("../middlewares/tratadores");

const router = express.Router();

// 1) Listar todos os filmes
router.get("/filme", filmeController.listar);

// 2) Buscar um filme pelo ID (o middleware valida o :id antes do controller)
router.get("/filme/:id", validarId, filmeController.buscarPorId);

// 3) Filtrar por nome, parte do nome ou parte da sinopse
router.get("/filtro/filme", validarTermoDeBusca, filmeController.filtrarPorNome);

// Qualquer outro método (POST, PUT, DELETE...) nesses endereços recebe 405.
router.all(["/filme", "/filme/:id", "/filtro/filme"], metodoNaoPermitido);

module.exports = router;
