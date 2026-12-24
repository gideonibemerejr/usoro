import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import ts from "typescript";
import { reference } from "@gideonjr/contracts/component";

const read = (name) => JSON.parse(readFileSync(name, "utf8"));
const pkg = read("packages/ui/package.json");
const declarations = Object.entries(pkg.exports)
  .filter(([, entry]) => entry.types)
  .map(([path, entry]) => ({
    id: path.slice(2),
    file: resolve("packages/ui", entry.types),
  }));
const program = ts.createProgram(
  declarations.map((d) => d.file),
  {
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    strict: true,
    skipLibCheck: true,
    types: [],
  },
);
const checker = program.getTypeChecker();

function parameter(file, name) {
  const source = program.getSourceFile(file);
  assert.ok(source, "Build the UI package before checking " + file);
  const exported = checker
    .getExportsOfModule(checker.getSymbolAtLocation(source))
    .find((symbol) => symbol.name === name);
  assert.ok(exported, "No public export named " + name);
  const fn = checker.getTypeOfSymbolAtLocation(exported, source);
  const [signature] = fn.getCallSignatures();
  const props = signature?.getParameters()[0];
  assert.ok(props, name + " must accept props");
  return checker.getNonNullableType(
    checker.getTypeOfSymbolAtLocation(props, source),
  );
}

function checkValues(type, record, prop) {
  const label = record.exportName + "." + prop;
  const symbol = type.getProperty(prop);
  assert.ok(symbol, label + " missing from declarations");
  const actual = checker.getNonNullableType(checker.getTypeOfSymbol(symbol));
  const union = actual.isUnion() ? actual.types : [actual];
  const boolean = record.booleanProps?.includes(prop);
  const values = union.map((member) => {
    if (boolean && member.flags & ts.TypeFlags.BooleanLiteral)
      return checker.typeToString(member);
    if (!boolean && member.isStringLiteral()) return member.value;
    assert.fail(label + " unexpected type " + checker.typeToString(member));
  });
  assert.deepEqual(
    values.sort(),
    [...record.props[prop]].sort(),
    label + " choices differ from contract",
  );
}

test("every typed starter export has a contract and vice versa", () => {
  assert.deepEqual(
    declarations.map((d) => d.id).sort(),
    Object.keys(read("contracts/contracts.json")).sort(),
  );
});

for (const { id, file } of declarations) {
  test(id + " contract matches the built consumer API", () => {
    const record = read("contracts/components/" + id + ".json");
    reference(record);
    assert.equal(record.id, id);
    assert.equal(record.importPath, pkg.name + "/" + id);
    assert.equal(record.sourceVersion, pkg.version);
    const props = parameter(file, record.exportName);
    for (const prop of Object.keys(record.props))
      checkValues(props, record, prop);
    for (const prop of record.booleanProps ?? [])
      assert.ok(Object.hasOwn(record.props, prop), prop);
    if (id === "select" || id === "combobox") {
      checkValues(parameter(file, id + "Variants"), record, "size");
      for (const name of record.collection.required) {
        const symbol = props.getProperty(name);
        assert.ok(symbol && !(symbol.flags & ts.SymbolFlags.Optional), name);
      }
      for (const name of [
        ...record.collection.controlled,
        ...(record.collection.query ?? []),
      ])
        assert.ok(props.getProperty(name), name);
      const items = checker.getTypeOfSymbol(props.getProperty("items"));
      const item = checker.getIndexTypeOfType(items, ts.IndexKind.Number);
      for (const name of record.collection.itemFields)
        assert.ok(item?.getProperty(name), name);
    }
    if (id === "dialog") {
      const recipe = parameter(file, "dialogVariants");
      checkValues(recipe, record, "size");
      assert.deepEqual(record.composition.required, [
        "trigger",
        "title",
        "children",
      ]);
      for (const name of record.composition.required) {
        const symbol = props.getProperty(name);
        assert.ok(symbol && !(symbol.flags & ts.SymbolFlags.Optional), name);
      }
      for (const name of record.composition.controlled)
        assert.ok(props.getProperty(name), name);
    }
    if (id === "button") {
      const recipe = parameter(file, "buttonVariants");
      const axes = recipe
        .getProperties()
        .map((p) => p.name)
        .filter((key) => !["class", "className"].includes(key));
      assert.deepEqual(
        axes.sort(),
        Object.keys(record.props)
          .filter((key) => key !== "type")
          .sort(),
        "Button CVA axes",
      );
      for (const key of axes) checkValues(recipe, record, key);
    }
  });
}
