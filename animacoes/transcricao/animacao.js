import { criarPalco, COR, ESPESSURA, MINI } from "../_comum/palco.js";

const palco = criarPalco({ id: "transcricao", duracao: 6 });
const { tl } = palco;

// Um resumo guarda camadas embaixo dele; elas se desdobram como sanfona e se fecham de novo.
Object.assign(palco.painel({ texto: "novo" }), { prompt: 0 });
const ALT = 0.82;
const PASSO = 0.94;
const LARG = 8;
const TOPO = PASSO * 1.95;
const PROF = 0.3;
const alt = MINI ? 0.28 : 0.16;

const resumo = Object.assign(palco.placa({ cor: COR.sol, w: LARG, h: ALT, raio: 0.18, prof: PROF }), { z: ESPESSURA + 0.15 });
palco.risco({ pai: resumo.g, cor: COR.tinta, w: 3.4, h: alt, x: -LARG / 2 + 2.1, z: PROF + 0.012 });

const camadas = [[5.2, COR.osso], [3.8, COR.agua], [5.6, COR.agua], [4.4, COR.osso]].map(([comp, cor]) => {
  const p = Object.assign(palco.placa({ cor: "#2b7781", w: LARG - 0.8, h: ALT, raio: 0.18, prof: PROF }), { x: 0.4, z: ESPESSURA, escala: 0 });
  palco.risco({ pai: p.g, cor, w: comp, h: alt, x: -(LARG - 0.8) / 2 + 0.4 + comp / 2, z: PROF + 0.012 });
  return p;
});
const teclas = [];

teclas.push({ de: 0.68, ate: 1.2, combo: 0 });
tl.to(resumo, { y: TOPO, duration: 0.5 }, 0.8);
camadas.forEach((p, i) => {
  const t = 0.9 + i * 0.13;
  tl.set(p, { escala: 1, y: TOPO - PASSO * i * 0.6 }, t);
  tl.fromTo(p, { rx: 1.5, z: ESPESSURA + 0.4 }, { rx: 0, z: ESPESSURA, duration: 0.5, ease: "back.out(1.5)", immediateRender: false }, t);
  tl.to(p, { y: TOPO - PASSO * (i + 1), duration: 0.45, ease: "power3.out" }, t);
});

teclas.push({ de: 3.68, ate: 4.2, combo: 0 });
camadas.forEach((p, i) => {
  const t = 3.8 + (3 - i) * 0.1;
  tl.to(p, { rx: 1.5, y: TOPO - PASSO * i * 0.6, duration: 0.3, ease: "power2.in" }, t);
  tl.set(p, { escala: 0 }, t + 0.3);
});
tl.to(resumo, { y: 0, duration: 0.5 }, 4.3);

palco.pronto({ teclas, poster: 2.4 });
