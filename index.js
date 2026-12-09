// Seletores principais
const titulo = document.getElementById("titulo");
const descricao = document.getElementById("descricao");
const observacao = document.getElementById("observacao");
const prioridade = document.getElementById("prioridade");
const statusProgresso = document.getElementById("statusProgresso");
const lista = document.getElementById("lista");
const overlay = document.getElementById("overlay");
const criarTarefa = document.getElementById("criarTarefa");
const busca = document.getElementById("busca");
const modalAcao = document.getElementById("modalAcao");
const modalAparencia = document.getElementById("modalAparencia");
const modalConfirmarExclusao = document.getElementById("modalConfirmarExclusao");
const mensagemExclusao = document.getElementById("mensagemExclusao");
const mensagemObservacao = document.getElementById("mensagemObservacao");
const ordenarPor = document.getElementById("ordenarPor");
const filtrarPrioridade = document.getElementById("filtrarPrioridade");
const filtrarStatus = document.getElementById("filtrarStatus");
const modalDetalhes = document.getElementById("modalDetalhes");

let tarefaAtual = null;
let idTarefaParaExcluir = null;
let tarefaDetalheId = null;
let acoesEdicao = [];
let checklistEdicao = [];

// ===================================
// INICIALIZAÇÃO DA APLICAÇÃO
// ===================================
document.addEventListener("DOMContentLoaded", () => {
  carregarPreferenciaAparencia();
  carregarLayout();
  inicializarDropdownsCustomizados();
  buscarTarefas();
});

// ===================================
// SISTEMA DE DROPDOWNS CUSTOMIZADOS
// ===================================
function inicializarDropdownsCustomizados() {
  document.querySelectorAll('.dropdown-custom').forEach(dropdown => {
    const trigger = dropdown.querySelector('.dropdown-trigger');
    const items = dropdown.querySelectorAll('.dropdown-item');
    const selectOriginal = dropdown.parentElement ? dropdown.parentElement.querySelector('select') : null;

    if (dropdown.dataset.initialized === "true") return;
    dropdown.dataset.initialized = "true";

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      document.querySelectorAll('.dropdown-custom').forEach(d => {
        if (d !== dropdown) d.classList.remove('ativo');
      });
      dropdown.classList.toggle('ativo');
    });

    items.forEach(item => {
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        const value = item.getAttribute('data-value');
        const text = item.innerText;

        const labelSpan = trigger.querySelector('span');
        if (labelSpan) labelSpan.innerText = text;
        
        items.forEach(i => i.classList.remove('ativo'));
        item.classList.add('ativo');

        if (selectOriginal) {
          selectOriginal.value = value;
          // Executa busca apenas para os filtros do cabeçalho
          if (selectOriginal.id === "ordenarPor" || selectOriginal.id === "filtrarPrioridade" || selectOriginal.id === "filtrarStatus") {
            buscarTarefas();
          }
        }

        dropdown.classList.remove('ativo');
      });
    });
  });

  // Fecha todos os dropdowns ao clicar fora
  document.addEventListener('click', () => {
    document.querySelectorAll('.dropdown-custom').forEach(d => d.classList.remove('ativo'));
  });
}

function resetFormCriarTarefa() {
  const formCriar = document.querySelector("#criarTarefa form");
  if (formCriar) formCriar.reset();

  // Reseta visualmente o texto do gatilho dos dropdowns no modal
  const prioTrigger = document.querySelector("#criarTarefa #prioridade + .dropdown-custom .dropdown-trigger span");
  if (prioTrigger) prioTrigger.innerText = "Média";

  const statusTrigger = document.querySelector("#criarTarefa #statusProgresso + .dropdown-custom .dropdown-trigger span");
  if (statusTrigger) statusTrigger.innerText = "⌬ Pendente";

  // Reseta classes ativas das opções no modal
  document.querySelectorAll("#criarTarefa .dropdown-item").forEach(item => {
    const val = item.getAttribute("data-value");
    if (val === "media" || val === "pendente") {
      item.classList.add("ativo");
    } else {
      item.classList.remove("ativo");
    }
  });
}

// ===================================
// GERENCIAMENTO DE MODAIS E OVERLAY
// ===================================
function abrirModal() {
  fecharTodosModais();
  document.body.style.overflow = "hidden";
  overlay.classList.add("active");
  criarTarefa.classList.add("active");
}

function fecharModal() {
  document.body.style.overflow = ""; 
  overlay.classList.remove("active");
  document.querySelectorAll('.modal').forEach(modal => modal.classList.remove('active'));
}

function abrirModalAcao(id) {
  fecharTodosModais();
  tarefaAtual = id;
  overlay.classList.add("active");
  modalAcao.classList.add("active");
}

