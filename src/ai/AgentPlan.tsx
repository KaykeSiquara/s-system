import { useId, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "../internal/cx";

export type StepStatus = "pending" | "running" | "done" | "failed" | "skipped" | "needs-approval";

export interface PlanStep {
  readonly id: string;
  readonly title: string;
  readonly status: StepStatus;
  /** Shown under the title: a result, a reason for skipping, an error. */
  readonly detail?: ReactNode;
}

export interface AgentPlanLabels {
  readonly status: Record<StepStatus, string>;
  /** e.g. "Step 2 of 5" */
  readonly progress: (current: number, total: number) => string;
  readonly finished: (done: number, total: number) => string;
}

export const defaultAgentPlanLabels: AgentPlanLabels = {
  status: {
    pending: "Not started",
    running: "In progress",
    done: "Done",
    failed: "Failed",
    skipped: "Skipped",
    "needs-approval": "Waiting for you",
  },
  progress: (current, total) => `Step ${current} of ${total}`,
  finished: (done, total) => `${done} of ${total} steps done`,
};

const SYMBOL: Record<StepStatus, string> = {
  pending: "○",
  running: "◐",
  done: "●",
  failed: "✕",
  skipped: "–",
  "needs-approval": "!",
};

export interface AgentPlanProps extends Omit<HTMLAttributes<HTMLElement>, "children" | "title"> {
  readonly title: string;
  readonly steps: readonly PlanStep[];
  readonly labels?: Partial<AgentPlanLabels>;
  /** Controls such as pause, edit plan or stop, rendered under the title. */
  readonly actions?: ReactNode;
  /** Per-step controls, e.g. "Edit" or "Skip" on a pending step. */
  readonly renderStepActions?: (step: PlanStep) => ReactNode;
  /** Heading level of the title, to fit the page outline. Defaults to 3. */
  readonly headingLevel?: 2 | 3 | 4;
}

/**
 * The plan an agent is following, step by step. The person can see where the
 * agent is, what it already did and what it is waiting on, which is what
 * makes it possible to interrupt it at the right moment instead of after.
 */
export function AgentPlan({
  title,
  steps,
  labels: overrides,
  actions,
  renderStepActions,
  headingLevel = 3,
  className,
  ...rest
}: AgentPlanProps) {
  const labels = {
    ...defaultAgentPlanLabels,
    ...overrides,
    status: { ...defaultAgentPlanLabels.status, ...overrides?.status },
  };
  const currentIndex = steps.findIndex((s) => s.status === "running" || s.status === "needs-approval");
  const done = steps.filter((s) => s.status === "done").length;
  const progress =
    currentIndex >= 0 ? labels.progress(currentIndex + 1, steps.length) : labels.finished(done, steps.length);
  const headingId = useId();
  const Heading = `h${headingLevel}` as const;

  return (
    <section {...rest} className={cx("ss-plan", className)} aria-labelledby={headingId}>
      <header className="ss-plan__header">
        <Heading id={headingId} className="ss-plan__title">
          {title}
        </Heading>
        <p className="ss-plan__progress">{progress}</p>
        {actions ? <div className="ss-plan__actions">{actions}</div> : null}
      </header>
      <ol className="ss-plan__steps">
        {steps.map((step, i) => (
          <li
            key={step.id}
            className="ss-plan__step"
            data-status={step.status}
            aria-current={i === currentIndex ? "step" : undefined}
          >
            <span className="ss-plan__symbol" aria-hidden="true">
              {SYMBOL[step.status]}
            </span>
            <div className="ss-plan__body">
              <p className="ss-plan__step-title">{step.title}</p>
              <p className="ss-plan__status">{labels.status[step.status]}</p>
              {step.detail ? <div className="ss-plan__detail">{step.detail}</div> : null}
            </div>
            {renderStepActions ? <div className="ss-plan__step-actions">{renderStepActions(step)}</div> : null}
          </li>
        ))}
      </ol>
    </section>
  );
}
