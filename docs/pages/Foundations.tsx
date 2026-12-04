import { checkPairs, contrastRatio, oklabDistance, type PairSpec } from "@kaykesiquara/contrast-gate";
import { AI_STATES, Badge, themes, tokens, type AiState } from "../../src";
import pairs from "../../tokens/pairs.json";
import { Section } from "../app/blocks";
import { useLang, type L } from "../app/i18n";
import { href } from "../app/router";

export function Introduction() {
  const { t } = useLang();
  return (
    <>
      <p className="docs-lead">
        {t({
          en: "S-System is a React design system for products where a model writes, decides or acts. Alongside the usual controls it has the parts those products keep rebuilding: streaming text, citations, confidence, tool calls, agent plans and approvals.",
          pt: "O S-System é um design system em React para produtos em que um modelo escreve, decide ou age. Além dos controles de sempre, ele traz as peças que esses produtos vivem reconstruindo: texto em streaming, citações, confiança, chamadas de ferramenta, planos de agente e aprovações.",
        })}
      </p>
      <Section title={t({ en: "What is in it", pt: "O que tem" })}>
        <ul className="docs-list">
          <li>
            <a href={href("color")}>{t({ en: "Tokens", pt: "Tokens" })}</a>
            {t({
              en: " in OKLCH, W3C Design Tokens format, generated into CSS variables and TypeScript. Light and dark themes.",
              pt: " em OKLCH, no formato W3C Design Tokens, gerados em variáveis CSS e TypeScript. Tema claro e escuro.",
            })}
          </li>
          <li>
            <a href={href("ai-states")}>{t({ en: "A state contract for AI", pt: "Um contrato de estados para IA" })}</a>
            {t({
              en: ": eight states every AI component is designed and tested against.",
              pt: ": oito estados contra os quais todo componente de IA é desenhado e testado.",
            })}
          </li>
          <li>
            {t({ en: "Six AI components and eight base components, accessible by construction.", pt: "Seis componentes de IA e oito componentes base, acessíveis desde a construção." })}
          </li>
          <li>
            <a href={href("agents")}>{t({ en: "An MCP server and a lint", pt: "Um servidor MCP e um lint" })}</a>
            {t({
              en: " so coding agents look the system up before writing UI and check what they wrote.",
              pt: " para agentes de código consultarem o sistema antes de escrever interface e verificarem o que escreveram.",
            })}
          </li>
        </ul>
      </Section>
      <Section title={t({ en: "Use", pt: "Uso" })}>
        <pre className="docs-code" tabIndex={0}>
          <code>{`npm install github:KaykeSiquara/s-system

import "@kaykesiquara/s-system/styles.css";
import { StreamingResponse, ToastProvider } from "@kaykesiquara/s-system";

<html data-ss-theme="light">   // or "dark"; omit to follow the system`}</code>
        </pre>
      </Section>
      <Section title={t({ en: "How it is checked", pt: "Como é verificado" })}>
        <ul className="docs-list">
          <li>
            {t({
              en: "The build stops if a documented colour pair falls below WCAG 2.1 AA in either theme, if a colour is outside the sRGB gamut, or if the generated token files are out of date.",
              pt: "O build para se um par de cores documentado ficar abaixo do WCAG 2.1 AA em qualquer tema, se uma cor sair do gamut sRGB ou se os arquivos gerados dos tokens estiverem desatualizados.",
            })}
          </li>
          <li>
            {t({
              en: "Component tests are written against roles, accessible names and the keyboard, not class names. axe runs on every component and on every page of this site in both languages.",
              pt: "Os testes dos componentes usam papéis, nomes acessíveis e teclado, não classes CSS. O axe roda em todo componente e em toda página deste site, nos dois idiomas.",
            })}
          </li>
          <li>
            {t({
              en: "The streaming announcer is tested by streaming an answer token by token and counting what a screen reader would be told.",
              pt: "O anunciador de streaming é testado enviando uma resposta token a token e contando o que o leitor de tela receberia.",
            })}
          </li>
        </ul>
      </Section>
    </>
  );
}

