import { criarPalco } from "../_comum/palco.js";

const palco = criarPalco({ id: "mesas", duracao: 6.8 });
const { tl } = palco;

// Três áreas de trabalho numa esteira: a do centro é a que você vê, as vizinhas esperam dos lados.
const TW = 5.3;
const TH = 4.4;
const JANELAS = [
  [["terminal", -1.2, 0, 2.4, 3.7], ["terminal", 1.3, 0, 2.2, 3.7]],
  [["navegador", 0, 0, 4.7, 3.7]],
  [["editor", -0.8, 0.35, 3.1, 3], ["navegador", 1.1, -0.45, 2.5, 2.7, 0.45]],
];
const esteira = palco.livre({ centro: 1, desenhar() {} });
JANELAS.forEach((lista, i) => {
  const mesa = palco.tela({ w: TW, h: TH });
  for (const [tipo, x, y, w, h, z = 0] of lista) Object.assign(palco.janela({ tipo, pai: mesa.g, w, h }), { x, y, z: mesa.prof + z });
  const base = mesa.desenhar;
  mesa.desenhar = (t) => {
    const lugar = i - esteira.centro;
    const perto = Math.max(0, 1 - Math.abs(lugar));
    const longe = Math.max(0, Math.abs(lugar) - 1);
    mesa.escala = (0.3 + 0.7 * perto) * (1 - longe);
    mesa.x = Math.sign(lugar) * (Math.min(Math.abs(lugar), 1) * 3.62 + longe * 0.6);
    mesa.z = perto * 0.5;
    base(t);
  };
});
const teclas = [];
[["right", 2], ["left", 1], ["left", 0], ["right", 1]].forEach(([seta, centro], i) => {
  const t = 0.8 + i * 1.45;
  teclas.push({ de: t - 0.12, ate: t + 0.45, combo: 0, seta });
  tl.to(esteira, { centro, duration: 0.6 }, t);
});

palco.pronto({ teclas, poster: 0 });
