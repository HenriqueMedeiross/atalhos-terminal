import { criarPalco, COR, ESPESSURA, W, H, THREE } from "../_comum/palco.js";

const palco = criarPalco({ id: "modos", duracao: 5.6 });
const { tl } = palco;

// Um bloco de quatro faces rola sob o terminal; a face de cima é o modo atual.
const LADO = 1.75;
const COMP = W;
const ALTO = H - LADO - 0.3;
Object.assign(palco.painel({ texto: "codigo" }), { y: H / 2 - ALTO / 2, h: ALTO });

const MODOS = [
  ["Manual", COR.osso, "MANUAL"], ["Aceitar edições", COR.lilas, "ACEITAR"], ["Plano", COR.agua, "PLANO"], ["Automático", COR.sol, "AUTO"],
];
const eixo = new THREE.Group();
palco.mundo.add(eixo);
const miolo = new THREE.Mesh(new THREE.BoxGeometry(COMP - 0.16, LADO - 0.2, LADO - 0.2), new THREE.MeshLambertMaterial({ color: COR.lateral }));
eixo.add(miolo);
const letras = MODOS.map(([nome, cor, curto], i) => {
  const face = new THREE.Group();
  face.rotation.x = i * (Math.PI / 2);
  eixo.add(face);
  const p = Object.assign(palco.placa({ cor, w: COMP, h: LADO, raio: 0.2, prof: 0.3, pai: face }), { z: LADO / 2 - 0.3 });
  const texto = palco.letreiro(nome, { alt: 1.35, curto });
  texto.position.z = 0.312;
  p.g.add(texto);
  return texto.material;
});

const rolo = palco.livre({
  giro: 0,
  desenhar() {
    // Sobe nas quinas para não atravessar a mesa.
    const sobe = Math.abs(Math.sin(rolo.giro * 2)) * LADO * 0.21;
    eixo.position.set(0, -H / 2 + LADO / 2, LADO / 2 + sobe);
    eixo.rotation.x = -rolo.giro;
    // Só a face de cima se lê; a próxima aparece enquanto o bloco rola.
    letras.forEach((m, i) => { m.opacity = Math.max(0, Math.cos(i * (Math.PI / 2) - rolo.giro) * 1.6 - 0.6); });
  },
});

const teclas = [];
for (let i = 0; i < 4; i++) {
  const t = 0.75 + i * 1.3;
  teclas.push({ de: t - 0.12, ate: t + 0.45, combo: 0 });
  tl.to(rolo, { giro: (i + 1) * (Math.PI / 2), duration: 0.55, ease: "back.out(1.5)" }, t);
}

palco.pronto({ teclas, poster: 1.7 });
