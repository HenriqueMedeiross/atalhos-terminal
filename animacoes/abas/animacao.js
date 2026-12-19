import { criarPalco, COR, MINI, THREE } from "../_comum/palco.js";

const palco = criarPalco({ id: "abas", duracao: 7, camera: { z: 13.4, alvoY: 0.1 } });
const { tl } = palco;
const CW = 6.9;
const CH = MINI ? 3.3 : 3.7;
const ABA = MINI ? 0.95 : 0.62; // altura da orelha da aba
const PASSO = MINI ? 1.25 : 1.05; // quanto cada carta de trás aparece
const apagada = new THREE.Color("#2d6f78");
const acesa = new THREE.Color(COR.sol);

// Cada carta é um painel com a própria aba, deslocada para todas ficarem visíveis.
const cartas = ["codigo", "servidor", "novo"].map((texto, i) => {
  const p = Object.assign(palco.painel({ texto }), { w: CW, h: CH, lugar: i, gira: 0, chega: i < 2 ? 1 : 0 });
  const { mat } = Object.assign(palco.placa({ w: 1.9, h: ABA, pai: p.g }), { x: -CW / 2 + 1.15 + i * 2.05, y: CH / 2 + ABA / 2 - 0.14, z: 0.02 });
  const base = p.desenhar;
  p.desenhar = (t) => {
    const s = Math.sin(Math.PI * p.gira);
    p.x = s * 4.2;
    p.y = p.lugar * PASSO - PASSO + (1 - p.chega) * 1.6;
    p.z = (MINI ? 1.5 : 1.3) - p.lugar * (MINI ? 0.7 : 0.55) + s * 0.5 + (1 - p.chega) * 3;
    p.ry = s * 0.5;
    p.rz = -s * 0.12;
    p.escala = p.chega * (1 - s * 0.48);
    p.foco = Math.max(0, 1 - p.lugar);
    mat.color.lerpColors(apagada, acesa, p.foco);
    base(t);
  };
  return p;
});
cartas[2].lugar = 0;
const teclas = [];

// Ctrl+Shift+T: a aba nova cai na frente e as outras recuam.
teclas.push({ de: 0.58, ate: 1.2, combo: 0 });
tl.to(cartas[2], { chega: 1, duration: 0.65, ease: "power3.out" }, 0.75);
tl.to(cartas[0], { lugar: 1, duration: 0.5 }, 0.7);
tl.to(cartas[1], { lugar: 2, duration: 0.5 }, 0.7);
tl.to(cartas[2], { digita: 1.4, duration: 0.4, ease: "steps(6)" }, 1.4);

// Ctrl+Tab: a carta da frente dá a volta e vai para o fim da pilha.
[[2, 0, 1], [0, 1, 2], [1, 2, 0]].forEach(([frente, segunda, terceira], i) => {
  const t = 2.3 + i * 1.2;
  teclas.push({ de: t - 0.12, ate: t + 0.45, combo: 1 });
  tl.fromTo(cartas[frente], { gira: 0 }, { gira: 1, duration: 0.75, ease: "power2.inOut", immediateRender: false }, t);
  tl.to(cartas[frente], { lugar: 2, duration: 0.3, ease: "none" }, t + 0.22);
  tl.to(cartas[segunda], { lugar: 0, duration: 0.5 }, t + 0.2);
  tl.to(cartas[terceira], { lugar: 1, duration: 0.5 }, t + 0.2);
});

// Recomeço: a terceira aba sai e a pilha volta ao início.
tl.to(cartas[2], { chega: 0, duration: 0.45, ease: "power3.in" }, 6.0);
tl.to(cartas[0], { lugar: 0, duration: 0.45 }, 6.3);
tl.to(cartas[1], { lugar: 1, duration: 0.45 }, 6.3);

palco.pronto({ teclas, poster: 1.9 });
