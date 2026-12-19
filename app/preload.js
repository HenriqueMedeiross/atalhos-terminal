// Única ponte entre a página e o app: pedir o tamanho de janela do estilo escolhido.
const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("janela", { estilo: (nome) => ipcRenderer.send("estilo", nome) });
