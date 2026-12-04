import { useId, type ComponentType, type ReactNode } from "react";
import { ui, useLang, type L } from "./i18n";

export function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <section className="docs-section" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      {children}
    </section>
  );
}

export interface ExampleDef {
  readonly title: L;
  readonly Component: ComponentType;
  /** The example file's own source, imported with ?raw, so code and demo never diverge. */
  readonly code: string;
}

export function Example({ title, Component, code }: ExampleDef) {
  const { t } = useLang();
  const id = useId();
  return (
    <figure className="docs-example" aria-labelledby={id}>
      <figcaption id={id} className="docs-example__title">
        {t(title)}
      </figcaption>
      <div className="docs-example__stage">
        <Component />
      </div>
      <details className="docs-example__code">
        <summary>{t(ui.showCode)}</summary>
        <pre tabIndex={0} aria-label={`${t(ui.showCode)}: ${t(title)}`}>
          <code>{code.trim()}</code>
        </pre>
      </details>
    </figure>
  );
}

export interface PropDef {
  readonly name: string;
  readonly type: string;
  readonly default?: string;
  readonly description: L;
}

export function PropsTable({ props }: { props: readonly PropDef[] }) {
  const { t } = useLang();
  return (
    <div className="docs-scroll" tabIndex={0} role="region" aria-label={t(ui.props)}>
      <table className="docs-table">
        <thead>
          <tr>
            <th scope="col">{t(ui.prop)}</th>
            <th scope="col">{t(ui.type)}</th>
            <th scope="col">{t(ui.default)}</th>
            <th scope="col">{t(ui.description)}</th>
          </tr>
        </thead>
        <tbody>
          {props.map((prop) => (
            <tr key={prop.name}>
              <th scope="row">
                <code>{prop.name}</code>
              </th>
              <td>
                <code>{prop.type}</code>
              </td>
              <td>{prop.default ? <code>{prop.default}</code> : "–"}</td>
              <td>{t(prop.description)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface KeyDef {
  readonly keys: readonly string[];
  readonly action: L;
}

export function KeyboardTable({ keys }: { keys: readonly KeyDef[] }) {
  const { t } = useLang();
  return (
    <table className="docs-table">
      <thead>
        <tr>
          <th scope="col">{t(ui.key)}</th>
          <th scope="col">{t(ui.action)}</th>
        </tr>
      </thead>
      <tbody>
        {keys.map((row) => (
          <tr key={row.keys.join("+")}>
            <th scope="row">
              {row.keys.map((key, i) => (
                <span key={key}>
                  {i > 0 ? " " : null}
                  <kbd>{key}</kbd>
                </span>
              ))}
            </th>
            <td>{t(row.action)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export interface ComponentDoc {
  readonly slug: string;
  readonly group: "ai" | "components";
  /** Component names are code, the same in every language. */
  readonly name: string;
  readonly summary: L;
  readonly examples: readonly ExampleDef[];
  readonly props: readonly PropDef[];
  readonly keyboard?: readonly KeyDef[];
  readonly decisions: readonly { readonly title: L; readonly body: L }[];
}

export function ComponentPage({ doc }: { doc: ComponentDoc }) {
  const { t } = useLang();
  return (
    <>
      <p className="docs-lead">{t(doc.summary)}</p>
      <p className="docs-note">{t(ui.exampleNote)}</p>
      {doc.examples.map((example) => (
        <Example key={example.title.en} {...example} />
      ))}
      <Section title={t(ui.decisions)}>
        <dl className="docs-decisions">
          {doc.decisions.map((d) => (
            <div key={d.title.en}>
              <dt>{t(d.title)}</dt>
              <dd>{t(d.body)}</dd>
            </div>
          ))}
        </dl>
      </Section>
      {doc.keyboard ? (
        <Section title={t(ui.keyboard)}>
          <KeyboardTable keys={doc.keyboard} />
        </Section>
      ) : null}
      <Section title={t(ui.props)}>
        <PropsTable props={doc.props} />
      </Section>
    </>
  );
}
