// Configuração do Prisma (v7): onde está o schema e qual é a URL do banco.
// A URL vem do arquivo .env (variável DATABASE_URL). Ela só é exigida pelos comandos
// que acessam o banco; o "prisma generate" (que roda após o npm install) não precisa dela.
require("dotenv/config");
const { defineConfig } = require("prisma/config");

module.exports = defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: process.env.DATABASE_URL,
  },
});
