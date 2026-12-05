"use strict";

/**
 * Vitrine da UniFECAF Flix.
 * Consome os três endpoints da API e monta os cards com createElement/appendChild.
 * Todo texto vindo do banco entra na página com textContent (nunca innerHTML).
 */
const API = "/v1/controle-filmes";

const els = {
  formBusca: document.getElementById("form-busca"),
  campoBusca: document.getElementById("campo-busca"),
  resumo: document.getElementById("resumo"),
  grade: document.getElementById("grade"),
  limpar: document.getElementById("limpar-busca"),
  dialogo: document.getElementById("detalhes"),
  detalhesCapa: document.getElementById("detalhes-capa"),
  detalhesInfo: document.getElementById("detalhes-info"),
  fechar: document.getElementById("fechar-detalhes"),
};

let controladorDaBusca = null; // permite cancelar a busca anterior
let temporizador = null;       // espera o usuário parar de digitar

/* ---------- Funções de apoio ---------- */
function criar(tag, { classe, texto, atributos } = {}, filhos = []) {
  const elemento = document.createElement(tag);
  if (classe) elemento.className = classe;
  if (texto !== undefined) elemento.textContent = texto;
  if (atributos) {
    Object.entries(atributos).forEach(([nome, valor]) => elemento.setAttribute(nome, valor));
  }
  filhos.forEach((filho) => elemento.appendChild(filho));
  return elemento;
}

const formatadorDeReais = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

function formatarDuracao(minutos) {
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  return horas > 0 ? `${horas}h ${String(resto).padStart(2, "0")}min` : `${resto}min`;
}

