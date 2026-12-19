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
    this.vistas = {};
    this.teclado = criarTeclado();
    // Espera o cartão parar de crescer antes de refazer a cena no novo tamanho.
    new ResizeObserver(() => {
      clearTimeout(this.espera);
      this.espera = setTimeout(() => this.nitidez(), 120);
    }).observe(this.palco);
    this.no = el("section", { className: "cartao", id: `cartao-${ficha.id}` },
      this.palco,
      el("div", { className: "pe" },
        el("div", { className: "combos" }, ...this.combos),
        el("div", { className: "texto" }, el("h3", { textContent: ficha.titulo }), el("p", { textContent: ficha.descricao })),
        this.teclado.no));
    this.no.setAttribute("role", "option");
    this.no.addEventListener("click", () => selecionar(this));
  }

  // Cada estilo é a mesma animação com outro desenho. Uma vez montado, o player fica vivo e
  // pausado atrás do que está à vista, para a troca de estilo ser imediata.
  montar(nome) {
    if (this.vistas[nome]) return this.vistas[nome].carga;
    const player = document.createElement("hyperframes-player");
    const vista = this.vistas[nome] = { nome, player, pronto: false, cues: [], poster: 0, largura: 0 };
    for (const a of ["loop", "muted", "disable-click-to-play", "low-power-idle"]) player.setAttribute(a, "");
    player.setAttribute("assets-loading-ui", "none");
    player.setAttribute("width", "1280");
    player.setAttribute("height", "720");
    player.dataset.vista = nome;
    vista.carga = new Promise((fim) => {
      vista.fim = fim;
      player.addEventListener("ready", () => { this.ligar(vista); fim(); }, { once: true });
      player.addEventListener("error", (e) => { console.error(`animação ${this.ficha.id}:`, e.detail?.message); fim(); });
    });
    player.setAttribute("src", `/animacoes/${this.ficha.id}/index.html?estilo=${nome}&grupo=${this.ficha.grupo}`);
    this.palco.append(player);
    return vista.carga;
  }

  ligar(vista) {
    const quadro = vista.player.iframeElement.contentWindow;
    vista.cues = quadro.__teclas ?? [];
    vista.poster = quadro.__poster ?? 0;
    // As teclas seguem o mesmo instante que a animação desenha.
    quadro.addEventListener("hf-seek", (e) => { if (vista === this.vista) this.acender(e.detail.time); });
    vista.pronto = true;
    if (vista === this.vista) {
      this.nitidez();
      this.atualizar();
    } else {
      quadro.__ajustar?.(400); // fora da vista, uma tela pequena poupa memória
      vista.player.seek(vista.poster);
    }
  }

  // Solta os estilos que não estão à vista, para o app escondido não segurar memória.
  soltar() {
    for (const vista of Object.values(this.vistas)) {
      if (vista === this.vista) continue;
      vista.player.remove();
      vista.fim();
      delete this.vistas[vista.nome];
    }
  }

  mostrar(nome) {
    if (this.vista?.pronto && this.vista.nome !== nome) this.vista.player.pause();
    this.montar(nome);
    this.vista = this.vistas[nome];
    this.cueAtual = this.vez = undefined;
    this.acender(-1);
    this.nitidez();
    this.atualizar();
  }

  nitidez() {
    const { clientWidth: w, clientHeight: h } = this.palco;
    if (!this.vista?.pronto || !w || !h) return;
    const largura = Math.min(Math.round(Math.min(w, (h * 16) / 9) * devicePixelRatio) * 2, 2560);
    if (largura === this.vista.largura) return;
    this.vista.largura = largura;
    this.vista.player.iframeElement.contentWindow.__ajustar?.(largura);
  }

  acender(t) {
    const cues = this.vista?.cues;
    const acende = (this.ativo || estilo === "pixel") && t >= 0;
    const cue = acende ? cues?.find((c) => t >= c.de && t < c.ate) : undefined;
    // Entre um toque e outro, o teclado já mostra a combinação que vem a seguir.
    const vez = (cue ?? cues?.find((c) => c.de > t) ?? cues?.[0])?.combo ?? 0;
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
    if (!this.vista?.pronto) return;
    const { player, poster } = this.vista;
    const visivel = !document.hidden && !this.no.hidden;
    if (visivel && (this.ativo || estilo !== "palco")) {
      if (this.ativo) player.seek(0);
      player.play();
    } else {
      player.pause();
      player.seek(poster);
    }
    if (!this.ativo) this.acender(-1);
  }
}

const fichas = await (await fetch("/fichas.json")).json();
// Os cartões nunca saem do lugar na página: mover um iframe o faria recarregar.
const grupos = [...new Set(fichas.map((f) => f.grupo))].map((id) => {
  const dele = fichas.filter((f) => f.grupo === id).map((f) => new Cartao(f));
  const no = el("div", { className: "grupo" }, el("h2", { textContent: GRUPOS[id] ?? id }), el("div", {}, ...dele.map((c) => c.no)));
  no.dataset.grupo = id;
  no.setAttribute("role", "group");
  no.setAttribute("aria-label", GRUPOS[id] ?? id);
  return { no, cartoes: dele };
});
grade.replaceChildren(...grupos.map((g) => g.no));
const cartoes = grupos.flatMap((g) => g.cartoes);
let atual = cartoes[0];
const visiveis = () => cartoes.filter((c) => !c.no.hidden);

function aplicarEstilo(nome) {
  estilo = localStorage.estiloMenu = nome;
  document.body.dataset.estilo = nome;
  for (const b of botoes) b.setAttribute("aria-checked", String(b.dataset.estilo === nome));
  grade.removeAttribute("style");
  arrumar();
  for (const c of cartoes) c.mostrar(nome);
  window.janela?.estilo(nome);
}

// Com o estilo atual na tela, monta os outros um cartão por vez, sem travar o que já se move.
let adiantando = false;
async function adiantar() {
  if (adiantando) return;
  adiantando = true;
  await Promise.all(cartoes.map((c) => c.vista.carga));
  for (const nome of ESTILOS) for (const c of cartoes) if (!document.hidden) await c.montar(nome);
  adiantando = false;
}

const DESCANSO = 60_000;
let descanso;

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
  clearTimeout(descanso);
  if (document.hidden) {
    descanso = setTimeout(() => cartoes.forEach((c) => c.soltar()), DESCANSO);
  } else {
    adiantar();
    filtro.value = "";
    filtro.dispatchEvent(new Event("input"));
    filtro.focus();
  }
  for (const c of cartoes) c.atualizar();
});

atual.ativo = true;
aplicarEstilo(estilo);
selecionar(atual);
adiantar();
