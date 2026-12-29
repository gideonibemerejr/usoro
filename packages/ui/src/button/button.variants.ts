import { cva } from "class-variance-authority";
export const buttonVariants = cva(
  "usoro:inline-flex usoro:items-center usoro:justify-center usoro:rounded-lg usoro:border usoro:border-solid usoro:px-4 usoro:font-semibold usoro:focus-visible:outline-2 usoro:focus-visible:outline-offset-4 usoro:focus-visible:outline-action usoro:disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "usoro:bg-action usoro:border-action usoro:text-on-action",
        secondary: "usoro:bg-surface usoro:text-action usoro:border-action",
      },
      size: { sm: "usoro:min-h-9 usoro:text-sm", md: "usoro:min-h-11 usoro:text-base" },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);
