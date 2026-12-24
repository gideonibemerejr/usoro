"use client";
import { useEffect, useState } from "react";
import {
  ComboBox as Control,
  Button,
  Group,
  Input,
  Label,
  type ComboBoxProps as Props,
} from "react-aria-components";
import { classes } from "../lib/classes";
import {
  Options,
  fieldVariants,
  type Option,
  type FieldSize,
} from "../lib/options";

export { fieldVariants as comboboxVariants } from "../lib/options";
export type { Option } from "../lib/options";
export type ComboboxProps = Pick<
  Props<Option>,
  | "value"
  | "defaultValue"
  | "onChange"
  | "inputValue"
  | "defaultInputValue"
  | "onInputChange"
  | "isDisabled"
  | "className"
  | "name"
  | "onOpenChange"
> & {
  label: string;
  items: readonly Option[];
  size?: FieldSize;
  placeholder?: string;
  filterMode?: "local" | "external";
  emptyText?: string;
  toggleLabel?: string;
};

export function Combobox({
  label,
  items,
  size = "md",
  filterMode = "local",
  placeholder,
  emptyText = "No matches",
  toggleLabel = "Show options",
  className,
  ...props
}: ComboboxProps) {
  const collection =
    filterMode === "external" ? { items } : { defaultItems: items };
  return (
    <Control<Option>
      {...props}
      {...collection}
      allowsEmptyCollection
      data-slot="combobox"
      data-size={size}
      className={classes(
        "gj:grid gj:min-w-0 gj:gap-1.5 gj:text-ink gj:data-disabled:opacity-50",
        className,
      )}
    >
      <Label data-slot="combobox-label" className="gj:text-sm gj:font-semibold">
        {label}
      </Label>
      <Group data-slot="combobox-control" className={fieldVariants({ size })}>
        <Input
          data-slot="combobox-input"
          placeholder={placeholder}
          className="gj:min-w-0 gj:flex-1 gj:border-0 gj:bg-surface gj:text-inherit gj:outline-none gj:placeholder:text-muted"
        />
        <Button
          data-slot="combobox-toggle"
          aria-label={toggleLabel}
          className="gj:min-h-8 gj:min-w-8 gj:border-0 gj:bg-surface gj:text-ink"
        >
          <span aria-hidden="true">⌄</span>
        </Button>
      </Group>
      <Options emptyText={emptyText} />
    </Control>
  );
}

export type OptionLoader = (
  query: string,
  signal: AbortSignal,
) => Promise<readonly Option[]>;
type Result = {
  query: string;
  load: OptionLoader;
  attempt: number;
  items: readonly Option[];
  status: "ready" | "error";
};

// Pass a stable loader. Ignore obsolete completions even if the loader cannot abort.
export function useOptionSearch(query: string, load: OptionLoader) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result>();
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function run() {
      try {
        const items = await load(query, signal);
        if (!signal.aborted)
          setResult({ query, load, attempt, items, status: "ready" });
      } catch {
        if (!signal.aborted)
          setResult({ query, load, attempt, items: [], status: "error" });
      }
    }
    void run();
    return () => controller.abort();
  }, [query, load, attempt]);
  const current =
    result?.query === query &&
    result.load === load &&
    result.attempt === attempt
      ? result
      : undefined;
  return {
    items: current?.items ?? [],
    status: current?.status ?? "loading",
    retry: () => setAttempt((a) => a + 1),
  };
}
