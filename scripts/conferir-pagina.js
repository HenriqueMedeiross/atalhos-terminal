// Roda dentro do Electron: monta a folha de quadros e procura erros comuns.
import { criarTeclado } from "/app/menu/teclado.js";

const ESTILOS = ["pixel", "miniatura", "palco"];
const W = 480;
const H = 270;
const COLUNAS = 4;
const dorme = (ms) => new Promise((r) => setTimeout(r, ms));

function carregar(ficha, estilo) {
  const p = document.createElement("hyperframes-player");
  for (const [k, v] of Object.entries({ muted: "", width: 1280, height: 720, "assets-loading-ui": "none" })) p.setAttribute(k, v);
  p.style.cssText = "display:block;width:640px;height:360px";
  p.setAttribute("src", `/animacoes/${ficha.id}/index.html?estilo=${estilo}&grupo=${ficha.grupo}`);
  const pronto = new Promise((ok, erro) => {
    p.addEventListener("ready", () => ok(p), { once: true });
    p.addEventListener("error", (e) => erro(Error(e.detail?.message ?? "não carregou")), { once: true });
    setTimeout(() => erro(Error("não carregou em 15 s; veja os erros de console acima")), 15000);
  });
  document.body.replaceChildren(p);
  return pronto;
}

// Doze instantes: o começo, o fim, o poster e o meio do movimento de cada toque.
function instantes(dur, teclas, poster) {
  const fim = dur - 0.01;
  const ts = new Set([0, poster, fim]);
  for (const c of teclas) ts.add(Math.min(c.de + 0.35, fim));
  for (let i = 1; ts.size < 12; i++) ts.add(+((dur * ((i * 5) % 12)) / 12 + i * 0.001).toFixed(3));
  const todos = [...ts].sort((a, b) => a - b);
  return todos.length <= 12 ? todos : Array.from({ length: 12 }, (_, i) => todos[Math.round((i * (todos.length - 1)) / 11)]);
}

function pontos(origem) {
  const c = Object.assign(document.createElement("canvas"), { width: 160, height: 90 });
  const x = c.getContext("2d");
  x.drawImage(origem, 0, 0, 160, 90);
  return x.getImageData(0, 0, 160, 90).data;
}

function conferirFicha(ficha, teclas, poster, dur, erros, avisos) {
  for (const campo of ["ordem", "grupo", "titulo", "descricao", "combos"]) if (!ficha[campo]) erros.push(`ficha.json sem "${campo}"`);
  if (!["terminal", "linha", "claude", "janelas"].includes(ficha.grupo)) avisos.push(`grupo "${ficha.grupo}" é novo: falta cor em palco.js e menu.css e nome em menu.js`);
  if (![undefined, "programar", "navegar"].includes(ficha.aba)) erros.push(`aba "${ficha.aba}" não existe; use "programar" ou "navegar"`);
  if (ficha.titulo?.length > 23) avisos.push(`título com ${ficha.titulo.length} letras; acima de 23 não cabe no estilo Pixel`);
  const existem = criarTeclado().nomes;
  for (const n of (ficha.combos ?? []).flatMap((c) => c.teclas)) {
    if (!existem.has(n)) erros.push(`tecla "${n}" não existe no tecladinho (app/menu/teclado.js)`);
  }
  if (!Array.isArray(teclas) || !teclas.length) return erros.push("window.__teclas vazio: passe { teclas } para palco.pronto()");
  if (!(poster >= 0 && poster < dur)) erros.push(`poster ${poster} fora da duração ${dur}`);
  for (const c of teclas) {
    const combo = ficha.combos?.[c.combo];
    if (!combo) { erros.push(`toque em ${c.de}s usa combo ${c.combo}, que não existe na ficha`); continue; }
    if (!(c.de >= 0 && c.ate > c.de && c.ate <= dur)) erros.push(`toque de ${c.de}s a ${c.ate}s não cabe em ${dur}s`);
    if (combo.teclas.some((t) => ["setas", "lados", "verticais"].includes(t)) && !c.seta) erros.push(`toque em ${c.de}s precisa dizer qual "seta" (up, right, down, left)`);
  }
  (ficha.combos ?? []).forEach((_, i) => { if (!teclas.some((c) => c.combo === i)) erros.push(`a combinação ${i} da ficha nunca é apertada na animação`); });
}

window.conferir = async (ficha) => {
  const erros = [];
  const avisos = [];
  const folha = document.createElement("canvas");
  folha.width = W * COLUNAS;
  folha.height = (H * 3 + 30) * ESTILOS.length;
  const x = folha.getContext("2d");
  x.imageSmoothingEnabled = false;
  for (const [e, estilo] of ESTILOS.entries()) {
    const topo = e * (H * 3 + 30);
    x.fillStyle = estilo === "pixel" ? "#2a2147" : "#15434a";
    x.fillRect(0, topo, folha.width, H * 3 + 30);
    x.fillStyle = "#fff";
    x.font = "600 20px sans-serif";
    x.fillText(`${ficha.titulo}: ${estilo}`, 8, topo + 22);
    let p;
    try { p = await carregar(ficha, estilo); } catch (err) { erros.push(`${estilo}: ${err.message}`); continue; }
    const q = p.iframeElement.contentWindow;
    const dur = p.duration;
    if (e === 0) conferirFicha(ficha, q.__teclas, q.__poster, dur, erros, avisos);
    if (Math.abs((q.__duracao ?? dur) - dur) > 0.01) erros.push(`${estilo}: duracao ${q.__duracao} em animacao.js, data-duration ${dur} em index.html`);
    const ts = instantes(dur, q.__teclas ?? [], q.__poster ?? 0);
    const quadros = [];
    for (const [i, t] of ts.entries()) {
      p.seek(t);
      await dorme(120);
      const tela = q.document.querySelector("#palco canvas");
      quadros.push(pontos(tela));
      const X = (i % COLUNAS) * W;
      const Y = topo + 30 + Math.floor(i / COLUNAS) * H;
      x.drawImage(tela, X, Y, W, H);
      x.font = "16px sans-serif";
      x.fillText(`${t.toFixed(2)}s`, X + 8, Y + 18);
    }
    const difere = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 60) n++; return (n / (a.length / 4)) * 100; };
    if (quadros.every((d) => d.every((v, i) => i % 4 !== 3 || v === 0))) erros.push(`${estilo}: nada foi desenhado`);
    if (Math.max(...quadros.map((d) => difere(quadros[0], d))) < 0.5) erros.push(`${estilo}: nada se move`);
    const salto = difere(quadros[0], quadros.at(-1));
    if (salto > 2) avisos.push(`${estilo}: o último quadro difere ${salto.toFixed(1)}% do primeiro; o loop vai dar um salto`);
  }
  return { erros, avisos, imagem: folha.toDataURL("image/png") };
};
window.pronta = true;
