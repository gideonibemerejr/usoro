"use client";

import type { ReactElement, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import {
  Button as CloseButton,
  Dialog as AriaDialog,
  DialogTrigger,
  Heading,
  Modal,
  ModalOverlay,
} from "react-aria-components";
import { cn } from "../lib/classes";

export const dialogVariants = cva(
  "gj:box-border gj:w-full gj:max-h-full gj:overflow-y-auto gj:rounded-2xl gj:bg-surface gj:text-ink gj:shadow-xl",
  {
    variants: { size: { sm: "gj:max-w-sm", md: "gj:max-w-lg" } },
    defaultVariants: { size: "md" },
  },
);

export type DialogProps = {
  trigger: ReactElement;
  title: string;
  children: ReactNode;
  closeLabel?: string;
  size?: NonNullable<VariantProps<typeof dialogVariants>["size"]>;
  isDismissable?: boolean;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
};

export function Dialog({
  trigger,
  title,
  children,
  closeLabel = "Close",
  size = "md",
  isDismissable = false,
  isOpen,
  onOpenChange,
  className,
}: DialogProps) {
  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={onOpenChange}>
      {trigger}
      <ModalOverlay
        isDismissable={isDismissable}
        data-slot="dialog-overlay"
        className="gj:fixed gj:inset-0 gj:z-50 gj:box-border gj:grid gj:place-items-center gj:bg-ink/45 gj:p-4"
      >
        <Modal
          data-slot="dialog-panel"
          data-size={size}
          className={cn(dialogVariants({ size }), className)}
        >
          <AriaDialog
            data-slot="dialog"
            className="gj:box-border gj:p-6 gj:outline-none"
          >
            <div className="gj:mb-5 gj:flex gj:items-start gj:justify-between gj:gap-4">
              <Heading
                slot="title"
                data-slot="dialog-title"
                className="gj:m-0 gj:text-xl gj:font-semibold"
              >
                {title}
              </Heading>
              <CloseButton
                slot="close"
                aria-label={closeLabel}
                data-slot="dialog-close"
                className="gj:grid gj:size-9 gj:shrink-0 gj:place-items-center gj:rounded-lg gj:border-0 gj:bg-surface gj:text-xl gj:text-muted gj:hover:bg-ink/10 gj:focus-visible:outline-2 gj:focus-visible:outline-action"
              >
                <span aria-hidden="true">×</span>
              </CloseButton>
            </div>
            {children}
          </AriaDialog>
        </Modal>
      </ModalOverlay>
    </DialogTrigger>
  );
}
