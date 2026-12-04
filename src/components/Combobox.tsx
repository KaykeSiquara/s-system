import {
  Combobox as ComboboxPrimitive,
  type ComboboxProps as PrimitiveProps,
} from "@kaykesiquara/react-keyboard-primitives";
import { cx } from "../internal/cx";

export type ComboboxProps<T> = Omit<
  PrimitiveProps<T>,
  "inputClassName" | "listClassName" | "optionClassName" | "labelClassName" | "descriptionClassName"
>;

/**
 * An editable combobox whose focus never leaves the input: the active option
 * is announced through aria-activedescendant. Behaviour comes from
 * react-keyboard-primitives; this layer is the look.
 */
export function Combobox<T>({ className, ...rest }: ComboboxProps<T>) {
  return (
    <ComboboxPrimitive<T>
      {...rest}
      className={cx("ss-field", "ss-combobox", className)}
      labelClassName="ss-field__label"
      descriptionClassName="ss-field__description"
      inputClassName="ss-input"
      listClassName="ss-combobox__list"
      optionClassName="ss-combobox__option"
    />
  );
}
