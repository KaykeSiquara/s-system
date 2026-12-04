import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../internal/cx";

export type ToolCallStatus = "running" | "done" | "error";

export interface ToolCallLabels {
  readonly running: string;
  readonly done: string;
  readonly error: string;
  readonly details: string;
  readonly input: string;
  readonly output: string;
}

export const defaultToolCallLabels: ToolCallLabels = {
  running: "Running",
  done: "Done",
  error: "Failed",
  details: "Details",
  input: "Input",
  output: "Output",
};

const SYMBOL: Record<ToolCallStatus, string> = { running: "◌", done: "✓", error: "✕" };

export interface ToolCallCardProps extends Omit<HTMLAttributes<HTMLElement>, "children" | "title"> {
  /** What the tool does, in words a person uses: "Checking the supplier's CNPJ". */
  readonly title: string;
  /** The tool's technical name, shown in the details: "validate_cnpj". */
  readonly tool?: string;
  readonly status: ToolCallStatus;
  /** One line of result: "CNPJ 12.345.678/0001-90 is active". */
  readonly summary?: ReactNode;
  readonly input?: unknown;
  readonly output?: unknown;
  readonly labels?: Partial<ToolCallLabels>;
}

const format = (value: unknown) => (typeof value === "string" ? value : JSON.stringify(value, null, 2));

/**
 * Shows one tool call an agent made. The person sees what was done in plain
 * words first; the raw input and output are one click away for when they
 * need to check the agent's work, not in the way when they don't.
 */
export function ToolCallCard({
  title,
  tool,
  status,
  summary,
  input,
  output,
  labels: overrides,
  className,
  ...rest
}: ToolCallCardProps) {
  const labels = { ...defaultToolCallLabels, ...overrides };
  const hasDetails = tool !== undefined || input !== undefined || output !== undefined;
  return (
    <article
      {...rest}
      className={cx("ss-tool", className)}
      data-status={status}
      aria-busy={status === "running" || undefined}
      aria-label={`${title}: ${labels[status]}`}
    >
      <p className="ss-tool__head">
        <span className="ss-tool__symbol" aria-hidden="true">
          {SYMBOL[status]}
        </span>
        <span className="ss-tool__title">{title}</span>
        <span className="ss-tool__status">{labels[status]}</span>
      </p>
      {summary ? <p className="ss-tool__summary">{summary}</p> : null}
      {hasDetails ? (
        <details className="ss-tool__details">
          <summary>{labels.details}</summary>
          {tool ? <code className="ss-tool__name">{tool}</code> : null}
          {input !== undefined ? (
            <>
              <p className="ss-tool__label">{labels.input}</p>
              <pre>{format(input)}</pre>
            </>
          ) : null}
          {output !== undefined ? (
            <>
              <p className="ss-tool__label">{labels.output}</p>
              <pre>{format(output)}</pre>
            </>
          ) : null}
        </details>
      ) : null}
    </article>
  );
}