function fecharModalAcao() {
  fecharTodosModais();
}

function abrirModalAparencia() {
  fecharTodosModais();
  overlay.classList.add("active");
  modalAparencia.classList.add("active");
}

function fecharModalAparencia() {
  fecharTodosModais();
}

function solicitarExclusaoTarefa(id) {
  fecharTodosModais();
  idTarefaParaExcluir = id;
  overlay.classList.add("active");
  if (modalConfirmarExclusao) modalConfirmarExclusao.classList.add("active");
}

function fecharModalExclusao() {
  fecharTodosModais();
}

function fecharTodosModais() {
  overlay.classList.remove("active");
  document.querySelectorAll('.modal').forEach(modal => modal.classList.remove('active'));
  document.querySelectorAll('.dropdown-custom').forEach(d => d.classList.remove('ativo'));

  const textoAcaoInput = document.getElementById("textoAcao");
  if (textoAcaoInput) textoAcaoInput.value = "";

  idTarefaParaExcluir = null;
  tarefaDetalheId = null;
  acoesEdicao = [];
  checklistEdicao = [];
}

if (overlay) {
  overlay.addEventListener("click", fecharTodosModais);
}

// ===================================
// SISTEMA DE APARÊNCIA E PAPEL DE PAREDE
// ===================================
function alterarModo(modo) {
  if (modo === "escuro") {
    document.body.classList.add("dark-theme");
  } else {
    document.body.classList.remove("dark-theme");
  }
  salvarPreferenciaAparencia();
}

function alterarCor(primaria, hover, textMuted) {
  document.documentElement.style.setProperty('--primary-color', primaria);
  document.documentElement.style.setProperty('--primary-hover', hover);
  if (textMuted) {
    document.documentElement.style.setProperty('--text-muted', textMuted);
  }
  salvarPreferenciaAparencia();
}

function uploadPapelParede(event) {
  const file = event.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function(e) {
      const base64Image = e.target.result;
      document.documentElement.style.setProperty('--bg-image', `url('${base64Image}')`);
      const bgUrlInput = document.getElementById("bgUrl");
      if (bgUrlInput) bgUrlInput.value = "";
      salvarPreferenciaAparencia();
    };
    reader.readAsDataURL(file);
  }
}

function aplicarPapelParede() {
  const bgUrlInput = document.getElementById("bgUrl");
  const bgFileInput = document.getElementById("bgFile");
  const url = bgUrlInput ? bgUrlInput.value.trim() : "";

  if (url) {
    document.documentElement.style.setProperty('--bg-image', `url('${url}')`);
    if (bgFileInput) bgFileInput.value = "";
    salvarPreferenciaAparencia();
  }
}

function removerPapelParede() {
  document.documentElement.style.setProperty('--bg-image', 'none');
  const bgUrlInput = document.getElementById("bgUrl");
  const bgFileInput = document.getElementById("bgFile");
  if (bgUrlInput) bgUrlInput.value = "";
  if (bgFileInput) bgFileInput.value = "";
  salvarPreferenciaAparencia();
}

function salvarPreferenciaAparencia() {
  const styles = getComputedStyle(document.documentElement);

  const aparencia = {
    escuro: document.body.classList.contains("dark-theme"),
    primaria: styles.getPropertyValue('--primary-color').trim(),
    hover: styles.getPropertyValue('--primary-hover').trim(),
    textMuted: styles.getPropertyValue('--text-muted').trim(),
    bgImage: styles.getPropertyValue('--bg-image').trim()
  };

  localStorage.setItem("aparencia_wel_todo", JSON.stringify(aparencia));
}

