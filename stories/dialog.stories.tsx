import React, { useState } from "react";
import { Select } from "@gideonjr/ui/select";
import { Combobox } from "@gideonjr/ui/combobox";
import { Dialog } from "@gideonjr/ui/dialog";
import { Button } from "@gideonjr/ui/button";
import { TextField } from "@gideonjr/ui/text-field";

export default { title: "Components/Dialog", component: Dialog };

export const Basic = {
  render: () => (
    <Dialog
      title="Payment details"
      size="sm"
      isDismissable
      trigger={<Button>View details</Button>}
    >
      Payment TX-1042 was received on December 18.
    </Dialog>
  ),
};

const flagged = {
  id: "TX-1042",
  vendor: "Northline Supply",
  amount: "$1,280.00",
  note: "Check the invoice number.",
  status: "Flagged",
};
const cleared = {
  id: "TX-1043",
  vendor: "Lakeside Print",
  amount: "$94.00",
  note: "Receipt matched.",
  status: "Cleared",
};

function Transaction({
  readOnly = false,
  item = flagged,
}: {
  readOnly?: boolean;
  item?: typeof flagged;
}) {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(item.note);
  const [draft, setDraft] = useState(saved);
  const [failed, setFailed] = useState(false);
  const [complete, setComplete] = useState(false);
  function change(next: boolean) {
    if (next) setComplete(false);
    setDraft(saved);
    setFailed(false);
    setOpen(next);
  }
  return (
    <article
      style={{
        fontFamily: "system-ui",
        width: "min(340px, 84vw)",
        padding: 20,
        boxSizing: "border-box",
        background: "white",
        borderRadius: 16,
      }}
    >
      <small>
        {item.id} · Dec 18 · {item.status}
      </small>
      <h2>{item.vendor}</h2>
      <p>{item.amount}</p>
      <p style={{ overflowWrap: "anywhere" }}>{saved}</p>
      <Dialog
        trigger={
          <Button>
            {readOnly ? "View transaction" : "Review transaction"}
          </Button>
        }
        title={"Transaction " + item.id}
        isOpen={open}
        onOpenChange={change}
      >
        <p>
          {item.vendor} · {item.amount}
        </p>
        {readOnly ? (
          <>
            <p>View only</p>
            <p>{saved}</p>
          </>
        ) : (
          <form
            style={{ display: "grid", gap: 18 }}
            onSubmit={(event) => {
              event.preventDefault();
              if (!failed) {
                setFailed(true);
                return;
              }
              setSaved(draft);
              setComplete(true);
              setOpen(false);
            }}
          >
            <TextField label="Review note" value={draft} onChange={setDraft} />
            {failed && (
              <div role="alert">Couldn’t save. Your note is still here.</div>
            )}
            <div
              style={{
                display: "flex",
                justifyContent: "end",
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <Button variant="secondary" onPress={() => change(false)}>
                Cancel
              </Button>
              <Button type="submit">
                {failed ? "Try again" : "Save note"}
              </Button>
            </div>
          </form>
        )}
      </Dialog>
      <div role="status">{complete && !open ? "Note saved." : ""}</div>
    </article>
  );
}

const rows = [
  { ...flagged, account: "op" },
  { ...cleared, account: "pay" },
];
const statuses = [
  { id: "all", label: "All statuses" },
  { id: "Flagged", label: "Flagged" },
  { id: "Cleared", label: "Cleared" },
];
const accounts = [
  { id: "op", label: "Operating" },
  { id: "pay", label: "Payroll" },
];
function ReviewQueue() {
  const [status, setStatus] = useState<string | number | null>("all");
  const [account, setAccount] = useState<string | number | null>(null);
  const [query, setQuery] = useState("");
  const visible = rows.filter(
    (row) =>
      (status === "all" || status === row.status) &&
      (account === null || row.account === account),
  );
  return (
    <main
      style={{
        fontFamily: "system-ui",
        width: "min(340px,84vw)",
        display: "grid",
        gap: 14,
      }}
    >
      <Select
        label="Status"
        items={statuses}
        value={status}
        onChange={setStatus}
      />
      <Combobox
        label="Account"
        placeholder="All accounts"
        items={accounts}
        value={account}
        inputValue={query}
        onInputChange={setQuery}
        onChange={(key) => {
          setAccount(key);
          setQuery(accounts.find((item) => item.id === key)?.label ?? "");
        }}
      />
      <Button
        variant="secondary"
        onPress={() => {
          setAccount(null);
          setQuery("");
          setStatus("all");
        }}
      >
        Reset filters
      </Button>
      {visible.length === 0 && <p role="status">No matching transactions</p>}
      <ul
        aria-label="Transactions"
        style={{
          listStyle: "none",
          padding: 0,
          margin: 0,
          display: "grid",
          gap: 12,
        }}
      >
        {rows.map((row) => (
          <li key={row.id} hidden={!visible.includes(row)}>
            <Transaction item={row} readOnly={row.id === cleared.id} />
          </li>
        ))}
      </ul>
    </main>
  );
}
export const TransactionReview = { render: () => <ReviewQueue /> };
export const ReadOnly = { render: () => <Transaction readOnly /> };
