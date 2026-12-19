import { criarPalco, COR, ESPESSURA, MINI, W, H } from "../_comum/palco.js";

const palco = criarPalco({ id: "editor", duracao: 6.6 });
const { tl } = palco;

// O texto salta do prompt, abre uma folha grande, cresce e volta para o prompt.
const PROMPT = { x: -2, y: -H / 2 + 0.95 };
const painel = Object.assign(palco.painel({ texto: "novo" }), { digita: 1.8, h: 1.9, y: PROMPT.y });
const FOLHA = { w: 7.8, h: 4.5 };
const folha = Object.assign(palco.placa({ cor: COR.osso, ...FOLHA, raio: 0.25, prof: 0.35 }), { ...PROMPT, z: ESPESSURA, escala: 0 });
const topo = 0.362;
palco.risco({ pai: folha.g, cor: COR.agua, w: FOLHA.w - 0.5, h: 0.5, y: FOLHA.h / 2 - 0.5, z: topo });

const ALT = MINI ? 0.3 : 0.2;
const LINHAS = [3.2, 5.6, 4.4, 6.2].map((comp, i) => ({
  comp, m: palco.risco({ pai: folha.g, cor: COR.tinta, h: ALT, y: FOLHA.h / 2 - 1.35 - i * 0.75, z: topo }),
}));
const texto = palco.livre({
  escrito: 0.6,
  desenhar() {
    LINHAS.forEach(({ m, comp }, i) => {
      const w = comp * Math.min(Math.max(texto.escrito - i, 0), 1);
      m.visible = w > 0.05;
      m.scale.x = Math.max(w, 0.01);
      m.position.x = -FOLHA.w / 2 + 0.6 + w / 2;
    });
  },
});
const teclas = [{ de: 0.68, ate: 1.25, combo: 0 }];

tl.to(painel, { digita: 0, duration: 0.15, ease: "none" }, 0.82);
tl.to(folha, { escala: 1, x: 0, y: 0.2, z: ESPESSURA + 0.9, duration: 0.7, ease: "back.out(1.3)" }, 0.8);
tl.fromTo(folha, { rx: -0.9 }, { rx: 0, duration: 0.6, ease: "power3.out", immediateRender: false }, 0.8);
tl.to(texto, { escrito: 4, duration: 1.8, ease: "steps(18)" }, 1.8);

// Salvou e fechou: a folha encolhe para dentro do prompt, agora com o texto todo.
tl.to(folha, { escala: 0, ...PROMPT, z: ESPESSURA, duration: 0.5, ease: "power3.in" }, 4.2);
tl.to(painel, { digita: W - 2.6, duration: 0.3, ease: "power3.out" }, 4.65);
tl.to(painel, { digita: 1.8, duration: 0.4, ease: "steps(8)" }, 6.0);

palco.pronto({ teclas, poster: 3.4 });
