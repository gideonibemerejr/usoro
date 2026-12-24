"use client";
import { ListBox, ListBoxItem, Popover } from "react-aria-components";
import { cva, type VariantProps } from "class-variance-authority";

export type Option = {
  id: string | number;
  label: string;
  isDisabled?: boolean;
};
export const fieldVariants = cva(
  "gj:box-border gj:flex gj:w-full gj:items-center gj:gap-2 gj:rounded-lg gj:border gj:border-solid gj:border-outline gj:bg-surface gj:px-3 gj:text-ink gj:focus-within:outline-2 gj:focus-within:outline-offset-2 gj:focus-within:outline-action",
  {
    variants: {
      size: { sm: "gj:min-h-9 gj:text-sm", md: "gj:min-h-11 gj:text-base" },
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
      className="gj:z-50 gj:box-border gj:w-(--trigger-width) gj:max-w-[calc(100vw-2rem)] gj:overflow-hidden gj:rounded-lg gj:border gj:border-solid gj:border-outline gj:bg-surface gj:text-ink gj:shadow-lg"
    >
      <ListBox<Option>
        items={items}
        data-slot="options-list"
        className="gj:max-h-60 gj:overflow-auto gj:p-1 gj:outline-none"
        renderEmptyState={() => (
          <div className="gj:p-3 gj:text-sm gj:text-muted">{emptyText}</div>
        )}
      >
        {(item) => (
          <ListBoxItem
            id={item.id}
            textValue={item.label}
            isDisabled={item.isDisabled}
            data-slot="option"
            className="gj:flex gj:min-h-10 gj:items-center gj:justify-between gj:gap-3 gj:rounded-md gj:px-3 gj:outline-none gj:data-focused:bg-action gj:data-focused:text-on-action gj:data-disabled:opacity-50 gj:data-selected:font-semibold"
          >
            {({ isSelected }) => (
              <>
                <span className="gj:wrap-anywhere">{item.label}</span>
                {isSelected && <span aria-hidden="true">✓</span>}
              </>
            )}
          </ListBoxItem>
        )}
      </ListBox>
    </Popover>
  );
}
