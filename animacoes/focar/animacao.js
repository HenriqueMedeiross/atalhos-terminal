import { criarPalco, quarto } from "../_comum/palco.js";

const palco = criarPalco({ id: "focar", duracao: 5.6 });
const { tl } = palco;
const lugares = {
  a: quarto("left", "up"), b: quarto("right", "up"), c: quarto("right", "down"), d: quarto("left", "down"),
};
const ALTO = 0.5;
const paineis = {};
for (const [k, texto] of [["a", "codigo"], ["b", "testes"], ["c", "servidor"], ["d", "testes"]]) {
  paineis[k] = Object.assign(palco.painel({ texto }), lugares[k], { foco: k === "a" ? 1 : 0, z: k === "a" ? ALTO : 0 });
}
const foco = Object.assign(palco.moldura(), lugares.a, { z: ALTO });
const teclas = [];

[["a", "b", "right"], ["b", "c", "down"], ["c", "d", "left"], ["d", "a", "up"]].forEach(([de, para, seta], i) => {
  const t = 0.55 + i * 1.3;
  teclas.push({ de: t - 0.12, ate: t + 0.45, combo: 0, seta });
  tl.to(paineis[de], { z: 0, foco: 0, duration: 0.45 }, t);
  tl.to(foco, { x: lugares[para].x, y: lugares[para].y, duration: 0.5, ease: "power4.inOut" }, t);
  tl.to(foco, { z: ALTO + 0.7, duration: 0.25, ease: "power2.out" }, t);
  tl.to(foco, { z: ALTO, duration: 0.3, ease: "power2.in" }, t + 0.25);
  tl.to(paineis[para], { z: ALTO, foco: 1, duration: 0.5, ease: "back.out(2.2)" }, t + 0.22);
});

palco.pronto({ teclas, poster: 1.4 });