const STATE_TEXT: Record<AiState, { meaning: L; shows: L; announced: L }> = {
  idle: {
    meaning: { en: "Nothing requested yet.", pt: "Nada foi pedido ainda." },
    shows: { en: "The prompt or the action that starts it.", pt: "O campo ou a ação que inicia." },
    announced: { en: "Nothing.", pt: "Nada." },
  },
  streaming: {
    meaning: { en: "Text is arriving.", pt: "O texto está chegando." },
    shows: { en: "The text with a caret, a stop button, pause reading.", pt: "O texto com cursor, botão de parar, pausar leitura." },
    announced: { en: "“Generating response.”, then sentence by sentence.", pt: "“Generating response.”, depois frase por frase." },
  },
  "tool-running": {
    meaning: { en: "Waiting on a tool call.", pt: "Esperando uma chamada de ferramenta." },
    shows: { en: "The tool call card, running.", pt: "O card da ferramenta, em andamento." },
    announced: { en: "Queued sentences keep being read.", pt: "As frases na fila continuam sendo lidas." },
  },
  "awaiting-approval": {
    meaning: { en: "The model proposed an action a person must accept.", pt: "O modelo propôs uma ação que uma pessoa precisa aceitar." },
    shows: { en: "The approval card; the plan step says “Waiting for you”.", pt: "O card de aprovação; a etapa do plano diz “Waiting for you”." },
    announced: { en: "The step status, when focus reaches it.", pt: "O estado da etapa, quando o foco chega nela." },
  },
  done: {
    meaning: { en: "Finished normally.", pt: "Terminou normalmente." },
    shows: { en: "The full text, citations, confidence.", pt: "O texto completo, citações, confiança." },
    announced: { en: "The rest of the text, then “Response complete.”", pt: "O resto do texto, depois “Response complete.”" },
  },
  refused: {
    meaning: { en: "The model declined; its text says why.", pt: "O modelo recusou; o texto explica por quê." },
    shows: { en: "The explanation, without a success style.", pt: "A explicação, sem estilo de sucesso." },
    announced: { en: "The explanation in full, not called complete.", pt: "A explicação inteira, sem chamar de concluída." },
  },
  error: {
    meaning: { en: "The request failed.", pt: "A requisição falhou." },
    shows: { en: "What arrived, an error and a retry.", pt: "O que chegou, um erro e tentar de novo." },
    announced: { en: "“The response failed.”, assertively.", pt: "“The response failed.”, de forma assertiva." },
  },
  cancelled: {
    meaning: { en: "The person stopped it.", pt: "A pessoa interrompeu." },
    shows: { en: "What arrived, marked as incomplete.", pt: "O que chegou, marcado como incompleto." },
    announced: { en: "“Response stopped.” The queue is dropped.", pt: "“Response stopped.” A fila é descartada." },
  },
};

