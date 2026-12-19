import { criarPalco, COR, MINI, ESPESSURA, INTEIRO, W, H, THREE } from "../_comum/palco.js";

const palco = criarPalco({ id: "historico", duracao: 7.2 });
const { tl } = palco;

// Um tambor de comandos antigos gira atrás do prompt e trava no que combina.
const N = 8;
const R = 1.3;
const CENTRO = { y: 1.2, z: R * 0.55 };
const BAIXO = { x: 0, y: -1.5, w: W, h: H - 3 };
const tampa = new THREE.Color("#2b7781");
const acesa = new THREE.Color(COR.sol);

const painel = palco.painel({ texto: "testes" });
const tambor = { giro: 0, escala: 0 };
const fichas = [3.6, 5.2, 2.8, 4.6, 5.6, 3.2, 4.9, 4.1].map((comp, i) => {
  const p = palco.placa({ w: 7.4, h: 0.86, raio: 0.16, prof: 0.2 });
  const r = palco.risco({ pai: p.g, w: comp, x: -3.3 + comp / 2, z: 0.22, cor: COR.osso });
  const base = p.desenhar;
  p.aceso = 0;
  p.desenhar = () => {
    const a = (i / N) * Math.PI * 2 + tambor.giro;
    p.y = CENTRO.y + Math.sin(a) * R * tambor.escala;
    p.z = CENTRO.z + Math.cos(a) * R * tambor.escala + p.aceso * 0.25;
    p.rx = -a;
    p.escala = tambor.escala;
    p.mat.color.lerpColors(tampa, acesa, p.aceso);
    r.material.color.set(p.aceso > 0.5 ? COR.tinta : COR.osso);
    base();
  };
  return p;
});
// A ficha escolhida desce do tambor para a linha de comando.
const escolhida = Object.assign(palco.placa({ cor: COR.sol, w: 7.4, h: 0.86, raio: 0.16, prof: 0.2 }), { escala: 0 });
palco.risco({ pai: escolhida.g, w: 3.6, x: -1.5, z: 0.22, cor: COR.tinta });

const passo = (Math.PI * 2) / N;
// Índices que param na frente: ângulo zero quando giro = -i * passo.
const primeira = 6;
const segunda = 5;
const giro1 = Math.PI * 4 - primeira * passo;
const teclas = [];

teclas.push({ de: 0.5, ate: 1.1, combo: 0 });
tl.to(painel, { ...BAIXO, duration: 0.5 }, 0.62);
tl.to(tambor, { escala: 1, duration: 0.5, ease: "back.out(1.4)" }, 0.75);
tl.to(tambor, { giro: giro1, duration: 1.6, ease: "power3.out" }, 0.75);
tl.to(painel, { digita: 1.1, duration: 0.6, ease: "steps(4)" }, 1.3);
tl.to(fichas[primeira], { aceso: 1, duration: 0.2 }, 2.2);

teclas.push({ de: 3.08, ate: 3.6, combo: 0 });
tl.to(fichas[primeira], { aceso: 0, duration: 0.15 }, 3.2);
tl.to(tambor, { giro: giro1 + passo, duration: 0.45, ease: "back.out(1.8)" }, 3.2);
tl.to(fichas[segunda], { aceso: 1, duration: 0.2 }, 3.5);

tl.set(escolhida, { y: CENTRO.y, z: CENTRO.z + R + 0.25, escala: 1 }, 4.5);
tl.to(tambor, { escala: 0, duration: 0.35, ease: "power3.in" }, 4.5);
tl.set(fichas[segunda], { aceso: 0 }, 4.9);
tl.to(escolhida, { y: -0.3, z: ESPESSURA + 0.5, duration: 0.5, ease: "power3.inOut" }, 4.55);
tl.to(painel, { ...INTEIRO, duration: 0.5 }, 4.65);
tl.to(escolhida, { z: ESPESSURA - 0.3, escala: 0.6, x: -1, duration: 0.25, ease: "power2.in" }, 5.05);
tl.set(escolhida, { escala: 0 }, 5.3);
tl.set(painel, { digita: MINI ? 4.2 : 3.6 }, 5.2);
tl.to(painel, { digita: 0, duration: 0.35, ease: "steps(8)" }, 6.6);

palco.pronto({ teclas, poster: 2.8 });
