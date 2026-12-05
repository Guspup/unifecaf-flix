/**
 * Conexão com o banco de dados (MySQL) usando o Prisma ORM.
 *
 * O Prisma 7 conversa com o MySQL por meio de um "adaptador". Aqui lemos a
 * DATABASE_URL do arquivo .env, quebramos a URL em partes (usuário, senha,
 * servidor, porta e nome do banco) e criamos um único PrismaClient que é
 * reaproveitado por toda a aplicação (padrão Singleton).
 */
require("dotenv").config();

const { PrismaClient } = require("@prisma/client");
const { PrismaMariaDb } = require("@prisma/adapter-mariadb");

function lerConfiguracaoDoBanco() {
  const url = process.env.DATABASE_URL;

  if (!url) {
    throw new Error(
      "A variável DATABASE_URL não foi encontrada. Copie o arquivo .env.example para .env " +
        "e ajuste o usuário e a senha do seu MySQL."
    );
  }

  let partes;
  try {
    partes = new URL(url);
  } catch (erro) {
    throw new Error(
      "A DATABASE_URL está em um formato inválido. Use: mysql://USUARIO:SENHA@localhost:3306/db_controle_filmes"
    );
  }

  return {
    host: partes.hostname,
    port: Number(partes.port || 3306),
    user: decodeURIComponent(partes.username),
    password: decodeURIComponent(partes.password),
    database: partes.pathname.replace("/", ""),
    connectionLimit: 5,
    // Se o banco estiver fora do ar, a API responde 503 em poucos segundos em vez de ficar travada.
    connectTimeout: 3000,
    acquireTimeout: 4000,
    // Necessário para o login funcionar com o MySQL 8 (senha caching_sha2_password).
    allowPublicKeyRetrieval: true,
  };
}

const adaptador = new PrismaMariaDb(lerConfiguracaoDoBanco());
const prisma = new PrismaClient({ adapter: adaptador });

module.exports = prisma;
