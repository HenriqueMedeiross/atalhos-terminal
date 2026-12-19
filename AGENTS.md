# Guia para agentes de código

Este projeto é um menu de atalhos de terminal. Cada atalho tem uma animação 3D própria que explica, sem texto, o que ele faz. O pedido mais comum é criar um atalho novo. Responda no idioma da pessoa; textos da interface, nomes e comentários ficam em português.

## Comandos

```
npm install                  instala tudo, inclusive o Electron
npm start                    abre o app (reinicie para ver um atalho novo)
npm run conferir -- <pasta>  gera .conferencia/<pasta>.png e aponta erros
```

## Onde ficam as coisas

- `animacoes/<pasta>/`: um atalho. O app descobre a pasta sozinho pela `ficha.json`.
- `animacoes/_comum/palco.js`: câmera, luz, painéis e os três estilos. Afeta todas as animações.
- `app/menu/`: o menu e o tecladinho. `app/servidor.js`: serve os arquivos.
- `docs/design.md`: o porquê das decisões.

## Criar um atalho

### 1. Entenda o atalho

Confirme na documentação oficial o que as teclas fazem de verdade, inclusive em toques repetidos. Se já existe uma animação para o mesmo gesto, amplie a ficha dela: direções opostas do mesmo comando dividem uma só animação.

### 2. Escolha uma metáfora

Resuma em uma frase o que se move: "o painel se parte e o novo entra pelo lado da seta". Cada atalho merece a sua; não reaproveite o movimento de outro trocando só as teclas. Boas metáforas:

- mostram o estado antes, o toque e o resultado, nessa ordem;
- têm um único objeto protagonista, grande o bastante para ler em 160x90 pixels;
- dispensam palavras. Use `letreiro` só quando a forma não basta, como nos nomes dos modos.

Leia uma animação pronta antes de escrever: `dividir` (painéis e direções), `palavras` (peças soltas e partículas), `historico` (peças que giram), `voltar` (geometria própria do three.js), `modos` (letreiro), `editor` (texto que se escreve sobre uma placa).

### 3. Crie a pasta

`ficha.json`:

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

- `aba`: `programar` (o padrão) ou `navegar`, para andar por texto, abas e janelas.
- `grupo`: `terminal`, `linha`, `claude` ou `janelas`.
- `titulo`: até 23 letras. `descricao`: uma ou duas frases curtas.
- `teclas`: nomes de `app/menu/teclado.js`, como `Ctrl`, `Shift`, `Alt`, `Tab`, `Esc`, `Enter`, `Espaco`, `F1` e letras maiúsculas. `setas` são as quatro; `lados`, só esquerda e direita; `verticais`, só cima e baixo.
- Com mais de uma combinação, dê `legenda` a cada uma. `"sequencia": true` é para teclas apertadas uma após a outra, como Esc Esc.

`index.html`: copie o de `animacoes/dividir/` e troque o `<title>`, o `data-composition-id` (o nome da pasta) e a `data-duration`.

`animacao.js`: exemplo completo e mínimo, só para mostrar a estrutura. O movimento de verdade deve seguir a sua metáfora.

```js
import { criarPalco } from "../_comum/palco.js";

// id e duracao iguais aos do index.html
const palco = criarPalco({ id: "exemplo", duracao: 4 });
const { tl } = palco;
const painel = Object.assign(palco.painel({ texto: "resposta" }), { cheio: 0.3 });
const teclas = [];

const t = 1; // instante do toque
teclas.push({ de: t - 0.12, ate: t + 0.45, combo: 0 });
tl.to(painel, { cheio: 0.8, duration: 0.5 }, t);

// volta ao começo para o loop não dar salto
tl.to(painel, { cheio: 0.3, duration: 0.5 }, 3.2);

palco.pronto({ teclas, poster: 1.8 });
```

### 4. Confira olhando

Rode `npm run conferir -- <pasta>` e **abra a imagem**. Ela traz 12 quadros em cada estilo. O comando pega erros de ficha, de teclas e de loop, mas só o olho diz se a animação se entende. Pergunte a si mesmo, sem ler o título:

- Dá para adivinhar o que o atalho faz, inclusive no estilo Pixel?
- Alguma peça sai cortada na borda, atravessa outra ou some no fundo?
- A tecla acende junto com o movimento?

