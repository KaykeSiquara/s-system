import { useEffect, type ReactNode } from "react";
import { AgentPlan, ApprovalCard, Badge, ConfidenceIndicator, ToolCallCard, type PlanStep } from "../../src";
import { useLang, type L } from "./i18n";
import { LandingMotion } from "./LandingMotion";
import { href } from "./router";
import { useTheme } from "./theme";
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

  const facts = [
    { value: 6, label: tt("AI components", "componentes de IA") },
    { value: 8, label: tt("base components", "componentes base") },
    { value: 1, label: tt("MCP server for coding agents", "servidor MCP para agentes de código") },
  ];
  const serif = (text: string) => <em className="landing-serif">{text}</em>;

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

      <main>
        <section className="landing-hero" aria-labelledby="landing-title">
          <div className="landing-hero__media" aria-hidden="true">
            <picture data-hero-bg>
              <source media="(max-width: 39.99rem)" srcSet="/img/photo-f88899901-780x975.webp" />
              <img
                src="/img/photo-f88899901.webp"
                srcSet="/img/photo-f88899901-500.webp 500w, /img/photo-f88899901-960.webp 960w, /img/photo-f88899901-1280.webp 1280w, /img/photo-f88899901.webp 1920w"
                sizes="100vw"
                width={1920}
                height={1280}
                alt=""
                fetchPriority="high"
                decoding="async"
              />
            </picture>
          </div>
          <div className="landing-wrap landing-hero__copy">
            <p className="landing-eyebrow" data-enter>
              {tt("React · tokens in OKLCH · MCP", "React · tokens em OKLCH · MCP")}
            </p>
            <h1 id="landing-title" className="landing-headline" data-enter>
              {lang === "en" ? (
                <>A design system for {serif("AI interfaces")}</>
              ) : (
                <>Design system para {serif("interfaces com IA")}</>
              )}
            </h1>
            <p className="landing-lead" data-enter>
              {tt(
                "React components for what only AI products have: streaming text, citations, confidence, tool calls, agent plans and approvals. Accessible from the start, and ready for coding agents to use.",
                "Componentes React para o que só produto com IA tem: texto em streaming, citações, grau de certeza, chamadas de ferramenta, planos de agente e aprovações. Acessíveis desde o começo, e prontos para agentes de código usarem.",
              )}
            </p>
            <div className="landing-cta-row" data-enter>
              <a className="landing-cta" href={DEMO}>
                {tt("Try the demo", "Testar a demo")}
              </a>
              <button type="button" className="landing-ghost" onClick={toSteps}>
                {tt("See how it works", "Ver como funciona")}
              </button>
            </div>
          </div>
          <div className="landing-wrap landing-hero__frame" data-rise>
            <div data-enter>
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

        <section id="how" className="landing-how" aria-labelledby="landing-how-title" data-steps>
          <div className="landing-wrap">
            <div className="landing-how__head">
              <p className="landing-kicker">{tt("Step by step", "Passo a passo")}</p>
              <h2 id="landing-how-title" className="landing-title">
                {lang === "en" ? <>How it works, {serif("in three steps")}</> : <>Como funciona, {serif("em três passos")}</>}
              </h2>
              {/* Desktop with motion only: a quiet sign that the steps move with the scroll. */}
              <span className="landing-scroll-cue" data-scroll-hint aria-hidden="true" />
            </div>
            <div className="landing-steps">
              <span className="landing-progress" aria-hidden="true">
                <span data-step-progress />
              </span>
              {steps.map((s, i) => (
                <div key={s.title} className="landing-step" data-step>
                  <div className="landing-step__text">
                    <span className="landing-step__number" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3 className="landing-step__title">{s.title}</h3>
                    <p>{s.text}</p>
                  </div>
                  <div className="landing-panel" data-step-panel aria-hidden="true">
                    {s.panel}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="landing-facts" aria-labelledby="landing-facts-title">
          <div className="landing-wrap">
            <div className="landing-facts__head">
              <p className="landing-kicker">{tt("What is inside", "O que vem dentro")}</p>
              <h2 id="landing-facts-title" className="landing-title">
                {lang === "en" ? <>Checked {serif("on every build")}</> : <>Conferido {serif("em todo build")}</>}
              </h2>
              <p className="landing-facts__lead">
                {tt("AA contrast checked on every build, in both themes.", "Contraste AA conferido em todo build, nos dois temas.")}
              </p>
            </div>
            <ul className="landing-stats">
              {facts.map((f) => (
                <li key={f.label} className="landing-stat">
                  <span className="landing-stat__value" aria-hidden="true" data-count={f.value}>
                    {f.value}
                  </span>
                  <span className="landing-stat__label">
                    <span className="landing-sr">{f.value} </span>
                    {f.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="landing-close" aria-labelledby="landing-close-title">
          <div className="landing-close__media" data-expand aria-hidden="true">
            <img
              src="/img/photo-f513043.webp"
              srcSet="/img/photo-f513043-500.webp 500w, /img/photo-f513043-960.webp 960w, /img/photo-f513043.webp 1280w"
              sizes="100vw"
              width={1280}
              height={880}
              alt=""
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="landing-close__card">
            <h2 id="landing-close-title" className="landing-close__title">
              {tt("See every component working", "Veja cada componente funcionando")}
            </h2>
            <p className="landing-close__text">
              {tt(
                "Every page of the docs has live examples you can click, in English and Portuguese, in both themes.",
                "Cada página da documentação tem exemplos ao vivo para clicar, em português e inglês, nos dois temas.",
              )}
            </p>
            <div className="landing-cta-row">
              <a className="landing-cta landing-cta--solid" href={DEMO}>
                {tt("Try the demo", "Testar a demo")}
              </a>
              <a className="landing-link" href={GITHUB}>
                {tt("See the code on GitHub", "Ver o código no GitHub")}
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-wrap landing-footer__row">
          <span className="landing-footer__brand">S-System</span>
          <a href={GITHUB}>{tt("Code on GitHub", "Código no GitHub")}</a>
        </div>
        <p className="landing-wrap landing-credits">
          {tt("Photos", "Fotos")}: <a href="https://commons.wikimedia.org/wiki/File:Narvij%C3%A4rvi_ripples.jpg">kallerna</a> (
          <a href="https://creativecommons.org/licenses/by-sa/4.0">CC BY-SA 4.0</a>),{" "}
          <a href="https://commons.wikimedia.org/wiki/File:2006-01-14_Surface_waves.jpg">Roger McLassus</a> (
          <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>), Wikimedia Commons
        </p>
        <p className="landing-wordmark" data-word="S-System" aria-hidden="true" />
      </footer>
    </div>
  );
}
