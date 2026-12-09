/* ===== MAIN.JS: menu, neve, vídeos, lightbox, turmas, estrutura e privacidade/cookies ===== */
document.documentElement.classList.add("js");
const $ = (s, r = document) => (r ? r.querySelector(s) : null);
const $$ = (s, r = document) => (r ? [...r.querySelectorAll(s)] : []);
const esc = (s = "") => String(s).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

/* ---------- Neve suave no Hero (respeita movimento reduzido) ---------- */
(function initSnow() {
  const layer = $(".snow-layer");
  if (!layer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const count = window.innerWidth < 640 ? 18 : 34;
  for (let i = 0; i < count; i++) {
    const f = document.createElement("span");
    f.className = "flake";
    const size = 3 + Math.random() * 5;
    f.style.width = size + "px";
    f.style.height = size + "px";
    f.style.left = (Math.random() * 100) + "%";
    f.style.opacity = (0.3 + Math.random() * 0.55).toFixed(2);
    f.style.setProperty("--drift", ((Math.random() - 0.5) * 70).toFixed(0) + "px");
    f.style.animationDuration = (7 + Math.random() * 9).toFixed(1) + "s";
    f.style.animationDelay = (-Math.random() * 14).toFixed(1) + "s";
    layer.appendChild(f);
  }
})();

/* ---------- Menu lateral ---------- */
const menu = $("#menu"), toggle = $("#menu-toggle"), overlay = $("#overlay");
function setMenu(open) {
  if (!menu || !toggle || !overlay) return;
  menu.classList.toggle("open", open);
  overlay.hidden = !open;
  toggle.setAttribute("aria-expanded", String(open));
  if (open) { const firstLink = $("a", menu); if (firstLink) firstLink.focus(); }
  else if (menu.contains(document.activeElement)) toggle.focus();
}
if (toggle) toggle.addEventListener("click", () => setMenu(true));
if ($("#menu-close")) $("#menu-close").addEventListener("click", () => setMenu(false));
if (overlay) overlay.addEventListener("click", () => setMenu(false));
$$("#menu a").forEach(a => a.addEventListener("click", () => setMenu(false)));

/* Destaque da seção visível no menu */
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) $$("#menu a").forEach(l => l.classList.toggle("active", l.hash === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  $$("main > section").forEach(s => io.observe(s));
}

/* ---------- Vídeo ---------- */
$$(".item").forEach(card => card.addEventListener("toggle", () => {
  const box = $(".video", card), url = box && box.dataset.video;
  if (!card.open || !url || $("iframe,video", box)) return;
  const yt = url.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
  const prefs = getCookiePrefs();
  if (yt && prefs && !prefs.external) {
    box.innerHTML = `<span style="padding:12px;text-align:center;font-size:.88rem">Vídeo do YouTube bloqueado nas preferências de Cookies.</span>`;
    return;
  }
  box.innerHTML = yt
    ? `<iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}" title="Vídeo da atividade" loading="lazy" allowfullscreen></iframe>`
    : `<video src="${url}" controls preload="none"></video>`;
}));

/* ---------- Lightbox das fotos ---------- */
const lb = $("#lightbox");
if (lb) {
  document.addEventListener("click", e => {
    const z = e.target.closest(".zoom");
    if (!z) return;
    const img = $("img", lb);
    if (!img) return;
    img.alt = z.dataset.alt || "";
    img.onload = () => { lb.hidden = false; const b = $("button", lb); if (b) b.focus(); };
    img.onerror = () => { lb.hidden = true; };
    img.src = z.dataset.src;
  });
  lb.addEventListener("click", () => { lb.hidden = true; });
}

document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    if (legalModal && !legalModal.hidden) closeLegalModal();
    else if (lb && !lb.hidden) lb.hidden = true;
    else setMenu(false);
  }
});

/* ---------- Fotos: remove aviso quando a imagem existe ---------- */
$$(".ph").forEach(f => {
  const im = new Image(), z = $(".zoom", f);
  if (!z) return;
  im.onload = () => { const c = $("figcaption", f); if (c) c.remove(); };
  im.src = z.dataset.src;
});

/* ---------- Revelar seções ao rolar ---------- */
if ("IntersectionObserver" in window) {
  const rv = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); rv.unobserve(e.target); }
  }), { threshold: .12 });
  $$(".reveal").forEach(el => rv.observe(el));
} else $$(".reveal").forEach(el => el.classList.add("in"));

