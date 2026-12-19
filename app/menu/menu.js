const grade = document.getElementById("grade");
const filtro = document.getElementById("filtro");
const vazio = document.getElementById("vazio");
const detalhe = document.getElementById("detalhe");
const botoes = [...document.querySelectorAll("#estilos button")];

import { criarTeclado } from "./teclado.js";

const ESTILOS = ["pixel", "miniatura", "palco"];
const GRUPOS = { terminal: "Terminal", linha: "Linha de comando", claude: "Claude Code" };
const GRAUS = { up: 0, right: 90, down: 180, left: 270 };
const NOMES = { up: "seta para cima", right: "seta para a direita", down: "seta para baixo", left: "seta para a esquerda" };
const CONJUNTOS = { setas: ["todas", ["up", "left", "down", "right"]], lados: ["lados", ["left", "right"]] };
const semAcento = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

let estilo = ESTILOS.includes(localStorage.estiloMenu) ? localStorage.estiloMenu : "pixel";

function el(tag, props = {}, ...filhos) {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...filhos);
  return n;
}

function tecla(nome) {
  if (!CONJUNTOS[nome]) return el("kbd", { textContent: nome, className: nome.length === 1 ? "letra" : "" });
  const [classe, setas] = CONJUNTOS[nome];
  const grupo = el("span", { className: `setas ${classe}` });
  for (const d of setas) {
    const k = el("kbd", { className: "letra" });
    k.dataset.seta = d;
    k.style.gridArea = d;
    k.setAttribute("aria-label", NOMES[d]);
    k.innerHTML = `<svg viewBox="0 0 10 10" style="transform:rotate(${GRAUS[d]}deg)"><path d="M5 1 9.2 8.4H.8z"/></svg>`;
    grupo.append(k);
  }
  return grupo;
}

class Cartao {
  constructor(ficha) {
    this.ficha = ficha;
    this.alvo = semAcento([ficha.titulo, ficha.descricao, ficha.busca, GRUPOS[ficha.grupo], ...ficha.combos.flatMap((c) => [c.teclas.join("+"), c.legenda ?? ""])].join(" "));
    this.combos = ficha.combos.map((c) => {
      const teclas = el("span", { className: c.sequencia ? "teclas sequencia" : "teclas" }, ...c.teclas.map(tecla));
      return el("div", { className: "combo" }, ...(c.legenda ? [el("small", { textContent: c.legenda })] : []), teclas);
    });
    this.palco = el("div", { className: "palco" });
    this.teclado = criarTeclado();
    this.no = el("section", { className: "cartao", id: `cartao-${ficha.id}` },
      this.palco,
      el("div", { className: "pe" },
        el("div", { className: "combos" }, ...this.combos),
        el("div", { className: "texto" }, el("h3", { textContent: ficha.titulo }), el("p", { textContent: ficha.descricao })),
        this.teclado.no));
    this.no.setAttribute("role", "option");
    this.no.addEventListener("click", () => selecionar(this));
  }

  // Cada estilo carrega a mesma animação com outro desenho, então troca o player inteiro.
  montar() {
    this.pronto = false;
    this.acender(-1);
    const player = document.createElement("hyperframes-player");
    for (const a of ["loop", "muted", "disable-click-to-play", "low-power-idle"]) player.setAttribute(a, "");
    player.setAttribute("assets-loading-ui", "none");
    player.setAttribute("width", "1280");
    player.setAttribute("height", "720");
    player.addEventListener("ready", () => { if (player === this.player) this.ligar(); });
    player.addEventListener("error", (e) => console.error(`animação ${this.ficha.id}:`, e.detail?.message));
    player.setAttribute("src", `/animacoes/${this.ficha.id}/index.html?estilo=${estilo}&grupo=${this.ficha.grupo}`);
    this.player = player;
    this.palco.replaceChildren(player);
  }

  ligar() {
    const quadro = this.player.iframeElement.contentWindow;
    this.cues = quadro.__teclas ?? [];
    this.poster = quadro.__poster ?? 0;
    // As teclas seguem o mesmo instante que a animação desenha.
    quadro.addEventListener("hf-seek", (e) => this.acender(e.detail.time));
    this.pronto = true;
    this.atualizar();
  }

  acender(t) {
    const acende = (this.ativo || estilo === "pixel") && t >= 0;
    const cue = acende ? this.cues?.find((c) => t >= c.de && t < c.ate) : undefined;
    // Entre um toque e outro, o teclado já mostra a combinação que vem a seguir.
    const vez = (cue ?? this.cues?.find((c) => c.de > t) ?? this.cues?.[0])?.combo ?? 0;
    if (cue === this.cueAtual && vez === this.vez) return;
    this.cueAtual = cue;
    this.vez = vez;
    this.teclado.mostrar(this.ficha.combos[vez].teclas, cue);
    this.combos.forEach((c, i) => c.classList.toggle("vez", i === vez));
    this.combos.forEach((combo, i) => {
      [...combo.querySelectorAll("kbd")].forEach((k, n) => {
        const seta = k.dataset.seta;
        const vale = cue?.combo === i && (!seta || seta === cue.seta) && (cue.indice === undefined || cue.indice === n);
        k.classList.toggle("desce", !!vale);
      });
    });
  }

