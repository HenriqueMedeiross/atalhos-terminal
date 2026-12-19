import { criarPalco, COR, ESPESSURA, MINI, THREE, H, W } from "../_comum/palco.js";

const palco = criarPalco({ id: "buscar", duracao: 6.6 });
const { tl } = palco;

// A caixa de busca desce no canto; a cada letra digitada, as palavras iguais acendem.
Object.assign(palco.painel({ texto: "novo" }), { prompt: 0 });
const z = ESPESSURA + 0.02;
const ALT = MINI ? 0.36 : 0.26;
const PASSO = 0.84;
const CINZA = new THREE.Color("#8f86a8");
const FRIO = MINI ? CINZA : new THREE.Color("#6f9a96");
const SOL = new THREE.Color(COR.sol);
// Cada linha é uma lista de palavras; as negativas são as procuradas.
const palavras = [];
[[1.2, 2.2], [0.9, -1.5, 2.6], [2.4, 1.1, 1.6], [1.7, 2.3, -1.5], [-1.5, 2.8]].forEach((linha, l) => {
  let x = -W / 2 + 0.6;
  for (const p of linha) {
    const w = Math.abs(p);
    const m = palco.risco({ w, h: ALT, x: x + w / 2, y: H / 2 - 0.85 - l * PASSO, z });
    palavras.push({ m, alvo: p < 0, w, l });
    x += w + 0.35;
  }
});
const achados = palavras.filter((p) => p.alvo);
const busca = palco.livre({
  a0: 0, a1: 0, a2: 0,
  desenhar() {
    for (const p of palavras) {
      const a = p.alvo ? busca[`a${achados.indexOf(p)}`] : 0;
      p.m.material.color.lerpColors(FRIO, SOL, Math.min(a, 1));
      p.m.scale.set(p.w * (1 + a * 0.12), ALT * (1 + a * 0.7), 1);
      p.m.position.z = z + a * 0.02;
    }
  },
});

const CW = 4;
const caixa = Object.assign(palco.placa({ cor: COR.osso, w: CW, h: 1.15, raio: 0.22, prof: 0.4 }), { x: W / 2 - CW / 2 - 0.2, y: H / 2 - 0.5, z: ESPESSURA + 0.3, escala: 0 });
const topo = 0.412;
const lupa = new THREE.Group();
const tinta = new THREE.MeshBasicMaterial({ color: COR.tinta });
const aro = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.27, 20), tinta);
const cabo = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.13), tinta);
cabo.position.set(0.27, -0.27, 0);
cabo.rotation.z = -Math.PI / 4;
lupa.add(aro, cabo);
lupa.position.set(-CW / 2 + 0.55, 0.06, topo);
caixa.g.add(lupa);
const risco = palco.risco({ pai: caixa.g, cor: COR.tinta, h: ALT, z: topo });
const escrita = palco.livre({
  w: 0,
  desenhar() {
    risco.visible = escrita.w > 0.05;
    risco.scale.x = Math.max(escrita.w, 0.01);
    risco.position.x = -CW / 2 + 1.15 + escrita.w / 2;
  },
});
const teclas = [{ de: 0.68, ate: 1.25, combo: 0 }];

tl.to(caixa, { escala: 1, duration: 0.4, ease: "back.out(1.6)" }, 0.8);
tl.to(escrita, { w: 1.5, duration: 0.8, ease: "steps(5)" }, 1.6);
achados.forEach((_, i) => {
  tl.to(busca, { [`a${i}`]: 1.8, duration: 0.14, ease: "power2.out" }, 2.4 + i * 0.16);
  tl.to(busca, { [`a${i}`]: 1, duration: 0.25, ease: "power2.inOut" }, 2.54 + i * 0.16);
});

// Recomeço.
tl.to(caixa, { escala: 0, duration: 0.35, ease: "back.in(1.6)" }, 5.4);
tl.to(busca, { a0: 0, a1: 0, a2: 0, duration: 0.3 }, 5.5);
tl.set(escrita, { w: 0 }, 5.9);

palco.pronto({ teclas, poster: 4 });