/* ---------- Atalho: da estrutura para a atividade ---------- */
$$(".jump").forEach(a => a.addEventListener("click", e => {
  const card = document.getElementById(a.dataset.open), tab = document.getElementById("tab-" + a.dataset.tab);
  if (!card || !tab) return;
  e.preventDefault();
  tab.checked = true;
  card.open = true;
  setTimeout(() => card.scrollIntoView({ behavior: "smooth", block: "center" }), 60);
}));

/* =====================================================================
   SISTEMA DE TURMAS, CAPACIDADES E HORÁRIOS EDITÁVEIS
   ===================================================================== */
const STORAGE_KEY = "ceu_reipele_horarios_v2";

function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

function loadState() {
  const defaults = {
    turmas: clone(window.TURMAS_DATA || {}),
    estrutura: clone(window.ESTRUTURA_DATA || {})
  };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!saved) return defaults;
    const estruturaMerged = clone(defaults.estrutura);
    if (saved.estrutura) {
      for (const k of Object.keys(saved.estrutura)) {
        estruturaMerged[k] = { ...(estruturaMerged[k] || {}), ...(saved.estrutura[k] || {}) };
      }
    }
    return {
      turmas: { ...defaults.turmas, ...(saved.turmas || {}) },
      estrutura: estruturaMerged
    };
  } catch {
    return defaults;
  }
}

let state = loadState();

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
}

function showToast(msg) {
  let t = $("#toast");
  if (!t) {
    t = document.createElement("div");
    t.id = "toast";
    t.setAttribute("role", "status");
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove("show"), 2600);
}

function resumoTurmas(list) {
  if (!list || !list.length) return "Clique para ver turmas";
  const definidas = list.filter(t => t.dia || t.horario);
  if (!definidas.length) return "Consulte a unidade";
  if (list.length === 1) {
    return [definidas[0].dia, definidas[0].horario].filter(Boolean).join(", ");
  }
  return `${list.length} turmas · ${[definidas[0].dia, definidas[0].horario].filter(Boolean).join(", ")}`;
}

function valOuConsulte(v) {
  return v && v.trim() ? esc(v.trim()) : `<span class="na">Consulte a unidade</span>`;
}

function renderTurmasView(box, id) {
  const list = state.turmas[id] || [];
  const countEl = $(".turmas-count", box);
  const body = $(".turmas-body", box);
  const parentCard = box.closest(".item");
  const subtitle = parentCard && $(":scope > summary small", parentCard);

  if (countEl) countEl.textContent = list.length === 1 ? "1 turma" : `${list.length} turmas`;
  if (subtitle) subtitle.textContent = resumoTurmas(list);

  const cardsHtml = list.length
    ? list.map((t, idx) => `
      <div class="turma-card">
        <div class="turma-title">${esc(t.nome || `Turma ${idx + 1}`)}</div>
        <dl class="turma-dl">
          <dt>Dia</dt><dd>${valOuConsulte(t.dia)}</dd>
          <dt>Horário</dt><dd>${valOuConsulte(t.horario)}</dd>
          <dt>Faixa etária</dt><dd>${valOuConsulte(t.faixaEtaria)}</dd>
          <dt>Local</dt><dd>${valOuConsulte(t.local)}</dd>
        </dl>
      </div>`).join("")
    : `<p class="na" style="margin:0">Nenhuma turma cadastrada.</p>`;

  body.innerHTML = `
    <div class="turma-list">${cardsHtml}</div>
    <div class="turmas-actions">
      <button type="button" class="btn-mini" data-action="edit" data-id="${esc(id)}">✎ Editar horários</button>
    </div>`;
}

