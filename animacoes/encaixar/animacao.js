import { criarPalco, ESPESSURA, H, W } from "../_comum/palco.js";

const palco = criarPalco({ id: "encaixar", duracao: 8 });
const { tl } = palco;

// A moldura mostra o lugar de destino e a janela salta para dentro dela.
const tela = palco.tela();
const DENTRO = { w: W - 0.4, h: H - 0.4 };
const SOLTA = { x: 0.5, y: -0.2, w: 4.4, h: 2.9 };
const METADE = { x: -DENTRO.w / 4, y: 0, w: DENTRO.w / 2 - 0.1, h: DENTRO.h };
const CHEIA = { x: 0, y: 0, ...DENTRO };
const janela = Object.assign(palco.janela({ tipo: "navegador" }), SOLTA, { z: tela.prof });
const moldura = Object.assign(palco.moldura(), SOLTA, { brilho: 0, z: tela.prof - ESPESSURA + 0.06 });
const teclas = [];

[["up", CHEIA], ["down", SOLTA], ["left", METADE], ["right", SOLTA]].forEach(([seta, lugar], i) => {
  const t = 0.8 + i * 1.8;
  teclas.push({ de: t - 0.12, ate: t + 0.45, combo: 0, seta });
  tl.set(moldura, lugar, t - 0.02);
  tl.to(moldura, { brilho: 0.45, duration: 0.12 }, t);
  tl.to(janela, { z: tela.prof + 0.8, duration: 0.2, ease: "power2.out" }, t + 0.05);
  tl.to(janela, { ...lugar, duration: 0.45 }, t + 0.15);
  tl.to(janela, { z: tela.prof, duration: 0.18, ease: "power2.in" }, t + 0.45);
  tl.to(moldura, { brilho: 0, duration: 0.2 }, t + 0.65);
});

palco.pronto({ teclas, poster: 5.2 });
