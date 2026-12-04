import type { ComponentDoc } from "../app/blocks";
import ButtonVariants from "../examples/ButtonVariants";
import buttonCode from "../examples/ButtonVariants.tsx?raw";
import ComboboxSupplier from "../examples/ComboboxSupplier";
import comboboxCode from "../examples/ComboboxSupplier.tsx?raw";
import DialogConfirm from "../examples/DialogConfirm";
import dialogCode from "../examples/DialogConfirm.tsx?raw";
import FeedbackTones from "../examples/FeedbackTones";
import feedbackCode from "../examples/FeedbackTones.tsx?raw";
import FieldForm from "../examples/FieldForm";
import fieldCode from "../examples/FieldForm.tsx?raw";
import TableQuotes from "../examples/TableQuotes";
import tableCode from "../examples/TableQuotes.tsx?raw";
import TabsQuote from "../examples/TabsQuote";
import tabsCode from "../examples/TabsQuote.tsx?raw";
import ToastActions from "../examples/ToastActions";
import toastCode from "../examples/ToastActions.tsx?raw";

export const baseDocs: ComponentDoc[] = [
  {
    slug: "button",
    group: "components",
    name: "Button",
    summary: {
      en: "Starts an action. Four variants, three sizes and a loading state that keeps its place.",
      pt: "Inicia uma ação. Quatro variantes, três tamanhos e um estado de carregamento que não sai do lugar.",
    },
    examples: [{ title: { en: "Variants, sizes and loading", pt: "Variantes, tamanhos e carregamento" }, Component: ButtonVariants, code: buttonCode }],
    decisions: [
      {
        title: { en: "Loading is not disabled", pt: "Carregando não é desabilitado" },
        body: {
          en: "A disabled button drops focus to the page in the middle of the action. A loading button keeps its label and width, stays focusable, says aria-busy and ignores clicks.",
          pt: "Um botão desabilitado joga o foco para a página no meio da ação. Um botão carregando mantém o texto e a largura, continua focável, informa aria-busy e ignora cliques.",
        },
      },
      {
        title: { en: "type='button' by default", pt: "type='button' por padrão" },
        body: {
          en: "An HTML button inside a form submits it. Most buttons in an app are not submit buttons, so the default is the safe one.",
          pt: "Um botão HTML dentro de um formulário envia o formulário. A maioria dos botões de um app não é de envio, então o padrão é o seguro.",
        },
      },
    ],
    keyboard: [
      { keys: ["Enter"], action: { en: "Activates.", pt: "Ativa." } },
      { keys: ["Space"], action: { en: "Activates.", pt: "Ativa." } },
    ],
    props: [
      { name: "variant", type: '"primary" | "secondary" | "ghost" | "danger"', default: '"secondary"', description: { en: "Visual weight.", pt: "Peso visual." } },
      { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: { en: "Height and padding.", pt: "Altura e espaçamento." } },
      { name: "loading", type: "boolean", default: "false", description: { en: "Shows a spinner and ignores clicks.", pt: "Mostra um indicador e ignora cliques." } },
      { name: "icon", type: "ReactNode", description: { en: "Decorative icon before the label.", pt: "Ícone decorativo antes do texto." } },
    ],
  },
  {
    slug: "field",
    group: "components",
    name: "Field",
    summary: {
      en: "A label, optional help and error, and one control: TextInput, TextArea or Select. Checkbox has its own label.",
      pt: "Um rótulo, ajuda e erro opcionais, e um controle: TextInput, TextArea ou Select. O Checkbox tem rótulo próprio.",
    },
    examples: [{ title: { en: "A purchase request", pt: "Um pedido de compra" }, Component: FieldForm, code: fieldCode }],
    decisions: [
      {
        title: { en: "The wiring is not optional", pt: "A ligação não é opcional" },
        body: {
          en: "The control takes its id, aria-describedby, aria-invalid and required from the field, so help and errors are always read with it. A screen with a hundred inputs cannot forget one.",
          pt: "O controle recebe id, aria-describedby, aria-invalid e required do campo, então ajuda e erro são sempre lidos junto com ele. Uma tela com cem campos não tem como esquecer um.",
        },
      },
      {
        title: { en: "Native where native is right", pt: "Nativo onde o nativo é o certo" },
        body: {
          en: "Select is a real <select> and Checkbox a real checkbox. Keyboard behaviour, autofill and the phone's picker work the way people expect.",
          pt: "Select é um <select> de verdade e Checkbox um checkbox de verdade. Teclado, preenchimento automático e o seletor do celular funcionam como as pessoas esperam.",
        },
      },
      {
        title: { en: "Errors have a symbol and a word", pt: "Erros têm símbolo e palavra" },
        body: {
          en: "The border thickens and turns red, and the message starts with '!', hidden from screen readers so it is not read twice.",
          pt: "A borda engrossa e fica vermelha, e a mensagem começa com '!', escondido do leitor de tela para não ser lido duas vezes.",
        },
      },
    ],
    props: [
      { name: "label", type: "ReactNode", description: { en: "Visible label.", pt: "Rótulo visível." } },
      { name: "description", type: "ReactNode", description: { en: "Help under the label.", pt: "Ajuda abaixo do rótulo." } },
      { name: "error", type: "ReactNode", description: { en: "Marks the control invalid and explains why.", pt: "Marca o controle como inválido e explica o motivo." } },
      { name: "required", type: "boolean", default: "false", description: { en: "Required, with a visual mark.", pt: "Obrigatório, com marca visual." } },
    ],
  },
  {
    slug: "combobox",
    group: "components",
    name: "Combobox",
    summary: {
      en: "A text field with a filtered list of options. Focus never leaves the field.",
      pt: "Um campo de texto com uma lista de opções filtrada. O foco nunca sai do campo.",
    },
    examples: [{ title: { en: "Choosing a supplier", pt: "Escolhendo um fornecedor" }, Component: ComboboxSupplier, code: comboboxCode }],
    decisions: [
      {
        title: { en: "aria-activedescendant", pt: "aria-activedescendant" },
        body: {
          en: "The active option is pointed at instead of focused. The screen reader announces it while the caret stays in the field. Behaviour comes from react-keyboard-primitives.",
          pt: "A opção ativa é apontada em vez de receber o foco. O leitor de tela anuncia a opção enquanto o cursor continua no campo. O comportamento vem do react-keyboard-primitives.",
        },
      },
    ],
    keyboard: [
      { keys: ["↓", "↑"], action: { en: "Moves the active option. Opens the list.", pt: "Move a opção ativa. Abre a lista." } },
      { keys: ["Home", "End"], action: { en: "First and last option.", pt: "Primeira e última opção." } },
      { keys: ["Enter"], action: { en: "Chooses the active option.", pt: "Escolhe a opção ativa." } },
      { keys: ["Esc"], action: { en: "Closes without changing the value.", pt: "Fecha sem mudar o valor." } },
    ],
    props: [
      { name: "label", type: "string", description: { en: "Visible label. Required.", pt: "Rótulo visível. Obrigatório." } },
      { name: "options", type: "T[]", description: { en: "The full list; filtering is built in.", pt: "A lista completa; o filtro é embutido." } },
      { name: "onSelect", type: "(option, index) => void", description: { en: "Called when an option is chosen.", pt: "Chamada quando uma opção é escolhida." } },
      { name: "getLabel", type: "(option) => string", description: { en: "Label of an object option.", pt: "Rótulo de uma opção que é objeto." } },
    ],
  },
  {
    slug: "dialog",
    group: "components",
    name: "Dialog",
    summary: {
      en: "A modal for a decision that cannot wait. Focus is trapped inside and returns where it was.",
      pt: "Um modal para uma decisão que não pode esperar. O foco fica preso dentro e volta para onde estava.",
    },
    examples: [{ title: { en: "Confirming a deletion", pt: "Confirmando uma exclusão" }, Component: DialogConfirm, code: dialogCode }],
    decisions: [
      {
        title: { en: "Focus starts on the safe action", pt: "O foco começa na ação segura" },
        body: {
          en: "The last action gets focus on open, so put the safe one last. Pressing Enter by reflex on a destructive confirmation does no harm.",
          pt: "A última ação recebe o foco ao abrir, então coloque a segura por último. Apertar Enter por reflexo numa confirmação destrutiva não causa estrago.",
        },
      },
      {
        title: { en: "A stable onClose", pt: "Um onClose estável" },
        body: {
          en: "The focus trap re-runs when its callback changes, and an inline arrow changes on every render. Typing into a field inside the dialog used to throw focus back to the start. The dialog passes a stable function down, and a test types into a field to prove it.",
          pt: "O focus trap roda de novo quando a função muda, e uma arrow function inline muda a cada render. Digitar num campo dentro do diálogo jogava o foco de volta para o início. O diálogo passa uma função estável, e um teste digita num campo para provar.",
        },
      },
      {
        title: { en: "Theme on <html>", pt: "Tema no <html>" },
        body: {
          en: "The dialog renders into <body> to escape overflow and stacking contexts, so data-ss-theme has to be on <html>, not on a wrapper.",
          pt: "O diálogo é renderizado no <body> para escapar de overflow e de contextos de empilhamento, então o data-ss-theme precisa estar no <html>, não num wrapper.",
        },
      },
    ],
    keyboard: [
      { keys: ["Tab", "Shift+Tab"], action: { en: "Cycles through the dialog only.", pt: "Circula só dentro do diálogo." } },
      { keys: ["Esc"], action: { en: "Closes and returns focus.", pt: "Fecha e devolve o foco." } },
    ],
    props: [
      { name: "open", type: "boolean", description: { en: "Whether it is shown.", pt: "Se está visível." } },
      { name: "onClose", type: "() => void", description: { en: "Esc, backdrop and the close button.", pt: "Esc, fundo e botão de fechar." } },
      { name: "title", type: "ReactNode", description: { en: "Visible title and accessible name.", pt: "Título visível e nome acessível." } },
      { name: "description", type: "ReactNode", description: { en: "Read when the dialog opens.", pt: "Lida quando o diálogo abre." } },
      { name: "actions", type: "ReactNode", description: { en: "Buttons. Safe action last.", pt: "Botões. Ação segura por último." } },
      { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: { en: "Width.", pt: "Largura." } },
      { name: "initialFocus", type: "RefObject<HTMLElement>", description: { en: "Overrides where focus starts.", pt: "Muda onde o foco começa." } },
    ],
  },
  {
    slug: "tabs",
    group: "components",
    name: "Tabs",
    summary: {
      en: "Views of the same thing, one at a time. One stop in the Tab order; arrows move between tabs.",
      pt: "Visões da mesma coisa, uma por vez. Uma parada na ordem do Tab; as setas trocam de aba.",
    },
    examples: [{ title: { en: "A quote's details", pt: "Detalhes de um orçamento" }, Component: TabsQuote, code: tabsCode }],
    decisions: [
      {
        title: { en: "Automatic activation", pt: "Ativação automática" },
        body: {
          en: "Arrows select as they move. The panels here are cheap to show; with a panel that loads data, manual activation would be the better choice.",
          pt: "As setas selecionam ao mover. Aqui os painéis são leves; com um painel que carrega dados, a ativação manual seria melhor.",
        },
      },
      {
        title: { en: "The panel is focusable", pt: "O painel é focável" },
        body: {
          en: "A panel of plain text has nothing to Tab to. Making the panel itself focusable lets a keyboard user reach and scroll it.",
          pt: "Um painel só de texto não tem nada que receba Tab. Tornar o próprio painel focável permite que quem usa teclado chegue até ele e role o conteúdo.",
        },
      },
    ],
    keyboard: [
      { keys: ["→", "←"], action: { en: "Next and previous tab, wrapping, skipping disabled ones.", pt: "Próxima e anterior, com volta, pulando as desabilitadas." } },
      { keys: ["Home", "End"], action: { en: "First and last tab.", pt: "Primeira e última aba." } },
      { keys: ["Tab"], action: { en: "Moves into the panel.", pt: "Entra no painel." } },
    ],
    props: [
      { name: "label", type: "string", description: { en: "Accessible name of the tab list.", pt: "Nome acessível da lista de abas." } },
      { name: "items", type: "TabItem[]", description: { en: "id, label, content and disabled.", pt: "id, rótulo, conteúdo e desabilitada." } },
      { name: "value / defaultValue", type: "string", description: { en: "Controlled or initial tab.", pt: "Aba controlada ou inicial." } },
      { name: "onValueChange", type: "(id) => void", description: { en: "Called on change.", pt: "Chamada ao trocar." } },
    ],
  },
  {
    slug: "table",
    group: "components",
    name: "Table",
    summary: {
      en: "Dense data that stays readable from a sidebar to a full screen. It becomes cards when its container is narrow.",
      pt: "Dados densos que continuam legíveis de uma barra lateral até a tela cheia. Viram cartões quando o espaço em volta é estreito.",
    },
    examples: [{ title: { en: "Comparing quotes", pt: "Comparando orçamentos" }, Component: TableQuotes, code: tableCode }],
    decisions: [
      {
        title: { en: "A container query, not a media query", pt: "Container query, não media query" },
        body: {
          en: "The table answers the width it was given. The same component works in a side panel and on a full page.",
          pt: "A tabela responde à largura que recebeu. O mesmo componente funciona num painel lateral e numa página inteira.",
        },
      },
      {
        title: { en: "Explicit roles", pt: "Papéis explícitos" },
        body: {
          en: "Changing a table's display for the cards makes some browsers drop its semantics. Explicit ARIA roles put them back.",
          pt: "Mudar o display da tabela para os cartões faz alguns navegadores perderem a semântica. Papéis ARIA explícitos devolvem a semântica.",
        },
      },
      {
        title: { en: "Sorting survives the cards", pt: "A ordenação continua nos cartões" },
        body: {
          en: "The headers are hidden in the card layout, and the sort buttons with them, so a native select takes their place. Both stay in sync.",
          pt: "No modo cartão os cabeçalhos ficam escondidos, e os botões de ordenar junto, então um select nativo ocupa o lugar deles. Os dois ficam sincronizados.",
        },
      },
    ],
    props: [
      { name: "caption", type: "ReactNode", description: { en: "Required. Names the table.", pt: "Obrigatória. Dá nome à tabela." } },
      { name: "columns", type: "Column<Row>[]", description: { en: "Fields: key, header, cell, align, sortable, primary.", pt: "Campos: key, header, cell, align, sortable, primary." } },
      { name: "rows", type: "Row[]", description: { en: "The data.", pt: "Os dados." } },
      { name: "rowKey", type: "(row) => string", description: { en: "A stable key per row.", pt: "Uma chave estável por linha." } },
      { name: "sort / onSortChange", type: "TableSort", description: { en: "Controlled sort.", pt: "Ordenação controlada." } },
      { name: "empty", type: "ReactNode", description: { en: "Shown when there are no rows.", pt: "Mostrado quando não há linhas." } },
    ],
  },
  {
    slug: "badge-alert",
    group: "components",
    name: "Badge, Alert",
    summary: {
      en: "A short status, and a message about the page. Every tone has a symbol and a word, never only a colour.",
      pt: "Um estado curto e uma mensagem sobre a página. Todo tom tem símbolo e palavra, nunca só cor.",
    },
    examples: [{ title: { en: "Tones", pt: "Tons" }, Component: FeedbackTones, code: feedbackCode }],
    decisions: [
      {
        title: { en: "An alert is not live by default", pt: "Um alerta não é vivo por padrão" },
        body: {
          en: "An alert that is part of the page when it loads would interrupt whatever is being read. Set live only for something the person must know at once.",
          pt: "Um alerta que já faz parte da página ao carregar interromperia o que estiver sendo lido. Use live só para algo que a pessoa precisa saber na hora.",
        },
      },
      {
        title: { en: "An AI tone", pt: "Um tom de IA" },
        body: {
          en: "Content written by a model is marked as such, in violet with a ✦, so it is never mistaken for something a person wrote or checked.",
          pt: "Conteúdo escrito por um modelo é marcado como tal, em violeta e com ✦, para nunca ser confundido com algo que uma pessoa escreveu ou conferiu.",
        },
      },
    ],
    props: [
      { name: "tone", type: '"neutral" | "info" | "success" | "warning" | "danger" | "ai"', description: { en: "Meaning and colour.", pt: "Significado e cor." } },
      { name: "title (Alert)", type: "ReactNode", description: { en: "The message in one line.", pt: "A mensagem em uma linha." } },
      { name: "live (Alert)", type: "boolean", default: "false", description: { en: "Announce when it appears.", pt: "Anunciar quando aparecer." } },
      { name: "action (Alert)", type: "ReactNode", description: { en: "One button or link.", pt: "Um botão ou link." } },
    ],
  },
  {
    slug: "toast",
    group: "components",
    name: "Toast",
    summary: {
      en: "A short confirmation after an action, in the corner, announced politely.",
      pt: "Uma confirmação curta depois de uma ação, no canto, anunciada de forma educada.",
    },
    examples: [{ title: { en: "Saved, undo and failure", pt: "Salvo, desfazer e falha" }, Component: ToastActions, code: toastCode }],
    decisions: [
      {
        title: { en: "The live region exists before the message", pt: "A região viva existe antes da mensagem" },
        body: {
          en: "A live region inserted together with its message is often not announced. The provider renders an empty one on the first render.",
          pt: "Uma região viva inserida junto com a mensagem muitas vezes não é anunciada. O provider renderiza uma região vazia logo no primeiro render.",
        },
      },
      {
        title: { en: "Some toasts never time out", pt: "Alguns toasts nunca somem sozinhos" },
        body: {
          en: "Errors and toasts with an action stay until dismissed: a timer would take away the only way to act on them (WCAG 2.2.1). The rest pause while the pointer or focus is on them.",
          pt: "Erros e toasts com ação ficam até serem fechados: um timer tiraria a única forma de agir sobre eles (WCAG 2.2.1). Os outros pausam enquanto o mouse ou o foco está sobre eles.",
        },
      },
    ],
    props: [
      { name: "message", type: "string", description: { en: "One sentence.", pt: "Uma frase." } },
      { name: "tone", type: '"info" | "success" | "warning" | "danger"', default: '"success"', description: { en: "Meaning.", pt: "Significado." } },
      { name: "action", type: "{ label, onAction }", description: { en: "One action, such as Undo.", pt: "Uma ação, como Desfazer." } },
      { name: "duration", type: "number", default: "5000", description: { en: "Time on screen, in ms.", pt: "Tempo na tela, em ms." } },
    ],
  },
];
