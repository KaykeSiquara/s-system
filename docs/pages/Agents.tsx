import { useId, useState } from "react";
import { Badge, Button, Field, TextArea } from "../../src";
import { lintCode, RULES, type LintResult, type RuleId } from "../../mcp/lint";
import { Section } from "../app/blocks";
import { useLang, type L } from "../app/i18n";

const TOOLS: readonly { name: string; does: L }[] = [
  {
    name: "list_components",
    does: { en: "Every component with a one-line summary, by group.", pt: "Todos os componentes com um resumo de uma linha, por grupo." },
  },
  {
    name: "get_component",
    does: {
      en: "Props, keyboard behaviour, the accessibility decisions and the working example code, importing the package.",
      pt: "Props, comportamento de teclado, as decisões de acessibilidade e o código dos exemplos, importando o pacote.",
    },
  },
  {
    name: "get_tokens",
    does: { en: "Semantic colours for each theme and the scales, with their CSS variables.", pt: "Cores semânticas de cada tema e as escalas, com as variáveis CSS." },
  },
  {
    name: "check_contrast",
    does: {
      en: "The WCAG ratio for two tokens or colours. Tokens are checked in both themes.",
      pt: "A razão WCAG entre dois tokens ou cores. Tokens são verificados nos dois temas.",
    },
  },
  {
    name: "get_guidelines",
    does: {
      en: "Setup, tokens, the AI state contract, streaming, agent interfaces and accessibility, each rule with its reason.",
      pt: "Instalação, tokens, o contrato de estados de IA, streaming, interfaces de agente e acessibilidade, cada regra com o motivo.",
    },
  },
  {
    name: "lint_code",
    does: { en: "Checks the code the agent wrote and returns each finding with its line and a fix.", pt: "Verifica o código que o agente escreveu e devolve cada problema com a linha e a correção." },
  },
];

const RULE_TEXT: Record<RuleId, L> = {
  "no-raw-color": {
    en: "Colour literals instead of a token. The finding names the nearest semantic token.",
    pt: "Cor escrita à mão em vez de token. O aviso indica o token semântico mais próximo.",
  },
  "no-palette-class": { en: "Tailwind palette classes such as bg-blue-500.", pt: "Classes da paleta do Tailwind, como bg-blue-500." },
  "no-raw-z-index": { en: "z-index numbers above 1 instead of the layer scale.", pt: "Números de z-index acima de 1 em vez da escala de camadas." },
  "prefer-ss-component": {
    en: "Native button, select, dialog, table or checkbox where a component does the accessibility work.",
    pt: "button, select, dialog, table ou checkbox nativos onde um componente já faz o trabalho de acessibilidade.",
  },
  "no-click-on-static": { en: "onClick on a div or span, which the keyboard cannot reach.", pt: "onClick em div ou span, que o teclado não alcança." },
  "img-alt": { en: "An image without alt.", pt: "Imagem sem alt." },
  "no-outline-none": { en: "Removing the focus outline.", pt: "Remover o contorno de foco." },
  "no-live-stream": { en: "aria-live in code that streams model output.", pt: "aria-live em código que faz streaming da resposta do modelo." },
  "no-positive-tabindex": { en: "tabIndex above 0.", pt: "tabIndex acima de 0." },
};

const SAMPLE = `export function QuoteCard({ quote, onOpen }) {
  return (
    <div onClick={onOpen} className="bg-white text-gray-900 shadow z-50">
      <img src={quote.logo} />
      <p style={{ color: "#16a34a" }}>{quote.total}</p>
      <button style={{ outline: "none" }}>Approve</button>
    </div>
  );
}`;

const CLIENT_CONFIG = `{
  "mcpServers": {
    "s-system": {
      "command": "npx",
      "args": ["-y", "-p", "github:KaykeSiquara/s-system", "s-system-mcp"]
    }
  }
}`;