function renderTurmasEditor(box, id) {
  const list = clone(state.turmas[id] || []);
  const body = $(".turmas-body", box);

  const renderRows = () => {
    const rowsHtml = list.map((t, i) => `
      <div class="turma-row" data-idx="${i}">
        <div class="turma-row-head">
          <strong>Turma ${i + 1}</strong>
          <button type="button" class="btn-mini danger" data-remove="${i}">Remover</button>
        </div>
        <div class="turma-fields">
          <label>Nome da turma<input type="text" data-field="nome" value="${esc(t.nome || "")}" placeholder="Ex.: Turma Manhã"></label>
          <label>Dia<input type="text" data-field="dia" value="${esc(t.dia || "")}" placeholder="Ex.: Segunda e Quarta"></label>
          <label>Horário<input type="text" data-field="horario" value="${esc(t.horario || "")}" placeholder="Ex.: 14h às 15h30"></label>
          <label>Faixa etária<input type="text" data-field="faixaEtaria" value="${esc(t.faixaEtaria || "")}" placeholder="Ex.: 12 a 17 anos"></label>
          <label>Local<input type="text" data-field="local" value="${esc(t.local || "")}" placeholder="Ex.: Quadra 1"></label>
        </div>
      </div>`).join("");

    body.innerHTML = `
      <form class="turma-editor">
        ${rowsHtml || `<p class="na" style="margin:0 0 10px">Clique em "+ Adicionar turma" para criar um horário.</p>`}
        <div class="turmas-actions">
          <button type="button" class="btn-mini" data-add>+ Adicionar turma</button>
          <button type="submit" class="btn-mini primary">Salvar horários</button>
          <button type="button" class="btn-mini" data-copy>Copiar código (activies.js)</button>
          <button type="button" class="btn-mini" data-cancel>Cancelar</button>
        </div>
      </form>`;

    const form = $(".turma-editor", body);
    const syncInputs = () => {
      $$(".turma-row", form).forEach(row => {
        const idx = Number(row.dataset.idx);
        $$("input[data-field]", row).forEach(inp => {
          list[idx][inp.dataset.field] = inp.value.trim();
        });
      });
    };

    $("[data-add]", form).addEventListener("click", () => {
      syncInputs();
      list.push({ nome: `Turma ${list.length + 1}`, dia: "", horario: "", faixaEtaria: "", local: "" });
      renderRows();
    });

    $$("[data-remove]", form).forEach(btn => btn.addEventListener("click", () => {
      syncInputs();
      list.splice(Number(btn.dataset.remove), 1);
      renderRows();
    }));

    $("[data-cancel]", form).addEventListener("click", () => renderTurmasView(box, id));

    $("[data-copy]", form).addEventListener("click", () => {
      syncInputs();
      state.turmas[id] = list;
      saveState();
      const snippet = `window.TURMAS_DATA = ${JSON.stringify(state.turmas, null, 2)};\n\nwindow.ESTRUTURA_DATA = ${JSON.stringify(state.estrutura, null, 2)};`;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(snippet).then(() => showToast("Código copiado! Cole no arquivo js/activies.js."));
      } else {
        prompt("Copie o código para o arquivo js/activies.js:", snippet);
      }
    });

    form.addEventListener("submit", e => {
      e.preventDefault();
      syncInputs();
      state.turmas[id] = list;
      saveState();
      renderTurmasView(box, id);
      showToast("Horários salvos com sucesso.");
    });
  };

  renderRows();
}

/* Inicializa todas as abas de Turmas */
$$(".turmas-aba").forEach(box => {
  const id = box.dataset.turmas;
  renderTurmasView(box, id);
  box.addEventListener("click", e => {
    const btn = e.target.closest("[data-action='edit']");
    if (!btn) return;
    box.open = true;
    renderTurmasEditor(box, id);
  });
});

/* Campos editáveis em "Nossa Estrutura" (Capacidade e Horário de uso) */
function renderEstruturaCampo(dd) {
  const id = dd.dataset.estruturaId;
  const campo = dd.dataset.estruturaCampo;
  const val = (state.estrutura[id] && state.estrutura[id][campo]) || "";
  const placeholder = campo === "capacidade" ? "Ex.: Até 40 pessoas" : "Ex.: Seg a Sex, 8h às 21h";

  dd.innerHTML = `
    <span class="est-val">${valOuConsulte(val)}</span>
    <button type="button" class="btn-mini est-edit-btn">✎ Editar</button>`;

  $(".est-edit-btn", dd).addEventListener("click", () => {
    dd.innerHTML = `
      <form class="est-form">
        <input type="text" value="${esc(val)}" placeholder="${placeholder}">
        <button type="submit" class="btn-mini primary">Salvar</button>
        <button type="button" class="btn-mini est-cancel">Cancelar</button>
      </form>`;
    const inp = $("input", dd);
    inp.focus();
    $(".est-cancel", dd).addEventListener("click", () => renderEstruturaCampo(dd));
    $(".est-form", dd).addEventListener("submit", e => {
      e.preventDefault();
      if (!state.estrutura[id]) state.estrutura[id] = {};
      state.estrutura[id][campo] = inp.value.trim();
      saveState();
      renderEstruturaCampo(dd);
      showToast(campo === "capacidade" ? "Capacidade atualizada." : "Horário do espaço atualizado.");
    });
  });
}