  // Em pixel e miniatura todas ficam vivas; no palco só a escolhida se move.
  atualizar() {
    this.no.setAttribute("aria-selected", String(!!this.ativo));
    if (!this.pronto) return;
    const visivel = !document.hidden && !this.no.hidden;
    if (visivel && (this.ativo || estilo !== "palco")) {
      if (this.ativo) this.player.seek(0);
      this.player.play();
    } else {
      this.player.pause();
      this.player.seek(this.poster);
    }
    if (!this.ativo) this.acender(-1);
  }
}

const cartoes = (await (await fetch("/fichas.json")).json()).map((f) => new Cartao(f));
let atual = cartoes[0];
let grupos = [];
const visiveis = () => cartoes.filter((c) => !c.no.hidden);

function aplicarEstilo(nome) {
  estilo = localStorage.estiloMenu = nome;
  document.body.dataset.estilo = nome;
  for (const b of botoes) b.setAttribute("aria-checked", String(b.dataset.estilo === nome));
  grade.removeAttribute("style");
  grupos = [];
  if (nome !== "palco") {
    for (const id of new Set(cartoes.map((c) => c.ficha.grupo))) {
      const dele = cartoes.filter((c) => c.ficha.grupo === id);
      const no = el("div", { className: "grupo" }, el("h2", { textContent: GRUPOS[id] ?? id }), el("div", {}, ...dele.map((c) => c.no)));
      no.dataset.grupo = id;
      no.setAttribute("role", "group");
      no.setAttribute("aria-label", GRUPOS[id] ?? id);
      grupos.push({ no, cartoes: dele });
    }
    grade.replaceChildren(...grupos.map((g) => g.no));
  } else {
    grade.replaceChildren(...cartoes.map((c) => c.no));
  }
  for (const c of cartoes) c.montar();
  window.janela?.estilo(nome);
  arrumar();
}

// No palco, a faixa do cartão escolhido fica maior e as outras encolhem, mas continuam à vista.
function arrumar() {
  const v = visiveis();
  vazio.hidden = v.length > 0;
  grade.hidden = v.length === 0;
  detalhe.textContent = v.length && atual ? atual.ficha.descricao : "";
  for (const g of grupos) g.no.hidden = g.cartoes.every((c) => c.no.hidden);
  if (!v.length || estilo !== "palco") return;
  const colunas = Math.min(Math.ceil(Math.sqrt(v.length)) + (v.length > 6 ? 1 : 0), 4);
  const linhas = Math.ceil(v.length / colunas);
  const i = v.indexOf(atual);
  const faixas = (n, alvo) => Array.from({ length: n }, (_, k) => `minmax(0, ${k === alvo ? 0.75 + n * 0.5 : 1}fr)`).join(" ");
  grade.style.gridTemplateColumns = faixas(colunas, i % colunas);
  grade.style.gridTemplateRows = faixas(linhas, Math.floor(i / colunas));
}

function selecionar(c) {
  const antes = atual;
  atual = c;
  for (const x of cartoes) x.ativo = x === c;
  if (antes !== c) antes?.atualizar();
  c?.atualizar();
  if (c) {
    filtro.setAttribute("aria-activedescendant", c.no.id);
    if (estilo !== "palco") c.no.scrollIntoView({ block: "nearest" });
  }
  arrumar();
}

filtro.addEventListener("input", () => {
  const partes = semAcento(filtro.value).split(/\s+/).filter(Boolean);
  for (const c of cartoes) {
    const esconde = !partes.every((p) => c.alvo.includes(p));
    if (esconde === c.no.hidden) continue;
    c.no.hidden = esconde;
    if (!c.ativo) c.atualizar();
  }
  const v = visiveis();
  if (v.length && !v.includes(atual)) selecionar(v[0]);
  else arrumar();
});

// Vai para o cartão mais próximo naquela direção, seja qual for o arranjo na tela.
function vizinho(dx, dy) {
  const meio = (c) => {
    const r = c.no.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  };
  const [x, y] = meio(atual);
  let melhor;
  let custo = Infinity;
  for (const c of visiveis()) {
    if (c === atual) continue;
    const [cx, cy] = meio(c);
    const frente = (cx - x) * dx + (cy - y) * dy;
    const lado = Math.abs((cx - x) * dy) + Math.abs((cy - y) * dx);
    if (frente < 20 || (dx && lado > 80)) continue;
    const k = frente + lado * 2;
    if (k < custo) [melhor, custo] = [c, k];
  }
  return melhor;
}

window.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.altKey) return;
  if (e.key === "Tab") {
    e.preventDefault();
    aplicarEstilo(ESTILOS[(ESTILOS.indexOf(estilo) + 1) % ESTILOS.length]);
    return;
  }
  const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (!dir || e.shiftKey) return;
  e.preventDefault();
  const c = vizinho(...dir);
  if (c) selecionar(c);
});

for (const b of botoes) b.addEventListener("click", () => { if (b.dataset.estilo !== estilo) aplicarEstilo(b.dataset.estilo); });

// Sem isto, um clique fora do campo tiraria o teclado do filtro.
window.addEventListener("mousedown", (e) => { if (e.target !== filtro) e.preventDefault(); });

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    filtro.value = "";
    filtro.dispatchEvent(new Event("input"));
    filtro.focus();
  }
  for (const c of cartoes) c.atualizar();
});

atual.ativo = true;
aplicarEstilo(estilo);
selecionar(atual);
