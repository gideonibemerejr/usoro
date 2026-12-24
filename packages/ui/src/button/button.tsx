"use client";
import {
	Button as AriaButton,
	type ButtonProps as AriaProps,
} from "react-aria-components";
import type { VariantProps } from "class-variance-authority";
import { buttonStyles } from "./button.variants";
type Choices = VariantProps<typeof buttonStyles>;
export type ButtonProps = Omit<AriaProps, "className" | "children"> & {
	variant?: NonNullable<Choices["variant"]>;
	size?: NonNullable<Choices["size"]>;
	children: string;
};
export function Button({
	variant,
	size,
	type = "button",
	children,
	...props
}: ButtonProps) {
	return (
		<AriaButton
			{...props}
			type={type}
			className={buttonStyles({ variant, size })}
		>
			{children}
		</AriaButton>
	);
}
