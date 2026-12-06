import { useId, type ReactNode } from "react";
import type { ComponentMeta, ExampleMeta, KeyMeta, PropMeta } from "../../src/meta";
import { getExample } from "./examples";
import { ui, useLang } from "./i18n";

export function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <section className="docs-section" aria-labelledby={id}>
      {/* tabIndex -1: "On this page" moves the reading position here. */}
      <h2 id={id} tabIndex={-1}>
        {title}
      </h2>
      {children}
    </section>
  );
}

export function Example({ title, file }: ExampleMeta) {
  const { t } = useLang();
  const id = useId();
  const { Component, code } = getExample(file);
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

export function PropsTable({ props }: { props: readonly PropMeta[] }) {
  const { t } = useLang();
  return (
    <div className="docs-scroll" tabIndex={0} role="region" aria-label={t({ en: "Properties table", pt: "Tabela de propriedades" })}>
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

export function KeyboardTable({ keys }: { keys: readonly KeyMeta[] }) {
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

export function ComponentPage({ doc }: { doc: ComponentMeta }) {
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
