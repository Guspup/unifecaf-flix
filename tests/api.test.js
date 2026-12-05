/**
 * Testes automatizados da API (rodam com:  npm test).
 * Eles sobem a aplicação em uma porta livre e fazem requisições reais,
 * então o MySQL precisa estar ligado com o script SQL já executado.
 */
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");

const app = require("../src/app");
const prisma = require("../src/config/database");

let servidor;
let base;

before(async () => {
  await new Promise((resolve) => {
    servidor = app.listen(0, resolve);
  });
  base = `http://localhost:${servidor.address().port}/v1/controle-filmes`;
});

after(async () => {
  await new Promise((resolve) => servidor.close(resolve));
  await prisma.$disconnect();
});

async function pegar(caminho, opcoes) {
  const resposta = await fetch(`${base}${caminho}`, opcoes);
  const corpo = await resposta.json();
  return { status: resposta.status, corpo, cabecalhos: resposta.headers };
}

test("GET /filme lista todos os filmes (200)", async () => {
  const { status, corpo } = await pegar("/filme");
  assert.equal(status, 200);
  assert.equal(corpo.status, true);
  assert.equal(corpo.total, corpo.filmes.length);
  assert.ok(corpo.total >= 15);
  assert.match(corpo.mensagem, /Encontramos \d+ filmes/);
});

test("cada filme traz os campos esperados e formatados", async () => {
  const { corpo } = await pegar("/filme");
  const filme = corpo.filmes[0];
  assert.deepEqual(Object.keys(filme), [
    "id",
    "nome",
    "sinopse",
    "duracao",
    "duracao_em_minutos",
    "data_lancamento",
    "data_relancamento",
    "foto_capa",
    "valor_unitario",
  ]);
  assert.match(filme.duracao, /^\d{2}:\d{2}:\d{2}$/);
  assert.match(filme.data_lancamento, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(typeof filme.valor_unitario, "number");
  assert.match(filme.foto_capa, /^http:\/\/localhost:\d+\/capas\/.+\.svg$/);
});

test("GET /filme/:id devolve o filme correto (200)", async () => {
  const { status, corpo } = await pegar("/filme/2");
  assert.equal(status, 200);
  assert.equal(corpo.filme.id, 2);
  assert.equal(corpo.filme.nome, "Matrix");
  assert.equal(corpo.filme.duracao_em_minutos, 136);
});

test("GET /filme/:id com ID inexistente devolve 404", async () => {
  const { status, corpo } = await pegar("/filme/99999");
  assert.equal(status, 404);
  assert.equal(corpo.status, false);
  assert.match(corpo.mensagem, /Não encontramos nenhum filme com o ID 99999/);
});

for (const idInvalido of ["abc", "0", "-5", "1.5", "99999999999"]) {
  test(`GET /filme/${idInvalido} devolve 400 (ID inválido)`, async () => {
    const { status, corpo } = await pegar(`/filme/${idInvalido}`);
    assert.equal(status, 400);
    assert.equal(corpo.status_code, 400);
    assert.match(corpo.mensagem, /ID informado não é válido/);
  });
}

test("filtro encontra pelo nome (200)", async () => {
  const { status, corpo } = await pegar("/filtro/filme?nome=matrix");
  assert.equal(status, 200);
  assert.equal(corpo.total, 1);
  assert.equal(corpo.filmes[0].nome, "Matrix");
});

test("filtro encontra por parte do nome, sem diferenciar maiúsculas", async () => {
  const { corpo } = await pegar("/filtro/filme?nome=REI");
  assert.ok(corpo.filmes.some((f) => f.nome === "O Rei Leão"));
});

test("filtro encontra por parte da sinopse", async () => {
  const { status, corpo } = await pegar("/filtro/filme?nome=dinossauros");
  assert.equal(status, 200);
  assert.equal(corpo.filmes[0].nome, "Jurassic Park");
});

test("filtro ignora acentos (acao encontra ação)", async () => {
  const { status, corpo } = await pegar("/filtro/filme?nome=acao");
  assert.equal(status, 200);
  assert.ok(corpo.total >= 1);
});

test("filtro sem resultados devolve 404", async () => {
  const { status, corpo } = await pegar("/filtro/filme?nome=zzzxxxyyy");
  assert.equal(status, 404);
  assert.equal(corpo.status, false);
});

test("filtro trata % e _ como texto comum (não como curinga)", async () => {
  assert.equal((await pegar("/filtro/filme?nome=%25")).status, 404);
  assert.equal((await pegar("/filtro/filme?nome=_")).status, 404);
});

test("filtro sem o parâmetro nome devolve 400", async () => {
  const { status, corpo } = await pegar("/filtro/filme");
  assert.equal(status, 400);
  assert.match(corpo.mensagem, /informe o parâmetro nome/);
});

test("filtro com nome em branco ou repetido devolve 400", async () => {
  assert.equal((await pegar("/filtro/filme?nome=%20%20")).status, 400);
  assert.equal((await pegar("/filtro/filme?nome=a&nome=b")).status, 400);
});

test("filtro com texto grande demais devolve 400", async () => {
  const { status } = await pegar(`/filtro/filme?nome=${"a".repeat(101)}`);
  assert.equal(status, 400);
});

test("métodos diferentes de GET devolvem 405 com o cabeçalho Allow", async () => {
  for (const metodo of ["POST", "PUT", "PATCH", "DELETE"]) {
    const { status, cabecalhos } = await pegar("/filme", { method: metodo });
    assert.equal(status, 405, metodo);
    assert.equal(cabecalhos.get("allow"), "GET");
  }
});

test("rota inexistente devolve 404 em JSON", async () => {
  const { status, corpo } = await pegar("/nada");
  assert.equal(status, 404);
  assert.equal(corpo.status, false);
});

test("a resposta usa JSON em UTF-8 e cabeçalhos de segurança", async () => {
  const resposta = await fetch(`${base}/filme/1`);
  assert.match(resposta.headers.get("content-type"), /application\/json; charset=utf-8/);
  assert.equal(resposta.headers.get("x-content-type-options"), "nosniff");
  assert.equal(resposta.headers.get("x-powered-by"), null);
});
