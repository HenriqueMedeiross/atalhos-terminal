import { criarPalco, COR, MINI, PIXEL, H, W } from "../_comum/palco.js";

const palco = criarPalco({ id: "fixado", duracao: 6.2 });
const { tl } = palco;

// A janela sai do segundo ícone da barra e volta para dentro dele.
const BARRA = 1.35;
const tela = palco.tela();
const barra = Object.assign(palco.placa({ cor: COR.painel, w: W - 0.3, h: BARRA, raio: 0.22, prof: 0.2 }), { y: -H / 2 + BARRA / 2 + 0.15, z: tela.prof });
const chao = tela.prof + barra.prof;
const icones = [COR.agua, COR.sol, COR.lilas, COR.osso].map((cor, i) => {
  const p = Object.assign(palco.placa({ cor, w: 1.1, h: 1, raio: 0.22, prof: 0.35 }), { x: (i - 1.5) * 1.5, y: barra.y, z: chao });
  const n = palco.letreiro(String(i + 1), { alt: MINI ? 1 : 0.85, cor: COR.tinta });
  if (PIXEL) n.scale.multiplyScalar(0.5);
  n.position.set(PIXEL ? 0.07 : 0, 0, p.prof + 0.015);
  p.g.add(n);
  return p;
});
const icone = icones[1];
const NO_ICONE = { x: icone.x, y: icone.y, w: 1, h: 0.9 };
const ABERTA = { x: 0, y: (BARRA + 0.1) / 2, w: W - 1.6, h: H - BARRA - 0.6 };
const janela = Object.assign(palco.janela({ tipo: "navegador" }), NO_ICONE, { z: chao, escala: 0 });
const teclas = [];

function pulo(t) {
  teclas.push({ de: t - 0.12, ate: t + 0.45, combo: 0 });
  tl.to(icone, { z: chao + 0.7, duration: 0.15, ease: "power2.out" }, t);
  tl.to(icone, { z: chao, duration: 0.25, ease: "bounce.out" }, t + 0.15);
}
pulo(0.8);
tl.set(janela, { escala: 1 }, 0.95);
tl.to(janela, { ...ABERTA, duration: 0.55, ease: "power3.out" }, 0.95);
tl.to(janela, { z: tela.prof, duration: 0.3 }, 1.25);

pulo(3.9);
tl.to(janela, { ...NO_ICONE, z: chao, duration: 0.45, ease: "power3.in" }, 3.95);
tl.set(janela, { escala: 0 }, 4.4);

palco.pronto({ teclas, poster: 2.2 });
