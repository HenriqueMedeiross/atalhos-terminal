// Palco compartilhado: mesa, luz, câmera e as peças do mini terminal 3D.
// Cada animação descreve o movimento numa timeline GSAP e o palco desenha o instante pedido.
// O mesmo movimento sai em três estilos, escolhidos na URL:
//   ?estilo=palco       cena grande, em perspectiva, sobre a mesa
//   ?estilo=pixel       pixel art de 160x90, paleta fixa, 20 quadros por segundo
//   ?estilo=miniatura   brinquedo isométrico sobre uma base na cor do grupo (&grupo=terminal|linha|claude|janelas)
import * as THREE from "three";
import gsap from "gsap";

export { THREE, gsap };

export const COR = {
  mesa: "#15434a",
  painel: "#0b2a30",
  lateral: "#1d5a62",
  osso: "#efe7d6",
  agua: "#7fb8ad",
  sol: "#ffc53d",
  tinta: "#12363c",
  lilas: "#b79be0",
};
const BASES = { terminal: "#7fb8ad", linha: "#e3d9c3", claude: "#dc8f78", janelas: "#a99bd6" };

const params = new URLSearchParams(location.search);
export const PIXEL = params.get("estilo") === "pixel";
// MINI vale para os dois estilos pequenos: é o que as animações consultam para engrossar peças.
export const MINI = PIXEL || params.get("estilo") === "miniatura";
document.documentElement.classList.toggle("mini", MINI);
document.documentElement.classList.toggle("pixel", PIXEL);
if (PIXEL) {
  const lado = { terminal: "#3f9d94", linha: "#b39a72", claude: "#c9605f", janelas: "#b48cf2" }[params.get("grupo")] ?? "#3f9d94";
  Object.assign(COR, { painel: "#191230", lateral: lado, osso: "#f6eeda", agua: "#5fd3c4", tinta: "#191230", lilas: "#b48cf2" });
}
const PALETA = ["#191230", "#33285a", "#5a4a8a", "#8f86a8", "#f6eeda", "#5fd3c4", "#3f9d94", "#235b66", "#ffc53d", "#c9822b", "#b48cf2", "#c9605f", "#7c3550", "#b39a72"];
const PX = 11.2 / 160; // tamanho de um pixel, em unidades da cena

// Em miniatura tudo engrossa: menos linhas, barras largas e placas altas, para ler a 200 px.
const M = PIXEL
  ? { espessura: 0.5, raio: 0.22, folga: 0.5, linha: 0.56, barra: (3 * PX) / Math.cos(0.5), k: 1.6, anel: 0.21, tela: [160, 90, 1], sombra: 512 }
  : MINI
  ? { espessura: 0.55, raio: 0.38, folga: 0.55, linha: 0.72, barra: 0.27, k: 1.9, anel: 0.17, tela: [640, 360, 1.25], sombra: 1024 }
  : { espessura: 0.22, raio: 0.2, folga: 0.36, linha: 0.4, barra: 0.13, k: 1, anel: 0.075, tela: [1280, 720, 1.5], sombra: 2048 };
const BASE_ALTURA = 0.9;

// Área útil do terminal, em unidades da cena.
export const W = 9;
export const H = 5.2;
export const VAO = 0.16;

export const ESPESSURA = M.espessura;
const RAIO = M.raio;

function contorno(meia, raio) {
  const s = new THREE.Shape();
  s.moveTo(-meia + raio, -meia);
  s.lineTo(meia - raio, -meia);
  s.absarc(meia - raio, -meia + raio, raio, -Math.PI / 2, 0);
  s.lineTo(meia, meia - raio);
  s.absarc(meia - raio, meia - raio, raio, 0, Math.PI / 2);
  s.lineTo(-meia + raio, meia);
  s.absarc(-meia + raio, meia - raio, raio, Math.PI / 2, Math.PI);
  s.lineTo(-meia, -meia + raio);
  s.absarc(-meia + raio, -meia + raio, raio, Math.PI, Math.PI * 1.5);
  return s;
}

