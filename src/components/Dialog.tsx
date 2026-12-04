import { Dialog as DialogPrimitive, type DialogProps as PrimitiveProps } from "@kaykesiquara/react-keyboard-primitives";
import { useCallback, useMemo, useRef, type ReactNode, type RefObject } from "react";
import { cx } from "../internal/cx";

export interface DialogProps
  extends Omit<PrimitiveProps, "className" | "backdropClassName" | "titleClassName" | "descriptionClassName"> {
  /**
   * Buttons at the bottom. Put the safe action last: it gets focus when the
   * dialog opens, so Enter on a destructive confirmation does no harm.
   */
  readonly actions?: ReactNode;
  readonly size?: "sm" | "md" | "lg";
  /** Accessible name of the close button. */
  readonly closeLabel?: string;
  readonly className?: string;
}

/**
 * A modal dialog on top of react-keyboard-primitives: the focus trap, Escape,
 * return of focus and scroll lock come from there, tested. This layer adds
 * the look, a close button, an actions row and two behaviours:
 *
 * Focus starts on the last action, the safe one, instead of the close button.
 *
 * `onClose` is passed down as a stable function. The trap re-runs when its
 * callback changes, and an inline arrow changes on every render, so a parent
 * that re-renders while the dialog is open (typing into a field inside it is
 * enough) would otherwise throw focus back to the start.
 *
 * It renders into document.body, so the theme has to be set on <html>
 * (data-ss-theme), not on a wrapper inside the app.
 */
export function Dialog({
  actions,
  size = "md",
  closeLabel = "Close",
  className,
  children,
  onClose,
  initialFocus,
  ...rest
}: DialogProps) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const stableClose = useCallback(() => onCloseRef.current(), []);

  const actionsRef = useRef<HTMLDivElement>(null);
  // Read when the dialog opens, after the actions have rendered.
  const lastAction = useMemo<RefObject<HTMLElement | null>>(
    () => ({
      get current() {
        const buttons = actionsRef.current?.querySelectorAll<HTMLElement>("button:not(:disabled)");
        return buttons?.length ? buttons[buttons.length - 1]! : null;
      },
    }),
    [],
  );

  return (
    <DialogPrimitive
      {...rest}
      onClose={stableClose}
      initialFocus={initialFocus ?? lastAction}
      className={cx("ss-dialog", `ss-dialog--${size}`, className)}
      backdropClassName="ss-dialog__backdrop"
      titleClassName="ss-dialog__title"
      descriptionClassName="ss-dialog__description"
    >
      <button type="button" className="ss-dialog__close" aria-label={closeLabel} onClick={stableClose}>
        <span aria-hidden="true">×</span>
      </button>
      {children ? <div className="ss-dialog__body">{children}</div> : null}
      {actions ? (
        <div ref={actionsRef} className="ss-dialog__actions">
          {actions}
        </div>
      ) : null}
    </DialogPrimitive>
  );
}