function carregarPreferenciaAparencia() {
  const aparencia = JSON.parse(localStorage.getItem("aparencia_wel_todo"));
  if (!aparencia) return;

  if (aparencia.escuro) {
    document.body.classList.add("dark-theme");
  }

  if (aparencia.primaria) {
    document.documentElement.style.setProperty('--primary-color', aparencia.primaria);
  }

  if (aparencia.hover) {
    document.documentElement.style.setProperty('--primary-hover', aparencia.hover);
  }

  if (aparencia.textMuted) {
    document.documentElement.style.setProperty('--text-muted', aparencia.textMuted);
  }

  if (aparencia.bgImage && aparencia.bgImage !== 'none') {
    document.documentElement.style.setProperty('--bg-image', aparencia.bgImage);
    
    if (!aparencia.bgImage.startsWith("url('data:")) {
      const urlLimpa = aparencia.bgImage.replace(/^url\(['"]?/, '').replace(/['"]?\)$/, '');
      const inputBg = document.getElementById("bgUrl");
      if (inputBg) inputBg.value = urlLimpa;
    }
  }
}

// ===================================
// MENU LATERAL (ABRIR / FECHAR)
// ===================================
const menuLateral = document.getElementById("menuLateral");
const menuOverlay = document.getElementById("menuOverlay");
const menuBtn = document.getElementById("menuBtn");

function abrirMenuLateral() {
  menuLateral.classList.add("active");
  menuOverlay.classList.add("active");
  menuLateral.setAttribute("aria-hidden", "false");
  menuBtn.setAttribute("aria-expanded", "true");
}

function fecharMenuLateral() {
  menuLateral.classList.remove("active");
  menuOverlay.classList.remove("active");
  menuLateral.setAttribute("aria-hidden", "true");
  menuBtn.setAttribute("aria-expanded", "false");
  document.querySelectorAll("#menuLateral .dropdown-custom").forEach(d => d.classList.remove("ativo"));
}

function alternarMenuLateral() {
  if (menuLateral.classList.contains("active")) {
    fecharMenuLateral();
  } else {
    abrirMenuLateral();
  }
}

// Esc fecha o menu lateral
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuLateral.classList.contains("active")) {
    fecharMenuLateral();
  }
});

// ===================================
// LAYOUT DOS CARDS (S / M / L)
// ===================================
// S = só o essencial | M = + status, data, descrição resumida e progresso do checklist
// L = tudo (descrição completa, observação, ações, barra de progresso)
const CHAVE_LAYOUT = "layout_wel_todo";
const LAYOUTS_VALIDOS = ["s", "m", "l"];

function definirLayout(tamanho, salvar = true) {
  if (!LAYOUTS_VALIDOS.includes(tamanho)) tamanho = "m";

  lista.classList.remove(...LAYOUTS_VALIDOS.map(l => `layout-${l}`));
  lista.classList.add(`layout-${tamanho}`);

  document.querySelectorAll(".layout-btn").forEach(btn => {
    const ativo = btn.dataset.layout === tamanho;
    btn.classList.toggle("ativo", ativo);
    btn.setAttribute("aria-pressed", ativo ? "true" : "false");
  });

  if (salvar) localStorage.setItem(CHAVE_LAYOUT, tamanho);
}

function carregarLayout() {
  definirLayout(localStorage.getItem(CHAVE_LAYOUT) || "m", false);
}

// ===================================
// LÓGICA DAS TAREFAS
// ===================================
function buscarTarefas() {
  let tarefas = JSON.parse(localStorage.getItem("tarefas")) || [];

  // 1. Filtro por Busca de Texto
  const termo = busca ? busca.value.toLowerCase().trim() : "";
  if (termo) {
    tarefas = tarefas.filter(t => 
      t.titulo.toLowerCase().includes(termo) || 
      t.descricao.toLowerCase().includes(termo)
    );
  }

  // 2. Filtro por Prioridade
  const prioFiltro = filtrarPrioridade ? filtrarPrioridade.value : "todas";
  if (prioFiltro !== "todas") {
    tarefas = tarefas.filter(t => t.prioridade === prioFiltro);
  }

  // 3. Filtro por Status e Conclusão
  const statusFiltro = filtrarStatus ? filtrarStatus.value : "todos";

  if (statusFiltro === "pendente") {
    tarefas = tarefas.filter(t => !t.concluida && (t.statusProgresso || "pendente") === "pendente");
  } else if (statusFiltro === "em_andamento") {
    tarefas = tarefas.filter(t => !t.concluida && t.statusProgresso === "em_andamento");
  } else if (statusFiltro === "concluida") {
    tarefas = tarefas.filter(t => t.concluida);
  }

  // 4. Ordenação
  const criterio = ordenarPor ? ordenarPor.value : "data_desc";
  const pesosPrioridade = { alta: 3, media: 2, baixa: 1 };

  tarefas.sort((a, b) => {
    if (a.fixada !== b.fixada) {
      return a.fixada ? -1 : 1;
    }

    switch (criterio) {
      case "prioridade":
        return pesosPrioridade[b.prioridade] - pesosPrioridade[a.prioridade];

      case "data_asc":
        return new Date(a.criadaEm) - new Date(b.criadaEm);

      case "data_desc":
        return new Date(b.criadaEm) - new Date(a.criadaEm);

      case "titulo":
        return a.titulo.localeCompare(b.titulo, "pt-BR", { sensitivity: "base" });

      default:
        return 0;
    }
  });

  inserirTarefas(tarefas);
}