export function AiStates() {
  const { t } = useLang();
  return (
    <>
      <p className="docs-lead">
        {t({
          en: "A control has default, hover, focus, active, disabled, loading and error. A model's response has a life cycle of its own, and each of its states needs a design, something to tell a screen reader and a test.",
          pt: "Um controle tem padrão, hover, foco, ativo, desabilitado, carregando e erro. A resposta de um modelo tem um ciclo de vida próprio, e cada estado dele precisa de um design, de algo para dizer ao leitor de tela e de um teste.",
        })}
      </p>
      <div className="docs-scroll" tabIndex={0} role="region" aria-label={t({ en: "AI states", pt: "Estados de IA" })}>
        <table className="docs-table">
          <caption className="ss-visually-hidden">{t({ en: "The eight AI states", pt: "Os oito estados de IA" })}</caption>
          <thead>
            <tr>
              <th scope="col">{t({ en: "State", pt: "Estado" })}</th>
              <th scope="col">{t({ en: "Meaning", pt: "Significado" })}</th>
              <th scope="col">{t({ en: "On screen", pt: "Na tela" })}</th>
              <th scope="col">{t({ en: "Announced", pt: "Anunciado" })}</th>
            </tr>
          </thead>
          <tbody>
            {AI_STATES.map((state) => (
              <tr key={state}>
                <th scope="row">
                  <code>{state}</code>
                </th>
                <td>{t(STATE_TEXT[state].meaning)}</td>
                <td>{t(STATE_TEXT[state].shows)}</td>
                <td>{t(STATE_TEXT[state].announced)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

type ThemeName = keyof typeof themes;
const THEMES = Object.keys(themes) as ThemeName[];
const STATUS = ["success", "warning", "danger", "ai", "accent"] as const;

export function Color() {
  const { t, lang } = useLang();
  const fmt = (n: number, digits = 2) => n.toLocaleString(lang === "pt" ? "pt-BR" : "en", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const results = Object.fromEntries(
    THEMES.map((theme) => [theme, checkPairs(pairs as PairSpec[], { tokens: themes[theme], level: "AA", theme, requireInGamut: true })]),
  ) as Record<ThemeName, ReturnType<typeof checkPairs>>;

  return (
    <>
      <p className="docs-lead">
        {t({
          en: "Every colour is written in OKLCH. Neutrals sit on hue 250; each status has its own hue. The numbers on this page are calculated from the tokens while the page renders, with the same code the build gate runs.",
          pt: "Toda cor é escrita em OKLCH. Os neutros ficam na matiz 250; cada estado tem a sua matiz. Os números desta página são calculados a partir dos tokens enquanto ela renderiza, com o mesmo código que a trava do build usa.",
        })}
      </p>

      <Section title={t({ en: "Palette", pt: "Paleta" })}>
        <div className="docs-palette">
          {Object.entries(tokens.color).map(([hue, steps]) => (
            <div key={hue} className="docs-palette__row">
              <p className="docs-palette__name">{hue}</p>
              <ul className="docs-palette__swatches">
                {Object.entries(steps).map(([step, value]) => (
                  <li key={step}>
                    <span className="docs-swatch" style={{ background: value as string }} aria-hidden="true" />
                    <span className="docs-palette__step">{step}</span>
                    <code className="docs-palette__value">{value as string}</code>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section title={t({ en: "Contrast", pt: "Contraste" })}>
        <p>
          {t({
            en: "Each pair is a claim that a colour is readable on another. The build fails if any of them misses its minimum: 4.5:1 for text, 3:1 for borders, focus rings and meaningful icons.",
            pt: "Cada par é a afirmação de que uma cor é legível sobre outra. O build falha se qualquer um ficar abaixo do mínimo: 4,5:1 para texto, 3:1 para bordas, anéis de foco e ícones com significado.",
          })}
        </p>
        <div className="docs-scroll" tabIndex={0} role="region" aria-label={t({ en: "Contrast pairs", pt: "Pares de contraste" })}>
          <table className="docs-table">
            <caption className="ss-visually-hidden">{t({ en: "Contrast of every documented pair", pt: "Contraste de cada par documentado" })}</caption>
            <thead>
              <tr>
                <th scope="col">{t({ en: "Pair", pt: "Par" })}</th>
                <th scope="col">{t({ en: "Minimum", pt: "Mínimo" })}</th>
                {THEMES.map((theme) => (
                  <th key={theme} scope="col">
                    {theme === "light" ? t({ en: "Light", pt: "Claro" }) : t({ en: "Dark", pt: "Escuro" })}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(pairs as PairSpec[]).map((pair, i) => (
                <tr key={pair.name}>
                  <th scope="row">
                    {pair.name}
                    <br />
                    <code className="docs-muted">
                      {pair.fg} / {pair.bg}
                    </code>
                  </th>
                  <td>{fmt(results.light[i]!.minimum, 1)}:1</td>
                  {THEMES.map((theme) => {
                    const r = results[theme][i]!;
                    return (
                      <td key={theme}>
                        <span className="docs-pair">
                          <span className="docs-pair__sample" style={{ color: r.fgHex, background: r.bgHex }} aria-hidden="true">
                            Aa
                          </span>
                          {fmt(r.ratio)}:1{" "}
                          <Badge tone={r.pass ? "success" : "danger"}>{r.pass ? t({ en: "Pass", pt: "Passa" }) : t({ en: "Fail", pt: "Falha" })}</Badge>
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title={t({ en: "Telling statuses apart", pt: "Distinguir os estados" })}>
        <p>
          {t({
            en: "Contrast answers whether text can be read. Whether a warning can be told from an error in the same table is a different question, answered by distance in OKLab. No standard sets a minimum for it, so it is shown as a measure, not a pass mark.",
            pt: "Contraste responde se o texto pode ser lido. Se um aviso pode ser distinguido de um erro na mesma tabela é outra pergunta, respondida pela distância em OKLab. Nenhuma norma define um mínimo para ela, então ela aparece como medida, não como aprovação.",
          })}
        </p>
        {THEMES.map((theme) => (
          <div key={theme} className="docs-scroll" tabIndex={0} role="region" aria-label={`OKLab, ${theme}`}>
            <table className="docs-table docs-table--matrix">
              <caption>
                {theme === "light" ? t({ en: "Light theme", pt: "Tema claro" }) : t({ en: "Dark theme", pt: "Tema escuro" })}
              </caption>
              <thead>
                <tr>
                  <td />
                  {STATUS.map((s) => (
                    <th key={s} scope="col">
                      {s}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {STATUS.map((row) => (
                  <tr key={row}>
                    <th scope="row">{row}</th>
                    {STATUS.map((col) => (
                      <td key={col}>{row === col ? "–" : fmt(oklabDistance(themes[theme][row], themes[theme][col]))}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
        <p className="docs-muted">
          {t({ en: "For comparison, contrast between danger and warning text in the light theme: ", pt: "Para comparar, o contraste entre o texto de perigo e o de aviso no tema claro: " })}
          {fmt(contrastRatio(themes.light.danger, themes.light.warning))}:1.
        </p>
      </Section>
    </>
  );
}