function formatarData(textoIso) {
  const [ano, mes, dia] = textoIso.split("-").map(Number);
  return new Date(ano, mes - 1, dia).toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

async function lerJson(resposta) {
  try {
    return await resposta.json();
  } catch (erro) {
    return null;
  }
}

/* ---------- Estados da tela ---------- */
function mostrarMensagem(titulo, texto, textoDoBotao, aoClicar) {
  const filhos = [criar("h3", { texto: titulo }), criar("p", { texto })];
  if (textoDoBotao) {
    const botao = criar("button", { classe: "botao", texto: textoDoBotao, atributos: { type: "button" } });
    botao.addEventListener("click", aoClicar);
    filhos.push(botao);
  }
  els.grade.replaceChildren(criar("li", { classe: "estado" }, filhos));
}

function mostrarCarregando() {
  els.resumo.textContent = "Procurando nas prateleiras...";
}

/* ---------- Cards ---------- */
function criarCard(filme) {
  const ano = filme.data_lancamento.slice(0, 4);

  const imagem = criar("img", {
    classe: "poster",
    atributos: {
      src: filme.foto_capa || "",
      alt: `Capa do filme ${filme.nome}`,
      width: "300",
      height: "450",
      loading: "lazy",
    },
  });

  const botao = criar(
    "button",
    { classe: "card", atributos: { type: "button" } },
    [
      imagem,
      criar("span", { classe: "card-titulo", texto: filme.nome }),
      criar("span", { classe: "card-meta" }, [
        criar("span", { texto: ano }),
        criar("span", { texto: formatarDuracao(filme.duracao_em_minutos) }),
      ]),
      criar("span", { classe: "card-preco", texto: formatadorDeReais.format(filme.valor_unitario) }),
    ]
  );

  botao.addEventListener("click", () => abrirDetalhes(filme.id));
  return criar("li", {}, [botao]);
}

function mostrarFilmes(dados) {
  els.resumo.textContent = dados.mensagem;
  const fragmento = document.createDocumentFragment();
  dados.filmes.forEach((filme) => fragmento.appendChild(criarCard(filme)));
  els.grade.replaceChildren(fragmento);
}

/* ---------- Busca (endpoints 1 e 3) ---------- */
async function carregar(termo) {
  if (controladorDaBusca) controladorDaBusca.abort();
  controladorDaBusca = new AbortController();

  const url = termo ? `${API}/filtro/filme?nome=${encodeURIComponent(termo)}` : `${API}/filme`;
  els.limpar.hidden = !termo;
  mostrarCarregando();

  try {
    const resposta = await fetch(url, { signal: controladorDaBusca.signal });
    const dados = await lerJson(resposta);

    if (resposta.ok && dados) {
      mostrarFilmes(dados);
    } else if (resposta.status === 404 && dados) {
      els.resumo.textContent = "Nenhum filme por aqui.";
      mostrarMensagem(
        "Nenhum filme encontrado",
        `${dados.mensagem} ${dados.dica || ""}`.trim(),
        "Ver todos os filmes",
        limparBusca
      );
    } else {
      els.resumo.textContent = "Não conseguimos carregar o acervo.";
      mostrarMensagem(
        "Algo não saiu como esperado",
        dados ? `${dados.mensagem} ${dados.dica || ""}`.trim() : "A resposta da API veio em um formato inesperado.",
        "Tentar de novo",
        () => carregar(termo)
      );
    }
  } catch (erro) {
    if (erro.name === "AbortError") return;
    els.resumo.textContent = "Não conseguimos falar com a API.";
    mostrarMensagem(
      "Parece que a API está fora do ar",
      "Confira se o servidor está rodando (npm start) e se o MySQL está ligado.",
      "Tentar de novo",
      () => carregar(termo)
    );
  }
}

function limparBusca() {
  els.campoBusca.value = "";
  carregar("");
  els.campoBusca.focus();
}

els.formBusca.addEventListener("submit", (evento) => {
  evento.preventDefault();
  clearTimeout(temporizador);
  carregar(els.campoBusca.value.trim());
});

els.campoBusca.addEventListener("input", () => {
  clearTimeout(temporizador);
  temporizador = setTimeout(() => carregar(els.campoBusca.value.trim()), 350);
});

els.limpar.addEventListener("click", limparBusca);

/* ---------- Detalhes de um filme (endpoint 2) ---------- */
async function abrirDetalhes(id) {
  els.detalhesCapa.replaceChildren();
  els.detalhesInfo.replaceChildren(criar("p", { texto: "Carregando os detalhes..." }));
  els.dialogo.showModal();

  try {
    const resposta = await fetch(`${API}/filme/${id}`);
    const dados = await lerJson(resposta);

    if (!resposta.ok || !dados) {
      throw new Error(dados ? dados.mensagem : "Resposta inesperada da API.");
    }
    montarDetalhes(dados.filme);
  } catch (erro) {
    els.detalhesInfo.replaceChildren(
      criar("h2", { texto: "Não deu para abrir este filme" }),
      criar("p", { texto: erro.message || "Tente novamente em instantes." })
    );
  }
}

function montarDetalhes(filme) {
  els.detalhesCapa.replaceChildren(
    criar("img", {
      atributos: {
        src: filme.foto_capa || "",
        alt: `Capa do filme ${filme.nome}`,
        width: "300",
        height: "450",
      },
    })
  );

  const ficha = criar("dl", { classe: "ficha" });
  const linhas = [
    ["Duração", formatarDuracao(filme.duracao_em_minutos)],
    ["Lançamento", formatarData(filme.data_lancamento)],
  ];
  if (filme.data_relancamento) linhas.push(["Relançamento", formatarData(filme.data_relancamento)]);

  linhas.forEach(([rotulo, valor]) => {
    ficha.appendChild(criar("dt", { texto: rotulo }));
    ficha.appendChild(criar("dd", { texto: valor }));
  });

  els.detalhesInfo.replaceChildren(
    criar("h2", { texto: filme.nome, atributos: { id: "detalhes-titulo" } }),
    criar("p", { texto: filme.sinopse }),
    ficha,
    criar("p", { classe: "preco-destaque", texto: formatadorDeReais.format(filme.valor_unitario) })
  );
}

els.fechar.addEventListener("click", () => els.dialogo.close());
els.dialogo.addEventListener("click", (evento) => {
  if (evento.target === els.dialogo) els.dialogo.close(); // clique fora da janela
});

/* ---------- Início ---------- */
carregar("");
