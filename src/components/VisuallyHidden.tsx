import type { HTMLAttributes } from "react";

/** Read by assistive technology, not drawn on screen. */
export function VisuallyHidden({ className, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={["ss-visually-hidden", className].filter(Boolean).join(" ")} {...rest} />;
}
