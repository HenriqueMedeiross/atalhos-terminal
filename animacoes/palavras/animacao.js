import { criarPalco, COR, ESPESSURA, THREE } from "../_comum/palco.js";

const palco = criarPalco({ id: "palavras", duracao: 7.2 });
const { tl } = palco;
Object.assign(palco.painel({ texto: "novo" }), { prompt: 0 });

const ALT = 1.25;
const VAO = 0.42;
const INICIO = -4;
const CHAO = ESPESSURA;
const larguras = [1.5, 2.1, 1.3, 1.7];
const clara = new THREE.Color(COR.osso);
const tocada = new THREE.Color(COR.agua);

let x = INICIO;
const palavras = larguras.map((w) => {
  const p = Object.assign(palco.placa({ w, h: ALT, raio: 0.22, prof: 0.45 }), { x: x + w / 2, z: CHAO, toque: 0 });
  p.esq = x;
  x += w + VAO;
  const base = p.desenhar;
  p.desenhar = () => {
    p.mat.color.lerpColors(clara, tocada, p.toque);
    base();
  };
  return p;
});
const FIM = x - VAO / 2;
const antes = (i) => palavras[i].esq - VAO / 2;
const cursor = Object.assign(palco.placa({ cor: COR.sol, w: 0.26, h: 1.8, raio: 0.1, prof: 0.6 }), { x: FIM, z: CHAO });
const teclas = [];

function pula(para, sobre, seta, t) {
  teclas.push({ de: t - 0.12, ate: t + 0.35, combo: 0, seta });
  tl.to(cursor, { x: para, duration: 0.42, ease: "power2.inOut" }, t);
  tl.to(cursor, { z: CHAO + 1.5, duration: 0.21, ease: "power2.out" }, t);
  tl.to(cursor, { z: CHAO, duration: 0.21, ease: "power2.in" }, t + 0.21);
  tl.to(palavras[sobre], { toque: 1, z: CHAO - 0.18, duration: 0.16, ease: "power2.out" }, t + 0.1);
  tl.to(palavras[sobre], { toque: 0, z: CHAO, duration: 0.35, ease: "power2.inOut" }, t + 0.34);
}

// Grãos em que a palavra se desfaz. O espalhamento é fixo por índice, sem sorteio.
function graos(i) {
  const { esq } = palavras[i];
  const w = larguras[i];
  const p = { p: 0 };
  const cubo = new THREE.BoxGeometry(0.34, 0.34, 0.34);
  const mat = new THREE.MeshLambertMaterial({ color: COR.sol });
  const itens = Array.from({ length: 14 }, (_, k) => {
    const m = new THREE.Mesh(cubo, mat);
    m.castShadow = true;
    palco.mundo.add(m);
    const a = k * 2.399;
    return { m, a, x: esq + ((k % 7) + 0.5) * (w / 7), y: k < 7 ? 0.3 : -0.3, v: 0.7 + ((k * 37) % 10) / 12 };
  });
  return palco.livre({
    estado: p,
    desenhar() {
      for (const g of itens) {
        g.m.visible = p.p > 0.001 && p.p < 0.999;
        g.m.position.set(g.x + Math.cos(g.a) * g.v * p.p, g.y + Math.sin(g.a) * g.v * p.p, CHAO + 0.3 + Math.sin(p.p * Math.PI) * g.v * 1.4);
        g.m.rotation.set(p.p * g.a, p.p * 3, 0);
        g.m.scale.setScalar(Math.max(1 - p.p, 0.001));
      }
    },
  }).estado;
}
const po = { 2: graos(2), 1: graos(1) };

function apaga(i, recuo, t) {
  teclas.push({ de: t - 0.12, ate: t + 0.4, combo: 1 });
  tl.fromTo(po[i], { p: 0 }, { p: 1, duration: 0.7, ease: "power2.out", immediateRender: false }, t + 0.02);
  tl.to(palavras[i], { escala: 0, duration: 0.1, ease: "none" }, t);
  const passo = larguras[i] + VAO;
  tl.to([cursor, palavras[3]], { x: `-=${passo}`, duration: 0.42, ease: "power4.inOut" }, t + 0.16);
}

pula(antes(3), 3, "left", 0.55);
pula(antes(2), 2, "left", 1.2);
pula(antes(3), 2, "right", 2.05);
apaga(2, 0, 3.05);
apaga(1, 0, 4.1);

// Recomeço: as palavras voltam e o cursor vai para o fim.
tl.to(palavras[3], { x: palavras[3].x, duration: 0.45 }, 5.6);
tl.to(cursor, { x: FIM, duration: 0.45 }, 5.6);
tl.to(palavras[1], { escala: 1, duration: 0.35, ease: "back.out(1.6)" }, 5.9);
tl.to(palavras[2], { escala: 1, duration: 0.35, ease: "back.out(1.6)" }, 6.0);

palco.pronto({ teclas, poster: 3.22 });
