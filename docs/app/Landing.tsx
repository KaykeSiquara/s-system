import { useEffect, type CSSProperties, type ReactNode } from "react";
import { AgentPlan, ApprovalCard, Badge, ConfidenceIndicator, ToolCallCard, type PlanStep } from "../../src";
import { useLang, type L } from "./i18n";
import { LandingMotion } from "./LandingMotion";
import { href } from "./router";
import { useTheme } from "./theme";
import kit from "./kit.module.css";
import "./landing.css";

const GITHUB = "https://github.com/KaykeSiquara/s-system";
const DEMO = href("streaming-response");
const noop = () => {};

const planStatus = {
  en: { pending: "Not started", running: "In progress", done: "Done", failed: "Failed", skipped: "Skipped", "needs-approval": "Waiting for you" },
  pt: { pending: "Não começou", running: "Em andamento", done: "Feito", failed: "Falhou", skipped: "Pulado", "needs-approval": "Esperando você" },
} as const;

/** The components on show are the real ones, drawn as pictures: nothing in them can be focused or read twice. */
function Picture({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={className} aria-hidden="true" inert>
      {children}
    </div>
  );
}

function MoonIcon() {
  return (
    <svg className="docs-tool__icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
    </svg>
  );
}

const svg = (d: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
);
const ICON = {
  swatch: svg(
    <>
      <circle cx="8" cy="8" r="4" />
      <circle cx="16" cy="9" r="3" />
      <circle cx="11" cy="16" r="4" />
    </>,
  ),
  blocks: svg(
    <>
      <rect x="3" y="3" width="8" height="8" rx="1.5" />
      <rect x="13" y="3" width="8" height="8" rx="1.5" />
      <rect x="3" y="13" width="8" height="8" rx="1.5" />
      <path d="M17 13v8M13 17h8" />
    </>,
  ),
  access: svg(
    <>
      <circle cx="12" cy="4.5" r="1.5" />
      <path d="M5 8.5 12 10l7-1.5M12 10v4l-3 6.5M12 14l3 6.5" />
    </>,
  ),
  code: svg(<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />),
  frame: svg(
    <>
      <path d="M7 3v18M17 3v18M3 7h18M3 17h18" />
    </>,
  ),
  agent: svg(
    <>
      <rect x="4" y="7" width="16" height="12" rx="3" />
      <path d="M12 3v4M9 12h.01M15 12h.01M9.5 15.5h5" />
    </>,
  ),
  mark: svg(
    <>
      <path d="M16 6.5c-1-1.4-2.6-2-4.3-2-2.4 0-4.2 1.3-4.2 3.3 0 4.6 9.3 2.6 9.3 7.6 0 2.2-2 3.6-4.6 3.6-2 0-3.8-.8-4.7-2.4" />
    </>,
  ),
};

/** A wire from each of `n` rows into the middle, or out from the middle. */
const wires = (n: number, out: boolean) =>
  Array.from({ length: n }, (_, i) => {
    const y = ((i + 0.5) / n) * 100;
    return out ? `M0 50 C 55 50, 45 ${y}, 100 ${y}` : `M0 ${y} C 55 ${y}, 45 50, 100 50`;
  });

