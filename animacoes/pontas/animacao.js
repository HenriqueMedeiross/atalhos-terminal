import { criarPalco, COR, ESPESSURA, H } from "../_comum/palco.js";

const palco = criarPalco({ id: "pontas", duracao: 6 });
const { tl } = palco;

// O cursor corre a linha inteira de uma vez e as palavras se abaixam quando ele passa.
Object.assign(palco.painel({ texto: "novo" }), { prompt: 0, h: 2.3 });
const VAO = 0.34;
const larguras = [0.9, 1.8, 1.3, 1.6, 0.8];
let x = -(larguras.reduce((s, w) => s + w, 0) + VAO * 4) / 2;
const palavras = larguras.map((w) => {
  const p = Object.assign(palco.placa({ cor: COR.osso, w, h: 1, raio: 0.2, prof: 0.4 }), { x: x + w / 2, z: ESPESSURA });
  x += w + VAO;
  return p;
});
const PONTA = x - VAO + 0.26;
const cursor = Object.assign(palco.placa({ cor: COR.sol, w: 0.28, h: 1.55, raio: 0.12, prof: 0.75 }), { x: PONTA, z: ESPESSURA });
// Rastro: uma faixa amarela esticada entre onde o cursor estava e onde está.
const faixa = palco.risco({ cor: COR.sol, h: 0.2, y: -0.86, z: ESPESSURA + 0.02 });
const rastro = palco.livre({
  x: PONTA,
  desenhar() {
    const w = Math.abs(cursor.x - rastro.x);
    faixa.visible = w > 0.05;
    faixa.scale.x = Math.max(w, 0.01);
    faixa.position.x = (cursor.x + rastro.x) / 2;
  },
});
const teclas = [];

function corre(combo, para, t) {
  teclas.push({ de: t - 0.12, ate: t + 0.45, combo });
  tl.to(cursor, { x: para, duration: 0.5, ease: "power2.inOut" }, t);
  tl.to(rastro, { x: para, duration: 0.45, ease: "power2.inOut" }, t + 0.45);
  const ordem = para < 0 ? [...palavras].reverse() : palavras;
  ordem.forEach((p, i) => {
    const quando = t + 0.12 + i * 0.06;
    tl.to(p, { z: ESPESSURA - 0.28, duration: 0.1, ease: "power2.out" }, quando);
    tl.to(p, { z: ESPESSURA, duration: 0.3, ease: "back.out(2.5)" }, quando + 0.1);
  });
}
corre(0, -PONTA, 0.9);
corre(1, PONTA, 3.2);

palco.pronto({ teclas, poster: 1.45 });
