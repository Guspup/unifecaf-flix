/**
 * Configuração do Express: monta a aplicação, mas não liga o servidor
 * (isso é feito em server.js). Separar os dois facilita os testes.
 */
const path = require("path");
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const filmeRoutes = require("./routes/filmeRoutes");
const filmeView = require("./views/filmeView");
const { rotaNaoEncontrada, tratadorDeErros } = require("./middlewares/tratadores");

const app = express();

// Segurança: cabeçalhos HTTP protetores (e libera as capas para outros sites usarem).
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        // Em desenvolvimento a API roda em http://localhost; sem isso alguns navegadores
        // tentariam carregar as capas por https e falhariam.
        "upgrade-insecure-requests": null,
      },
    },
  })
);

// Permite que outros sistemas (front-ends em outros endereços) consumam a API.
app.use(cors());

// Registro simples de cada requisição no terminal (útil na demonstração).
app.use((req, res, next) => {
  const inicio = Date.now();
  res.on("finish", () => {
    console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - inicio} ms)`);
  });
  next();
});

// Vitrine web (HTML/CSS/JS) que consome a própria API.
app.use(express.static(path.join(__dirname, "..", "public")));

// Proteção contra excesso de requisições (padrão: 300 a cada 15 minutos por IP).
const limitador = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.LIMITE_REQUISICOES || 300),
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: (req, res) =>
    res
      .status(429)
      .json(
        filmeView.erro(
          429,
          "Você fez muitas requisições em pouco tempo.",
          "Respire fundo e tente novamente em alguns minutos."
        )
      ),
});

// Endpoints da API (versão 1)
app.use("/v1/controle-filmes", limitador, filmeRoutes);

// Por último: rota inexistente e erros inesperados.
app.use(rotaNaoEncontrada);
app.use(tratadorDeErros);

module.exports = app;
