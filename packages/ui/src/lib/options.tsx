"use client";
import { ListBox, ListBoxItem, Popover } from "react-aria-components";
import { cva, type VariantProps } from "class-variance-authority";

export type Option = {
  id: string | number;
  label: string;
  isDisabled?: boolean;
};
export const fieldVariants = cva(
  "usoro:box-border usoro:flex usoro:w-full usoro:items-center usoro:gap-2 usoro:rounded-lg usoro:border usoro:border-solid usoro:border-outline usoro:bg-surface usoro:px-3 usoro:text-ink usoro:focus-within:outline-2 usoro:focus-within:outline-offset-2 usoro:focus-within:outline-action",
  {
    variants: {
      size: { sm: "usoro:min-h-9 usoro:text-sm", md: "usoro:min-h-11 usoro:text-base" },
    },
    defaultVariants: { size: "md" },
  },
);
export type FieldSize = NonNullable<VariantProps<typeof fieldVariants>["size"]>;

export function Options({
  items,
  emptyText,
}: {
  items?: readonly Option[];
  emptyText: string;
}) {
  return (
    <Popover
      data-slot="options-popover"
      className="usoro:z-50 usoro:box-border usoro:w-(--trigger-width) usoro:max-w-[calc(100vw-2rem)] usoro:overflow-hidden usoro:rounded-lg usoro:border usoro:border-solid usoro:border-outline usoro:bg-surface usoro:text-ink usoro:shadow-lg"
    >
      <ListBox<Option>
        items={items}
        data-slot="options-list"
        className="usoro:max-h-60 usoro:overflow-auto usoro:p-1 usoro:outline-none"
        renderEmptyState={() => (
          <div className="usoro:p-3 usoro:text-sm usoro:text-muted">{emptyText}</div>
        )}
      >
        {(item) => (
          <ListBoxItem
            id={item.id}
            textValue={item.label}
            isDisabled={item.isDisabled}
            data-slot="option"
            className="usoro:flex usoro:min-h-10 usoro:items-center usoro:justify-between usoro:gap-3 usoro:rounded-md usoro:px-3 usoro:outline-none usoro:data-focused:bg-action usoro:data-focused:text-on-action usoro:data-disabled:opacity-50 usoro:data-selected:font-semibold"
          >
            {({ isSelected }) => (
              <>
                <span className="usoro:wrap-anywhere">{item.label}</span>
                {isSelected && <span aria-hidden="true">✓</span>}
              </>
            )}
          </ListBoxItem>
        )}
      </ListBox>
    </Popover>
  );
}