function formatarData(isoString) {
  if (!isoString) return "";
  const data = new Date(isoString);
  return data.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function inserirTarefas(tarefas) {
  lista.innerHTML = "";

  if (tarefas.length === 0) {
    lista.innerHTML = "<p style='color: var(--text-muted);'>Nenhuma tarefa encontrada.</p>";
    return;
  }

  tarefas.forEach(tarefa => {
    const li = document.createElement("li");
    const stProgresso = tarefa.statusProgresso || "pendente";

    if (tarefa.concluida) li.classList.add("concluida");
    if (tarefa.fixada) li.classList.add("fixada");

    const rotuloStatus = stProgresso === "em_andamento" ? "ꆜ Em andamento" : "⌬ Pendente";

    // Resumo do checklist (os itens em si só aparecem no modal expandido)
    const checklist = tarefa.checklist || [];
    const totalItens = checklist.length;
    const itensFeitos = checklist.filter(item => item.feito).length;
    const percentual = totalItens ? Math.round((itensFeitos / totalItens) * 100) : 0;

    const resumoChecklist = totalItens ? `
      <div class="checklist-resumo info-m">
        <div class="checklist-linha-resumo">
          <box-icon name="list-check" size="xs" class="checklist-icone"></box-icon>
          <span>${itensFeitos}/${totalItens} itens</span>
        </div>
        <div class="barra-progresso info-l">
          <div class="barra-progresso-preenchimento" style="width: ${percentual}%;"></div>
        </div>
        <div class="checklist-card info-l">
          ${checklist.map(item => `
            <div class="checkbox-container checklist-card-item ${item.feito ? "feito" : ""}">
              <input
                type="checkbox"
                ${item.feito ? "checked" : ""}
                onchange="alternarItemChecklist(${tarefa.id}, ${item.id}, this.checked)"
              >
              <span>${escaparHtml(item.texto)}</span>
            </div>
          `).join("")}
        </div>
      </div>
    ` : "";

    // Classes info-m / info-l: visíveis só nos layouts M e L (ver CSS)
    li.innerHTML = `
      <div class="card-header">
        <h5>${tarefa.titulo}</h5>
        <div class="card-actions-top">
          <box-icon 
            name="expand-alt" 
            class="expand-btn" 
            onclick="abrirModalDetalhes(${tarefa.id})"
            title="Expandir e editar">
          </box-icon>
          <box-icon 
            name="pin" 
            type="${tarefa.fixada ? 'solid' : 'regular'}"
            class="pin-btn ${tarefa.fixada ? 'active' : ''}" 
            onclick="alternarFixar(${tarefa.id})"
            title="${tarefa.fixada ? 'Desafixar' : 'Fixar no topo'}">
          </box-icon>
          <box-icon 
            name="trash-alt" 
            class="trash-btn" 
            onclick="solicitarExclusaoTarefa(${tarefa.id})"
            title="Excluir tarefa">
          </box-icon>
        </div>
      </div>

      <div class="badge-container">
        <!-- DROPDOWN DE PRIORIDADE EDITÁVEL NO CARD -->
        <div class="dropdown-custom dropdown-badge badge-${tarefa.prioridade}">
          <div class="dropdown-trigger">
            <span>${tarefa.prioridade}</span>
            <span class="seta">▼</span>
          </div>
          <div class="dropdown-menu">
            <div 
              class="dropdown-item ${tarefa.prioridade === 'baixa' ? 'ativo' : ''}" 
              data-value="baixa"
              onclick="alterarPrioridade(${tarefa.id}, 'baixa')"
            >
              Baixa
            </div>
            <div 
              class="dropdown-item ${tarefa.prioridade === 'media' ? 'ativo' : ''}" 
              data-value="media"
              onclick="alterarPrioridade(${tarefa.id}, 'media')"
            >
              Média
            </div>
            <div 
              class="dropdown-item ${tarefa.prioridade === 'alta' ? 'ativo' : ''}" 
              data-value="alta"
              onclick="alterarPrioridade(${tarefa.id}, 'alta')"
            >
              Alta
            </div>
          </div>
        </div>

        <span class="data-registro info-m">Criado: ${formatarData(tarefa.criadaEm)}</span>
        ${tarefa.atualizadaEm ? `<span class="data-registro info-l">Atualizado: ${formatarData(tarefa.atualizadaEm)}</span>` : ""}
      </div>

      <!-- DROPDOWN CUSTOMIZADO DE STATUS DE PROGRESSO -->
      <div class="status-select-container info-m ${tarefa.concluida ? 'status-concluida' : ''}">
        <div class="dropdown-custom dropdown-card">
          <div class="dropdown-trigger">
            <span>${rotuloStatus}</span>
            <span class="seta">▼</span>
          </div>
          <div class="dropdown-menu">
            <div 
              class="dropdown-item ${stProgresso === 'pendente' ? 'ativo' : ''}" 
              data-value="pendente"
              onclick="alterarStatusProgresso(${tarefa.id}, 'pendente')"
            >
              ⌬ Pendente
            </div>
            <div 
              class="dropdown-item ${stProgresso === 'em_andamento' ? 'ativo' : ''}" 
              data-value="em_andamento"
              onclick="alterarStatusProgresso(${tarefa.id}, 'em_andamento')"
            >
              ꆜ Em andamento
            </div>
          </div>
        </div>
      </div>

      <div class="checkbox-container">
        <input
          type="checkbox"
          ${tarefa.concluida ? "checked" : ""}
          onchange="alterarStatus(${tarefa.id}, this.checked)"
        >
        <span>Concluída</span>
      </div>

      ${resumoChecklist}

      <div class="bloco-card info-m">
        <h5 style="font-size: 13px; color: var(--text-muted);">Descrição</h5>
        <p class="desc">${tarefa.descricao}</p>
      </div>

      <div class="bloco-card info-l">
        <hr>

        <h5 style="font-size: 13px; color: var(--text-muted);">Observação:</h5>
        <input
          class="obs-input"
          id="obs-${tarefa.id}"
          type="text"
          value="${tarefa.observacao || ""}"
        >
        <button
          class="salvar-btn"
          onclick="salvarObservacao(${tarefa.id})">
          Salvar observação
        </button>

        <hr>

        <h5 style="font-size: 13px; color: var(--text-muted);">Ações realizadas:</h5>
        <section class="acoes">
          ${(tarefa.acoes || []).map(acao => `
            <div class="acao-item">
              <span>• ${acao.texto}</span>
              <box-icon
                class="trash-btn"
                name="trash-alt"
                style="width:16px; height:16px;"
                onclick="removerAcao(${tarefa.id}, ${acao.id})">
              </box-icon>
            </div>
          `).join("")}
        </section>

        <button
          class="salvar-btn"
          onclick="abrirModalAcao(${tarefa.id})">
          + Nova ação
        </button>
      </div>
    `;

    lista.appendChild(li);
  });

  inicializarDropdownsCustomizados();
}

// ===================================
// NOTIFICAÇÕES (TOAST)
// ===================================
function confirmarExclusaoTarefa() {
  if (idTarefaParaExcluir !== null) {
    deletarTarefa(idTarefaParaExcluir);
    fecharModalExclusao();
    exibirMensagemExclusao("Tarefa excluída com sucesso!");
  }
}

function exibirMensagemExclusao(texto) {
  if (!mensagemExclusao) return;
  mensagemExclusao.innerText = texto;
  mensagemExclusao.style.display = "block";

  setTimeout(() => {
    mensagemExclusao.style.display = "none";
  }, 3000);
}

function exibirMensagemObservacao(texto) {
  if (!mensagemObservacao) return;
  mensagemObservacao.innerText = texto;
  mensagemObservacao.style.display = "block";

  setTimeout(() => {
    mensagemObservacao.style.display = "none";
  }, 3000);
}

// ===================================
// AÇÕES E MUTAÇÕES DE TAREFAS
// ===================================
function novaTarefa(event) {
  event.preventDefault();

  const tarefas = JSON.parse(localStorage.getItem("tarefas")) || [];

  const nova = {
    id: Date.now(),
    titulo: titulo.value.trim(),
    prioridade: prioridade.value,
    statusProgresso: statusProgresso.value,
    descricao: descricao.value.trim(),
    observacao: observacao ? observacao.value.trim() : "",
    concluida: false,
    fixada: false,
    criadaEm: new Date().toISOString(),
    acoes: []
  };

  if (nova.titulo && nova.descricao) {
    tarefas.push(nova);
    localStorage.setItem("tarefas", JSON.stringify(tarefas));
    resetFormCriarTarefa();
    fecharModal();
    buscarTarefas();
  } else {
    alert("Preencha todos os campos obrigatórios.");
  }
}

function alternarFixar(id) {
  const tarefas = JSON.parse(localStorage.getItem("tarefas")) || [];
  const tarefa = tarefas.find(t => t.id === id);

  if (tarefa) {
    tarefa.fixada = !tarefa.fixada;
    marcarAtualizada(tarefa);
    localStorage.setItem("tarefas", JSON.stringify(tarefas));
    buscarTarefas();
  }
}

function deletarTarefa(id) {
  let tarefas = JSON.parse(localStorage.getItem("tarefas")) || [];
  tarefas = tarefas.filter(t => t.id !== id);
  localStorage.setItem("tarefas", JSON.stringify(tarefas));
  buscarTarefas();
}

function escaparHtml(texto) {
  return String(texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Marca/desmarca um item do checklist direto no card (layout L)
function alternarItemChecklist(tarefaId, itemId, feito) {
  const tarefas = JSON.parse(localStorage.getItem("tarefas")) || [];
  const tarefa = tarefas.find(t => t.id === tarefaId);
  const item = tarefa && (tarefa.checklist || []).find(i => i.id === itemId);

  if (item) {
    item.feito = feito;
    marcarAtualizada(tarefa);
    localStorage.setItem("tarefas", JSON.stringify(tarefas));
    buscarTarefas();
  }
}

function alterarPrioridade(id, novaPrioridade) {
  const tarefas = JSON.parse(localStorage.getItem("tarefas")) || [];
  const tarefa = tarefas.find(t => t.id === id);

  if (tarefa) {
    tarefa.prioridade = novaPrioridade;
    marcarAtualizada(tarefa);
    localStorage.setItem("tarefas", JSON.stringify(tarefas));
    buscarTarefas();
  }
}

function alterarStatusProgresso(id, novoStatus) {
  const tarefas = JSON.parse(localStorage.getItem("tarefas")) || [];
  const tarefa = tarefas.find(t => t.id === id);

  if (tarefa) {
    tarefa.statusProgresso = novoStatus;
    marcarAtualizada(tarefa);
    localStorage.setItem("tarefas", JSON.stringify(tarefas));
    buscarTarefas();
  }
}

function alterarStatus(id, concluida) {
  const tarefas = JSON.parse(localStorage.getItem("tarefas")) || [];
  const tarefa = tarefas.find(t => t.id === id);

  if (tarefa) {
    tarefa.concluida = concluida;
    if (concluida) {
      tarefa.concluidaEm = new Date().toISOString();
    } else {
      delete tarefa.concluidaEm;
    }
    marcarAtualizada(tarefa);
    localStorage.setItem("tarefas", JSON.stringify(tarefas));
    buscarTarefas();
  }
}

function salvarObservacao(id) {
  const tarefas = JSON.parse(localStorage.getItem("tarefas")) || [];
  const tarefa = tarefas.find(t => t.id === id);
  const inputObs = document.getElementById(`obs-${id}`);

  if (tarefa && inputObs) {
    tarefa.observacao = inputObs.value.trim();
    marcarAtualizada(tarefa);
    localStorage.setItem("tarefas", JSON.stringify(tarefas));
    buscarTarefas();
    exibirMensagemObservacao("Observação salva com sucesso!");
  }
}

function salvarNovaAcao(event) {
  event.preventDefault();
  if (!tarefaAtual) return;

  const textoAcaoInput = document.getElementById("textoAcao");
  const texto = textoAcaoInput ? textoAcaoInput.value.trim() : "";

  if (!texto) return;

  const tarefas = JSON.parse(localStorage.getItem("tarefas")) || [];
  const tarefa = tarefas.find(t => t.id === tarefaAtual);

  if (tarefa) {
    if (!tarefa.acoes) tarefa.acoes = [];
    tarefa.acoes.push({
      id: Date.now(),
      texto: texto,
      criadaEm: new Date().toISOString()
    });
    marcarAtualizada(tarefa);
    localStorage.setItem("tarefas", JSON.stringify(tarefas));
    fecharModalAcao();
    buscarTarefas();
  }
}

function removerAcao(tarefaId, acaoId) {
  const tarefas = JSON.parse(localStorage.getItem("tarefas")) || [];
  const tarefa = tarefas.find(t => t.id === tarefaId);

  if (tarefa && tarefa.acoes) {
    tarefa.acoes = tarefa.acoes.filter(a => a.id !== acaoId);
    marcarAtualizada(tarefa);
    localStorage.setItem("tarefas", JSON.stringify(tarefas));
    buscarTarefas();
  }
}

// ===================================
// MODAL DE DETALHES / EDIÇÃO DA TAREFA
// ===================================
function marcarAtualizada(tarefa) {
  tarefa.atualizadaEm = new Date().toISOString();
}

function formatarDataHora(isoString) {
  if (!isoString) return "—";
  const data = new Date(isoString);
  if (isNaN(data)) return "—";

  const parteData = data.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  });
  const parteHora = data.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit"
  });

  return `${parteData} às ${parteHora}`;
}

