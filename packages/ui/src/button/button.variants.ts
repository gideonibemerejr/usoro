import { cva } from "class-variance-authority";
export const buttonVariants = cva(
  "gj:inline-flex gj:items-center gj:justify-center gj:rounded-lg gj:border gj:border-solid gj:px-4 gj:font-semibold gj:focus-visible:outline-2 gj:focus-visible:outline-offset-4 gj:focus-visible:outline-action gj:disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "gj:bg-action gj:border-action gj:text-on-action",
        secondary: "gj:bg-surface gj:text-action gj:border-action",
      },
      size: { sm: "gj:min-h-9 gj:text-sm", md: "gj:min-h-11 gj:text-base" },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);
