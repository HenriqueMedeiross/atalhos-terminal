# Design do menu de atalhos

**Para quê:** programar com o Claude Code no Windows Terminal sem largar o teclado. Bater o olho no menu e entender o atalho pela animação.

**Para quem:** quem usa Windows Terminal e Claude Code. O menu mostra os atalhos padrão; não lê as configurações de cada pessoa.

**Primeira versão:** 4 atalhos do terminal.

| Pasta | Teclas | Origem |
|---|---|---|
| `dividir` | Ctrl+Alt+setas | novo, em `settings.json` do Windows Terminal |
| `focar` | Alt+setas | padrão |
| `fechar` | Ctrl+Shift+W | padrão |
| `abas` | Ctrl+Shift+T e Ctrl+Tab | padrão |

**Como se usa:** Ctrl+Alt+K abre e fecha o menu de qualquer lugar. Digitar filtra, setas navegam, Esc fecha. O cartão selecionado cresce e toca em loop; as teclas do cartão afundam junto com a animação.

## Caminhos considerados

1. **Electron (escolhido):** só depende do Node, tem atalho global e WebGL. Custo: mais memória parado.
2. **WPF + WebView2:** mais leve, porém mais código até a primeira versão.
3. **Vídeos prontos (mp4):** simples de tocar, porém cada ajuste exige renderizar de novo e as teclas não sincronizam.

## Regras

- Um atalho = uma pasta em `animacoes/`, com `ficha.json` (textos e teclas) e `index.html` (composição HyperFrames). O app descobre as pastas sozinho.
- Direções opostas do mesmo comando dividem uma animação.
- Todas usam `animacoes/_comum/palco.js`: mesma mesa, luz, câmera e painéis.
- Tudo é função do tempo: nada de relógio, `requestAnimationFrame` ou sorteio sem semente.
- A composição publica `window.__teclas` (quando cada tecla afunda) e `window.__poster` (quadro parado).

## Segunda versão: dois estilos e 8 atalhos

- **Miniatura**: janela de 940x640, brinquedos isométricos sobre uma base na cor do grupo, todos tocando ao mesmo tempo.
- **Palco**: o estilo original, com o cartão escolhido crescendo e só ele tocando.
- Tab ou os botões do topo trocam o estilo; a escolha fica salva.
- A animação é uma só. `palco.js` lê `?estilo=` e `&grupo=` na URL e muda câmera, espessuras e base. Atalho novo precisa funcionar e ser conferido em todos os estilos.
- Grupos na ficha: `terminal`, `linha`, `claude`.
- Atalhos novos: `historico` (Ctrl+R), `palavras` (Ctrl+lados e Ctrl+W), `modos` (Shift+Tab), `voltar` (Esc e Esc Esc).
- Em `window.__teclas`, `combo` diz qual combinação acende, `seta` qual direção e `indice` qual tecla, quando só uma desce por vez.

## Terceira versão: pixel

- Estilo padrão: janela de 780x600, cena de 80x45 pixels ampliada 2x, paleta fixa e 20 quadros por segundo. Conferir todo atalho novo também aqui.
- Ordem no cartão: animação, nome, atalho escrito, tecladinho (`app/menu/teclado.js`).
- No tecladinho, laranja marca as teclas do atalho e amarelo claro a que está sendo apertada. Com duas combinações, ele mostra a da vez.
- `"sequencia": true` em um combo indica teclas apertadas uma após a outra, como Esc Esc.

## Fora desta versão

Ctrl+J, Ctrl+G, Ctrl+B, Ctrl+O, o agente que cria animações, iniciar com o Windows.
