let listaPresentes = [];
let itemSelecionadoId = null;
let categoriaSelecionada = 'Todas';

const modal = document.getElementById('modal');
const nomeInput = document.getElementById('nomeInput');
const itemSelecionadoText = document.getElementById('itemSelecionado');
const confirmarBtn = document.getElementById('confirmarBtn');
const cancelarBtn = document.getElementById('cancelarBtn');
const filtroCategorias = document.getElementById('filtro-categorias');

function carregarPresentes() {
  fetch('/presentes')
    .then(res => res.json())
    .then(data => {
      listaPresentes = data;
      renderizarCategorias();
      renderizarPresentes();
    })
    .catch(err => {
      console.error('Erro ao carregar presentes:', err);
      alert('Falha ao carregar lista de presentes.');
    });
}

function renderizarCategorias() {
  // Obter categorias únicas
  const categoriasUnicas = ['Todas', ...new Set(listaPresentes.map(item => item.categoria))];

  filtroCategorias.innerHTML = '';

  categoriasUnicas.forEach(cat => {
    const botao = document.createElement('button');
    botao.textContent = cat;
    botao.style.margin = '0 5px';
    botao.style.padding = '8px 16px';
    botao.style.border = 'none';
    botao.style.borderRadius = '6px';
    botao.style.cursor = 'pointer';
    botao.style.fontWeight = 'bold';

    if (cat === categoriaSelecionada) {
      botao.style.backgroundColor = '#b74c4c';
      botao.style.color = 'white';
    } else {
      botao.style.backgroundColor = '#eee';
      botao.style.color = '#444';
    }

    botao.onclick = () => {
      categoriaSelecionada = cat;
      renderizarCategorias();
      renderizarPresentes();
    };

    filtroCategorias.appendChild(botao);
  });
}

function renderizarPresentes() {
  const container = document.getElementById('presentes');
  container.innerHTML = '';

  // Filtrar itens pela categoria selecionada
  const presentesFiltrados = categoriaSelecionada === 'Todas'
    ? listaPresentes
    : listaPresentes.filter(item => item.categoria === categoriaSelecionada);

  if (presentesFiltrados.length === 0) {
    container.textContent = 'Nenhum presente nesta categoria.';
    return;
  }

  presentesFiltrados.forEach(item => {
    const divItem = document.createElement('div');
    divItem.className = 'item' + (item.reservado ? ' reservado' : '');

    const span = document.createElement('span');
    span.innerHTML = item.reservado
      ? `<strong>${item.nome}</strong> - Reservado por: <em>${item.quemReservou || 'Desconhecido'}</em>`
      : `<strong>${item.nome}</strong>`;

    const botao = document.createElement('button');
    botao.textContent = item.reservado ? 'Reservado' : 'Reservar';
    botao.disabled = item.reservado;
    botao.onclick = () => abrirModal(item);

    divItem.appendChild(span);
    divItem.appendChild(botao);
    container.appendChild(divItem);
  });
}

function abrirModal(item) {
  itemSelecionadoId = item.id;
  itemSelecionadoText.textContent = item.nome;
  nomeInput.value = '';
  modal.style.display = 'block';
  nomeInput.focus();
}

function fecharModal() {
  modal.style.display = 'none';
  itemSelecionadoId = null;
}

window.onclick = function(event) {
  if (event.target === modal) {
    fecharModal();
  }
}

confirmarBtn.onclick = () => {
  const nome = nomeInput.value.trim();
  if (!nome) {
    alert('Por favor, digite seu nome.');
    nomeInput.focus();
    return;
  }
  if (!itemSelecionadoId) return;

  confirmarBtn.disabled = true;

  fetch('/reservar', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nome, itemId: itemSelecionadoId })
  })
    .then(res => res.json())
    .then(data => {
      confirmarBtn.disabled = false;
      if (data.success) {
        fecharModal();
        carregarPresentes();
      } else {
        alert(data.message || 'Erro: já reservado ou falha');
      }
    })
    .catch(err => {
      confirmarBtn.disabled = false;
      console.error('Erro ao reservar:', err);
      alert('Erro ao enviar a reserva. Tente novamente.');
    });
};

cancelarBtn.onclick = fecharModal;

carregarPresentes();
