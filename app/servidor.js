// Servidor local de arquivos (atalhos://), usado pelo app e pelo script de conferência.
const { protocol, session } = require("electron");
const fs = require("node:fs");
const path = require("node:path");

const RAIZ = path.join(__dirname, "..");
const PUBLICO = ["app/menu", "animacoes", "scripts", "node_modules/three/build", "node_modules/gsap", "node_modules/@fontsource/vt323/files", "node_modules/@hyperframes/player/dist"]
  .map((p) => path.join(RAIZ, p) + path.sep);
const TIPOS = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".woff2": "font/woff2" };

protocol.registerSchemesAsPrivileged([
  { scheme: "atalhos", privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } },
]);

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

// Chame depois de app.whenReady().
function iniciarServidor() {
  protocol.handle("atalhos", servir);
  // Tudo é local: nenhuma biblioteca precisa sair para a internet.
  session.defaultSession.webRequest.onBeforeRequest({ urls: ["http://*/*", "https://*/*"] }, (d, responder) => {
    console.warn("bloqueado:", d.url);
    responder({ cancel: true });
  });
}

module.exports = { RAIZ, fichas, iniciarServidor };
