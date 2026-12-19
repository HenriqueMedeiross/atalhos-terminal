import { criarPalco, COR, MINI, PIXEL, THREE, H, W } from "../_comum/palco.js";

const palco = criarPalco({ id: "numero", duracao: 6 });
const { tl } = palco;

// Quatro abas numeradas: um salto só leva da 1 à 3, sem passar pela 2.
const ABA = 1.35;
const LARG = W / 4;
const CORPO = { h: H - ABA - 0.1, y: -(ABA + 0.1) / 2 };
const apagada = new THREE.Color(PIXEL ? "#235b66" : "#2d6f78");
const acesa = new THREE.Color(COR.sol);
const abas = [1, 2, 3, 4].map((numero, i) => {
  const p = Object.assign(palco.placa({ w: LARG - 0.2, h: ABA, raio: 0.22 }), {
    x: -W / 2 + LARG * (i + 0.5), y: H / 2 - ABA / 2, acesa: i === 0 ? 1 : 0,
  });
  const n = palco.letreiro(String(numero), { alt: MINI ? 1.25 : 1, cor: COR.osso });
  const escuro = palco.letreiro(String(numero), { alt: MINI ? 1.25 : 1, cor: COR.tinta });
  for (const m of [n, escuro]) {
    if (PIXEL) m.scale.multiplyScalar(0.5);
    m.position.set(PIXEL ? 0.07 : 0, 0, p.prof + 0.015);
    p.g.add(m);
  }
  const base = p.desenhar;
  p.desenhar = (t) => {
    p.z = p.acesa * 0.35;
    p.mat.color.lerpColors(apagada, acesa, p.acesa);
    n.visible = p.acesa < 0.5;
    escuro.visible = !n.visible;
    base(t);
  };
  return p;
});

// O conteúdo da aba escolhida sobe; o da outra some.
const antes = Object.assign(palco.painel({ texto: "codigo" }), CORPO);
const depois = Object.assign(palco.painel({ texto: "testes" }), CORPO, { escala: 0, cheio: 0, foco: 1 });

const bola = Object.assign(palco.placa({ cor: COR.sol, w: 0.7, h: 0.7, raio: 0.34, prof: 0.4 }), { x: abas[0].x, y: abas[0].y, z: 0.5, escala: 0 });
const teclas = [{ de: 0.88, ate: 1.5, combo: 0 }];

function salta(de, para, t, some, surge) {
  tl.set(bola, { x: abas[de].x, escala: 1 }, t);
  tl.to(abas[de], { acesa: 0, duration: 0.2 }, t);
  tl.to(bola, { x: abas[para].x, duration: 0.6, ease: "power1.inOut" }, t);
  tl.to(bola, { z: 1.7, duration: 0.3, ease: "power2.out" }, t);
  tl.to(bola, { z: 0.5, duration: 0.3, ease: "power2.in" }, t + 0.3);
  tl.set(bola, { escala: 0 }, t + 0.6);
  tl.to(abas[para], { acesa: 1, duration: 0.15, ease: "power2.out" }, t + 0.55);
  tl.set(some, { escala: 0, cheio: 0 }, t + 0.6);
  tl.set(surge, { escala: 1 }, t + 0.6);
  tl.to(surge, { cheio: 1, duration: 0.45, ease: "power2.out" }, t + 0.6);
}
salta(0, 2, 1, antes, depois);
// Recomeço: volta para a aba 1.
salta(2, 0, 4.4, depois, antes);

palco.pronto({ teclas, poster: 2.6 });
