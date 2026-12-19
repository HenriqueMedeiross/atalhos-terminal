import { criarPalco, metade, INTEIRO, W, H } from "../_comum/palco.js";

const palco = criarPalco({ id: "dividir", duracao: 8.4 });
const atual = palco.painel({ texto: "codigo" });
const foco = palco.moldura();
const { tl } = palco;

const OPOSTO = { left: "right", right: "left", up: "down", down: "up" };
const VEM_DE = { left: [-1, 0], right: [1, 0], up: [0, 1], down: [0, -1] };
const teclas = [];

["right", "down", "left", "up"].forEach((dir, i) => {
  const t = 0.45 + i * 2;
  const [dx, dy] = VEM_DE[dir];
  const destino = metade(dir);
  const novo = palco.painel({ texto: "novo" });
  Object.assign(novo, destino, { escala: 0 });
  const fora = { x: destino.x + dx * W * 0.16, y: destino.y + dy * H * 0.2 };

  teclas.push({ de: t - 0.12, ate: t + 0.5, combo: 0, seta: dir });

  // O painel atual cede a metade e o novo entra pelo lado da seta.
  tl.to(atual, { ...metade(OPOSTO[dir]), duration: 0.6, ease: "power4.inOut" }, t);
  tl.to(atual, { foco: 0, duration: 0.2 }, t + 0.2);
  tl.fromTo(novo,
    { ...fora, z: 1.5, escala: 0, ry: dx * 0.7, rx: -dy * 0.7, digita: 0 },
    { x: destino.x, y: destino.y, z: 0, escala: 1, ry: 0, rx: 0, duration: 0.7, ease: "power3.out", immediateRender: false }, t + 0.12);
  tl.to(foco, { ...destino, duration: 0.6, ease: "power4.inOut" }, t + 0.1);
  tl.to(novo, { digita: 1.5, duration: 0.45, ease: "steps(6)" }, t + 0.85);

  // Volta ao painel inteiro para mostrar a próxima direção.
  tl.to(novo, { ...fora, z: 0.9, escala: 0, duration: 0.38, ease: "power3.in" }, t + 1.45);
  tl.to(atual, { ...INTEIRO, foco: 1, duration: 0.4, ease: "power3.inOut" }, t + 1.52);
  tl.to(foco, { ...INTEIRO, duration: 0.4, ease: "power3.inOut" }, t + 1.52);
});

palco.pronto({ teclas, poster: 1.6 });