export function Landing() {
  const { t, lang, setLang } = useLang();
  const [dark, setDark] = useTheme();
  const other = lang === "en" ? "pt" : "en";
  const tt = (en: string, pt: string) => t({ en, pt } satisfies L);

  useEffect(() => {
    document.title = tt("S-System · A design system for AI interfaces", "S-System · Design system para interfaces com IA");
  });

  const toSteps = () => document.getElementById("how")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });

  const plan: PlanStep[] = [
    { id: "1", title: tt("Read the 3 quotes", "Ler os 3 orçamentos"), status: "done" },
    { id: "2", title: tt("Check each supplier's CNPJ", "Conferir o CNPJ de cada fornecedor"), status: "done" },
    { id: "3", title: tt("Compare the total cost", "Comparar o custo total"), status: "running" },
    { id: "4", title: tt("Send the counter-offer", "Enviar a contraproposta"), status: "pending" },
  ];

  const steps = [
    {
      title: tt("Install it and import the styles", "Instale e importe os estilos"),
      text: tt(
        "One package and one stylesheet. Tokens in OKLCH, light and dark themes, every colour pair checked for AA contrast on each build.",
        "Um pacote e uma folha de estilo. Tokens em OKLCH, tema claro e escuro, e cada par de cores conferido no contraste AA a cada build.",
      ),
      panel: (
        <div className="landing-card landing-install">
          <pre className="landing-code">
            <code>
              <span className="landing-code__dim">$ </span>npm install github:KaykeSiquara/s-system{"\n\n"}
              <span className="landing-code__key">import</span> &quot;@kaykesiquara/s-system/styles.css&quot;;
            </code>
          </pre>
          <div className="landing-themes">
            {(["light", "dark"] as const).map((theme) => (
              <div key={theme} className="landing-theme" data-ss-theme={theme}>
                <span className="landing-theme__name">{theme === "light" ? tt("Light", "Claro") : tt("Dark", "Escuro")}</span>
                {["accent", "ai", "success", "warning", "danger"].map((token) => (
                  <span key={token} className="landing-swatch">
                    <span style={{ background: `var(--ss-${token})` }} />
                    <code>--ss-{token}</code>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      title: tt("Build the AI parts from ready pieces", "Monte a parte de IA com peças prontas"),
      text: tt(
        "Streaming a screen reader reads by sentence, confidence in words, tool calls in plain sight and an approval before the agent acts.",
        "Streaming que o leitor de tela lê por frase, certeza em palavras, chamadas de ferramenta à vista e aprovação antes de o agente agir.",
      ),
      panel: (
        <Picture className="landing-card landing-pieces">
          <Badge tone="ai">{tt("AI draft", "Rascunho da IA")}</Badge>
          <p className="landing-answer">
            {tt(
              "Splitting the order between two suppliers costs R$ 7,000.80 with freight, the lowest of the three quotes.",
              "Dividir a compra entre dois fornecedores custa R$ 7.000,80 com frete, o menor dos três orçamentos.",
            )}
          </p>
          <ConfidenceIndicator
            level="medium"
            reason={tt("One price came from a WhatsApp message.", "Um preço veio de uma mensagem de WhatsApp.")}
            labels={{ high: tt("High confidence", "Certeza alta"), medium: tt("Medium confidence", "Certeza média"), low: tt("Low confidence, check this", "Certeza baixa, confira") }}
          />
          <ToolCallCard
            title={tt("Checking the supplier's CNPJ", "Conferindo o CNPJ do fornecedor")}
            tool="validate_cnpj"
            status="running"
            labels={{ running: tt("Running", "Rodando"), done: tt("Done", "Feito"), error: tt("Failed", "Falhou"), details: tt("Details", "Detalhes") }}
          />
        </Picture>
      ),
    },
    {
      title: tt("Let your coding agent use it", "Deixe o agente de código usar o sistema"),
      text: tt(
        "An MCP server hands the agent the tokens, props and accessibility rules. A lint flags raw colours and anything built outside the system.",
        "Um servidor MCP entrega ao agente os tokens, as props e as regras de acessibilidade. Um lint aponta cor fixa e o que foi feito fora do sistema.",
      ),
      panel: (
        <Picture className="landing-card landing-agent">
          <ToolCallCard
            title={tt("Looking up the approval component", "Consultando o componente de aprovação")}
            tool="get_component"
            status="done"
            summary="ApprovalCard: title, changes, onApprove, onReject"
            labels={{ done: tt("Done", "Feito"), details: tt("Details", "Detalhes") }}
          />
          <ToolCallCard
            title={tt("Checking the code it wrote", "Conferindo o código que escreveu")}
            tool="lint_code"
            status="done"
            summary={
              <>
                no-raw-color <code>#2563eb</code> → <code>var(--ss-accent)</code>
              </>
            }
            labels={{ done: tt("Done", "Feito"), details: tt("Details", "Detalhes") }}
          />
        </Picture>
      ),
    },
  ];

  // The cards around the headline: pieces of what is inside, where they sit.
  const floaters: { x: string; y: string; w?: string; depth: number; far?: boolean; wide?: boolean; bob: string; card: ReactNode }[] = [
    {
      x: "2%",
      y: "30%",
      w: "12.5rem",
      depth: 1.4,
      bob: "5.5s",
      card: (
        <>
          <span className={kit.fhead}>Token</span>
          <code>--ss-accent</code>
        </>
      ),
    },
    {
      x: "6%",
      y: "58%",
      w: "13rem",
      depth: 2.2,
      bob: "7s",
      card: (
        <>
          <span className={kit.fhead}>
            {tt("Confidence", "Certeza")} <span className={kit.ftag}>{tt("Medium", "Média")}</span>
          </span>
          {tt("One price came from a WhatsApp message.", "Um preço veio de uma mensagem de WhatsApp.")}
        </>
      ),
    },
    {
      x: "-2%",
      y: "84%",
      w: "12rem",
      depth: 0.7,
      far: true,
      wide: true,
      bob: "6.5s",
      card: (
        <>
          <span className={kit.fhead}>{tt("Contrast", "Contraste")}</span>
          AA {tt("in both themes", "nos dois temas")}
        </>
      ),
    },
    {
      x: "83%",
      y: "26%",
      w: "14rem",
      depth: 1.8,
      bob: "6s",
      card: (
        <>
          <span className={kit.fhead}>
            {tt("Tool", "Ferramenta")} <span className={kit.ftag}>{tt("Running", "Rodando")}</span>
          </span>
          <code>validate_cnpj</code>
        </>
      ),
    },
    {
      x: "84%",
      y: "56%",
      w: "13rem",
      depth: 1,
      bob: "8s",
      card: (
        <>
          <span className={kit.fhead}>Lint</span>
          <code>#2563eb</code> → <code>var(--ss-accent)</code>
        </>
      ),
    },
    {
      x: "81%",
      y: "82%",
      w: "14rem",
      depth: 0.6,
      far: true,
      wide: true,
      bob: "7.5s",
      card: (
        <>
          <span className={kit.fhead}>MCP</span>
          <code>get_component</code>
        </>
      ),
    },
  ];

  const figures = [
    { value: 6, label: tt("AI components", "Componentes de IA"), note: tt("Streaming, citation, confidence, tool call, agent plan and approval.", "Streaming, citação, certeza, chamada de ferramenta, plano de agente e aprovação.") },
    { value: 8, label: tt("Base components", "Componentes base"), note: tt("Button, form fields, combobox, dialog, tabs, table, badge and alert, toast.", "Botão, campos de formulário, combobox, diálogo, abas, tabela, selo e alerta, toast.") },
    { value: 2, label: tt("Themes, both AA", "Temas, os dois AA"), note: tt("Light and dark. Every colour pair is checked for contrast on each build.", "Claro e escuro. Cada par de cores é conferido no contraste a cada build.") },
    { value: 1, label: tt("MCP server", "Servidor MCP"), note: tt("Coding agents ask it for tokens, props and accessibility rules.", "Agentes de código pedem a ele tokens, props e regras de acessibilidade.") },
  ];

  const inputs = [
    { icon: ICON.swatch, label: tt("OKLCH tokens", "Tokens em OKLCH") },
    { icon: ICON.blocks, label: tt("React components", "Componentes React") },
    { icon: ICON.access, label: tt("Accessibility rules", "Regras de acessibilidade") },
  ];
  const outputs = [
    { icon: ICON.code, label: "CSS · TS · Tailwind" },
    { icon: ICON.frame, label: tt("Figma library", "Biblioteca no Figma") },
    { icon: ICON.agent, label: tt("Coding agent (MCP)", "Agente de código (MCP)") },
  ];
  const chips = "StreamingResponse · Citation · ConfidenceIndicator · ToolCallCard · AgentPlan · ApprovalCard · Button · Dialog · Tabs · Toast · OKLCH · W3C DTCG · AA · MCP · Lint".split(" · ");

  return (
    <div className="landing">
      <LandingMotion />
      <header className="landing-top">
        <div className="landing-top__wrap">
          <a className="docs-brand" href={href("")}>
            S-System
          </a>
          <nav className="landing-nav" aria-label={tt("Sections", "Seções")}>
            <button type="button" onClick={toSteps}>
              {tt("How it works", "Como funciona")}
            </button>
            <a href={href("introduction")}>{tt("Docs", "Documentação")}</a>
          </nav>
          <div className="docs-header__tools">
            <button type="button" className="docs-tool" lang={other === "pt" ? "pt-BR" : "en"} onClick={() => setLang(other)}>
              {other === "pt" ? "Português" : "English"}
            </button>
            <button type="button" className="docs-tool docs-tool--icon" aria-pressed={dark} onClick={() => setDark(!dark)}>
              <MoonIcon />
              <span className="docs-tool__label">{tt("Dark theme", "Tema escuro")}</span>
            </button>
          </div>
        </div>
      </header>

      <main className={`${kit.page} landing-kit`}>
        <section className={kit.hero} aria-labelledby="landing-title" data-hero>
          <div className={kit.mesh} aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className={kit.dots} aria-hidden="true" />
          <div className={kit.ripples} aria-hidden="true" data-ripples />

          <ul className={kit.floaters} aria-hidden="true">
            {floaters.map((f, i) => (
              <li
                key={i}
                className={`${kit.floater} ${f.far ? kit.far : ""}`}
                style={{ "--x": f.x, "--y": f.y, "--w": f.w, "--bob": f.bob } as CSSProperties}
                data-float
                data-depth={f.depth}
                data-wide={f.wide ? "" : undefined}
              >
                <div>
                  <div className={kit.fcard}>{f.card}</div>
                </div>
              </li>
            ))}
          </ul>

          <div className={`${kit.wrap} ${kit.heroCopy}`}>
            <p className={kit.chip} data-enter>
              {tt("AA contrast checked on every build", "Contraste AA conferido em todo build")}
            </p>
            <h1 id="landing-title" className={kit.title} data-split>
              {lang === "en" ? (
                <>
                  A design system for <em className={kit.accent}>AI interfaces</em>
                </>
              ) : (
                <>
                  Design system para <em className={kit.accent}>interfaces com IA</em>
                </>
              )}
            </h1>
            <p className={kit.swapLine} data-enter>
              <span aria-hidden="true">{tt("Ready pieces for", "Peças prontas para")}</span>
              <span className={kit.swap} aria-hidden="true" data-swap>
                <span>streaming</span>
                <span>{tt("citations", "citações")}</span>
                <span>{tt("approvals", "aprovações")}</span>
                <span>{tt("agent plans", "planos de agente")}</span>
              </span>
              <span className={kit.srOnly}>
                {tt("Ready pieces for streaming, citations, approvals and agent plans.", "Peças prontas para streaming, citações, aprovações e planos de agente.")}
              </span>
            </p>
            <p className={kit.lead} data-enter>
              {tt(
                "React components for what only AI products have: streaming text, citations, confidence, tool calls, agent plans and approvals. Accessible from the start, and ready for coding agents to use.",
                "Componentes React para o que só produto com IA tem: texto em streaming, citações, grau de certeza, chamadas de ferramenta, planos de agente e aprovações. Acessíveis desde o começo, e prontos para agentes de código usarem.",
              )}
            </p>
            <div className={kit.ctaRow} data-enter>
              <a className={kit.cta} href={DEMO}>
                {tt("Try the demo", "Testar a demo")}
              </a>
              <button type="button" className={kit.ghost} onClick={toSteps}>
                {tt("See how it works", "Ver como funciona")}
              </button>
            </div>
          </div>

          <div className={kit.device} data-rise>
            <div className={kit.prompt} aria-hidden="true">
              <span className={kit.promptText} data-type data-type-class={kit.typed}>
                {tt("Build the approval screen with S-System", "Monte a tela de aprovação com o S-System")}
              </span>
              <span className={kit.promptGo}>↑</span>
            </div>
            <div
              className={kit.screen}
              role="img"
              aria-label={tt(
                "S-System components: an agent plan with four steps and a card asking to approve a counter-offer.",
                "Componentes do S-System: um plano de agente em quatro passos e um cartão pedindo aprovação de uma contraproposta.",
              )}
            >
              <Picture className="landing-frame">
                <AgentPlan
                  title={tt("Buying office supplies", "Comprando material de escritório")}
                  steps={plan}
                  headingLevel={2}
                  labels={{
                    status: planStatus[lang],
                    progress: (c, n) => tt(`Step ${c} of ${n}`, `Passo ${c} de ${n}`),
                    finished: (d, n) => tt(`${d} of ${n} done`, `${d} de ${n} feitos`),
                  }}
                />
                <ApprovalCard
                  title={tt("Send the counter-offer to Bravo Office", "Enviar a contraproposta para a Bravo Office")}
                  rationale={tt("They deliver this week. Asking them to match the lower price first.", "Eles entregam nesta semana. Primeiro, pedir que cubram o preço menor.")}
                  changes={[{ field: tt("Unit price", "Preço unitário"), before: "R$ 134,00", after: "R$ 128,00" }]}
                  onApprove={noop}
                  onReject={noop}
                  labels={{ approve: tt("Approve", "Aprovar"), reject: tt("Reject", "Recusar"), removed: tt("Removed:", "Removido:"), added: tt("Added:", "Adicionado:") }}
                />
              </Picture>
            </div>
          </div>
        </section>

        <section className={kit.portal} aria-labelledby="landing-problem-title" data-portal>
          <div className={kit.rings} aria-hidden="true" data-rings>
            {Array.from({ length: 7 }, (_, i) => (
              <span key={i} />
            ))}
          </div>
          <div className={`${kit.wrap} ${kit.portalInner}`} data-portal-inner>
            <p className={kit.label}>
              <b>[01]</b> {tt("The problem", "O problema")}
            </p>
            <h2 id="landing-problem-title" className={kit.statement} data-reveal>
              {tt(
                "An AI screen has states a button and a field never had: an answer still arriving, how sure it is, a tool running and an action waiting for you.",
                "Uma tela com IA tem estados que botão e campo nunca tiveram: a resposta ainda chegando, o quanto ela tem certeza, uma ferramenta rodando e uma ação esperando você.",
              )}
            </h2>
          </div>
        </section>

        <section id="how" className={kit.how} aria-labelledby="landing-how-title" data-steps>
          <div className={kit.wrap}>
            <div className={kit.head}>
              <p className={kit.label}>
                <b>[02]</b> {tt("Step by step", "Passo a passo")}
              </p>
              <h2 id="landing-how-title" className={kit.sectionTitle}>
                {lang === "en" ? (
                  <>
                    How it works, <em className={kit.accent}>in three steps</em>
                  </>
                ) : (
                  <>
                    Como funciona, <em className={kit.accent}>em três passos</em>
                  </>
                )}
              </h2>
            </div>
            <div className={kit.howGrid}>
              {steps.map((s, i) => (
                <div key={s.title} className={kit.step} data-step>
                  <div className={kit.stepText}>
                    <span className={kit.stepNo} aria-hidden="true">
                      [{String(i + 1).padStart(2, "0")}]
                    </span>
                    <h3 className={kit.stepTitle}>{s.title}</h3>
                    <p>{s.text}</p>
                  </div>
                  <div className={kit.stage} data-step-panel aria-hidden="true">
                    <span className={kit.corners}>
                      <span />
                    </span>
                    {s.panel}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className={kit.flow} aria-labelledby="landing-flow-title">
          <div className={kit.wrap}>
            <div className={kit.head}>
              <p className={kit.label}>
                <b>[03]</b> {tt("Inside", "Por dentro")}
              </p>
              <h2 id="landing-flow-title" className={kit.sectionTitle}>
                {tt("From the", "Do")} <span className={kit.ichip}>{ICON.swatch}</span> token {tt("to the", "ao")}{" "}
                <span className={kit.ichip}>{ICON.agent}</span> {tt("agent's code", "código do agente")}
              </h2>
              <p className={kit.sectionLead}>
                {tt(
                  "One source feeds the CSS, the Figma library and the coding agent, so the screen in the design file, the one in the browser and the one an agent writes all match.",
                  "Uma fonte só alimenta o CSS, a biblioteca no Figma e o agente de código. Assim a tela do arquivo de design, a do navegador e a que um agente escreve batem.",
                )}
              </p>
            </div>
            <div className={kit.diagram} aria-hidden="true">
              <ul className={kit.nodes}>
                {inputs.map((n) => (
                  <li key={n.label} className={kit.node}>
                    {n.icon}
                    {n.label}
                  </li>
                ))}
              </ul>
              <span className={kit.vwire} />
              <svg className={kit.wires} viewBox="0 0 100 100" preserveAspectRatio="none">
                {wires(inputs.length, false).map((d) => (
                  <g key={d}>
                    <path className={kit.wireBase} d={d} pathLength={100} vectorEffect="non-scaling-stroke" data-wire />
                    <path className={kit.wirePulse} d={d} pathLength={100} vectorEffect="non-scaling-stroke" />
                  </g>
                ))}
              </svg>
              <div className={kit.hub}>
                <span className={kit.hubMark}>{ICON.mark}</span>
                S-System
              </div>
              <svg className={kit.wires} viewBox="0 0 100 100" preserveAspectRatio="none">
                {wires(outputs.length, true).map((d) => (
                  <g key={d}>
                    <path className={kit.wireBase} d={d} pathLength={100} vectorEffect="non-scaling-stroke" data-wire />
                    <path className={kit.wirePulse} d={d} pathLength={100} vectorEffect="non-scaling-stroke" />
                  </g>
                ))}
              </svg>
              <span className={kit.vwire} />
              <ul className={kit.nodes}>
                {outputs.map((n) => (
                  <li key={n.label} className={kit.node}>
                    {n.icon}
                    {n.label}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className={kit.marquee} aria-hidden="true">
            <div className={kit.marqueeTrack}>
              {[...chips, ...chips].map((c, i) => (
                <span key={i} className={kit.node}>
                  {c}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className={kit.numbers} aria-labelledby="landing-facts-title">
          <div className={kit.wrap}>
            <div className={kit.head}>
              <p className={kit.label}>
                <b>[04]</b> {tt("What is inside", "O que vem dentro")}
              </p>
              <h2 id="landing-facts-title" className={kit.sectionTitle}>
                {lang === "en" ? (
                  <>
                    Checked <em className={kit.accent}>on every build</em>
                  </>
                ) : (
                  <>
                    Conferido <em className={kit.accent}>em todo build</em>
                  </>
                )}
              </h2>
              <p className={kit.sectionLead}>
                {tt(
                  "Each component is tested with a screen reader in mind: what it announces, when, and how many times.",
                  "Cada componente é testado pensando no leitor de tela: o que ele anuncia, quando e quantas vezes.",
                )}
              </p>
            </div>
            <ol className={kit.rail} data-rail>
              <li className={kit.railLine} aria-hidden="true">
                <span className={kit.railMark} data-rail-mark />
              </li>
              {figures.map((f) => (
                <li key={f.label} className={kit.figure}>
                  <span className={kit.srOnly}>{f.value}</span>
                  <span className={kit.figureValue} aria-hidden="true" data-count={f.value}>
                    {f.value}
                  </span>
                  <span className={kit.figureLabel}>{f.label}</span>
                  <span className={kit.figureNote}>{f.note}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className={kit.close} aria-labelledby="landing-close-title">
          <div className={kit.closeStage} data-expand>
            <div className={kit.mesh} aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <div className={kit.dots} aria-hidden="true" />
            <div className={kit.closeCard}>
              <span className={kit.closeMark} aria-hidden="true">
                <span className={kit.corners}>
                  <span />
                </span>
                {ICON.blocks}
              </span>
              <h2 id="landing-close-title" className={kit.closeTitle}>
                {tt("See every component working", "Veja cada componente funcionando")}
              </h2>
              <p className={kit.closeText}>
                {tt(
                  "Every page of the docs has live examples you can click, in English and Portuguese, in both themes.",
                  "Cada página da documentação tem exemplos ao vivo para clicar, em português e inglês, nos dois temas.",
                )}
              </p>
              <div className={kit.ctaRow}>
                <a className={kit.cta} href={DEMO}>
                  {tt("Try the demo", "Testar a demo")}
                </a>
                <a className={kit.textLink} href={GITHUB}>
                  {tt("See the code on GitHub", "Ver o código no GitHub")}
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className={`${kit.footer} landing-kit`}>
        <div className={`${kit.wrap} ${kit.footRow}`}>
          <span className={kit.footBrand}>S-System</span>
          <span>{tt("Open source, MIT licence.", "Código aberto, licença MIT.")}</span>
          <a href={GITHUB}>{tt("Code on GitHub", "Código no GitHub")}</a>
        </div>
        <p className={kit.wordmark} data-word="S-System" aria-hidden="true" data-wordmark />
      </footer>
    </div>
  );
}
