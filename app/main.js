// Processo principal: janela única, atalho global e um servidor local de arquivos (atalhos://).
const { app, BrowserWindow, globalShortcut, ipcMain, protocol, screen, session, Tray, Menu, nativeImage } = require("electron");
const fs = require("node:fs");
const path = require("node:path");

const RAIZ = path.join(__dirname, "..");
const TECLA = "Control+Alt+K";
const TAMANHOS = { palco: [1180, 760], miniatura: [940, 640], pixel: [780, 600] };
const PUBLICO = ["app/menu", "animacoes", "node_modules/three/build", "node_modules/gsap", "node_modules/@fontsource/vt323/files", "node_modules/@hyperframes/player/dist"]
  .map((p) => path.join(RAIZ, p) + path.sep);
const TIPOS = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".woff2": "font/woff2" };

protocol.registerSchemesAsPrivileged([
  { scheme: "atalhos", privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } },
]);

let janela;
let bandeja;
let saindo = false;

// Cada pasta em animacoes/ com uma ficha.json vira um cartão.
function fichas() {
  const dir = path.join(RAIZ, "animacoes");
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(dir, d.name, "ficha.json")))
    .map((d) => ({ id: d.name, ...JSON.parse(fs.readFileSync(path.join(dir, d.name, "ficha.json"), "utf8")) }))
    .sort((a, b) => (a.ordem ?? 999) - (b.ordem ?? 999));
}

function servir(req) {
  const rota = decodeURIComponent(new URL(req.url).pathname);
  if (rota === "/fichas.json") return Response.json(fichas());
  const arquivo = path.normalize(path.join(RAIZ, rota));
  if (!PUBLICO.some((p) => arquivo.startsWith(p)) || !fs.existsSync(arquivo)) return new Response("não encontrado", { status: 404 });
  return new Response(fs.readFileSync(arquivo), {
    headers: { "content-type": `${TIPOS[path.extname(arquivo)] ?? "application/octet-stream"}; charset=utf-8` },
  });
}

function criarJanela() {
  janela = new BrowserWindow({
    width: 940, height: 640, minWidth: 720, minHeight: 520,
    show: false, frame: false, backgroundColor: "#15434a", title: "Atalhos",
    icon: icone(64),
    webPreferences: { preload: path.join(__dirname, "preload.js") },
  });
  janela.loadURL("atalhos://app/app/menu/index.html");
  // Fechar só esconde: o atalho global precisa do app vivo.
  janela.on("close", (e) => {
    if (saindo) return;
    e.preventDefault();
    janela.hide();
  });
  // Esc é tratado aqui: window.close() na página destruiria a janela em vez de esconder.
  janela.webContents.on("before-input-event", (e, tecla) => {
    if (tecla.type !== "keyDown" || tecla.key !== "Escape") return;
    e.preventDefault();
    janela.hide();
  });
  janela.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
}

function mostrar() {
  const { workArea: a } = screen.getDisplayNearestPoint(screen.getCursorScreenPoint());
  const [w, h] = janela.getSize();
  janela.setPosition(Math.round(a.x + (a.width - w) / 2), Math.round(a.y + (a.height - h) / 2));
  janela.show();
  janela.focus();
}

function alternar() {
  if (janela.isVisible() && janela.isFocused()) janela.hide();
  else mostrar();
}

// Tecla amarela desenhada na hora, para não depender de arquivo de imagem.
function icone(n) {
  const b = Buffer.alloc(n * n * 4);
  const dentro = (x, y, m, r) => {
    const dx = Math.max(m + r - x, x - (n - m - r), 0);
    const dy = Math.max(m + r - y, y - (n - m - r), 0);
    return dx * dx + dy * dy <= r * r;
  };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const px = x + 0.5, py = y + 0.5;
    if (!dentro(px, py, n * 0.04, n * 0.2)) continue;
    const topo = dentro(px, py + n * 0.05, n * 0.17, n * 0.13);
    const [r, g, bl] = topo ? [255, 197, 61] : [201, 143, 20];
    b.set([bl, g, r, 255], (y * n + x) * 4);
  }
  return nativeImage.createFromBitmap(b, { width: n, height: n });
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", mostrar);
  app.on("before-quit", () => { saindo = true; });
  app.on("window-all-closed", () => {});
  app.on("will-quit", () => globalShortcut.unregisterAll());
  app.whenReady().then(() => {
    protocol.handle("atalhos", servir);
    // Tudo é local: nenhuma biblioteca precisa sair para a internet.
    session.defaultSession.webRequest.onBeforeRequest({ urls: ["http://*/*", "https://*/*"] }, (d, responder) => {
      console.warn("bloqueado:", d.url);
      responder({ cancel: true });
    });
    criarJanela();
    // A página avisa o estilo assim que abre; só então a janela aparece, já no tamanho certo.
    let primeira = true;
    ipcMain.on("estilo", (_e, nome) => {
      const [w, h] = TAMANHOS[nome] ?? TAMANHOS.miniatura;
      const b = janela.getBounds();
      janela.setBounds({ x: Math.round(b.x + (b.width - w) / 2), y: Math.round(b.y + (b.height - h) / 2), width: w, height: h });
      if (primeira && !process.argv.includes("--escondido")) mostrar();
      primeira = false;
    });

    const livre = globalShortcut.register(TECLA, alternar);
    if (!livre) console.error(`Não consegui registrar ${TECLA}: outro programa já usa esse atalho.`);

    bandeja = new Tray(icone(32));
    bandeja.setToolTip(livre ? "Atalhos (Ctrl+Alt+K)" : "Atalhos (Ctrl+Alt+K está em uso por outro programa)");
    bandeja.setContextMenu(Menu.buildFromTemplate([
      { label: "Abrir menu de atalhos", click: mostrar },
      { label: "Sair", click: () => app.quit() },
    ]));
    bandeja.on("click", alternar);
  });
}
