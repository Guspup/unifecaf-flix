/**
 * VIEW: em uma API REST a "visão" é o JSON que o cliente recebe.
 *
 * Esta camada transforma os dados crus do banco (datas, Decimal, caminho da
 * capa...) em um formato limpo, amigável e padronizado, com mensagens em
 * português. Assim o Controller não precisa se preocupar com formatação.
 */

/** "1994-06-15" a partir de uma data do banco (ou null). */
function formatarData(data) {
  return data ? data.toISOString().slice(0, 10) : null;
}

/** "01:28:00" a partir de uma coluna TIME. */
function formatarDuracao(hora) {
  return hora.toISOString().slice(11, 19);
}

/** Duração total em minutos (útil para telas e relatórios). */
function duracaoEmMinutos(hora) {
  return hora.getUTCHours() * 60 + hora.getUTCMinutes();
}

/** Monta a URL completa da capa, usando o endereço em que a API está rodando. */
function montarUrlDaCapa(req, caminho) {
  if (!caminho) return null;
  if (/^https?:\/\//i.test(caminho)) return caminho;
  return `${req.protocol}://${req.get("host")}${caminho}`;
}

/** Converte um registro do banco no objeto "filme" que a API devolve. */
function apresentarFilme(filme, req) {
  return {
    id: filme.id,
    nome: filme.nome,
    sinopse: filme.sinopse,
    duracao: formatarDuracao(filme.duracao),
    duracao_em_minutos: duracaoEmMinutos(filme.duracao),
    data_lancamento: formatarData(filme.data_lancamento),
    data_relancamento: formatarData(filme.data_relancamento),
    foto_capa: montarUrlDaCapa(req, filme.foto_capa),
    valor_unitario: Number(filme.valor_unitario),
  };
}

function plural(quantidade, singular, pluralTexto) {
  return quantidade === 1 ? singular : pluralTexto;
}

/** Resposta de sucesso para a listagem completa. */
function listaDeFilmes(filmes, req) {
  const total = filmes.length;
  const mensagem =
    total === 0
      ? "O acervo está vazio por enquanto. Volte em breve para conferir as novidades!"
      : `Encontramos ${total} ${plural(total, "filme", "filmes")} no acervo da UniFECAF Flix.`;

  return {
    status: true,
    status_code: 200,
    mensagem,
    total,
    filmes: filmes.map((filme) => apresentarFilme(filme, req)),
  };
}

/** Resposta de sucesso para um único filme. */
function filmeEncontrado(filme, req) {
  return {
    status: true,
    status_code: 200,
    mensagem: `Filme encontrado com sucesso: "${filme.nome}".`,
    filme: apresentarFilme(filme, req),
  };
}

/** Resposta de sucesso para o filtro por nome ou sinopse. */
function resultadoDaBusca(filmes, termo, req) {
  const total = filmes.length;
  return {
    status: true,
    status_code: 200,
    mensagem: `Encontramos ${total} ${plural(total, "filme", "filmes")} para "${termo}".`,
    termo_pesquisado: termo,
    total,
    filmes: filmes.map((filme) => apresentarFilme(filme, req)),
  };
}

/** Resposta padrão para qualquer erro (sempre com status false). */
function erro(statusCode, mensagem, dica) {
  const corpo = { status: false, status_code: statusCode, mensagem };
  if (dica) corpo.dica = dica;
  return corpo;
}

module.exports = {
  apresentarFilme,
  listaDeFilmes,
  filmeEncontrado,
  resultadoDaBusca,
  erro,
};