$$("[data-estrutura-id][data-estrutura-campo]").forEach(renderEstruturaCampo);

/* =====================================================================
   PRIVACIDADE, COOKIES (CONTROLE REAL) E POLÍTICAS DE USO
   ===================================================================== */
const COOKIE_KEY = "ceu_reipele_cookies_v1";

function getCookiePrefs() {
  try {
    return JSON.parse(localStorage.getItem(COOKIE_KEY) || "null");
  } catch {
    return null;
  }
}

function saveCookiePrefs(externalAllowed) {
  const prefs = { essential: true, external: Boolean(externalAllowed), updatedAt: new Date().toISOString() };
  try { localStorage.setItem(COOKIE_KEY, JSON.stringify(prefs)); } catch {}
  applyExternalConsent(prefs.external);
  const banner = $("#cookie-banner");
  if (banner) banner.hidden = true;
  return prefs;
}

/* Bloqueia ou libera o mapa do Google Maps conforme a escolha do visitante */
const mapIframe = $("#contato iframe");
const mapOriginalSrc = mapIframe ? mapIframe.getAttribute("src") : "";

function applyExternalConsent(allowed) {
  if (!mapIframe || !mapOriginalSrc) return;
  const parent = mapIframe.parentElement;
  let placeholder = $(".ext-blocked", parent);

  if (allowed) {
    if (placeholder) placeholder.remove();
    if (mapIframe.getAttribute("src") !== mapOriginalSrc) mapIframe.setAttribute("src", mapOriginalSrc);
    mapIframe.hidden = false;
  } else {
    mapIframe.setAttribute("src", "about:blank");
    mapIframe.hidden = true;
    if (!placeholder) {
      placeholder = document.createElement("div");
      placeholder.className = "ext-blocked";
      placeholder.innerHTML = `
        <strong>Mapa do Google bloqueado</strong>
        <p>Você optou por desativar cookies de serviços externos. Ative-os para visualizar o mapa interativo.</p>
        <div><button type="button" class="btn-mini primary" data-enable-ext>Ativar mapa</button></div>`;
      placeholder.querySelector("[data-enable-ext]").addEventListener("click", () => {
        saveCookiePrefs(true);
        showToast("Serviços externos ativados.");
      });
      parent.appendChild(placeholder);
    }
  }
}

const legalModal = $("#legal-modal");
const legalTitle = $("#legal-title");
const legalContent = $(".legal-content", legalModal);

