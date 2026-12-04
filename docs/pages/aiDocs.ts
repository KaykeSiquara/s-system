import type { ComponentDoc } from "../app/blocks";
import AgentPlanSteps from "../examples/AgentPlanSteps";
import agentPlanCode from "../examples/AgentPlanSteps.tsx?raw";
import ApprovalFlow from "../examples/ApprovalFlow";
import approvalCode from "../examples/ApprovalFlow.tsx?raw";
import CitationSources from "../examples/CitationSources";
import citationCode from "../examples/CitationSources.tsx?raw";
import ConfidenceLevels from "../examples/ConfidenceLevels";
import confidenceCode from "../examples/ConfidenceLevels.tsx?raw";
import StreamingAnnouncements from "../examples/StreamingAnnouncements";
import streamingCode from "../examples/StreamingAnnouncements.tsx?raw";
import ToolCalls from "../examples/ToolCalls";
import toolCallsCode from "../examples/ToolCalls.tsx?raw";

const labelsProp = (what: string) => ({
  name: "labels",
  type: `Partial<${what}>`,
  description: {
    en: "Every visible and announced string, for translation.",
    pt: "Todos os textos visíveis e anunciados, para tradução.",
  },
});

export const aiDocs: ComponentDoc[] = [
  {
    slug: "streaming-response",
    group: "ai",
    name: "StreamingResponse",
    summary: {
      en: "A model's answer as it arrives. People who see the screen watch it stream; people who use a screen reader hear it a sentence at a time.",
      pt: "A resposta do modelo enquanto chega. Quem enxerga a tela vê o texto aparecer; quem usa leitor de tela ouve uma frase de cada vez.",
    },
    examples: [
      {
        title: { en: "Streaming, stopping and failing", pt: "Streaming, interrupção e falha" },
        Component: StreamingAnnouncements,
        code: streamingCode,
      },
    ],
    decisions: [
      {
        title: { en: "The visible text is not a live region", pt: "O texto visível não é uma região viva" },
        body: {
          en: "A live region on text that changes forty times a second is read in fragments or not at all, depending on the screen reader. The text is marked aria-busy while it streams, and a separate, hidden region carries the announcements.",
          pt: "Uma região viva num texto que muda quarenta vezes por segundo é lida em pedaços ou nem é lida, dependendo do leitor de tela. O texto fica com aria-busy enquanto chega, e uma região separada, escondida, faz os anúncios.",
        },
      },
      {
        title: { en: "Sentences, not tokens", pt: "Frases, não tokens" },
        body: {
          en: "A sentence is complete when its punctuation is followed by whitespace, so 'R$ 1.5' is never cut in the middle while the next token is still on its way. A blank line also counts, for lists and headings.",
          pt: "Uma frase está completa quando a pontuação vem seguida de espaço, então 'R$ 1.5' nunca é cortado no meio enquanto o próximo token ainda está chegando. Uma linha em branco também conta, para listas e títulos.",
        },
      },
      {
        title: { en: "A minimum gap between announcements", pt: "Um intervalo mínimo entre anúncios" },
        body: {
          en: "Screen readers drop an update that replaces one still being read. Sentences that complete within 1.2 seconds of the last announcement are read together. The tests stream an answer token by token and count the announcements.",
          pt: "O leitor de tela descarta uma atualização que substitui outra ainda sendo lida. Frases que terminam a menos de 1,2 segundo do último anúncio são lidas juntas. Os testes enviam uma resposta token a token e contam os anúncios.",
        },
      },
      {
        title: { en: "Pause, stop and fail are different", pt: "Pausar, parar e falhar são coisas diferentes" },
        body: {
          en: "Pausing holds the announcements and reads them on resume. Stopping drops what was queued, because the person asked for less, and says so. A failure is the only assertive announcement.",
          pt: "Pausar segura os anúncios e lê tudo ao retomar. Parar descarta a fila, porque a pessoa pediu menos, e avisa que parou. Uma falha é o único anúncio assertivo.",
        },
      },
    ],
    props: [
      { name: "text", type: "string", description: { en: "Everything received so far.", pt: "Tudo o que chegou até agora." } },
      {
        name: "state",
        type: "AiState",
        description: { en: "Where the response is in its life cycle. See AI states.", pt: "Em que ponto do ciclo a resposta está. Veja Estados de IA." },
      },
      {
        name: "minAnnounceInterval",
        type: "number",
        default: "1200",
        description: { en: "Shortest gap between polite announcements, in ms.", pt: "Menor intervalo entre anúncios educados, em ms." },
      },
      {
        name: "onAnnounce",
        type: "(message, politeness) => void",
        description: { en: "Called for every announcement. Useful for tests and analytics.", pt: "Chamada a cada anúncio. Útil para testes e métricas." },
      },
      { name: "footer", type: "ReactNode", description: { en: "Rendered after the text, e.g. citations.", pt: "Mostrado depois do texto, como citações." } },
      labelsProp("StreamingResponseLabels"),
    ],
  },
  {
    slug: "confidence",
    group: "ai",
    name: "ConfidenceIndicator",
    summary: {
      en: "How far to trust one value the model produced, and why.",
      pt: "Quanto confiar num valor que o modelo produziu, e por quê.",
    },
    examples: [{ title: { en: "Three levels", pt: "Três níveis" }, Component: ConfidenceLevels, code: confidenceCode }],
    decisions: [
      {
        title: { en: "Three ways to read the level", pt: "Três formas de ler o nível" },
        body: {
          en: "A word, a count of filled marks and a colour. The level survives greyscale, colour blindness and a screen reader, which reads only the word.",
          pt: "Uma palavra, uma contagem de marcas preenchidas e uma cor. O nível sobrevive à escala de cinza, ao daltonismo e ao leitor de tela, que lê só a palavra.",
        },
      },
      {
        title: { en: "A reason, not a percentage", pt: "Um motivo, não uma porcentagem" },
        body: {
          en: "'87% confident' invites false precision. 'Total read from a blurred photo' tells the person what to check.",
          pt: "'87% de confiança' sugere uma precisão que não existe. 'Total lido de uma foto borrada' diz à pessoa o que conferir.",
        },
      },
    ],
    props: [
      { name: "level", type: '"high" | "medium" | "low"', description: { en: "The level.", pt: "O nível." } },
      { name: "reason", type: "string", description: { en: "One short sentence on why.", pt: "Uma frase curta explicando o porquê." } },
      labelsProp("ConfidenceLabels"),
    ],
  },
  {
    slug: "citation",
    group: "ai",
    name: "Citation",
    summary: {
      en: "Links a claim to the exact passage it came from, so a person can check the model instead of trusting it.",
      pt: "Liga uma afirmação ao trecho exato de onde ela veio, para a pessoa conferir o modelo em vez de só confiar nele.",
    },
    examples: [{ title: { en: "Claims and their sources", pt: "Afirmações e suas fontes" }, Component: CitationSources, code: citationCode }],
    decisions: [
      {
        title: { en: "A real link", pt: "Um link de verdade" },
        body: {
          en: "It works without JavaScript, opens in a new tab with Ctrl or Cmd, and shows up in a screen reader's list of links named 'Source 1: Quote from Supplier A, PDF, page 1', not '1'.",
          pt: "Funciona sem JavaScript, abre em nova aba com Ctrl ou Cmd e aparece na lista de links do leitor de tela como 'Source 1: Quote from Supplier A, PDF, page 1', não como '1'.",
        },
      },
      {
        title: { en: "Focus follows the link", pt: "O foco acompanha o link" },
        body: {
          en: "Following a same-page link does not move focus in every browser. The citation moves it to the source, so the next Tab continues from there.",
          pt: "Seguir um link na mesma página não move o foco em todo navegador. A citação move o foco até a fonte, então o próximo Tab continua dali.",
        },
      },
    ],
    props: [
      { name: "index", type: "number", description: { en: "The number shown.", pt: "O número exibido." } },
      { name: "source", type: "Source", description: { en: "id, title, location and excerpt.", pt: "id, título, localização e trecho." } },
      labelsProp("CitationLabels"),
    ],
  },
  {
    slug: "tool-call",
    group: "ai",
    name: "ToolCallCard",
    summary: {
      en: "One action an agent took: what it did in plain words, and the raw call for when someone needs to check it.",
      pt: "Uma ação que o agente tomou: o que ele fez, em palavras simples, e a chamada técnica para quando alguém precisar conferir.",
    },
    examples: [{ title: { en: "Done, running and failed", pt: "Concluída, em andamento e com falha" }, Component: ToolCalls, code: toolCallsCode }],
    decisions: [
      {
        title: { en: "Words first, JSON behind a click", pt: "Palavras primeiro, JSON atrás de um clique" },
        body: {
          en: "'Checking Bravo Office's CNPJ' is for everyone. validate_cnpj and its payload are for the person debugging the agent, inside a native details element.",
          pt: "'Checking Bravo Office's CNPJ' serve para todo mundo. validate_cnpj e os dados da chamada são para quem está depurando o agente, dentro de um details nativo.",
        },
      },
      {
        title: { en: "The status is part of the name", pt: "O estado faz parte do nome" },
        body: {
          en: "The card is named 'Checking the CNPJ: Failed', so moving through a list of calls with a screen reader gives the result without opening each one.",
          pt: "O card se chama 'Checking the CNPJ: Failed', então quem percorre a lista de chamadas com leitor de tela ouve o resultado sem abrir cada uma.",
        },
      },
    ],
    props: [
      { name: "title", type: "string", description: { en: "What the tool does, in plain words.", pt: "O que a ferramenta faz, em palavras simples." } },
      { name: "status", type: '"running" | "done" | "error"', description: { en: "The call's status.", pt: "O estado da chamada." } },
      { name: "tool", type: "string", description: { en: "The tool's technical name.", pt: "O nome técnico da ferramenta." } },
      { name: "summary", type: "ReactNode", description: { en: "One line of result.", pt: "Uma linha de resultado." } },
      { name: "input / output", type: "unknown", description: { en: "Raw payloads, shown as JSON.", pt: "Dados brutos, mostrados como JSON." } },
      labelsProp("ToolCallLabels"),
    ],
  },
  {
    slug: "agent-plan",
    group: "ai",
    name: "AgentPlan",
    summary: {
      en: "The plan an agent is following. The person sees where it is, what it did and what it is waiting on, which is what makes it possible to step in before a wrong step, not after.",
      pt: "O plano que o agente está seguindo. A pessoa vê onde ele está, o que já fez e o que está esperando, e é isso que permite interferir antes de um passo errado, não depois.",
    },
    examples: [{ title: { en: "Stepping through a plan", pt: "Avançando por um plano" }, Component: AgentPlanSteps, code: agentPlanCode }],
    decisions: [
      {
        title: { en: "aria-current marks the step", pt: "aria-current marca a etapa" },
        body: {
          en: "The running step, or the one waiting for a person, carries aria-current='step', and a line above the list says 'Step 2 of 5'.",
          pt: "A etapa em andamento, ou a que espera por uma pessoa, recebe aria-current='step', e uma linha acima da lista diz 'Step 2 of 5'.",
        },
      },
      {
        title: { en: "Per-step controls belong to the app", pt: "Os controles por etapa são do app" },
        body: {
          en: "Skip, edit or retry depend on what the agent can do. The component gives each step a slot; the example uses it for Skip, with the step's name in the button's accessible name.",
          pt: "Pular, editar ou tentar de novo dependem do que o agente consegue fazer. O componente dá um espaço para cada etapa; o exemplo usa esse espaço para Skip, com o nome da etapa no nome acessível do botão.",
        },
      },
    ],
    props: [
      { name: "title", type: "string", description: { en: "What the plan is for.", pt: "Para que é o plano." } },
      { name: "steps", type: "PlanStep[]", description: { en: "id, title, status and an optional detail.", pt: "id, título, estado e um detalhe opcional." } },
      { name: "actions", type: "ReactNode", description: { en: "Controls for the whole plan.", pt: "Controles do plano inteiro." } },
      { name: "renderStepActions", type: "(step) => ReactNode", description: { en: "Controls for one step.", pt: "Controles de uma etapa." } },
      { name: "headingLevel", type: "2 | 3 | 4", default: "3", description: { en: "Fits the title into the page outline.", pt: "Encaixa o título na hierarquia da página." } },
      labelsProp("AgentPlanLabels"),
    ],
  },
  {
    slug: "approval",
    group: "ai",
    name: "ApprovalCard",
    summary: {
      en: "An action the agent wants to take that a person has to accept first, with exactly what will change.",
      pt: "Uma ação que o agente quer tomar e que uma pessoa precisa aceitar antes, mostrando exatamente o que vai mudar.",
    },
    examples: [{ title: { en: "Approve or reject with a reason", pt: "Aprovar ou recusar com motivo" }, Component: ApprovalFlow, code: approvalCode }],
    decisions: [
      {
        title: { en: "Removed and added are spoken", pt: "Removido e adicionado são falados" },
        body: {
          en: "Most screen readers do not announce <del> and <ins>, so a strikethrough price would be read as if it were current. Each value carries a hidden 'Removed:' or 'Added:'.",
          pt: "A maioria dos leitores de tela não anuncia <del> e <ins>, então um preço riscado seria lido como se valesse. Cada valor leva um 'Removed:' ou 'Added:' escondido.",
        },
      },
      {
        title: { en: "Rejecting needs a reason", pt: "Recusar exige um motivo" },
        body: {
          en: "The agent reads it and plans again. A bare 'no' leaves it guessing, and it tends to propose the same thing.",
          pt: "O agente lê o motivo e refaz o plano. Um 'não' sozinho o deixa adivinhando, e ele costuma propor a mesma coisa de novo.",
        },
      },
      {
        title: { en: "Focus lands on the record", pt: "O foco vai para o registro" },
        body: {
          en: "When the buttons are replaced by 'Approved by you', focus moves there. Otherwise it falls to the top of the page.",
          pt: "Quando os botões dão lugar a 'Approved by you', o foco vai para lá. Senão ele cai no topo da página.",
        },
      },
    ],
    props: [
      { name: "title", type: "string", description: { en: "The action, as a sentence.", pt: "A ação, em forma de frase." } },
      { name: "rationale", type: "ReactNode", description: { en: "Why the agent proposes it.", pt: "Por que o agente propõe." } },
      { name: "changes", type: "Change[]", description: { en: "field, before and after.", pt: "campo, antes e depois." } },
      { name: "decision", type: "Decision", description: { en: "Set once decided; the card shows the record.", pt: "Definida após a decisão; o card mostra o registro." } },
      { name: "onApprove / onReject", type: "() => void / (reason) => void", description: { en: "The decision.", pt: "A decisão." } },
      { name: "requireReason", type: "boolean", default: "true", description: { en: "Require a written reason to reject.", pt: "Exige motivo escrito para recusar." } },
      labelsProp("ApprovalLabels"),
    ],
  },
];
