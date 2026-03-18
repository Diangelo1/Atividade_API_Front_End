// URL base da API com idioma em português
const API_URL =
  'https://db.ygoprodeck.com/api/v7/cardinfo.php?language=pt';

// Array que guarda todas as cartas carregadas
let todasCartas = [];

// Controle de paginação
let offset = 0;
const limit = 20;

// Controle de estado da aplicação
// padrao = lista inicial
// busca = quando usuário pesquisa
// archetype = quando filtra por arquétipo
let modoAtual = "padrao";

// ===============================
// FUNÇÃO PRINCIPAL (carregar cartas iniciais)
// ===============================
async function carregarCartas() {

  const status = document.getElementById('status');
  status.innerText = "Carregando cartas...";

  try {

    // Requisição com paginação
    const res = await fetch(
      `${API_URL}&num=${limit}&offset=${offset}`
    );

    const dados = await res.json();

    // Evita erro caso não venha dados
    if (!dados.data) return;

    // Junta as cartas novas com as antigas
    todasCartas = [...todasCartas, ...dados.data];

    // Renderiza na tela
    renderizarLista(todasCartas);

    // Define modo padrão
    modoAtual = "padrao";

  } catch (erro) {

    console.error(erro);
    status.innerText = "Erro ao carregar cartas.";

  } finally {

    status.innerText = "";

  }
}

// ===============================
// RENDERIZA LISTA DE CARTAS
// ===============================
function renderizarLista(cartas) {

  const lista = document.getElementById('list');
  lista.innerHTML = "";

  // Caso não tenha cartas
  if (!cartas || cartas.length === 0) {
    lista.innerHTML = "<h2>Nenhuma carta encontrada</h2>";
    return;
  }

  cartas.forEach(carta => {

    const div = document.createElement('div');
    div.className = "card";

    // Exibe apenas a imagem da carta
    div.innerHTML = `
      <img src="${carta.card_images[0].image_url}">
    `;

    // Evento de clique para abrir detalhes
    div.onclick = () => mostrarDetalhe(carta);

    lista.appendChild(div);

  });
}

// ===============================
// MOSTRAR DETALHES (MODAL)
// ===============================
function mostrarDetalhe(carta) {

  // Abre o modal
  document.getElementById('modal').style.display = "flex";

  // Preenche informações da carta
  document.getElementById('modalName').innerText = carta.name;

  document.getElementById('modalImg').src =
    carta.card_images[0].image_url;

  document.getElementById('modalType').innerHTML =
    "<b>Tipo:</b> " + carta.type;

  document.getElementById('modalAttr').innerHTML =
    "<b>Atributo:</b> " + (carta.attribute || '-');

  document.getElementById('modalAtk').innerHTML =
    "<b>ATK:</b> " + (carta.atk || '-');

  document.getElementById('modalDef').innerHTML =
    "<b>DEF:</b> " + (carta.def || '-');

  // Descrição já vem traduzida pela API
  document.getElementById('modalDesc').innerText =
    carta.desc;
}

// Fechar modal
document.getElementById('closeModal').onclick = () => {
  document.getElementById('modal').style.display = "none";
};

// ===============================
// BUSCA POR NOME
// ===============================
const campoBusca = document.getElementById('search');

campoBusca.addEventListener('input', async function () {

  const texto = campoBusca.value.trim();

  // Se apagar busca, volta para lista original
  if (texto.length < 3) {
    renderizarLista(todasCartas);
    return;
  }

  // Define modo busca
  modoAtual = "busca";
  todasCartas = [];
  offset = 0;

  const status = document.getElementById('status');
  status.innerText = "Buscando...";

  try {

    // Busca por nome (fname)
    const res = await fetch(
      `${API_URL}&fname=${texto}`
    );

    const dados = await res.json();

    // Caso não encontre nada
    if (!dados.data) {
      renderizarLista([]);
      return;
    }

    renderizarLista(dados.data);

  } catch (erro) {

    console.error(erro);
    renderizarLista([]);

  } finally {

    status.innerText = "";

  }
});

// ===============================
// CARREGAR LISTA DE ARCHETYPES
// ===============================
async function carregarArchetypes() {

  const select = document.getElementById('archetype');

  try {

    const res = await fetch(
      'https://db.ygoprodeck.com/api/v7/archetypes.php'
    );

    const dados = await res.json();

    // Preenche o dropdown
    dados.forEach(arq => {

      const option = document.createElement('option');
      option.value = arq.archetype_name;
      option.textContent = arq.archetype_name;

      select.appendChild(option);

    });

  } catch (erro) {

    console.error("Erro ao carregar archetypes", erro);

  }
}

// ===============================
// FILTRO POR ARCHETYPE
// ===============================
document.getElementById('archetype')
  .addEventListener('change', async function () {

    const valor = this.value;

    // Se limpar filtro, volta lista padrão
    if (valor === "") {
      renderizarLista(todasCartas);
      return;
    }

    modoAtual = "archetype";
    todasCartas = [];
    offset = 0;

    const status = document.getElementById('status');
    status.innerText = "Carregando arquétipo...";

    try {

      const res = await fetch(
        `${API_URL}&archetype=${encodeURIComponent(valor)}`
      );

      const dados = await res.json();

      if (!dados.data) {
        renderizarLista([]);
        return;
      }

      renderizarLista(dados.data.slice(0, 20));

    } catch (erro) {

      console.error(erro);
      renderizarLista([]);

    } finally {

      status.innerText = "";

    }
});

// ===============================
// BOTÃO "CARREGAR MAIS"
// ===============================
document.getElementById('loadMore')
  .addEventListener('click', () => {

    // Só funciona no modo padrão
    if (modoAtual !== "padrao") return;

    offset += limit;
    carregarCartas();

});

// Inicialização do sistema
carregarCartas();
carregarArchetypes();