// Ações antigas não tinham data própria: o id delas era Date.now(), então serve de data de inclusão.
function obterDataAcao(acao) {
  if (acao.criadaEm) return acao.criadaEm;
  const data = new Date(acao.id);
  return isNaN(data) ? null : data.toISOString();
}

function definirDropdown(selectId, valor) {
  const select = document.getElementById(selectId);
  if (!select) return;

  select.value = valor;

  const dropdown = select.parentElement.querySelector(".dropdown-custom");
  if (!dropdown) return;

  dropdown.querySelectorAll(".dropdown-item").forEach(item => {
    const ativo = item.getAttribute("data-value") === valor;
    item.classList.toggle("ativo", ativo);

    if (ativo) {
      const rotulo = dropdown.querySelector(".dropdown-trigger span");
      if (rotulo) rotulo.innerText = item.textContent.trim();
    }
  });
}

function abrirModalDetalhes(id) {
  const tarefas = JSON.parse(localStorage.getItem("tarefas")) || [];
  const tarefa = tarefas.find(t => t.id === id);
  if (!tarefa) return;

  fecharTodosModais();

  tarefaDetalheId = id;
  acoesEdicao = (tarefa.acoes || []).map(acao => ({
    id: acao.id,
    texto: acao.texto,
    criadaEm: obterDataAcao(acao)
  }));

  document.getElementById("infoCriadaEm").innerText = formatarDataHora(tarefa.criadaEm);
  document.getElementById("infoAtualizadaEm").innerText = tarefa.atualizadaEm
    ? formatarDataHora(tarefa.atualizadaEm)
    : "Sem alterações";
  document.getElementById("infoConcluidaEm").innerText = tarefa.concluida
    ? (tarefa.concluidaEm ? formatarDataHora(tarefa.concluidaEm) : "Não registrado")
    : "—";
  document.getElementById("infoFixada").innerText = tarefa.fixada ? "Sim" : "Não";

  document.getElementById("editTitulo").value = tarefa.titulo;
  definirDropdown("editPrioridade", tarefa.prioridade);
  definirDropdown("editStatus", tarefa.statusProgresso || "pendente");
  document.getElementById("editConcluida").checked = !!tarefa.concluida;
  document.getElementById("editDescricao").value = tarefa.descricao;
  document.getElementById("editObservacao").value = tarefa.observacao || "";
  document.getElementById("novaAcaoDetalhe").value = "";

  checklistEdicao = (tarefa.checklist || []).map(item => ({
    id: item.id,
    texto: item.texto,
    feito: !!item.feito
  }));
  document.getElementById("novoItemChecklist").value = "";

  renderizarAcoesDetalhe();
  renderizarChecklistDetalhe();

  modalDetalhes.scrollTop = 0;
  overlay.classList.add("active");
  modalDetalhes.classList.add("active");
}

