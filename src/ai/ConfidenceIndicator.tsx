import type { HTMLAttributes } from "react";

export type Confidence = "high" | "medium" | "low";

export interface ConfidenceLabels {
  readonly high: string;
  readonly medium: string;
  readonly low: string;
}

export const defaultConfidenceLabels: ConfidenceLabels = {
  high: "High confidence",
  medium: "Medium confidence",
  low: "Low confidence, check this",
};

const FILLED: Record<Confidence, number> = { high: 3, medium: 2, low: 1 };

export interface ConfidenceIndicatorProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  readonly level: Confidence;
  readonly labels?: Partial<ConfidenceLabels>;
  /** One short sentence on why, e.g. "Total read from a blurred photo." */
  readonly reason?: string;
}

/**
 * Says how far to trust one value the model produced. The level is carried
 * three ways: a word, a count of filled marks and a colour, so it survives
 * greyscale, colour blindness and a screen reader.
 */
export function ConfidenceIndicator({ level, labels, reason, className, ...rest }: ConfidenceIndicatorProps) {
  const text = { ...defaultConfidenceLabels, ...labels }[level];
  const filled = FILLED[level];
  return (
    <span className={["ss-confidence", className].filter(Boolean).join(" ")} data-level={level} {...rest}>
      <span className="ss-confidence__marks" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span key={i} className="ss-confidence__mark" data-filled={i < filled || undefined} />
        ))}
      </span>
      <span className="ss-confidence__text">{text}</span>
      {reason ? <span className="ss-confidence__reason">{reason}</span> : null}
    </span>
  );
}
