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
  "usoro:box-border usoro:w-full usoro:max-h-full usoro:overflow-y-auto usoro:rounded-2xl usoro:bg-surface usoro:text-ink usoro:shadow-xl",
  {
    variants: { size: { sm: "usoro:max-w-sm", md: "usoro:max-w-lg" } },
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
        className="usoro:fixed usoro:inset-0 usoro:z-50 usoro:box-border usoro:grid usoro:place-items-center usoro:bg-ink/45 usoro:p-4"
      >
        <Modal
          data-slot="dialog-panel"
          data-size={size}
          className={cn(dialogVariants({ size }), className)}
        >
          <AriaDialog
            data-slot="dialog"
            className="usoro:box-border usoro:p-6 usoro:outline-none"
          >
            <div className="usoro:mb-5 usoro:flex usoro:items-start usoro:justify-between usoro:gap-4">
              <Heading
                slot="title"
                data-slot="dialog-title"
                className="usoro:m-0 usoro:text-xl usoro:font-semibold"
              >
                {title}
              </Heading>
              <CloseButton
                slot="close"
                aria-label={closeLabel}
                data-slot="dialog-close"
                className="usoro:grid usoro:size-9 usoro:shrink-0 usoro:place-items-center usoro:rounded-lg usoro:border-0 usoro:bg-surface usoro:text-xl usoro:text-muted usoro:hover:bg-ink/10 usoro:focus-visible:outline-2 usoro:focus-visible:outline-action"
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
