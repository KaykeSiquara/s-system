import {
  createContext,
  forwardRef,
  useContext,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { cx } from "../internal/cx";

interface FieldContextValue {
  readonly id: string;
  readonly describedBy: string | undefined;
  readonly invalid: boolean;
  readonly required: boolean;
}

const FieldContext = createContext<FieldContextValue | null>(null);

export interface FieldProps {
  readonly label: ReactNode;
  /** Help shown under the label, before the control. */
  readonly description?: ReactNode;
  /** When set, the control is marked invalid and points at this message. */
  readonly error?: ReactNode;
  readonly required?: boolean;
  /** Shown after the label when `required`. Screen readers get `required` from the control. */
  readonly requiredMark?: string;
  readonly className?: string;
  readonly children: ReactNode;
}

/**
 * A label, optional help and error, and one control. The control picks up
 * its id, `aria-describedby`, `aria-invalid` and `required` from the field,
 * so the wiring cannot be forgotten on one screen out of a hundred.
 */
export function Field({ label, description, error, required = false, requiredMark = "*", className, children }: FieldProps) {
  const id = useId();
  const descriptionId = description ? `${id}-description` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = cx(descriptionId, errorId) || undefined;
  return (
    <FieldContext.Provider value={{ id, describedBy, invalid: Boolean(error), required }}>
      <div className={cx("ss-field", className)} data-invalid={error ? "" : undefined}>
        <label htmlFor={id} className="ss-field__label">
          {label}
          {required ? (
            <span className="ss-field__required" aria-hidden="true">
              {" "}
              {requiredMark}
            </span>
          ) : null}
        </label>
        {description ? (
          <p id={descriptionId} className="ss-field__description">
            {description}
          </p>
        ) : null}
        {children}
        {error ? (
          <p id={errorId} className="ss-field__error">
            <span aria-hidden="true">! </span>
            {error}
          </p>
        ) : null}
      </div>
    </FieldContext.Provider>
  );
}

/** Merges the field's wiring into a control's own props. Own props win, except ids get combined. */
function useFieldControl<P extends { id?: string | undefined; "aria-describedby"?: string | undefined; required?: boolean | undefined }>(props: P) {
  const field = useContext(FieldContext);
  if (!field) return props;
  return {
    ...props,
    id: props.id ?? field.id,
    required: props.required ?? (field.required || undefined),
    "aria-invalid": field.invalid || undefined,
    "aria-describedby": cx(field.describedBy, props["aria-describedby"]) || undefined,
  };
}

export type TextInputProps = InputHTMLAttributes<HTMLInputElement>;

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(function TextInput({ className, ...rest }, ref) {
  const props = useFieldControl(rest);
  return <input ref={ref} type="text" {...props} className={cx("ss-input", className)} />;
});

export type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea({ className, rows = 3, ...rest }, ref) {
  const props = useFieldControl(rest);
  return <textarea ref={ref} rows={rows} {...props} className={cx("ss-input", "ss-textarea", className)} />;
});

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement>;

/**
 * A real <select>. Keyboard behaviour and the phone's native picker work the
 * way people expect, which no custom listbox matches on every platform.
 */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select({ className, ...rest }, ref) {
  const props = useFieldControl(rest);
  return (
    <span className="ss-select">
      <select ref={ref} {...props} className={cx("ss-input", "ss-select__control", className)} />
      <span className="ss-select__chevron" aria-hidden="true" />
    </span>
  );
});

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  readonly label: ReactNode;
  readonly description?: ReactNode;
}

/** A native checkbox under the styling, so space, forms and autofill keep working. */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, description, className, id: ownId, ...rest },
  ref,
) {
  const generated = useId();
  const id = ownId ?? generated;
  const descriptionId = description ? `${id}-description` : undefined;
  return (
    <div className={cx("ss-checkbox", className)}>
      <input
        {...rest}
        ref={ref}
        type="checkbox"
        id={id}
        className="ss-checkbox__input"
        aria-describedby={cx(descriptionId, rest["aria-describedby"]) || undefined}
      />
      <label htmlFor={id} className="ss-checkbox__label">
        {label}
      </label>
      {description ? (
        <p id={descriptionId} className="ss-checkbox__description">
          {description}
        </p>
      ) : null}
    </div>
  );
});
