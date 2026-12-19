import { criarPalco, COR, ESPESSURA, MINI, H, W } from "../_comum/palco.js";

const palco = criarPalco({ id: "rolar", duracao: 7 });
const { tl } = palco;

// A saída é mais longa que a janela: o texto corre, e a barra ao lado diz onde você está.
Object.assign(palco.painel({ texto: "novo" }), { prompt: 0 });
const PASSO = MINI ? 0.72 : 0.5;
const ALT = MINI ? 0.3 : 0.18;
const CABEM = Math.floor((H - 0.6) / PASSO);
const FIM = 10;
const z = ESPESSURA + 0.02;
const UTIL = W - 2.2;
const tons = [COR.osso, COR.agua, COR.osso, COR.agua, COR.lilas];
const linhas = Array.from({ length: CABEM + FIM }, (_, i) => {
  // A linha amarela lá em cima é o que se procura.
  const alvo = i === 1;
  const comp = alvo ? 0.95 : 0.35 + ((i * 37) % 60) / 100;
  const m = palco.risco({ cor: alvo ? COR.sol : tons[(i * 3) % tons.length], w: UTIL * comp, h: alvo ? ALT * 1.5 : ALT, z });
  m.position.x = -W / 2 + 0.6 + (UTIL * comp) / 2;
  return m;
});
const CURSO = H - 0.8;
const PEGA = CURSO * 0.32;
palco.risco({ cor: COR.lateral, w: MINI ? 0.22 : 0.14, h: CURSO, x: W / 2 - 0.6, z });
const rolo = palco.livre({
  pos: FIM,
  desenhar() {
    linhas.forEach((m, i) => {
      const y = H / 2 - 0.3 - PASSO / 2 - (i - rolo.pos) * PASSO;
      m.position.y = y;
      m.visible = Math.abs(y) < H / 2 - 0.3;
    });
    pega.y = (CURSO - PEGA) * (0.5 - rolo.pos / FIM); // pega entra depois do rolo, para andar no mesmo quadro
  },
});
const pega = Object.assign(palco.placa({ cor: COR.osso, w: 0.5, h: PEGA, raio: 0.2, prof: 0.4 }), { x: W / 2 - 0.6, z: ESPESSURA });
const teclas = [];

// Toques separados no começo, depois a tecla fica presa.
function rola(seta, t, ate) {
  const sinal = seta === "up" ? -1 : 1;
  const de = rolo.alvo ?? FIM;
  [0, 1].forEach((i) => {
    teclas.push({ de: t + i * 0.4 - 0.1, ate: t + i * 0.4 + 0.18, combo: 0, seta });
    tl.to(rolo, { pos: de + sinal * (i + 1), duration: 0.16, ease: "power2.out" }, t + i * 0.4);
  });
  teclas.push({ de: t + 0.7, ate: t + 2.0, combo: 0, seta });
  tl.to(rolo, { pos: ate, duration: 1.2, ease: "none" }, t + 0.8);
  rolo.alvo = ate;
}
rola("up", 0.7, 0);
rola("down", 3.9, FIM);

palco.pronto({ teclas, poster: 2.9 });
