// Tecladinho em SVG: 1u = 4 pixels, cada pixel desenhado com 2 px na tela.
const u = (id, largura = 1) => [id, largura];
const FILEIRAS = [
  [u("Esc"), null, ..."123456789abc".split("").map((n) => u(`F${n}`))],
  [..."'1234567890-=".split("").map((k) => u(k)), u("Backspace", 2)],
  [u("Tab", 1.5), ..."QWERTYUIOP´[".split("").map((k) => u(k)), u("Enter", 1.5)],
  [u("Caps", 1.75), ..."ASDFGHJKLÇ~".split("").map((k) => u(k)), u("Enter2", 2.25)],
  [u("Shift", 2.25), ..."ZXCVBNM,.;".split("").map((k) => u(k)), u("ShiftD", 2.75)],
  [u("Ctrl", 1.25), u("Win", 1.25), u("Alt", 1.25), u("Espaco", 6.25), u("AltGr", 1.25), u("Fn", 1.25), u("Menu", 1.25), u("CtrlD", 1.25)],
];
const SETAS = { up: [66, 18], left: [62, 22], down: [66, 22], right: [70, 22] };
const BLOCO = { Ins: [63, 7], Home: [67, 7], PgUp: [71, 7], Del: [63, 11], End: [67, 11], PgDn: [71, 11] };
const GRUPOS = { setas: ["up", "left", "down", "right"], lados: ["left", "right"], verticais: ["up", "down"] };

export function criarTeclado() {
  const NS = "http://www.w3.org/2000/svg";
  const no = document.createElementNS(NS, "svg");
  no.setAttribute("viewBox", "0 0 77 29");
  no.setAttribute("class", "teclado");
  no.setAttribute("aria-hidden", "true");
  const teclas = new Map();
  const ret = (classe, x, y, w, h) => {
    const r = document.createElementNS(NS, "rect");
    for (const [k, v] of Object.entries({ class: classe, x, y, width: w, height: h })) r.setAttribute(k, v);
    no.append(r);
    return r;
  };
  ret("caixa", 0, 1, 77, 27);
  ret("caixa", 1, 0, 75, 29);
  FILEIRAS.forEach((fileira, l) => {
    let x = 2;
    for (const t of fileira) {
      if (t) teclas.set(t[0], ret("tecla", x, 3 + l * 4, t[1] * 4 - 1, 3));
      x += (t ? t[1] : 1) * 4;
    }
  });
  for (const [id, [x, y]] of Object.entries(SETAS)) teclas.set(id, ret("tecla", x + 1, y + 1, 3, 3));
  for (const [id, [x, y]] of Object.entries(BLOCO)) teclas.set(id, ret("tecla", x, y, 3, 3));

  return {
    no,
    nomes: new Set([...teclas.keys(), ...Object.keys(GRUPOS)]),
    // Marca as teclas da combinação e, durante um toque, as que estão apertadas.
    mostrar(nomes, cue) {
      const alvo = new Set(nomes.flatMap((n) => GRUPOS[n] ?? [n]));
      for (const [id, r] of teclas) {
        const vale = alvo.has(id);
        const apertada = vale && !!cue && (!(id in SETAS) || id === cue.seta);
        r.classList.toggle("alvo", vale);
        r.classList.toggle("desce", apertada);
      }
    },
  };
}
