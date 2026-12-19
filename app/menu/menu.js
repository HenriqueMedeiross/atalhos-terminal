const grade = document.getElementById("grade");
const filtro = document.getElementById("filtro");
const vazio = document.getElementById("vazio");
const detalhe = document.getElementById("detalhe");
const botoes = [...document.querySelectorAll("#estilos button")];
const botoesAba = [...document.querySelectorAll("#abas button")];

import { criarTeclado } from "./teclado.js";

const ESTILOS = ["pixel", "miniatura", "palco"];
const ABAS = ["programar", "navegar"];
const GRUPOS = { terminal: "Terminal", linha: "Linha de comando", claude: "Claude Code", janelas: "Janelas do Windows" };
const GRAUS = { up: 0, right: 90, down: 180, left: 270 };
const NOMES = { up: "seta para cima", right: "seta para a direita", down: "seta para baixo", left: "seta para a esquerda" };
const CONJUNTOS = { setas: ["todas", ["up", "left", "down", "right"]], lados: ["lados", ["left", "right"]], verticais: ["verticais", ["up", "down"]] };
const semAcento = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

let estilo = ESTILOS.includes(localStorage.estiloMenu) ? localStorage.estiloMenu : "pixel";
let aba = ABAS.includes(localStorage.abaMenu) ? localStorage.abaMenu : "programar";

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
    this.aba = ABAS.includes(ficha.aba) ? ficha.aba : "programar";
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
    this.no.hidden = this.aba !== aba;
    this.no.addEventListener("click", () => selecionar(this));
  }

  get vista() {
    return this.vistas[estilo];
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
      player.addEventListener("ready", () => { this.ligar(vista); fim(); }, { once: true });
      player.addEventListener("error", (e) => { console.error(`animação ${this.ficha.id}:`, e.detail?.message); fim(); });
    });
    player.setAttribute("src", `/animacoes/${this.ficha.id}/index.html?estilo=${nome}&grupo=${this.ficha.grupo}&largura=400`);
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
      vista.player.seek(vista.poster);
    }
  }

  mostrar() {
    if (!this.no.hidden) this.montar(estilo);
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
const cartoes = fichas.map((f) => new Cartao(f));
const grupos = ABAS.flatMap((nome) => [...new Set(cartoes.filter((c) => c.aba === nome).map((c) => c.ficha.grupo))].map((id) => {
  const dele = cartoes.filter((c) => c.aba === nome && c.ficha.grupo === id);
  const no = el("div", { className: "grupo" }, el("h2", { textContent: GRUPOS[id] ?? id }), el("div", {}, ...dele.map((c) => c.no)));
  no.dataset.grupo = id;
  no.setAttribute("role", "group");
  no.setAttribute("aria-label", GRUPOS[id] ?? id);
  return { no, cartoes: dele };
}));
cartoes.splice(0, cartoes.length, ...grupos.flatMap((g) => g.cartoes)); // a mesma ordem da tela
grade.replaceChildren(...grupos.map((g) => g.no));
const visiveis = () => cartoes.filter((c) => !c.no.hidden);
const ultimo = {}; // o último cartão escolhido em cada aba
let atual = visiveis()[0];

let corte;
// Trocar de estilo ou de aba é um corte seco; as transições são só para andar entre os cartões.
function cortar() {
  document.body.classList.add("trocando");
  clearTimeout(corte);
  corte = setTimeout(() => document.body.classList.remove("trocando"), 200);
}

function aplicarEstilo(nome) {
  cortar();
  for (const c of cartoes) if (c.vista?.pronto) c.vista.player.pause();
  estilo = localStorage.estiloMenu = nome;
  document.body.dataset.estilo = nome;
  for (const b of botoes) b.setAttribute("aria-checked", String(b.dataset.estilo === nome));
  grade.removeAttribute("style");
  arrumar();
  for (const c of cartoes) c.mostrar();
  window.janela?.estilo(nome);
}

function aplicarAba(nome) {
  cortar();
  aba = localStorage.abaMenu = nome;
  marcarAba();
  filtro.value = "";
  filtrar();
}

function marcarAba() {
  for (const b of botoesAba) b.setAttribute("aria-selected", String(b.dataset.aba === aba));
}

// Com a tela atual pronta, monta o resto um cartão por vez, sem travar o que já se move:
// primeiro a outra aba neste estilo, depois os outros estilos.
async function adiantar() {
  await Promise.all(cartoes.map((c) => c.vista?.carga));
  for (const nome of [estilo, ...ESTILOS]) for (const c of cartoes) await c.montar(nome);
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
    if (c.aba === aba) ultimo[aba] = c;
    filtro.setAttribute("aria-activedescendant", c.no.id);
    if (estilo !== "palco") c.no.scrollIntoView({ block: "nearest" });
  }
  arrumar();
}

// Sem texto, mostra a aba; com texto, procura nas duas.
function filtrar() {
  const partes = semAcento(filtro.value).split(/\s+/).filter(Boolean);
  for (const c of cartoes) {
    const esconde = partes.length ? !partes.every((p) => c.alvo.includes(p)) : c.aba !== aba;
    if (esconde === c.no.hidden) continue;
    c.no.hidden = esconde;
    c.mostrar();
  }
  // O filtro pode ter levado a escolha para a outra aba; sem ele, vale o último cartão desta.
  const preferido = partes.length || atual.aba === aba ? atual : ultimo[aba];
  const v = visiveis();
  if (!v.length) arrumar();
  else if (!v.includes(preferido)) selecionar(v[0]);
  else if (preferido !== atual) selecionar(preferido);
  else arrumar();
  for (const c of v) c.nitidez(); // só agora os cartões que voltaram têm tamanho
}
filtro.addEventListener("input", () => filtrar());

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
  if (e.key === "Tab" && e.ctrlKey) {
    e.preventDefault();
    aplicarAba(ABAS[(ABAS.indexOf(aba) + 1) % ABAS.length]);
    return;
  }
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

for (const b of botoesAba) b.addEventListener("click", () => { if (b.dataset.aba !== aba || filtro.value) aplicarAba(b.dataset.aba); });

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
marcarAba();
aplicarEstilo(estilo);
selecionar(atual);
adiantar();
