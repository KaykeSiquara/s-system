# S-System

[English](README.md)

Um design system em React para produtos em que um modelo escreve, decide ou age.
Além dos controles de sempre, ele traz as peças que esses produtos vivem
refazendo do zero: texto em streaming, citações, confiança, chamadas de
ferramenta, planos de agente e aprovações. Também vem com um servidor MCP, para
um agente de código consultar o sistema antes de escrever interface e passar um
lint no que escreveu.

Documentação com exemplos ao vivo: **[siquara-system.vercel.app](https://siquara-system.vercel.app)**

## O que tem

- **Tokens** em OKLCH, no formato W3C Design Tokens, gerados em variáveis CSS,
  TypeScript e na configuração do contrast-gate. Tema claro e escuro.
- **Um contrato de estados para IA.** Toda resposta de modelo está em um de oito
  estados: idle, streaming, tool-running, awaiting-approval, done, refused,
  error, cancelled. Cada componente de IA tem desenho, anúncio e teste para cada
  estado que se aplica a ele.
- **Seis componentes de IA:** `StreamingResponse`, `ConfidenceIndicator`,
  `Citation` e `SourceList`, `ToolCallCard`, `AgentPlan`, `ApprovalCard`.
- **Oito componentes base:** `Button`, `Field` com `TextInput`, `TextArea`,
  `Select` e `Checkbox`, `Combobox`, `Dialog`, `Tabs`, `Table`, `Badge` e
  `Alert`, `Toast`.
- **Um servidor MCP e um lint** para agentes de código.
- **Um plugin de Figma** que roda o mesmo gate de contraste nas Figma Variables.
- **Um site de documentação** em inglês e português, feito com o próprio
  sistema, com um exemplo funcionando para cada componente.

## Instalação

```sh
npm install github:KaykeSiquara/s-system
```

Ainda não está no registro do npm: instala direto do GitHub e compila na
instalação.

```tsx
import "@kaykesiquara/s-system/styles.css";
import { StreamingResponse, ToastProvider } from "@kaykesiquara/s-system";
```

Coloque `data-ss-theme="light"` ou `"dark"` no `<html>`, ou deixe sem para
seguir o sistema operacional. Vai no `<html>`, e não num wrapper, para que
diálogos e toasts renderizados em portal também recebam o tema. Os estilos ficam
nas cascade layers `ss.tokens`, `ss.base` e `ss.components`, então qualquer CSS
do app fora de layer ganha sem `!important`.

React 18.3 ou 19. Node 22 ou mais novo. O pacote é marcado com `"use client"`,
então no App Router do Next.js os componentes podem ser usados em Server
Components; os valores dos tokens (`tokens`, `themes`) ficam só no cliente.

## Streaming que o leitor de tela consegue acompanhar

Colocar `aria-live` num texto que muda quarenta vezes por segundo não funciona.
Dependendo do leitor de tela, ele é lido em pedaços, recomeçado a cada token ou
simplesmente ignorado. O `StreamingResponse` deixa o texto visível fora da região
viva e marca `aria-busy` enquanto ele cresce. Uma região separada, escondida,
anuncia frases inteiras.

- Uma frase está completa quando a pontuação vem seguida de espaço, então
  `R$ 1.5` nunca é cortado ao meio enquanto o próximo token ainda está chegando.
  Linha em branco também conta, para listas e títulos.
- Frases que terminam a menos de 1,2 segundo do último anúncio são lidas juntas,
  porque o leitor de tela descarta uma atualização que substitui outra ainda em
  leitura.
- Pausar segura os anúncios e lê tudo ao retomar. Parar descarta a fila, porque
  a pessoa pediu menos, e avisa que parou. Falha é o único anúncio assertivo.

Os testes enviam uma resposta token a token com timers falsos e contam o que o
leitor de tela receberia.

## Agentes e aprovações

O `AgentPlan` mostra as etapas que o agente está seguindo, com
`aria-current="step"` na atual, para a pessoa conseguir interferir antes de um
passo errado, e não depois. O `ToolCallCard` diz em palavras simples o que a
chamada fez e guarda a entrada e a saída brutas num disclosure nativo. O nome
acessível inclui o estado, então dá para percorrer uma lista de chamadas com
leitor de tela sem abrir cada uma.

O `ApprovalCard` mostra exatamente o que vai mudar, campo por campo. A maioria
dos leitores de tela não anuncia `<del>` e `<ins>`, então cada valor leva um
"Removed:" ou "Added:" escondido. Recusar pede um motivo por padrão: o agente lê
o motivo e refaz o plano, enquanto um "não" sozinho costuma trazer a mesma
proposta de volta.

O `Citation` é um link de verdade para o trecho da fonte. Funciona sem
JavaScript, abre em nova aba com Ctrl ou Cmd e leva o foco até a fonte, já que
seguir um link na mesma página não faz isso em todo navegador.

## Para agentes de código

```sh
claude mcp add s-system -- npx -y -p github:KaykeSiquara/s-system s-system-mcp
```

Outros clientes MCP aceitam o mesmo comando na configuração JSON. O servidor
roda localmente via stdio e tem seis ferramentas, todas só de leitura:

| Ferramenta | Devolve |
| --- | --- |
| `list_components` | Todos os componentes com um resumo de uma linha. |
| `get_component` | Props, teclado, as decisões de design e o código dos exemplos. |
| `get_tokens` | Cores semânticas de cada tema e as escalas, com as variáveis CSS. |
| `check_contrast` | A razão WCAG entre dois tokens ou cores. Tokens são verificados nos dois temas. |
| `get_guidelines` | Instalação, tokens, o contrato de estados de IA, streaming, interface de agente e acessibilidade. |
| `lint_code` | Os problemas no código que o agente escreveu, cada um com a linha e a correção. |

O lint pega o que agentes escrevem por hábito: cor em hex (ele indica o token
semântico mais próximo), classes da paleta do Tailwind, `z-index: 9999`,
controles nativos onde existe componente, `onClick` em `div`, imagem sem `alt`,
`outline: none`, `aria-live` em texto de streaming e `tabIndex` positivo. Ele lê
o texto do código, não uma árvore sintática, então funciona em TSX, JSX, HTML e
CSS sem compilador. O preço é deixar passar padrões montados em várias
variáveis.

### Isso muda o que o agente escreve?

Quatro agentes escreveram as mesmas duas telas, dois sem o servidor e dois com
ele ([`experiment/`](experiment)). Sem ele, as duas telas importaram
componentes que não existem e nenhuma renderizou. O chat ainda pôs a resposta
em streaming numa região `aria-live`, que entrega 152 mudanças ao leitor de
tela para uma resposta só. Com o servidor, as duas telas compilaram, passaram
no axe e no lint, usaram os componentes de IA, e o chat fez 6 anúncios: o
início, cada frase e o fim. Foi uma rodada por tela, então mostra o tipo de
diferença, não o tamanho dela. O experimento também achou uma falha no lint, já
corrigida: ele só lia tags minúsculas e deixava passar `aria-live` num
componente.

## Biblioteca no Figma

[`figma-library/s-system.fig`](figma-library/s-system.fig) traz os componentes
como componentes do Figma: Button (quatro variantes, três tamanhos), Field,
Select, Checkbox, Badge, Alert, Tabs, Table, Dialog e Toast, e os componentes
de IA (StreamingResponse em quatro estados, ConfidenceIndicator, Citation,
ToolCallCard, AgentPlan e ApprovalCard). Cada cor está ligada a uma variável da
coleção S-System, que tem os modos Light e Dark, então trocar o modo de um
frame mostra o tema escuro; uma terceira página mostra os dois lado a lado. O
arquivo é gerado a partir dos tokens por [`figma-library/build.py`](figma-library/build.py),
e a checagem de acessibilidade do FigCraft passa nas 291 camadas, nos dois
modos. O `.fig` sai do exportador do FigCraft, que o próprio FigCraft chama de
experimental: ele reabre sem perder nada, mas ainda não foi aberto no Figma. O
texto usa IBM Plex Sans, que o Figma já tem.

![Os componentes de IA no Figma, claro e escuro](figma-library/preview-light-and-dark.png)

## Plugin de Figma

O `figma-plugin/` roda a mesma checagem de contraste dentro do Figma, nas
Figma Variables. Escolha uma coleção de variáveis e ele verifica cada par em
cada modo, seguindo aliases entre coleções. Um alias para outra coleção é lido
no modo de mesmo nome dela: o modo Dark da coleção de um produto é conferido
com as cores Dark da coleção base, como um tema escuro as mostra. Uma coleção
sem modo com esse nome usa o modo padrão. Texto com transparência é
misturado ao fundo antes de ser medido, e um fundo translúcido é pulado com o
motivo, porque o contraste dele depende do que está atrás. Os pares começam
com a lista do próprio S-System e podem ser editados em JSON. Um segundo botão
cria as cores do S-System como uma coleção com modos Light e Dark, o ponto de
partida para uma biblioteca no Figma igual ao código. Num plano do Figma que
só permite um modo por coleção (o gratuito), ele cria duas coleções, S-System
Light e S-System Dark, e avisa.

```sh
npm run build:plugin
```

Depois, no Figma: Plugins → Development → Import plugin from manifest, e
escolha `figma-plugin/manifest.json`. O plugin não tem acesso à rede.

## Como é verificado

- O `npm run build` para se qualquer um dos 30 pares de cor documentados ficar
  abaixo do WCAG 2.1 AA em algum tema, se uma cor sair do gamut sRGB ou se os
  arquivos gerados dos tokens estiverem desatualizados. Uma cor fora do gamut é
  cortada pelo navegador, então a cor entregue não é a que foi medida.
- Os testes dos componentes usam papéis, nomes acessíveis e teclado, não classes
  CSS. O axe roda em todo componente e em toda página da documentação, nos dois
  idiomas.
- O `npm run mcp:smoke` sobe o servidor MCP compilado como processo filho e
  chama cada ferramenta via stdio, como faz o cliente de um agente.

## Desenvolvimento

```sh
npm install
npm run dev          # site de documentação
npm test             # vitest
npm run build        # checagem dos tokens, gate de contraste, typecheck, build da documentação
npm run build:lib    # o pacote: dist/lib e dist/types
npm run mcp:smoke    # compila o servidor MCP e chama cada ferramenta
npm run build:plugin # typecheck e build do plugin de Figma
npm run tokens       # regera CSS, TS e a config do gate a partir de tokens/tokens.json
```

| Pasta | O que tem |
| --- | --- |
| `tokens/` | `tokens.json` (a fonte) e `pairs.json` (os pares que o gate verifica) |
| `src/` | Componentes, tokens gerados e estilos |
| `src/meta/` | Metadados dos componentes, usados pela documentação e pelo servidor MCP |
| `mcp/` | O servidor MCP, o lint e as diretrizes |
| `docs/` | O site de documentação e os exemplos |
| `figma-plugin/` | O plugin de Figma |
| `figma-library/` | A biblioteca no Figma e o script que a gera |
| `experiment/` | O experimento antes/depois com agentes de código |

## Feito sobre

- [contrast-gate](https://github.com/KaykeSiquara/contrast-gate) para contraste
  e gamut, no build, na documentação e no servidor MCP.
- [react-keyboard-primitives](https://github.com/KaykeSiquara/react-keyboard-primitives)
  para o focus trap do diálogo e o combobox.

## Licença

MIT
