import { criarPalco, COR, ESPESSURA, MINI, H, W } from "../_comum/palco.js";

const palco = criarPalco({ id: "alternar", duracao: 7.2 });
const { tl } = palco;

// As janelas encolhem lado a lado, a moldura anda por elas e a escolhida volta a ocupar a tela.
const CHEIA = { x: 0, y: 0, w: W, h: H };
const FICHA = (i) => ({ x: (i - 1) * 3.05, y: 0, w: 2.7, h: 2.5 });
const janelas = ["terminal", "navegador", "editor"].map((tipo, i) =>
  Object.assign(palco.janela({ tipo }), FICHA(i), { escala: 0 }));
Object.assign(janelas[0], CHEIA, { escala: 1 });
const PROF = janelas[0].prof;
const moldura = Object.assign(palco.moldura(), FICHA(0), { brilho: 0, z: PROF - ESPESSURA + 0.04 });
moldura.w += 0.15;
moldura.h += 0.15;
const teclas = [];

// Alt fica presa enquanto a fileira está aberta; cada toque de Tab anda uma janela.
function troca(de, caminho, t) {
  teclas.push({ de: t - 0.12, ate: t + 0.4, combo: 0 });
  janelas.forEach((j, i) => {
    if (i === de) tl.to(j, { ...FICHA(i), duration: 0.4 }, t);
    else tl.to(j, { escala: 1, duration: 0.35, ease: "back.out(1.4)" }, t + 0.1);
  });
  tl.set(moldura, { x: FICHA(de).x }, t + 0.2);
  tl.to(moldura, { brilho: 1, duration: 0.15 }, t + 0.3);
  caminho.forEach((i, n) => {
    const quando = t + 0.4 + n * 0.75;
    if (n) teclas.push({ de: quando - 0.12, ate: quando + 0.35, combo: 0 });
    tl.to(moldura, { x: FICHA(i).x, duration: 0.3 }, quando);
  });
  const solta = t + 0.4 + caminho.length * 0.75;
  const alvo = caminho.at(-1);
  tl.to(moldura, { brilho: 0, duration: 0.12 }, solta);
  janelas.forEach((j, i) => {
    if (i === alvo) {
      tl.to(j, { z: 0.5, duration: 0.1 }, solta);
      tl.to(j, { ...CHEIA, duration: 0.45 }, solta);
      tl.to(j, { z: 0, duration: 0.15 }, solta + 0.35);
    } else tl.to(j, { escala: 0, duration: 0.25, ease: "power2.in" }, solta + 0.05);
    // Escondida, a janela já espera no lugar da fileira.
    if (i !== alvo) tl.set(j, FICHA(i), solta + 0.45);
  });
}
troca(0, [1, 2], 0.8);
troca(2, [0], 4.4);

palco.pronto({ teclas, poster: 1.75 });
