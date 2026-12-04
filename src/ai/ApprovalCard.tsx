import { useEffect, useId, useRef, useState, type HTMLAttributes, type ReactNode } from "react";
import { Button } from "../components/Button";
import { cx } from "../internal/cx";

export interface Change {
  /** What changes: "Unit price", "Delivery date", "Message to supplier". */
  readonly field: string;
  /** Omit for a value that is being added. */
  readonly before?: string;
  /** Omit for a value that is being removed. */
  readonly after?: string;
}

export type Decision =
  | { readonly kind: "approved"; readonly by: string }
  | { readonly kind: "rejected"; readonly by: string; readonly reason: string };

export interface ApprovalLabels {
  readonly approve: string;
  readonly reject: string;
  readonly confirmReject: string;
  readonly cancel: string;
  readonly reason: string;
  readonly reasonHint: string;
  readonly reasonRequired: string;
  readonly removed: string;
  readonly added: string;
  readonly approvedBy: (by: string) => string;
  readonly rejectedBy: (by: string, reason: string) => string;
}

export const defaultApprovalLabels: ApprovalLabels = {
  approve: "Approve",
  reject: "Reject",
  confirmReject: "Reject with this reason",
  cancel: "Cancel",
  reason: "Why are you rejecting this?",
  reasonHint: "The agent reads this and plans again.",
  reasonRequired: "Write a reason so the agent can correct course.",
  removed: "Removed:",
  added: "Added:",
  approvedBy: (by) => `Approved by ${by}.`,
  rejectedBy: (by, reason) => `Rejected by ${by}: ${reason}`,
};

export interface ApprovalCardProps extends Omit<HTMLAttributes<HTMLElement>, "children" | "title"> {
  /** The action, as a sentence: "Send the counter-offer to Supplier B". */
  readonly title: string;
  /** Why the agent proposes it. */
  readonly rationale?: ReactNode;
  readonly changes?: readonly Change[];
  /** Set once the person has decided; the card then shows the record. */
  readonly decision?: Decision;
  readonly onApprove: () => void;
  readonly onReject: (reason: string) => void;
  /** Requires a written reason to reject. Defaults to true. */
  readonly requireReason?: boolean;
  readonly labels?: Partial<ApprovalLabels>;
}

/**
 * An action the agent wants to take that a person has to accept first.
 *
 * Two details carry most of the accessibility work. <del> and <ins> are not
 * announced by most screen readers, so every before and after value has a
 * hidden "Removed:" or "Added:" in front of it. And when the buttons are
 * replaced by the decision record, focus moves to that record; otherwise it
 * falls to <body> and a keyboard user starts again from the top of the page.
 */
export function ApprovalCard({
  title,
  rationale,
  changes = [],
  decision,
  onApprove,
  onReject,
  requireReason = true,
  labels: overrides,
  className,
  ...rest
}: ApprovalCardProps) {
  const labels = { ...defaultApprovalLabels, ...overrides };
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [showError, setShowError] = useState(false);
  const recordRef = useRef<HTMLParagraphElement>(null);
  const reasonRef = useRef<HTMLTextAreaElement>(null);
  const rejectRef = useRef<HTMLButtonElement>(null);
  const decidedHere = useRef(false);
  const titleId = useId();
  const reasonId = useId();
  const hintId = useId();
  const errorId = useId();

  useEffect(() => {
    if (decision && decidedHere.current) recordRef.current?.focus();
  }, [decision]);

  const returnFocus = useRef(false);
  useEffect(() => {
    if (rejecting) reasonRef.current?.focus();
    else if (returnFocus.current) {
      // The reject button is back after cancelling; focus goes back to it.
      returnFocus.current = false;
      rejectRef.current?.focus();
    }
  }, [rejecting]);

  const submitReject = () => {
    const trimmed = reason.trim();
    if (requireReason && !trimmed) {
      setShowError(true);
      reasonRef.current?.focus();
      return;
    }
    decidedHere.current = true;
    onReject(trimmed);
  };

  return (
    <section
      {...rest}
      className={cx("ss-approval", className)}
      data-decision={decision?.kind ?? "pending"}
      aria-labelledby={titleId}
    >
      <p id={titleId} className="ss-approval__title">
        {title}
      </p>
      {rationale ? <div className="ss-approval__rationale">{rationale}</div> : null}

      {changes.length ? (
        <dl className="ss-approval__changes">
          {changes.map((change) => (
            <div key={change.field} className="ss-approval__change">
              <dt>{change.field}</dt>
              <dd>
                {change.before !== undefined ? (
                  <del>
                    <span className="ss-visually-hidden">{labels.removed} </span>
                    {change.before}
                  </del>
                ) : null}
                {change.after !== undefined ? (
                  <ins>
                    <span className="ss-visually-hidden">{labels.added} </span>
                    {change.after}
                  </ins>
                ) : null}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}

      {decision ? (
        <p ref={recordRef} tabIndex={-1} className="ss-approval__record">
          <span aria-hidden="true">{decision.kind === "approved" ? "✓ " : "✕ "}</span>
          {decision.kind === "approved"
            ? labels.approvedBy(decision.by)
            : labels.rejectedBy(decision.by, decision.reason)}
        </p>
      ) : rejecting ? (
        <form
          className="ss-approval__reject"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            submitReject();
          }}
        >
          <label htmlFor={reasonId} className="ss-approval__label">
            {labels.reason}
          </label>
          <p id={hintId} className="ss-approval__hint">
            {labels.reasonHint}
          </p>
          <textarea
            ref={reasonRef}
            id={reasonId}
            className="ss-approval__textarea"
            rows={3}
            value={reason}
            required={requireReason}
            aria-invalid={showError || undefined}
            aria-describedby={cx(hintId, showError && errorId)}
            onChange={(event) => {
              setReason(event.target.value);
              if (event.target.value.trim()) setShowError(false);
            }}
          />
          {showError ? (
            <p id={errorId} className="ss-approval__error">
              <span aria-hidden="true">! </span>
              {labels.reasonRequired}
            </p>
          ) : null}
          <div className="ss-approval__actions">
            <Button type="submit" variant="danger">
              {labels.confirmReject}
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                returnFocus.current = true;
                setRejecting(false);
                setShowError(false);
              }}
            >
              {labels.cancel}
            </Button>
          </div>
        </form>
      ) : (
        <div className="ss-approval__actions">
          <Button
            variant="primary"
            onClick={() => {
              decidedHere.current = true;
              onApprove();
            }}
          >
            {labels.approve}
          </Button>
          <Button ref={rejectRef} onClick={() => setRejecting(true)}>
            {labels.reject}
          </Button>
        </div>
      )}
    </section>
  );
}