function openLegalModal(type) {
  if (!legalModal || !legalTitle || !legalContent) return;

  if (type === "privacidade") {
    legalTitle.textContent = "Política de Privacidade";
    legalContent.innerHTML = `
      <h4>1. Coleta de dados</h4>
      <p>O portal do <strong>CEU Rei Pelé</strong> tem caráter exclusivamente informativo e <strong>não coleta dados pessoais</strong> por formulários de cadastro, login ou pagamento.</p>
      <h4>2. Contatos diretos</h4>
      <p>Ao clicar nos links de telefone, e-mail ou redes sociais, a comunicação ocorre diretamente entre você e os canais oficiais da unidade ou da gestão (Phorte Educacional).</p>
      <h4>3. Armazenamento no seu navegador</h4>
      <p>Suas preferências de cookies e eventuais edições locais de horários são gravadas apenas no seu próprio navegador (<code>localStorage</code>) e não são enviadas para servidores externos.</p>
      <h4>4. Serviços de terceiros</h4>
      <p>Para exibir mapas, vídeos, fontes e acessibilidade em Libras, o site pode se conectar a Google Maps, YouTube, Google Fonts e VLibras, sujeitos às políticas de privacidade de cada serviço.</p>
      <h4>5. Dúvidas (LGPD)</h4>
      <p>Para dúvidas relacionadas à privacidade ou informações da unidade, entre em contato pelo e-mail <a href="mailto:ceu.reipele@phorte.org.br">ceu.reipele@phorte.org.br</a>.</p>`;
  } else if (type === "cookies") {
    const prefs = getCookiePrefs();
    const extChecked = prefs ? prefs.external : true;
    legalTitle.textContent = "Preferências de Cookies";
    legalContent.innerHTML = `
      <p>Gerencie abaixo quais recursos podem usar cookies ou armazenamento no seu navegador:</p>
      <label class="cookie-opt">
        <span>
          <strong>Essenciais e preferências locais</strong>
          <small>Necessários para lembrar sua escolha de cookies e salvar alterações locais de horários. Sempre ativos.</small>
        </span>
        <input type="checkbox" checked disabled>
      </label>
      <label class="cookie-opt">
        <span>
          <strong>Serviços externos (Google Maps e YouTube)</strong>
          <small>Permite carregar o mapa interativo em "Localização e Contato" e vídeos incorporados do YouTube.</small>
        </span>
        <input type="checkbox" id="chk-ext-cookies" ${extChecked ? "checked" : ""}>
      </label>
      <div class="legal-actions">
        <button type="button" class="btn-mini primary" id="save-cookies-btn">Salvar preferências</button>
        <button type="button" class="btn-mini danger" id="clear-storage-btn">Limpar dados salvos</button>
      </div>`;

    $("#save-cookies-btn", legalContent).addEventListener("click", () => {
      const allowExt = $("#chk-ext-cookies", legalContent).checked;
      saveCookiePrefs(allowExt);
      closeLegalModal();
      showToast("Preferências de cookies salvas.");
    });

    $("#clear-storage-btn", legalContent).addEventListener("click", () => {
      try {
        localStorage.removeItem(COOKIE_KEY);
        localStorage.removeItem(STORAGE_KEY);
      } catch {}
      showToast("Dados locais removidos. Recarregando...");
      setTimeout(() => location.reload(), 900);
    });
  } else if (type === "uso") {
    legalTitle.textContent = "Políticas de Uso";
    legalContent.innerHTML = `
      <h4>1. Finalidade do portal</h4>
      <p>Este site divulga as atividades, estrutura, horários e canais oficiais de atendimento do <strong>CEU Rei Pelé</strong> (Cidade Líder, São Paulo — SP).</p>
      <h4>2. Atividades e vagas</h4>
      <p>Todas as atividades divulgadas são gratuitas, conforme a programação institucional. A visualização de uma atividade neste portal <strong>não garante reserva de vaga</strong> — as inscrições devem ser confirmadas diretamente na secretaria da unidade.</p>
      <h4>3. Horários e programação</h4>
      <p>Os horários exibidos podem ser provisórios e estão sujeitos a alterações pela gestão do CEU sem aviso prévio. Biblioteca e Bebê-teca funcionam em horário livre durante o expediente.</p>
      <h4>4. Uso do conteúdo</h4>
      <p>Os textos, fotos e marcas institucionais exibidos pertencem aos seus respectivos órgãos e parceiros, sendo vedado o uso comercial não autorizado.</p>`;
  }

  legalModal.hidden = false;
  document.body.classList.add("lock");
  const closeBtn = $(".legal-close", legalModal);
  if (closeBtn) closeBtn.focus();
}

function closeLegalModal() {
  if (!legalModal || legalModal.hidden) return;
  legalModal.hidden = true;
  document.body.classList.remove("lock");
}

document.addEventListener("click", e => {
  const trigger = e.target.closest("[data-legal]");
  if (trigger) {
    e.preventDefault();
    openLegalModal(trigger.dataset.legal);
    return;
  }
  const cookieBtn = e.target.closest("[data-cookie-action]");
  if (cookieBtn) {
    const acceptAll = cookieBtn.dataset.cookieAction === "accept-all";
    saveCookiePrefs(acceptAll);
    showToast(acceptAll ? "Cookies aceitos." : "Apenas cookies essenciais ativos.");
    return;
  }
  if (e.target === legalModal || e.target.closest(".legal-close")) {
    closeLegalModal();
  }
});

/* Inicializa o estado dos cookies ao carregar a página */
(function initCookies() {
  const prefs = getCookiePrefs();
  const banner = $("#cookie-banner");
  if (!prefs) {
    if (banner) banner.hidden = false;
  } else {
    applyExternalConsent(prefs.external);
  }
})();