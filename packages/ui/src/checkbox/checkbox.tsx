"use client";
import { classes } from "../lib/classes";
import {
  Checkbox as Control,
  type CheckboxProps as Props,
} from "react-aria-components";
export type CheckboxProps = Omit<Props, "children" | "isIndeterminate"> & {
  children: string;
};
export function Checkbox({ children, className, ...props }: CheckboxProps) {
  return (
    <Control
      {...props}
      data-slot="checkbox"
      className={classes(
        "gj:inline-flex gj:min-h-9 gj:items-center gj:gap-2.5 gj:text-base gj:text-ink gj:data-disabled:opacity-50 gj:data-focus-visible:outline-2 gj:data-focus-visible:outline-offset-4 gj:data-focus-visible:outline-action",
        className,
      )}
    >
      {({ isSelected }) => (
        <>
          <span
            aria-hidden="true"
            data-slot="checkbox-indicator"
            className={
              isSelected
                ? "gj:grid gj:size-5 gj:place-items-center gj:rounded-sm gj:bg-action gj:text-on-action"
                : "gj:box-border gj:size-5 gj:rounded-sm gj:border gj:border-solid gj:border-outline gj:bg-surface"
            }
          >
            {isSelected && (
              <svg width="16" height="16" viewBox="0 0 16 16">
                <path
                  d="M3 8l3 3 7-7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
              </svg>
            )}
          </span>
          <span data-slot="checkbox-label">{children}</span>
        </>
      )}
    </Control>
  );
}