// Peça que muda de largura e altura sem deformar os cantos: cada vértice anda com o seu quadrante.
function pecaElastica(forma, material, opcoes) {
  const geo = new THREE.ExtrudeGeometry(forma, { curveSegments: 8, bevelSegments: 3, ...opcoes });
  const base = geo.attributes.position.array.slice();
  const malha = new THREE.Mesh(geo, material);
  malha.frustumCulled = false;
  malha.tamanho = (w, h) => {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = base[i * 3];
      const y = base[i * 3 + 1];
      p.array[i * 3] = x + Math.sign(x) * (w / 2 - 1);
      p.array[i * 3 + 1] = y + Math.sign(y) * (h / 2 - 1);
    }
    p.needsUpdate = true;
  };
  return malha;
}

const barra = new THREE.PlaneGeometry(1, 1);
const FOLGA = M.folga;
const LINHA = M.linha;

// Linhas de "texto": [recuo, comprimento, cor, opacidade]
export const TEXTOS = {
  codigo: [
    [0, 2.1, "agua", 1], [0, 3.6, "osso", 0.75], [0.4, 2.7, "osso", 0.5], [0.4, 3.9, "osso", 0.5],
    [0.8, 1.9, "agua", 0.75], [0.8, 3.1, "osso", 0.5], [0.4, 1.2, "osso", 0.5], [0, 2.6, "osso", 0.75],
  ],
  testes: [
    [0, 1.4, "osso", 0.75], [0, 2.9, "agua", 1], [0, 2.4, "agua", 1], [0, 3.2, "agua", 1], [0, 1.7, "osso", 0.5],
  ],
  servidor: [
    [0, 2.6, "osso", 0.5], [0, 1.6, "osso", 0.5], [0, 3.1, "osso", 0.75], [0, 2.2, "agua", 0.75],
    [0, 2.8, "osso", 0.5], [0, 1.9, "osso", 0.5],
  ],
  resposta: [
    [0, 3.4, "osso", 0.75], [0, 4.3, "osso", 0.5], [0, 3.8, "osso", 0.5], [0.4, 2.6, "agua", 0.75],
    [0.4, 3.2, "agua", 0.75], [0, 4.1, "osso", 0.5], [0, 2.9, "osso", 0.5], [0, 3.6, "osso", 0.75],
  ],
  novo: [],
};

// Letras de 3x5; cada linha é um número de 3 bits.
const LETRAS = {
  A: [2, 5, 7, 5, 5], C: [3, 4, 4, 4, 3], E: [7, 4, 6, 4, 7], I: [7, 2, 2, 2, 7], L: [4, 4, 4, 4, 7], M: [5, 7, 7, 5, 5],
  1: [2, 6, 2, 2, 7], 2: [6, 1, 2, 4, 7], 3: [6, 1, 2, 1, 6], 4: [5, 5, 7, 1, 1],
  N: [6, 5, 5, 5, 5], ">": [4, 2, 1, 2, 4], O: [7, 5, 5, 5, 7], P: [7, 5, 7, 4, 4], R: [6, 5, 6, 5, 5], T: [7, 2, 2, 2, 2], U: [5, 5, 5, 5, 7],
};
function letreiroPixel(texto, cor, tam = 4) {
  const c = document.createElement("canvas");
  c.width = texto.length * 4;
  c.height = 5;
  const x = c.getContext("2d");
  x.fillStyle = cor;
  [...texto].forEach((l, i) => {
    if (l !== " " && !LETRAS[l]) throw Error(`falta a letra "${l}" em LETRAS (palco.js)`);
  });
  [...texto].forEach((l, i) => (LETRAS[l] ?? []).forEach((bits, y) => {
    for (let b = 0; b < 3; b++) if (bits & (4 >> b)) x.fillRect(i * 4 + b, y, 1, 1);
  }));
  const mapa = new THREE.CanvasTexture(c);
  mapa.colorSpace = THREE.SRGBColorSpace;
  mapa.magFilter = mapa.minFilter = THREE.NearestFilter;
  mapa.generateMipmaps = false;
  const m = new THREE.Mesh(barra, new THREE.MeshBasicMaterial({ map: mapa, transparent: true }));
  m.scale.set(c.width * tam * PX, (5 * tam * PX) / Math.cos(0.5), 1);
  return m;
}

