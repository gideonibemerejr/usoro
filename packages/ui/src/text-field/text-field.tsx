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
        "usoro:flex usoro:flex-col usoro:gap-1.5 usoro:text-ink",
        className,
      )}
    >
      <Label
        data-slot="text-field-label"
        className="usoro:text-sm usoro:font-semibold"
      >
        {label}
      </Label>
      <Input
        data-slot="text-field-input"
        className="usoro:box-border usoro:min-h-11 usoro:w-full usoro:rounded-lg usoro:border usoro:border-solid usoro:border-outline usoro:bg-surface usoro:px-3 usoro:text-base usoro:text-ink usoro:focus-visible:outline-2 usoro:focus-visible:outline-offset-4 usoro:focus-visible:outline-action usoro:aria-invalid:border-error usoro:disabled:cursor-not-allowed usoro:disabled:bg-ink/5 usoro:disabled:text-muted"
      />
      {description && !error && (
        <Text
          data-slot="text-field-description"
          slot="description"
          className="usoro:text-sm usoro:text-muted"
        >
          {description}
        </Text>
      )}
      <FieldError
        data-slot="text-field-error"
        className="usoro:text-sm usoro:text-error"
      >
        {error}
      </FieldError>
    </Field>
  );
}
