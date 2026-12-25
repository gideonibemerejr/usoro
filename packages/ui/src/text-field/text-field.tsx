"use client";
import { classes } from "../lib/classes";
import {
  TextField as Field,
  Input,
  Label,
  Text,
  FieldError,
  type TextFieldProps as Props,
} from "react-aria-components";
export type TextFieldProps = Omit<Props, "children" | "isInvalid"> & {
  label: string;
  description?: string;
  error?: string;
};
export function TextField({
  label,
  description,
  error,
  className,
  ...props
}: TextFieldProps) {
  return (
    <Field
      {...props}
      isInvalid={error ? true : undefined}
      data-slot="text-field"
      className={classes(
        "gj:flex gj:flex-col gj:gap-1.5 gj:text-ink",
        className,
      )}
    >
      <Label
        data-slot="text-field-label"
        className="gj:text-sm gj:font-semibold"
      >
        {label}
      </Label>
      <Input
        data-slot="text-field-input"
        className="gj:box-border gj:min-h-11 gj:w-full gj:rounded-lg gj:border gj:border-solid gj:border-outline gj:bg-surface gj:px-3 gj:text-base gj:text-ink gj:focus-visible:outline-2 gj:focus-visible:outline-offset-4 gj:focus-visible:outline-action gj:aria-invalid:border-error gj:disabled:cursor-not-allowed gj:disabled:bg-ink/5 gj:disabled:text-muted"
      />
      {description && !error && (
        <Text
          data-slot="text-field-description"
          slot="description"
          className="gj:text-sm gj:text-muted"
        >
          {description}
        </Text>
      )}
      <FieldError
        data-slot="text-field-error"
        className="gj:text-sm gj:text-error"
      >
        {error}
      </FieldError>
    </Field>
  );
}
