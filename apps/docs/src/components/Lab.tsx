"use client";
import { useState } from "react";
import { Button } from "@gideonjr/ui/button";
import { TextField } from "@gideonjr/ui/text-field";
import { Checkbox } from "@gideonjr/ui/checkbox";
import { Profile } from "../../../../stories/Profile";
import starter from "../../../../docs/generated/starter.json";
import field from "../../../../docs/generated/textField.json";
import checkbox from "../../../../docs/generated/checkbox.json";
import custom from "../../../../docs/generated/custom.json";
import existing from "../../../../docs/generated/existing.json";

type Entry =
  | typeof starter
  | typeof field
  | typeof checkbox
  | typeof custom
  | typeof existing;
const sets = [starter, custom, existing];
const nodes: Record<string, string> = {
  button: "2-19",
  "text-field": "6-36",
  checkbox: "6-62",
};
function Source({ data, snippet }: { data: Entry; snippet: string }) {
  const [message, set] = useState("Copy code");
  const json = JSON.stringify(data, null, 2);
  return (
    <>
      <pre>{snippet}</pre>
      <div className="tools">
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(snippet);
              set("Copied");
            } catch {
              set("Select the code above to copy");
            }
            setTimeout(() => set("Copy code"), 2200);
          }}
        >
          {message}
        </button>
        {data !== custom && data !== existing && (
          <a
            href={
              "https://www.figma.com/design/r0Fc00yjWn1SyW7GqEpjfT?node-id=" +
              nodes[data.id]
            }
          >
            Figma ↗
          </a>
        )}
        <a
          download={data.id + ".json"}
          href={
            "data:application/json;charset=utf-8," + encodeURIComponent(json)
          }
        >
          Download JSON
        </a>
      </div>
      <p>{data.guidance}</p>
      <details>
        <summary>Agent reference · v{data.sourceVersion}</summary>
        <pre>{json}</pre>
      </details>
    </>
  );
}
export function Lab({ name }: { name: string }) {
  const [system, setSystem] = useState(0),
    [secondary, setSecondary] = useState(false),
    [small, setSmall] = useState(false),
    [disabled, setDisabled] = useState(false),
    [selected, setSelected] = useState(false),
    [text, setText] = useState("Gideon Jr."),
    [clicked, setClicked] = useState(false);
  const data =
    name === "field"
      ? field
      : name === "checkbox"
        ? checkbox
        : name === "adapter"
          ? sets[system]
          : starter;
  const prefix =
    "import { " + data.exportName + ' } from "' + data.importPath + '"\n\n';
  const variant = secondary ? "secondary" : "primary",
    size = small ? "sm" : "md",
    error =
      text.trim().length < 2 ? "Enter at least two characters." : undefined;
  const choice = secondary ? "Secondary" : "Primary";
  const props =
    data === custom
      ? 'appearance="' + custom.mappings.Variant.values[choice] + '"'
      : data === existing
        ? ""
        : 'variant="' + variant + '" size="' + size + '"';
  const snippet =
    data === existing
      ? "// Review required\n// " +
        existing.importPath +
        " has no visual variant prop."
      : prefix +
        (name === "field"
          ? '<TextField label="Display name"' +
            (error ? ' error="' + error + '"' : "") +
            (disabled ? " isDisabled" : "") +
            " />"
          : name === "checkbox"
            ? "<Checkbox isSelected={selected} onChange={setSelected}" +
              (disabled ? " isDisabled" : "") +
              ">\n  Show my name on my profile\n</Checkbox>"
            : "<Button " +
              props +
              (disabled ? " isDisabled" : "") +
              ">Save changes</Button>");
  const toggle = (label: string, v: boolean, fn: (next: boolean) => void) => (
    <label>
      <input
        type="checkbox"
        checked={v}
        onChange={(e) => fn(e.target.checked)}
      />{" "}
      {label}
    </label>
  );
  return (
    <div className="not-prose lab">
      {name === "profile" ? (
        <div className="live">
          <Profile />
        </div>
      ) : (
        <>
          <div className="tools">
            {name === "adapter" && (
              <label>
                Library{" "}
                <select
                  value={system}
                  onChange={(e) => setSystem(Number(e.target.value))}
                >
                  <option value={0}>Usoro</option>
                  <option value={1}>Custom API</option>
                  <option value={2}>Native only</option>
                </select>
              </label>
            )}
            {data.id === "button" && (
              <label>
                Variant{" "}
                <select
                  value={choice}
                  onChange={(e) => setSecondary(e.target.value === "Secondary")}
                >
                  <option>Primary</option>
                  <option>Secondary</option>
                </select>
              </label>
            )}
            {name === "button" && toggle("Small", small, setSmall)}
            {name !== "adapter" && toggle("Disabled", disabled, setDisabled)}
          </div>
          {name !== "adapter" && (
            <div className="live">
              {name === "field" ? (
                <TextField
                  isDisabled={disabled}
                  label="Display name"
                  value={text}
                  onChange={setText}
                  error={error}
                  description="This name appears on your profile."
                />
              ) : name === "checkbox" ? (
                <Checkbox
                  isDisabled={disabled}
                  isSelected={selected}
                  onChange={setSelected}
                >
                  Show my name on my profile
                </Checkbox>
              ) : (
                <Button
                  variant={variant}
                  size={size}
                  isDisabled={disabled}
                  onPress={() => {
                    setClicked(true);
                    setTimeout(() => setClicked(false), 1200);
                  }}
                >
                  {clicked ? "Pressed" : "Save changes"}
                </Button>
              )}
            </div>
          )}
          <Source key={data.importPath} data={data} snippet={snippet} />
        </>
      )}
    </div>
  );
}