export function Agents() {
  const { t } = useLang();
  return (
    <>
      <p className="docs-lead">
        {t({
          en: "Coding agents write UI the way they saw it in training: hex colours, z-index: 9999, a div with onClick. S-System ships an MCP server so an agent can look the system up before it writes, and a lint it runs on what it wrote.",
          pt: "Agentes de código escrevem interface do jeito que viram no treino: cor em hex, z-index: 9999, div com onClick. O S-System traz um servidor MCP para o agente consultar o sistema antes de escrever, e um lint para rodar no que escreveu.",
        })}
      </p>
      <Section title={t({ en: "Connect it", pt: "Conectar" })}>
        <p>{t({ en: "Claude Code:", pt: "No Claude Code:" })}</p>
        <pre className="docs-code" tabIndex={0}>
          <code>claude mcp add s-system -- npx -y -p github:KaykeSiquara/s-system s-system-mcp</code>
        </pre>
        <p>{t({ en: "Any other MCP client, in its JSON configuration:", pt: "Em qualquer outro cliente MCP, na configuração JSON:" })}</p>
        <pre className="docs-code" tabIndex={0}>
          <code>{CLIENT_CONFIG}</code>
        </pre>
        <p className="docs-note">
          {t({
            en: "It runs locally over stdio, reads nothing outside the package and has no tool that writes.",
            pt: "Roda localmente via stdio, não lê nada fora do pacote e não tem ferramenta que escreva.",
          })}
        </p>
      </Section>
      <Section title={t({ en: "Tools", pt: "Ferramentas" })}>
        <div className="docs-scroll" tabIndex={0} role="region" aria-label={t({ en: "Tools", pt: "Ferramentas" })}>
          <table className="docs-table">
            <thead>
              <tr>
                <th scope="col">{t({ en: "Tool", pt: "Ferramenta" })}</th>
                <th scope="col">{t({ en: "Returns", pt: "Devolve" })}</th>
              </tr>
            </thead>
            <tbody>
              {TOOLS.map((tool) => (
                <tr key={tool.name}>
                  <th scope="row">
                    <code>{tool.name}</code>
                  </th>
                  <td>{t(tool.does)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Section title={t({ en: "Lint rules", pt: "Regras do lint" })}>
        <p>
          {t({
            en: "The lint reads source text, not a syntax tree, so it runs the same on TSX, JSX, HTML and CSS and needs no compiler. The cost: a pattern built across variables can slip through.",
            pt: "O lint lê o texto do código, não uma árvore sintática, então funciona igual em TSX, JSX, HTML e CSS sem precisar de compilador. O preço: um padrão montado em várias variáveis pode passar.",
          })}
        </p>
        <div className="docs-scroll" tabIndex={0} role="region" aria-label={t({ en: "Lint rules", pt: "Regras do lint" })}>
          <table className="docs-table">
            <thead>
              <tr>
                <th scope="col">{t({ en: "Rule", pt: "Regra" })}</th>
                <th scope="col">{t({ en: "Severity", pt: "Gravidade" })}</th>
                <th scope="col">{t({ en: "Catches", pt: "Pega" })}</th>
              </tr>
            </thead>
            <tbody>
              {(Object.keys(RULES) as RuleId[]).map((id) => (
                <tr key={id}>
                  <th scope="row">
                    <code>{id}</code>
                  </th>
                  <td>{RULES[id].severity === "error" ? t({ en: "Error", pt: "Erro" }) : t({ en: "Warning", pt: "Aviso" })}</td>
                  <td>{t(RULE_TEXT[id])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Section title={t({ en: "Try the lint", pt: "Teste o lint" })}>
        <LintPlayground />
      </Section>
    </>
  );
}

function LintPlayground() {
  const { t, lang } = useLang();
  const [code, setCode] = useState(SAMPLE);
  const [result, setResult] = useState<LintResult>(() => lintCode(SAMPLE));
  const resultsId = useId();
  const summary =
    result.findings.length === 0
      ? t({ en: "No findings.", pt: "Nenhum problema." })
      : t({
          en: `${result.errors} errors, ${result.warnings} warnings.`,
          pt: `${result.errors} erros, ${result.warnings} avisos.`,
        });
  return (
    <div className="docs-stack docs-stack--full">
      <Field
        label={t({ en: "Code to check", pt: "Código para verificar" })}
        description={t({
          en: "The sample is what an agent typically writes without the system. Edit it and run the lint again.",
          pt: "O exemplo é o que um agente costuma escrever sem o sistema. Edite e rode o lint de novo.",
        })}
      >
        <TextArea className="docs-code-input" rows={10} spellCheck={false} value={code} onChange={(e) => setCode(e.target.value)} />
      </Field>
      <div className="docs-row">
        <Button variant="primary" aria-controls={resultsId} onClick={() => setResult(lintCode(code))}>
          {t({ en: "Run lint", pt: "Rodar lint" })}
        </Button>
      </div>
      <div id={resultsId}>
        {/* Only the count is announced; the list is there to read at your own pace. */}
        <p className="docs-log__title" role="status">
          {summary}
        </p>
        {result.findings.length > 0 ? (
          <ol className="docs-findings">
            {result.findings.map((f) => (
              <li key={`${f.rule}-${f.line}-${f.column}`}>
                <Badge tone={f.severity === "error" ? "danger" : "warning"}>
                  {f.severity === "error" ? t({ en: "Error", pt: "Erro" }) : t({ en: "Warning", pt: "Aviso" })}
                </Badge>{" "}
                <code>
                  {t({ en: "line", pt: "linha" })} {f.line}:{f.column}
                </code>{" "}
                <code>{f.rule}</code>
                <p lang={lang === "en" ? undefined : "en"}>{f.message}</p>
              </li>
            ))}
          </ol>
        ) : null}
      </div>
    </div>
  );
}
