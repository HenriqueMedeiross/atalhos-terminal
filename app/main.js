// Processo principal: janela única, atalho global e ícone na bandeja.
const { app, BrowserWindow, globalShortcut, ipcMain, screen, Tray, Menu, nativeImage } = require("electron");
const path = require("node:path");
const { fichas, iniciarServidor } = require("./servidor");

const TECLA = "Control+Alt+K";
const TAMANHOS = { palco: [1280, 880], miniatura: [1330, 640], pixel: [1130, 600] };

// Cada cartão mantém uma cena viva por estilo, e o Chromium descarta as mais antigas a partir de 16.
app.commandLine.appendSwitch("max-active-webgl-contexts", String(fichas().length * 3 + 8));

let janela;
let bandeja;
let saindo = false;

function criarJanela() {
  janela = new BrowserWindow({
    width: 1130, height: 600, minWidth: 720, minHeight: 520,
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
    iniciarServidor();
    criarJanela();
    // A página avisa o estilo assim que abre; só então a janela aparece, já no tamanho certo.
    let primeira = true;
    ipcMain.on("estilo", (_e, nome) => {
      const b = janela.getBounds();
      const { workAreaSize: tela } = screen.getDisplayMatching(b);
      const [w, h] = (TAMANHOS[nome] ?? TAMANHOS.miniatura).map((v, i) => Math.min(v, i ? tela.height : tela.width));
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
