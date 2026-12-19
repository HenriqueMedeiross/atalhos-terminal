import { criarPalco, COR, ESPESSURA } from "../_comum/palco.js";

const palco = criarPalco({ id: "quebrar", duracao: 6.4 });
const { tl } = palco;

// A linha se parte no cursor: o que vem depois cai para a linha de baixo, e a caixa cresce.
const PASSO = 1.6;
const ESQ = -3.9;
const VAO = 0.42;
const caixa = Object.assign(palco.painel({ texto: "novo" }), { prompt: 0, h: 1.9 });
const larguras = [2, 2.6, 2.2];
let x = ESQ;
const palavras = larguras.map((w) => {
  const p = Object.assign(palco.placa({ cor: COR.osso, w, h: 1.05, raio: 0.2, prof: 0.45 }), { x: x + w / 2, z: ESPESSURA });
  x += w + VAO;
  return p;
});
const borda = (i) => palavras[i].x - larguras[i] / 2 - VAO / 2;
const cursor = Object.assign(palco.placa({ cor: COR.sol, w: 0.26, h: 1.5, raio: 0.1, prof: 0.6 }), { x: borda(1), z: ESPESSURA });
const teclas = [];

function quebra(movidas, linhas, t) {
  teclas.push({ de: t - 0.12, ate: t + 0.45, combo: 0 });
  // A caixa cresce para os dois lados, então tudo sobe meia linha.
  tl.to(caixa, { h: 1.9 + PASSO * linhas, duration: 0.45 }, t);
  const topo = (PASSO * linhas) / 2;
  palavras.forEach((p, i) => {
    const desce = movidas.indexOf(i);
    if (desce < 0) {
      tl.to(p, { y: topo - PASSO * Math.min(i, linhas), duration: 0.45 }, t);
      return;
    }
    const antes = movidas.slice(0, desce).reduce((s, k) => s + larguras[k] + VAO, 0);
    const quando = t + 0.06 + desce * 0.07;
    tl.to(p, { x: ESQ + antes + larguras[i] / 2, y: topo - PASSO * linhas, duration: 0.6 }, quando);
    tl.to(p, { z: ESPESSURA + 1.1, duration: 0.3, ease: "power2.out" }, quando);
    tl.to(p, { z: ESPESSURA, duration: 0.3, ease: "power2.in" }, quando + 0.3);
  });
  tl.to(cursor, { x: ESQ - VAO / 2, y: topo - PASSO * linhas, duration: 0.55 }, t);
}

quebra([1, 2], 1, 0.75);
// O cursor anda até depois da segunda palavra e quebra de novo.
tl.to(cursor, { x: ESQ + larguras[1] + VAO / 2, duration: 0.35 }, 1.95);
quebra([2], 2, 2.75);

// Recomeço: tudo volta para uma linha só.
const inicio = palavras.map((p) => p.x);
palavras.forEach((p, i) => tl.to(p, { x: inicio[i], y: 0, duration: 0.6 }, 5.2));
tl.to(cursor, { x: cursor.x, y: 0, duration: 0.6 }, 5.2);
tl.to(caixa, { h: 1.9, duration: 0.6 }, 5.2);

palco.pronto({ teclas, poster: 1.75 });
