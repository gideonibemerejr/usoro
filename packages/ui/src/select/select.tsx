"use client";
import {
  Button,
  Label,
  Select as Control,
  SelectValue,
  type SelectProps as Props,
} from "react-aria-components";
import { classes } from "../lib/classes";
import {
  Options,
  fieldVariants,
  type Option,
  type FieldSize,
} from "../lib/options";

export { fieldVariants as selectVariants } from "../lib/options";
export type { Option } from "../lib/options";
export type SelectProps = Pick<
  Props<Option>,
  | "value"
  | "defaultValue"
  | "onChange"
  | "isDisabled"
  | "className"
  | "name"
  | "placeholder"
  | "onOpenChange"
> & {
  label: string;
  items: readonly Option[];
  size?: FieldSize;
  emptyText?: string;
};

export function Select({
  label,
  items,
  size = "md",
  emptyText = "No options",
  className,
  ...props
}: SelectProps) {
  return (
    <Control<Option>
      {...props}
      data-slot="select"
      data-size={size}
      className={classes(
        "gj:grid gj:min-w-0 gj:gap-1.5 gj:text-ink gj:data-disabled:opacity-50",
        className,
      )}
    >
      <Label data-slot="select-label" className="gj:text-sm gj:font-semibold">
        {label}
      </Label>
      <Button data-slot="select-trigger" className={fieldVariants({ size })}>
        <SelectValue className="gj:flex-1 gj:truncate gj:text-left gj:data-placeholder:text-muted" />
        <span aria-hidden="true">⌄</span>
      </Button>
      <Options items={items} emptyText={emptyText} />
    </Control>
  );
}