// Desenha a cena em 160x90 e troca cada pixel pela cor mais próxima da paleta.
function criarPixelador(renderer, cena, camera, w, h) {
  const alvo = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const cores = PALETA.map((p) => { const n = parseInt(p.slice(1), 16); return new THREE.Vector3(n >> 16, (n >> 8) & 255, n & 255).divideScalar(255); });
  const mat = new THREE.ShaderMaterial({
    uniforms: { imagem: { value: alvo.texture }, paleta: { value: cores } },
    vertexShader: "varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: `uniform sampler2D imagem; uniform vec3 paleta[${cores.length}]; varying vec2 v;
      void main() {
        vec4 c = texture2D(imagem, v);
        if (c.a < 0.2) { gl_FragColor = vec4(0.0); return; }
        vec3 s = pow(clamp(c.rgb / c.a, 0.0, 1.0), vec3(1.0 / 2.2));
        vec3 perto = paleta[0]; float menor = 9.0;
        for (int i = 0; i < ${cores.length}; i++) { vec3 d = s - paleta[i]; float q = dot(d, d); if (q < menor) { menor = q; perto = paleta[i]; } }
        gl_FragColor = vec4(perto, 1.0);
      }`,
    depthTest: false, depthWrite: false, toneMapped: false,
  });
  const quadro = new THREE.Scene();
  const folha = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  folha.frustumCulled = false;
  quadro.add(folha);
  return () => {
    renderer.setRenderTarget(alvo);
    renderer.clear();
    renderer.render(cena, camera);
    renderer.setRenderTarget(null);
    renderer.render(quadro, camera);
  };
}

export function criarPalco({ id, duracao, camera: cam = {} }) {
  // O menu pede uma tela pequena já na criação (&largura=) e chama __ajustar quando precisa de mais.
  const pedida = PIXEL ? 0 : Number(params.get("largura"));
  const [largura, altura, densidade] = pedida ? [pedida, Math.round((pedida * 9) / 16), 1] : M.tela;
  const ladoSombra = (px) => (px > 900 ? M.sombra : Math.min(M.sombra, 1024));
  const renderer = new THREE.WebGLRenderer({ antialias: !PIXEL, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(densidade);
  renderer.setSize(largura, altura, false);
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  document.getElementById("palco").appendChild(renderer.domElement);

  const cena = new THREE.Scene();
  const mundo = new THREE.Group();
  cena.add(mundo);
  let camera;
  if (MINI) {
    const meia = PIXEL ? 80 * PX : 6.7;
    const prop = altura / largura;
    camera = new THREE.OrthographicCamera(-meia, meia, meia * prop, -meia * prop, 0.1, 60);
    camera.position.set(0, 0.35, 20);
    // Em pixel não há giro lateral: linhas retas caem inteiras na grade.
    mundo.rotation.set(PIXEL ? -0.5 : -0.88, 0, PIXEL ? 0 : 0.3);
  } else {
    camera = new THREE.PerspectiveCamera(30, largura / altura, 0.1, 60);
    camera.position.set(0, cam.y ?? 0, cam.z ?? 12.4);
    camera.lookAt(0, cam.alvoY ?? 0, 0);
    mundo.rotation.x = cam.inclinacao ?? -0.58;
  }

  cena.add(new THREE.HemisphereLight("#d9fff6", MINI ? "#6b8f92" : "#0b2a30", 1.5));
  const sol = new THREE.DirectionalLight("#fff1d6", 2.6);
  sol.position.set(-5, 8, 9);
  sol.castShadow = !PIXEL; // na paleta curta, sombra e painel virariam a mesma mancha
  sol.shadow.mapSize.setScalar(ladoSombra(largura * densidade));
  sol.shadow.radius = 5;
  sol.shadow.bias = -0.0006;
  sol.shadow.normalBias = 0.02;
  Object.assign(sol.shadow.camera, { left: -11, right: 11, top: 9, bottom: -9, near: 1, far: 32 });
  cena.add(sol);

  const mesa = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ color: "#04181c", opacity: 0.5 }));
  mesa.position.z = MINI && !PIXEL ? -BASE_ALTURA : -0.02;
  mesa.receiveShadow = true;
  mundo.add(mesa);
  if (MINI && !PIXEL) {
    const cor = BASES[params.get("grupo")] ?? BASES.terminal;
    const base = pecaElastica(contorno(1, 0.8), new THREE.MeshLambertMaterial({ color: cor }), {
      depth: BASE_ALTURA - 0.16, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelOffset: -0.08, curveSegments: 14,
    });
    base.tamanho(W + 1.3, H + 1.3);
    base.position.z = -BASE_ALTURA + 0.08;
    base.castShadow = true;
    base.receiveShadow = true;
    mundo.add(base);
  }

  const pecas = [];

  function painel({ texto = "codigo", cor = COR.painel, cursor = true } = {}) {
    const g = new THREE.Group();
    const mat = [
      new THREE.MeshLambertMaterial({ color: cor }),
      new THREE.MeshStandardMaterial({ color: COR.lateral, roughness: 0.5 }),
    ];
    const placa = pecaElastica(contorno(1, RAIO), mat, {
      depth: ESPESSURA - 0.08, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelOffset: -0.04,
    });
    placa.position.z = 0.04;
    placa.castShadow = true;
    placa.receiveShadow = true;
    g.add(placa);

    // Em pixel, um contorno na cor do grupo separa um painel do outro.
    let borda;
    if (PIXEL) {
      const s = contorno(1, RAIO);
      s.holes.push(contorno(1 - PX * 1.05, 0.1));
      borda = pecaElastica(s, new THREE.MeshBasicMaterial({ color: COR.lateral }), { depth: 0.01, bevelEnabled: false });
      borda.position.z = ESPESSURA + 0.005;
      g.add(borda);
    }

    const linhas = TEXTOS[texto].map(([recuo, comp, c, op]) => {
      const m = new THREE.Mesh(barra, new THREE.MeshBasicMaterial(PIXEL ? { color: op < 0.6 ? "#8f86a8" : COR[c] } : { color: COR[c], transparent: true, opacity: op }));
      g.add(m);
      return { m, recuo, comp };
    });
    const seta = PIXEL ? letreiroPixel(">", COR.sol, 2) : new THREE.Mesh(
      new THREE.ShapeGeometry(new THREE.Shape([[0, 0.12], [0.07, 0.12], [0.18, 0], [0.07, -0.12], [0, -0.12], [0.11, 0]].map(([x, y]) => new THREE.Vector2(x, y)))),
      new THREE.MeshBasicMaterial({ color: COR.sol }),
    );
    const digitado = new THREE.Mesh(barra, new THREE.MeshBasicMaterial({ color: COR.osso }));
    const bloco = new THREE.Mesh(barra, new THREE.MeshBasicMaterial({ color: COR.osso, transparent: true }));
    g.add(seta, digitado, bloco);

    // Estado que a timeline anima.
    const p = {
      g, x: 0, y: 0, w: W, h: H, z: 0, escala: 1, rx: 0, ry: 0, rz: 0,
      digita: 0, foco: 1,
      cheio: 1, // quanto do texto que cabe já apareceu, de 0 a 1
      prompt: 1, // 0 esconde a linha de comando
      desenhar(t) {
        g.visible = p.escala > 0.01;
        if (!g.visible) return;
        g.position.set(p.x, p.y, p.z);
        g.rotation.set(p.rx, p.ry, p.rz);
        g.scale.setScalar(p.escala);
        const w = Math.max(p.w, RAIO * 2 + 0.02);
        const h = Math.max(p.h, RAIO * 2 + 0.02);
        placa.tamanho(w, h);
        borda?.tamanho(w, h);
        const esq = -w / 2 + FOLGA;
        const util = w - FOLGA * 2;
        const topo = h / 2 - FOLGA - 0.06;
        const z = ESPESSURA + 0.012;
        const cabem = Math.max(0, Math.floor((h - FOLGA * 2) / LINHA));
        // A última linha visível é sempre o prompt, como num terminal de verdade.
        const n = Math.min(linhas.length, cabem);
        const escritas = p.cheio * n;
        linhas.forEach(({ m, recuo, comp }, i) => {
          const c = Math.min(comp, util - recuo) * Math.min(Math.max(escritas - i, 0), 1);
          m.visible = i < n && c > 0.05;
          if (!m.visible) return;
          m.scale.set(c, M.barra, 1);
          m.position.set(esq + recuo + c / 2, topo - i * LINHA, z);
        });
        const yP = topo - Math.ceil(Math.min(escritas, n)) * LINHA;
        const mostra = p.prompt > 0.5 && util > 0.5 && h > FOLGA * 1.6;
        const recuo = 0.34 * M.k;
        seta.visible = mostra;
        if (!PIXEL) seta.scale.setScalar(M.k);
        seta.position.set(PIXEL ? esq + 4 * PX : esq, yP, z);
        const d = Math.min(p.digita, util - 0.6 * M.k);
        digitado.visible = mostra && d > 0.03;
        digitado.scale.set(Math.max(d, 0.01), M.barra, 1);
        digitado.position.set(esq + recuo + d / 2, yP, z);
        bloco.visible = cursor && mostra;
        bloco.scale.set(0.15 * M.k, 0.27 * M.k, 1);
        bloco.position.set(esq + recuo + (d > 0.03 ? d + 0.1 * M.k : 0) + 0.08 * M.k, yP, z);
        bloco.material.opacity = p.foco * (Math.floor(t / 0.45) % 2 ? 0.25 : 1);
      },
    };
    mundo.add(g);
    pecas.push(p);
    return p;
  }

  // Moldura acesa que marca o painel em foco.
  function moldura() {
    const s = contorno(1, RAIO + 0.03);
    s.holes.push(contorno(1 - M.anel, Math.max(RAIO - M.anel + 0.06, 0.12)));
    const mat = new THREE.MeshStandardMaterial({ color: COR.sol, emissive: COR.sol, emissiveIntensity: 0.55, roughness: 0.4 });
    const anel = pecaElastica(s, mat, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelOffset: -0.015 });
    anel.castShadow = true;
    const luz = new THREE.PointLight(COR.sol, 10, 5, 1.8);
    mundo.add(anel, luz);
    const m = {
      x: 0, y: 0, w: W, h: H, z: 0, brilho: 1,
      desenhar() {
        anel.visible = m.brilho > 0.02;
        anel.tamanho(m.w + 0.1, m.h + 0.1);
        anel.position.set(m.x, m.y, m.z + ESPESSURA - 0.03);
        mat.emissiveIntensity = 0.55 * m.brilho;
        luz.position.set(m.x, m.y, m.z + 1.5);
        luz.intensity = PIXEL ? 0 : 10 * m.brilho;
      },
    };
    pecas.push(m);
    return m;
  }

  // Placa solta de cor lisa, presa na mesa ou em outra peça.
  function placa({ cor = COR.agua, w = 1, h = 1, raio = 0.13, prof = ESPESSURA, pai = mundo } = {}) {
    const g = new THREE.Group();
    const mat = new THREE.MeshLambertMaterial({ color: cor });
    const malha = pecaElastica(contorno(1, raio), mat, {
      depth: prof - 0.08, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelOffset: -0.04,
    });
    malha.position.z = 0.04;
    malha.castShadow = true;
    malha.receiveShadow = true;
    g.add(malha);
    const b = {
      g, malha, mat, prof, x: 0, y: 0, z: 0, w, h, escala: 1, rx: 0, ry: 0, rz: 0,
      desenhar() {
        g.visible = b.escala > 0.01;
        if (!g.visible) return;
        g.position.set(b.x, b.y, b.z);
        g.rotation.set(b.rx, b.ry, b.rz);
        g.scale.setScalar(b.escala);
        malha.tamanho(Math.max(b.w, raio * 2 + 0.02), Math.max(b.h, raio * 2 + 0.02));
      },
    };
    pai.add(g);
    pecas.push(b);
    return b;
  }

  // Barra chapada, o "texto" que vai em cima de uma placa.
  function risco({ cor = COR.osso, w = 1, h = M.barra, pai = mundo, x = 0, y = 0, z = 0 } = {}) {
    const m = new THREE.Mesh(barra, new THREE.MeshBasicMaterial({ color: cor }));
    m.scale.set(w, h, 1);
    m.position.set(x, y, z);
    pai.add(m);
    return m;
  }

  // Janela de um programa qualquer: faixa de título e linhas que acompanham o tamanho dela.
  function janela({ tipo = "navegador", pai = mundo, w = 4, h = 3 } = {}) {
    const [cor, faixa, letra] = {
      terminal: [COR.painel, COR.lateral, COR.osso],
      navegador: [COR.osso, COR.agua, COR.tinta],
      editor: [PIXEL ? "#5a4a8a" : "#4a5f94", COR.lilas, COR.osso],
    }[tipo];
    const j = placa({ cor, w, h, raio: 0.2, prof: MINI ? 0.4 : 0.22, pai });
    const z = j.prof + 0.012;
    const titulo = risco({ cor: faixa, pai: j.g, z });
    const linhas = [0.55, 0.85, 0.4, 0.7, 0.6, 0.8, 0.45].map((comp) => ({ comp, m: risco({ cor: letra, pai: j.g, z }) }));
    const base = j.desenhar;
    j.desenhar = (t) => {
      base(t);
      const alt = MINI ? 0.4 : 0.3;
      const util = Math.max(j.w - 0.7, 0.01);
      titulo.scale.set(Math.max(j.w - 0.36, 0.01), alt, 1);
      titulo.position.y = j.h / 2 - 0.18 - alt / 2;
      linhas.forEach(({ m, comp }, i) => {
        const y = j.h / 2 - alt - 0.62 - i * LINHA;
        m.visible = y > -j.h / 2 + 0.25;
        m.scale.x = util * comp;
        m.position.set((-util * (1 - comp)) / 2, y, z);
      });
    };
    return j;
  }

  // Fundo de uma área de trabalho, onde as janelas se apoiam.
  function tela({ w = W, h = H, pai = mundo } = {}) {
    return placa({ cor: PIXEL ? "#33285a" : "#1d5a62", w, h, raio: 0.25, prof: 0.18, pai });
  }

  // Palavra de verdade, para quando a forma sozinha não basta.
  function letreiro(texto, { alt = 0.6, cor = COR.tinta, curto = texto } = {}) {
    if (PIXEL) return letreiroPixel(curto, cor);
    const c = document.createElement("canvas");
    const x = c.getContext("2d");
    const fonte = '600 96px Bahnschrift, "Segoe UI", sans-serif';
    x.font = fonte;
    c.width = Math.ceil(x.measureText(texto).width) + 16;
    c.height = 128;
    x.font = fonte;
    x.fillStyle = cor;
    x.textBaseline = "middle";
    x.fillText(texto, 8, 68);
    const mapa = new THREE.CanvasTexture(c);
    mapa.colorSpace = THREE.SRGBColorSpace;
    mapa.anisotropy = 8;
    const m = new THREE.Mesh(barra, new THREE.MeshBasicMaterial({ map: mapa, transparent: true }));
    m.scale.set((alt * c.width) / c.height, alt, 1);
    return m;
  }

  // Peça livre: a animação decide como desenhá-la a cada instante.
  function livre(p) {
    pecas.push(p);
    return p;
  }

  const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.inOut" } });

  // O player pede cada quadro duas vezes e no ritmo do monitor. Em miniatura, com todas vivas, 60 por segundo bastam.
  const passo = MINI ? 1 / 62 : 1 / 400;
  let ultimo = -1;
  const pintar = PIXEL ? criarPixelador(renderer, cena, camera, largura, altura) : () => renderer.render(cena, camera);
  function desenhar(t) {
    if (PIXEL) t = Math.floor(t * 20 + 0.001) / 20;
    if (t >= ultimo && t - ultimo < passo && ultimo >= 0) return;
    ultimo = t;
    window.__desenhos = (window.__desenhos ?? 0) + 1;
    tl.time(Math.min(Math.max(t, 0), duracao));
    for (const p of pecas) p.desenhar(t);
    pintar();
  }

  // O menu informa quantos pixels a cena ocupa na tela. Desenhar no dobro disso e reduzir
  // pela metade deixa as linhas finas limpas; reduzir muito de uma vez as deixa serrilhadas.
  function ajustar(largura) {
    if (PIXEL) return;
    renderer.setPixelRatio(1);
    renderer.setSize(largura, Math.round((largura * 9) / 16), false);
    if (sol.shadow.mapSize.x !== ladoSombra(largura)) {
      sol.shadow.mapSize.setScalar(ladoSombra(largura));
      sol.shadow.map?.dispose();
      sol.shadow.map = null;
    }
    const t = Math.max(ultimo, 0);
    ultimo = -1;
    desenhar(t);
  }

  // Se a placa de vídeo reiniciar, uma cena parada precisa ser redesenhada.
  renderer.domElement.addEventListener("webglcontextrestored", () => {
    const t = Math.max(ultimo, 0);
    ultimo = -1;
    desenhar(t);
  });

  // Chamado depois que a animação montou a timeline.
  function pronto({ teclas, poster }) {
    window.__teclas = teclas;
    window.__poster = poster;
    window.__ajustar = ajustar;
    window.__duracao = duracao;
    window.addEventListener("hf-seek", (e) => desenhar(e.detail.time));
    desenhar(0);
    window.__timelines = window.__timelines || {};
    window.__timelines[id] = gsap.timeline({ paused: true }).to({}, { duration: duracao }, 0);
  }

  return { mundo, painel, moldura, placa, janela, tela, risco, letreiro, livre, tl, pronto };
}

// Retângulo (x, y, w, h) de uma metade ou quarto da área do terminal.
export function metade(dir) {
  const w = (W - VAO) / 2;
  const h = (H - VAO) / 2;
  return {
    left: { x: -(w + VAO) / 2, y: 0, w, h: H },
    right: { x: (w + VAO) / 2, y: 0, w, h: H },
    up: { x: 0, y: (h + VAO) / 2, w: W, h },
    down: { x: 0, y: -(h + VAO) / 2, w: W, h },
  }[dir];
}
export function quarto(coluna, linha) {
  const c = metade(coluna);
  const l = metade(linha);
  return { x: c.x, y: l.y, w: c.w, h: l.h };
}
export const INTEIRO = { x: 0, y: 0, w: W, h: H };
