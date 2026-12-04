import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../internal/cx";

export type Tone = "neutral" | "info" | "success" | "warning" | "danger" | "ai";

/** A symbol per tone, so the tone survives without colour. */
export const TONE_SYMBOL: Record<Tone, string> = {
  neutral: "•",
  info: "i",
  success: "✓",
  warning: "!",
  danger: "✕",
  ai: "✦",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  readonly tone?: Tone;
  /** Hide the symbol, e.g. for a count. The text must still carry the meaning. */
  readonly plain?: boolean;
}

/** A short status: "Paid", "Waiting for you", "AI draft". Always a word, never only a colour. */
export function Badge({ tone = "neutral", plain = false, className, children, ...rest }: BadgeProps) {
  return (
    <span {...rest} className={cx("ss-badge", className)} data-tone={tone}>
      {plain ? null : (
        <span className="ss-badge__symbol" aria-hidden="true">
          {TONE_SYMBOL[tone]}
        </span>
      )}
      {children}
    </span>
  );
}

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  readonly tone?: Exclude<Tone, "neutral">;
  readonly title?: ReactNode;
  /**
   * Announce it the moment it appears. Only for something the person must
   * know right now, such as a failed save. An alert that is part of the page
   * when it loads should not be live: it would interrupt whatever is being read.
   */
  readonly live?: boolean;
  readonly action?: ReactNode;
}

export function Alert({ tone = "info", title, live = false, action, className, children, ...rest }: AlertProps) {
  return (
    <div
      {...rest}
      className={cx("ss-alert", className)}
      data-tone={tone}
      role={live ? (tone === "danger" ? "alert" : "status") : undefined}
    >
      <span className="ss-alert__symbol" aria-hidden="true">
        {TONE_SYMBOL[tone]}
      </span>
      <div className="ss-alert__body">
        {title ? <p className="ss-alert__title">{title}</p> : null}
        {children ? <div className="ss-alert__text">{children}</div> : null}
      </div>
      {action ? <div className="ss-alert__action">{action}</div> : null}
    </div>
  );
}
