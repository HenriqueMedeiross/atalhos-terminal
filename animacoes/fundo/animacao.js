import { criarPalco, COR, ESPESSURA, MINI, W, H } from "../_comum/palco.js";

const palco = criarPalco({ id: "fundo", duracao: 7 });
const { tl } = palco;

// A tarefa ocupa o terminal, desce para a bandeja e segue enchendo a barra enquanto o prompt volta.
const ALTO = 3.5;
const BAIXO = H - ALTO - 0.2;
const painel = Object.assign(palco.painel({ texto: "testes" }), { y: H / 2 - ALTO / 2, h: ALTO, prompt: 0, cheio: 0 });
const bandeja = { y: -H / 2 + BAIXO / 2 };
Object.assign(palco.placa({ cor: COR.lateral, w: W, h: BAIXO, raio: 0.25, prof: 0.18 }), bandeja);

const TW = 7.4;
const TRILHO = TW - 1;
const tarefa = Object.assign(palco.placa({ cor: COR.agua, w: TW, h: 1.35, raio: 0.25, prof: 0.45 }), { y: painel.y, z: ESPESSURA });
const z = 0.462;
const alt = MINI ? 0.5 : 0.36;
palco.risco({ pai: tarefa.g, cor: COR.tinta, w: TRILHO, h: alt, z });
const barra = palco.risco({ pai: tarefa.g, cor: COR.osso, h: alt, z: z + 0.01 });
const anda = palco.livre({
  feito: 0.08,
  desenhar() {
    barra.scale.x = TRILHO * anda.feito;
    barra.position.x = (-TRILHO * (1 - anda.feito)) / 2;
  },
});
const teclas = [{ de: 1.18, ate: 1.75, combo: 0 }];

// A barra nunca para: é a mesma tarefa, só que em outro lugar.
tl.to(anda, { feito: 1, duration: 5.4, ease: "none" }, 0);

tl.to(tarefa, { z: ESPESSURA + 1.1, duration: 0.25, ease: "power2.out" }, 1.3);
tl.to(tarefa, { y: bandeja.y, escala: 0.82, duration: 0.6 }, 1.4);
tl.to(tarefa, { z: 0.18, duration: 0.3, ease: "power2.in" }, 1.75);

// Terminal livre: dá para continuar trabalhando.
tl.to(painel, { cheio: 0.5, duration: 0.3, ease: "power2.out" }, 1.75);
tl.set(painel, { prompt: 1 }, 1.95);
tl.to(painel, { digita: 2.6, duration: 0.7, ease: "steps(7)" }, 2.5);
tl.to(painel, { cheio: 1, digita: 0, duration: 0.5, ease: "power2.out" }, 3.7);

// Terminou: a tarefa dá um pulo e sai; outra começa no lugar.
tl.to(tarefa, { z: 0.7, duration: 0.15, ease: "power2.out" }, 5.4);
tl.to(tarefa, { z: 0.18, duration: 0.2, ease: "power2.in" }, 5.55);
tl.to(tarefa, { escala: 0, duration: 0.3, ease: "back.in(1.6)" }, 5.9);
tl.set(painel, { prompt: 0 }, 6.2);
tl.to(painel, { cheio: 0, duration: 0.2 }, 6.2);
tl.set(anda, { feito: 0.08 }, 6.3);
tl.set(tarefa, { y: painel.y, z: ESPESSURA }, 6.3);
tl.to(tarefa, { escala: 1, duration: 0.4, ease: "back.out(1.4)" }, 6.45);

palco.pronto({ teclas, poster: 3.3 });
