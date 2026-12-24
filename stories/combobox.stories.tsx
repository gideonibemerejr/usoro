import React, { useCallback, useRef, useState } from "react";
import {
  Combobox,
  useOptionSearch,
  type OptionLoader,
} from "@gideonjr/ui/combobox";
export default { title: "Components/Combobox", component: Combobox };
const accounts = [
  { id: "op", label: "Operating" },
  { id: "pay", label: "Payroll" },
  { id: "tax", label: "Tax reserve" },
];
export const Local = {
  args: { label: "Account", items: accounts, placeholder: "Find an account" },
};
export const Disabled = { args: { ...Local.args, isDisabled: true } };

function Search({ failFirst = false }: { failFirst?: boolean }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | number | null>(null);
  const fail = useRef(failFirst);
  const load = useCallback<OptionLoader>(async (text, signal) => {
    // Simulate a transport that can finish after a later request.
    await new Promise((resolve) =>
      setTimeout(resolve, text === "o" ? 700 : 120),
    );
    if (!signal.aborted && fail.current) {
      fail.current = false;
      throw new Error("Offline");
    }
    return accounts.filter((item) =>
      item.label.toLowerCase().includes(text.trim().toLowerCase()),
    );
  }, []);
  const { items, status, retry } = useOptionSearch(query, load);
  const message =
    status === "loading"
      ? "Searching…"
      : status === "error"
        ? "Couldn’t load accounts."
        : items.length === 0
          ? "No matching accounts"
          : items.length + " accounts";
  return (
    <div style={{ width: "min(320px,82vw)", fontFamily: "system-ui" }}>
      <Combobox
        label="Account"
        items={items}
        filterMode="external"
        inputValue={query}
        onInputChange={setQuery}
        value={selected}
        onChange={(key) => {
          setSelected(key);
          setQuery(accounts.find((a) => a.id === key)?.label ?? "");
        }}
        emptyText={message}
        placeholder="Find an account"
      />
      <p role="status">{message}</p>
      {status === "error" && <button onClick={retry}>Retry search</button>}
      <p>Selected ID: {selected ?? "none"}</p>
    </div>
  );
}
export const AsyncSearch = { render: () => <Search /> };
export const FailedSearch = { render: () => <Search failFirst /> };
