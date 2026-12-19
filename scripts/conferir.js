// npm run conferir -- <pasta> [outra...]   sem nomes, confere todas.
// Gera .conferencia/<pasta>.png com 12 quadros em cada estilo e aponta erros comuns.
const { app, BrowserWindow } = require("electron");
const fs = require("node:fs");
const path = require("node:path");
const { RAIZ, fichas, iniciarServidor } = require("../app/servidor");

const SAIDA = path.join(RAIZ, ".conferencia");
app.setPath("userData", path.join(SAIDA, "perfil")); // não disputa nada com o app aberto

app.whenReady().then(async () => {
  let falhou = false;
  try {
    iniciarServidor();
    const pedidas = process.argv.slice(2).filter((a) => !a.startsWith("-") && !a.endsWith("conferir.js"));
    const todas = fichas();
    for (const id of pedidas) if (!todas.some((f) => f.id === id)) throw Error(`não achei animacoes/${id}/ficha.json`);
    const janela = new BrowserWindow({ show: false, width: 800, height: 600, webPreferences: { backgroundThrottling: false } });
    janela.webContents.on("console-message", (e) => { if (e.level === "error") { falhou = true; console.log(`  console: ${e.message} (${e.sourceId}:${e.lineNumber})`); } });
    await janela.loadURL("atalhos://app/scripts/conferir.html");
    const js = (c) => janela.webContents.executeJavaScript(c);
    while (!(await js("!!window.pronta"))) await new Promise((r) => setTimeout(r, 50));
    for (const f of todas.filter((t) => !pedidas.length || pedidas.includes(t.id))) {
      const { erros, avisos, imagem } = await js(`conferir(${JSON.stringify(f)})`);
      fs.mkdirSync(SAIDA, { recursive: true });
      const arquivo = path.join(SAIDA, `${f.id}.png`);
      fs.writeFileSync(arquivo, Buffer.from(imagem.split(",")[1], "base64"));
      console.log(`${erros.length ? "ERRO" : "ok"}  ${f.id}  ${path.relative(RAIZ, arquivo)}`);
      for (const e of erros) console.log(`  erro: ${e}`);
      for (const a of avisos) console.log(`  aviso: ${a}`);
      if (erros.length) falhou = true;
    }
  } catch (e) {
    falhou = true;
    console.log(`ERRO  ${e.message}`);
  }
  app.exit(falhou ? 1 : 0);
});