function fecharModalDetalhes() {
  fecharTodosModais();
}

function renderizarAcoesDetalhe() {
  const container = document.getElementById("listaAcoesDetalhe");
  container.innerHTML = "";

  document.getElementById("infoTotalAcoes").innerText = acoesEdicao.length;

  if (acoesEdicao.length === 0) {
    const vazio = document.createElement("p");
    vazio.className = "detalhe-vazio";
    vazio.textContent = "Nenhuma ação registrada.";
    container.appendChild(vazio);
    return;
  }

  acoesEdicao.forEach(acao => {
    const item = document.createElement("div");
    item.className = "acao-detalhe";

    const linha = document.createElement("div");
    linha.className = "acao-detalhe-linha";

    const input = document.createElement("input");
    input.type = "text";
    input.value = acao.texto;
    input.setAttribute("aria-label", "Texto da ação");
    input.addEventListener("input", () => {
      acao.texto = input.value;
    });

    const lixeira = document.createElement("box-icon");
    lixeira.setAttribute("name", "trash-alt");
    lixeira.setAttribute("title", "Remover ação");
    lixeira.className = "trash-btn";
    lixeira.style.width = "16px";
    lixeira.style.height = "16px";
    lixeira.addEventListener("click", () => {
      acoesEdicao = acoesEdicao.filter(a => a.id !== acao.id);
      renderizarAcoesDetalhe();
    });

    linha.appendChild(input);
    linha.appendChild(lixeira);

    const data = document.createElement("span");
    data.className = "data-registro";
    data.textContent = `Incluída em ${formatarDataHora(acao.criadaEm)}`;

    item.appendChild(linha);
    item.appendChild(data);
    container.appendChild(item);
  });
}

