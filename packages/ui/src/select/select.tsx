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
        "usoro:grid usoro:min-w-0 usoro:gap-1.5 usoro:text-ink usoro:data-disabled:opacity-50",
        className,
      )}
    >
      <Label data-slot="select-label" className="usoro:text-sm usoro:font-semibold">
        {label}
      </Label>
      <Button data-slot="select-trigger" className={fieldVariants({ size })}>
        <SelectValue className="usoro:flex-1 usoro:truncate usoro:text-left usoro:data-placeholder:text-muted" />
        <span aria-hidden="true">⌄</span>
      </Button>
      <Options items={items} emptyText={emptyText} />
    </Control>
  );
}
