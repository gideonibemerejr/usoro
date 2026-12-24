"use client";
import { classes } from "../lib/classes";
import {
  Button as AriaButton,
  type ButtonProps as AriaProps,
} from "react-aria-components";
import type { VariantProps } from "class-variance-authority";
export { buttonVariants } from "./button.variants";
import { buttonVariants } from "./button.variants";
type Choices = VariantProps<typeof buttonVariants>;
export type ButtonProps = Omit<AriaProps, "children"> & {
  variant?: NonNullable<Choices["variant"]>;
  size?: NonNullable<Choices["size"]>;
  children: string;
};
export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <AriaButton
      {...props}
      type={type}
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={classes(buttonVariants({ variant, size }), className)}
    >
      {children}
    </AriaButton>
  );
}