function adicionarAcaoDetalhe() {
  const input = document.getElementById("novaAcaoDetalhe");
  const texto = input.value.trim();
  if (!texto) return;

  let id = Date.now();
  while (acoesEdicao.some(a => a.id === id)) id++;

  acoesEdicao.push({ id, texto, criadaEm: new Date().toISOString() });
  input.value = "";
  renderizarAcoesDetalhe();
}

// ===================================
// CHECKLIST (SÓ NO MODAL EXPANDIDO)
// ===================================
function atualizarProgressoChecklist() {
  const total = checklistEdicao.length;
  const feitos = checklistEdicao.filter(item => item.feito).length;

  const rotulo = document.getElementById("progressoChecklist");
  const barra = document.getElementById("barraChecklist");
  const trilho = barra.parentElement;

  rotulo.innerText = total ? `${feitos} de ${total} concluídos` : "";
  trilho.style.display = total ? "block" : "none";
  barra.style.width = total ? `${Math.round((feitos / total) * 100)}%` : "0%";
}

function renderizarChecklistDetalhe() {
  const container = document.getElementById("listaChecklistDetalhe");
  container.innerHTML = "";

  if (checklistEdicao.length === 0) {
    const vazio = document.createElement("p");
    vazio.className = "detalhe-vazio";
    vazio.textContent = "Nenhum item no checklist.";
    container.appendChild(vazio);
    atualizarProgressoChecklist();
    return;
  }

  checklistEdicao.forEach(item => {
    const linha = document.createElement("div");
    linha.className = "checklist-item" + (item.feito ? " feito" : "");

    const caixa = document.createElement("div");
    caixa.className = "checkbox-container";

    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = item.feito;
    check.setAttribute("aria-label", "Item concluído");
    check.addEventListener("change", () => {
      item.feito = check.checked;
      linha.classList.toggle("feito", item.feito);
      atualizarProgressoChecklist();
    });
    caixa.appendChild(check);

    const input = document.createElement("input");
    input.type = "text";
    input.value = item.texto;
    input.setAttribute("aria-label", "Texto do item");
    input.addEventListener("input", () => {
      item.texto = input.value;
    });
    // Enter não deve enviar o formulário inteiro (e fechar o modal)
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        document.getElementById("novoItemChecklist").focus();
      }
    });

    const lixeira = document.createElement("box-icon");
    lixeira.setAttribute("name", "trash-alt");
    lixeira.setAttribute("title", "Remover item");
    lixeira.className = "trash-btn";
    lixeira.style.width = "16px";
    lixeira.style.height = "16px";
    lixeira.addEventListener("click", () => {
      checklistEdicao = checklistEdicao.filter(i => i.id !== item.id);
      renderizarChecklistDetalhe();
    });

    linha.appendChild(caixa);
    linha.appendChild(input);
    linha.appendChild(lixeira);
    container.appendChild(linha);
  });

  atualizarProgressoChecklist();
}

