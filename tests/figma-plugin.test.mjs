import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = (path) => readFileSync(path, "utf8");
const manifest = JSON.parse(read("figma/manifest.json"));
const contracts = JSON.parse(read("contracts/contracts.json"));

test("transaction plugin matches every contract choice and skips existing sets", async () => {
  const sets = [{ name: "Select" }];
  const page = { children: sets, findAllWithCriteria: () => sets };
  const vars = [];
  const node = () => ({
    children: [],
    resize(width, height) {
      Object.assign(this, { width, height });
    },
    appendChild(n) {
      this.children.push(n);
    },
  });
  const figma = {
    command: manifest.menu.find((m) => m.command === "transactions").command,
    currentPage: page,
    loadFontAsync: async () => {},
    createComponent: node,
    createText: node,
    createFrame: node,
    variables: {
      getLocalVariableCollectionsAsync: async () => [
        { name: "Usoro", id: "c" },
      ],
      getLocalVariablesAsync: async () => vars.slice(),
      createVariable(name, collection) {
        const v = {
          name,
          variableCollectionId: collection.id,
          setValueForMode() {},
        };
        vars.push(v);
        return v;
      },
      setBoundVariableForPaint: (paint, key, v) => ({
        ...paint,
        variable: v.name,
      }),
    },
    combineAsVariants(children) {
      const set = {
        ...node(),
        children,
        addComponentProperty(name, type, value) {
          this.binding = { name, type, value };
          return name + "#1";
        },
      };
      sets.push(set);
      return set;
    },
    viewport: { scrollAndZoomIntoView() {} },
    closePlugin(message) {
      return message;
    },
  };
  const run = () =>
    vm.runInNewContext(read("figma/" + manifest.main), { figma });
  assert.equal(await run(), "Added Dialog, Combobox");
  assert.deepEqual(sets[0], { name: "Select" });
  sets.shift();
  assert.equal(await run(), "Added Select");
  assert.equal(await run(), "All three sets already exist here.");
  assert.equal(sets.length, 3);
  assert.equal(vars.length, 4);
  figma.command = "starter";
  assert.equal(await run(), "Added Button, Checkbox, TextField");
  assert.equal(await run(), "All six sets already exist here.");
  assert.equal(vars.length, 7);
  assert.equal(sets.length, 6);
  for (const set of sets) {
    const contract = Object.values(contracts).find(
      (c) => c.exportName === set.name,
    );
    const expected = Object.entries(contract.mappings).reduce(
      (names, [key, map]) =>
        names.flatMap((prefix) =>
          Object.keys(map.values).map((v) =>
            [prefix, key + "=" + v].filter(Boolean).join(", "),
          ),
        ),
      [""],
    );
    for (const { property, value } of contract.reviewChoices ?? [])
      expected.push(property + "=" + value);
    assert.deepEqual(
      Array.from(set.children, (c) => c.name).sort(),
      expected.sort(),
    );
    const label = set.name === "Dialog" ? "Title" : "Label";
    assert.equal(set.binding.name, label);
    assert.equal(set.binding.type, "TEXT");
    for (const c of set.children) {
      const t = c.children
        .flatMap((n) => [n, ...n.children])
        .find((n) => n.name === label);
      assert.equal(t.componentPropertyReferences.characters, label + "#1");
      assert.equal(t.characters, set.binding.value);
    }
  }
});
