# Terminal shortcuts

[Português](README.md)

A shortcut menu for Windows Terminal and Claude Code where every shortcut is a small 3D animation. Press `Ctrl+Alt+K` anywhere, take a glance, and get back to coding without leaving the keyboard. The interface is in Brazilian Portuguese.

![Menu in the Pixel style](docs/pixel.gif)

## Three styles

`Tab` switches between them and `Ctrl+Tab` switches tabs. The app remembers your choices, and the filter searches both tabs.

| Miniatura (miniature) | Palco (stage) |
|---|---|
| ![Miniature style](docs/miniatura.gif) | ![Stage style](docs/palco.gif) |

## Install

You need Windows and [Node.js](https://nodejs.org) 22.12 or newer. In the project folder:

```
npm install
npm start
```

Once installed, `abrir.cmd` also opens the app without tying up a terminal. To quit, choose "Sair" from the yellow key icon near the clock.

## Included shortcuts

### Programar tab (coding)

| Shortcut | What it does |
|---|---|
| `Ctrl+Alt+arrows` | Splits the pane toward the arrow (needs the setup below) |
| `Alt+arrows` | Moves between panes |
| `Ctrl+Shift+W` | Closes the pane |
| `Ctrl+Shift+T`, `Ctrl+Tab` | Opens a tab, goes to the next one |
| `Ctrl+R` | Searches the history |
| `Ctrl+←/→`, `Ctrl+W` | Moves and deletes by word |
| `Shift+Tab` | Switches the Claude Code mode |
| `Esc`, `Esc Esc` | Interrupts, goes back to an earlier point |
| `Ctrl+J` | Adds a line break without sending |
| `Ctrl+G` | Opens the text in your editor |
| `Ctrl+B` | Sends the task to the background |
| `Ctrl+O` | Shows the detailed transcript |

### Navegar tab (navigation)

| Shortcut | What it does |
|---|---|
| `Ctrl+Shift+↑/↓` | Scrolls the terminal one line; with `PgUp` and `PgDn`, one page |
| `Ctrl+Shift+F` | Searches the terminal text |
| `Ctrl+Alt+1` to `8` | Goes straight to the tab with that number; `9` goes to the last one. Use the left `Alt`, not `AltGr` |
| `Home`, `End` | Moves the cursor to the start or end of the line; in Claude Code, use `Ctrl+A` and `Ctrl+E` |
| `Alt+Tab` | Switches windows |
| `Win+arrows` | Snaps the window to half the screen, maximizes it, or undoes it |
| `Ctrl+Win+←/→` | Moves to the next virtual desktop |
| `Win+1` to `9` | Opens the app at that position on the taskbar |

### Enable Ctrl+Alt+arrows

Windows Terminal does not include this one. Open the settings file with `Ctrl+Shift+,` and add these items to your existing `actions` and `keybindings` lists:

```json
"actions": [
  { "command": { "action": "splitPane", "split": "up", "splitMode": "duplicate" }, "id": "User.dividirCima" },
  { "command": { "action": "splitPane", "split": "down", "splitMode": "duplicate" }, "id": "User.dividirBaixo" },
  { "command": { "action": "splitPane", "split": "left", "splitMode": "duplicate" }, "id": "User.dividirEsquerda" },
  { "command": { "action": "splitPane", "split": "right", "splitMode": "duplicate" }, "id": "User.dividirDireita" }
],
"keybindings": [
  { "id": "User.dividirCima", "keys": "ctrl+alt+up" },
  { "id": "User.dividirBaixo", "keys": "ctrl+alt+down" },
  { "id": "User.dividirEsquerda", "keys": "ctrl+alt+left" },
  { "id": "User.dividirDireita", "keys": "ctrl+alt+right" }
]
```

This replaces the default `Ctrl+Alt+←`, which returns to the previous pane.

## Add a shortcut

With a coding agent, just ask. In Claude Code, open the project folder and type:

```
/novo-atalho Ctrl+S stashes the prompt draft
```

Other agents will find the same instructions in [AGENTS.md](AGENTS.md), in Portuguese. They cover choosing a metaphor, using the stage pieces and checking the result.

To do it by hand, each shortcut is a folder in `animacoes/`. Copy an existing one and change three files:

1. `ficha.json`: the texts and keys.

```json
{
  "ordem": 21,
  "aba": "programar",
  "grupo": "claude",
  "titulo": "Guardar o rascunho",
  "descricao": "Tira o texto do prompt e guarda para depois.",
  "busca": "stash salvar texto",
  "combos": [{ "teclas": ["Ctrl", "S"] }]
}
```

2. `index.html`: the animation's `data-composition-id` and `data-duration`.
3. `animacao.js`: the motion. Its `id` and `duracao` must match `index.html`.

The shared stage (`animacoes/_comum/palco.js`) draws the same animation in all three styles. Run `npm run conferir -- folder-name` to get an image with frames in all three styles, in `.conferencia/`, then restart the app to see the new card. The full rules are in [docs/design.md](docs/design.md), in Portuguese.

## License

This project's code is [MIT](LICENSE). Dependencies are downloaded from npm under their own licenses: three.js and Electron (MIT), HyperFrames Player (Apache 2.0), the VT323 font (OFL 1.1), and GSAP, which is free but uses its [own license](https://gsap.com/standard-license), not an open source one.

Independent project, not affiliated with Microsoft or Anthropic.