Corrija e repita até as três respostas serem boas. Um aviso de loop é sinal para olhar, não uma falha certa. Depois abra o app e veja o cartão nos três estilos (`Tab` troca). Se mexeu em `_comum/`, rode `npm run conferir` sem nomes para checar todas.

## Regras das animações

- Tudo depende só do tempo da timeline `tl`. Nada de `Date.now()`, `setTimeout`, `requestAnimationFrame`, `Math.random()`, rede ou `repeat: -1`. Para variar peças, use contas com o índice.
- Dê a posição em segundos a todo tween: `tl.to(peca, { x: 1, duration: 0.4 }, 1.2)`.
- Anime os campos do objeto que o palco devolve (`x`, `y`, `w`, `h`...), não a malha do three.js.
- Em `fromTo` que não começa no zero, use `immediateRender: false`.
- Duração entre 4 e 9 segundos. O último quadro precisa ser igual ao primeiro.
- Espere perto de meio segundo antes do primeiro toque e deixe o resultado parado por cerca de um segundo.
- O movimento começa entre 0,1 e 0,15 s depois de `de`, para a tecla parecer a causa.
- O palco desenha as peças na ordem em que foram criadas. Se uma peça define a posição de outra, crie primeiro a que manda.
- Amarelo (`COR.sol`) é só para foco, cursor e o que acabou de ser acionado.

## O palco

A área útil vai de `-W/2` a `W/2` na horizontal e de `-H/2` a `H/2` na vertical (`W` = 9, `H` = 5.2), com `z` saindo da mesa na direção de quem olha.

`criarPalco({ id, duracao })` devolve:

| Peça | Uso |
|---|---|
| `tl` | a timeline GSAP, já pausada |
| `painel({ texto })` | um terminal. Campos: `x y w h z escala rx ry rz`, `foco` (cursor), `digita` (tamanho do texto digitado), `cheio` (0 a 1 do texto visível), `prompt` (0 ou 1). Textos: `codigo`, `testes`, `servidor`, `resposta`, `novo` (vazio) |
| `moldura()` | o contorno amarelo de foco. Campos: `x y w h z brilho` |
| `placa({ cor, w, h, raio, prof, pai })` | um bloco liso. Campos: `x y z w h escala rx ry rz`; a cor fica em `.mat.color`, e o grupo, em `.g` |
| `janela({ tipo, w, h, pai })` | a janela de um programa, com título e linhas que acompanham o tamanho. Tipos: `terminal`, `navegador`, `editor`. Anima como a placa |
| `tela({ w, h })` | o fundo de uma área de trabalho; apoie as janelas em `z: tela.prof` |
| `risco({ cor, w, x, y, z, pai })` | uma barra que faz as vezes de texto sobre uma placa |
| `letreiro(texto, { alt, cor, curto })` | texto real. `curto` é a versão em maiúsculas para o Pixel; se faltar uma letra em `LETRAS`, desenhe-a |
| `livre({ ...estado, desenhar(t) {} })` | para geometria própria do three.js: guarde o estado, anime-o e aplique-o em `desenhar` |
| `mundo` | o grupo onde entram as malhas próprias |
| `pronto({ teclas, poster })` | sempre a última chamada. `poster` é o instante que melhor explica o atalho parado |

O módulo também exporta `metade("left")`, `quarto("left", "up")` e `INTEIRO` (posições prontas de painel), `COR`, `THREE`, `ESPESSURA` (altura do topo do painel) e `MINI`, verdadeiro nos dois estilos pequenos, para engrossar o que ficaria fino demais.

Cada item de `teclas` é `{ de, ate, combo }`, em que `combo` é a posição em `combos` na ficha. Com `setas`, `lados` ou `verticais`, inclua `seta`: `"up"`, `"right"`, `"down"` ou `"left"`. Em sequências, `indice` diz qual tecla desce.

## Antes de entregar

- `npm run conferir -- <pasta>` sem erros, e a imagem vista.
- O atalho novo entra na tabela do `README.md` e do `README.en.md`.
- Se ele depende de configuração do terminal, o README explica como ativar. Não mude as configurações da pessoa sem ela pedir.
- Nada pessoal nos arquivos: caminhos do computador, nomes ou e-mails.