function adicionarItemChecklist() {
  const input = document.getElementById("novoItemChecklist");
  const texto = input.value.trim();
  if (!texto) return;

  let id = Date.now();
  while (checklistEdicao.some(i => i.id === id)) id++;

  checklistEdicao.push({ id, texto, feito: false });
  input.value = "";
  renderizarChecklistDetalhe();
  input.focus();
}

function salvarEdicaoTarefa(event) {
  event.preventDefault();
  if (tarefaDetalheId === null) return;

  const tarefas = JSON.parse(localStorage.getItem("tarefas")) || [];
  const tarefa = tarefas.find(t => t.id === tarefaDetalheId);
  if (!tarefa) return;

  const novoTitulo = document.getElementById("editTitulo").value.trim();
  const novaDescricao = document.getElementById("editDescricao").value.trim();

  if (!novoTitulo || !novaDescricao) {
    alert("Preencha todos os campos obrigatórios.");
    return;
  }

  // Se o usuário digitou uma ação e não clicou em "+ Nova ação", ela não se perde.
  adicionarAcaoDetalhe();
  adicionarItemChecklist();

  const concluida = document.getElementById("editConcluida").checked;

  tarefa.titulo = novoTitulo;
  tarefa.prioridade = document.getElementById("editPrioridade").value;
  tarefa.statusProgresso = document.getElementById("editStatus").value;
  tarefa.descricao = novaDescricao;
  tarefa.observacao = document.getElementById("editObservacao").value.trim();

  if (concluida && !tarefa.concluida) {
    tarefa.concluidaEm = new Date().toISOString();
  } else if (!concluida) {
    delete tarefa.concluidaEm;
  }
  tarefa.concluida = concluida;

  tarefa.acoes = acoesEdicao
    .filter(a => a.texto.trim())
    .map(a => ({ id: a.id, texto: a.texto.trim(), criadaEm: a.criadaEm }));

  tarefa.checklist = checklistEdicao
    .filter(i => i.texto.trim())
    .map(i => ({ id: i.id, texto: i.texto.trim(), feito: i.feito }));

  marcarAtualizada(tarefa);
  localStorage.setItem("tarefas", JSON.stringify(tarefas));

  fecharModalDetalhes();
  buscarTarefas();
  exibirMensagemObservacao("Tarefa atualizada com sucesso!");
}
