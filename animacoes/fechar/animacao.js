import { criarPalco, metade, quarto, INTEIRO } from "../_comum/palco.js";

const palco = criarPalco({ id: "fechar", duracao: 5.6 });
const { tl } = palco;
const a = Object.assign(palco.painel({ texto: "codigo" }), metade("left"), { foco: 0 });
const b = Object.assign(palco.painel({ texto: "testes" }), quarto("right", "up"), { foco: 0 });
const c = Object.assign(palco.painel({ texto: "servidor" }), quarto("right", "down"));
const foco = Object.assign(palco.moldura(), quarto("right", "down"));
const teclas = [];

function fecha(painel, vizinho, ocupa, t) {
  teclas.push({ de: t - 0.12, ate: t + 0.5, combo: 0 });
  // Um toque para cima antes de sumir deixa claro qual painel foi fechado.
  tl.to(painel, { z: 0.7, duration: 0.16, ease: "power2.out" }, t);
  tl.to(foco, { z: 0.7, brilho: 0, duration: 0.16, ease: "power2.out" }, t);
  tl.to(painel, { escala: 0, rz: -0.25, foco: 0, duration: 0.36, ease: "back.in(1.6)" }, t + 0.14);
  tl.to(vizinho, { ...ocupa, duration: 0.6, ease: "power4.inOut" }, t + 0.36);
  tl.set(foco, { ...ocupa, z: 0 }, t + 0.8);
  tl.to(foco, { brilho: 1, duration: 0.25, ease: "power2.out" }, t + 0.82);
  tl.to(vizinho, { foco: 1, duration: 0.2 }, t + 0.82);
}

fecha(c, b, metade("right"), 0.75);
fecha(b, a, INTEIRO, 2.45);

// Recomeço: os dois painéis voltam aos lugares.
tl.to(foco, { brilho: 0, duration: 0.2 }, 4.35);
tl.to(a, { ...metade("left"), foco: 0, duration: 0.5 }, 4.45);
tl.set(b, { ...quarto("right", "up"), z: 0, rz: 0, foco: 0 }, 4.4);
tl.set(c, { z: 0, rz: 0 }, 4.4);
tl.to(b, { escala: 1, duration: 0.45, ease: "power3.out" }, 4.7);
tl.to(c, { escala: 1, foco: 1, duration: 0.45, ease: "power3.out" }, 4.8);
tl.set(foco, { ...quarto("right", "down"), z: 0 }, 4.7);
tl.to(foco, { brilho: 1, duration: 0.25 }, 5.25);

palco.pronto({ teclas, poster: 0.3 });
