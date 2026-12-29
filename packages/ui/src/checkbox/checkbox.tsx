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
        "usoro:inline-flex usoro:min-h-9 usoro:items-center usoro:gap-2.5 usoro:text-base usoro:text-ink usoro:data-disabled:opacity-50 usoro:data-focus-visible:outline-2 usoro:data-focus-visible:outline-offset-4 usoro:data-focus-visible:outline-action",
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
                ? "usoro:grid usoro:size-5 usoro:place-items-center usoro:rounded-sm usoro:bg-action usoro:text-on-action"
                : "usoro:box-border usoro:size-5 usoro:rounded-sm usoro:border usoro:border-solid usoro:border-outline usoro:bg-surface"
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
