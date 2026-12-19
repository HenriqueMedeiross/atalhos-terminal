# Atalhos do terminal

[English](README.en.md)

Um menu de atalhos do Windows Terminal, do Claude Code e do Windows em que cada atalho é uma pequena animação 3D. Aperte `Ctrl+Alt+K` em qualquer lugar, bata o olho e volte a programar sem tirar a mão do teclado.

![Menu no estilo Pixel](docs/pixel.gif)

## Três estilos

`Tab` alterna entre eles e `Ctrl+Tab` troca de aba. O app lembra as suas escolhas, e o filtro procura nas duas abas.

| Miniatura | Palco |
|---|---|
| ![Estilo Miniatura](docs/miniatura.gif) | ![Estilo Palco](docs/palco.gif) |

## Instalar

Você precisa de Windows e [Node.js](https://nodejs.org) 22.12 ou mais novo. Na pasta do projeto:

```
npm install
npm start
```

Depois de instalar, `abrir.cmd` também abre o app, sem prender um terminal. Para encerrar, use "Sair" no ícone da tecla amarela, perto do relógio.

## Atalhos incluídos

### Aba Programar

| Atalho | O que faz |
|---|---|
| `Ctrl+Alt+setas` | Divide o painel para o lado da seta (precisa da configuração abaixo) |
| `Alt+setas` | Muda de painel |
| `Ctrl+Shift+W` | Fecha o painel |
| `Ctrl+Shift+T`, `Ctrl+Tab` | Abre uma aba, passa para a próxima |
| `Ctrl+R` | Busca no histórico |
| `Ctrl+←/→`, `Ctrl+W` | Anda e apaga por palavra |
| `Shift+Tab` | Troca o modo do Claude Code |
| `Esc`, `Esc Esc` | Interrompe, volta a um ponto anterior |
| `Ctrl+J` | Quebra a linha sem enviar |
| `Ctrl+G` | Abre o texto no seu editor |
| `Ctrl+B` | Manda a tarefa para segundo plano |
| `Ctrl+O` | Mostra a transcrição detalhada |

### Aba Navegar

| Atalho | O que faz |
|---|---|
| `Ctrl+Shift+↑/↓` | Rola o terminal uma linha; com `PgUp` e `PgDn`, uma página |
| `Ctrl+Shift+F` | Busca no texto do terminal |
| `Ctrl+Alt+1` a `8` | Vai direto para a aba daquele número; `9` vai para a última. Use o `Alt` da esquerda: o `AltGr` digita ¹²³ |
| `Home`, `End` | Leva o cursor ao começo ou ao fim da linha; no Claude Code, use `Ctrl+A` e `Ctrl+E` |
| `Alt+Tab` | Troca de janela |
| `Win+setas` | Encaixa a janela na metade, na tela toda, ou desfaz |
| `Ctrl+Win+←/→` | Passa para a área de trabalho ao lado |
| `Win+1` a `9` | Abre o programa daquela posição na barra de tarefas |

### Ativar o Ctrl+Alt+setas

Esse não vem no Windows Terminal. Abra o arquivo de configurações com `Ctrl+Shift+,` e junte estes itens às listas `actions` e `keybindings` que já existem:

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

Isso substitui o `Ctrl+Alt+←` padrão, que volta ao painel anterior.

## Criar um atalho

Com um agente de código, basta pedir. No Claude Code, abra a pasta do projeto e digite:

```
/novo-atalho Ctrl+S guarda o rascunho do prompt
```

Outros agentes encontram as mesmas instruções no [AGENTS.md](AGENTS.md). Elas ensinam a escolher a metáfora, usar as peças do palco e conferir o resultado.

Para fazer à mão, cada atalho é uma pasta em `animacoes/`. Copie uma existente e mude três arquivos:

1. `ficha.json`, com os textos e as teclas:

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

2. `index.html`, com o `data-composition-id` e a `data-duration` da animação.
3. `animacao.js`, com o movimento. O `id` e a `duracao` precisam ser iguais aos do `index.html`.

O palco compartilhado (`animacoes/_comum/palco.js`) desenha a mesma animação nos três estilos. Rode `npm run conferir -- nome-da-pasta` para gerar uma imagem com os quadros nos três estilos, em `.conferencia/`, e reinicie o app para o cartão aparecer. As regras completas estão em [docs/design.md](docs/design.md).

## Licença

O código deste projeto é [MIT](LICENSE). As dependências são baixadas pelo npm e têm licenças próprias: three.js e Electron (MIT), HyperFrames Player (Apache 2.0), fonte VT323 (OFL 1.1) e GSAP, que é gratuito mas usa uma [licença própria](https://gsap.com/standard-license), não open source.

Projeto independente, sem vínculo com a Microsoft ou a Anthropic.
