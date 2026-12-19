import { criarPalco, COR, MINI, ESPESSURA, THREE } from "../_comum/palco.js";

const palco = criarPalco({ id: "voltar", duracao: 6.6 });
const { tl } = palco;
const painel = Object.assign(palco.painel({ texto: "resposta" }), { cheio: 0.2, prompt: 0 });

// O anel conta o estado: gira enquanto o Claude responde, para no Esc e roda para trás no Esc Esc.
const R = MINI ? 1.15 : 0.95;
const TUBO = MINI ? 0.24 : 0.15;
const ARCO = Math.PI * 1.55;
const mat = new THREE.MeshLambertMaterial({ color: COR.agua });
const anel = new THREE.Group();
const corpo = new THREE.Mesh(new THREE.TorusGeometry(R, TUBO, 16, 64, ARCO), mat);
const ponta = new THREE.Mesh(new THREE.ConeGeometry(TUBO * 2.5, TUBO * 4.2, 24), mat);
ponta.position.set(Math.cos(ARCO) * R, Math.sin(ARCO) * R, 0);
ponta.rotation.z = ARCO;
const pausa = new THREE.Group();
for (const lado of [-1, 1]) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(R * 0.26, R * 0.85, TUBO * 1.6), mat);
  b.position.x = lado * R * 0.26;
  pausa.add(b);
}
const gira = new THREE.Group();
gira.add(corpo, ponta);
// O toro vem aberto nas duas pontas do arco.
for (const a of [0, ARCO]) {
  const tampa = new THREE.Mesh(new THREE.SphereGeometry(TUBO, 16, 12), mat);
  tampa.position.set(Math.cos(a) * R, Math.sin(a) * R, 0);
  gira.add(tampa);
}
anel.add(gira, pausa);
anel.traverse((m) => { m.castShadow = true; });
palco.mundo.add(anel);

const agua = new THREE.Color(COR.agua);
const sol = new THREE.Color(COR.sol);
const e = palco.livre({
  giro: 0, seta: 0, pausa: 0, cor: 0, escala: 1,
  desenhar() {
    anel.position.set(2.6, MINI ? 0.2 : 0.7, ESPESSURA + (MINI ? 0.9 : 0.7));
    anel.scale.setScalar(e.escala);
    gira.rotation.z = e.giro;
    ponta.scale.setScalar(Math.max(e.seta, 0.001));
    pausa.scale.setScalar(Math.max(e.pausa, 0.001));
    mat.color.lerpColors(agua, sol, e.cor);
  },
});
const VOLTA = Math.PI * 2;
const teclas = [];

// Respondendo
tl.to(painel, { cheio: 0.85, duration: 1.9, ease: "none" }, 0);
tl.to(e, { giro: -VOLTA * 2, duration: 1.9, ease: "none" }, 0);

// Esc: tudo para no lugar.
teclas.push({ de: 1.78, ate: 2.35, combo: 0 });
tl.to(e, { cor: 1, pausa: 1, duration: 0.15, ease: "power2.out" }, 1.9);
tl.to(e, { escala: 1.3, duration: 0.1, ease: "power2.out" }, 1.9);
tl.to(e, { escala: 1, duration: 0.35, ease: "back.out(2)" }, 2.0);
tl.to(painel, { z: -0.12, duration: 0.08, ease: "power2.out" }, 1.9);
tl.to(painel, { z: 0, duration: 0.3, ease: "power2.out" }, 1.98);
tl.set(painel, { prompt: 1 }, 2.1);

// Esc Esc: a conversa rebobina até um ponto anterior.
teclas.push({ de: 3.3, ate: 3.46, combo: 1, indice: 0 }, { de: 3.54, ate: 3.95, combo: 1, indice: 1 });
tl.to(e, { pausa: 0, seta: 1, duration: 0.2, ease: "power2.out" }, 3.62);
tl.to(e, { giro: 0, duration: 1.25, ease: "power2.inOut" }, 3.7);
tl.set(painel, { prompt: 0 }, 3.7);
tl.to(painel, { cheio: 0.2, duration: 1.15, ease: "power2.inOut" }, 3.75);
tl.set(painel, { prompt: 1 }, 5.0);

// Recomeço
tl.to(e, { seta: 0, cor: 0, duration: 0.3 }, 6.15);
tl.set(painel, { prompt: 0 }, 6.45);

palco.pronto({ teclas, poster: 4.3 });
