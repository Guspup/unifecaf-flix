/**
 * Ponto de entrada: liga o servidor HTTP.
 * Para iniciar:  npm start   (ou  npm run dev  para reiniciar ao salvar)
 */
require("dotenv").config();

let app;
let prisma;

try {
  app = require("./app");
  prisma = require("./config/database");
} catch (erro) {
  console.error(`\n❌ Não foi possível iniciar a API.\n   ${erro.message}\n`);
  process.exit(1);
}

const PORTA = Number(process.env.PORT || 3000);

const servidor = app.listen(PORTA, () => {
  console.log("\n🎬 UniFECAF Flix no ar!");
  console.log(`   Vitrine:   http://localhost:${PORTA}`);
  console.log(`   Filmes:    http://localhost:${PORTA}/v1/controle-filmes/filme\n`);
});

servidor.on("error", (erro) => {
  if (erro.code === "EADDRINUSE") {
    console.error(`\n❌ A porta ${PORTA} já está em uso. Feche o outro programa ou mude PORT no arquivo .env.\n`);
  } else {
    console.error(erro);
  }
  process.exit(1);
});

// Encerramento educado: fecha o servidor e solta a conexão com o banco.
function encerrar() {
  console.log("\nEncerrando a UniFECAF Flix... até a próxima sessão! 🍿");
  servidor.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}
process.on("SIGINT", encerrar);
process.on("SIGTERM", encerrar);
