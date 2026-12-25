import { z } from "zod";
const text = z.string().min(1);
export const component = z.looseObject({
  schemaVersion: z.string().regex(/^1\.\d+\.\d+$/),
  requiredCapabilities: z.array(z.literal("enum-map")).default([]),
  id: text,
  sourceVersion: text,
  importPath: text,
  exportName: text,
  booleanProps: z.array(text).optional(),
  props: z.record(text, z.array(text).min(1)),
  textBindings: z.record(text, text).optional(),
  reviewChoices: z
    .array(z.looseObject({ property: text, value: text, reason: text }))
    .optional(),
  tokens: z.array(text),
  guidance: text,
  designOnly: z.array(text),
  mappings: z.record(
    text,
    z.looseObject({ prop: text, values: z.record(text, text) }),
  ),
});
export type Component = z.input<typeof component>;
export function resolve(input: Component, property: string, value: string) {
  const c = component.parse(input);
  const m = Object.hasOwn(c.mappings, property)
    ? c.mappings[property]
    : undefined;
  if (!m && c.textBindings && Object.hasOwn(c.textBindings, property))
    return {
      status: "text-binding" as const,
      prop: c.textBindings[property],
      value,
    };
  if (!m && c.designOnly.includes(property))
    return { status: "design-only" as const };
  if (
    m &&
    Object.hasOwn(m.values, value) &&
    Object.hasOwn(c.props, m.prop) &&
    c.props[m.prop].includes(m.values[value]) &&
    (!c.booleanProps?.includes(m.prop) ||
      ["true", "false"].includes(m.values[value]))
  )
    return { status: "mapped" as const, prop: m.prop, value: m.values[value] };
  return {
    status: "review" as const,
    component: c.id,
    version: c.sourceVersion,
    property,
    value,
    reason:
      c.reviewChoices?.find(
        (choice) => choice.property === property && choice.value === value,
      )?.reason ?? "No supported mapping. Ask the component maintainer.",
  };
}
export function reference(input: Component) {
  const c = component.parse(input);
  const textBindings = Object.entries(c.textBindings ?? {});
  const design = new Set(c.designOnly);
  for (const [key] of textBindings) {
    if (design.has(key) || Object.hasOwn(c.mappings, key))
      throw new Error("Conflicting text binding for " + key);
    design.add(key);
  }
  const reviews = new Set<string>();
  for (const { property, value } of c.reviewChoices ?? []) {
    const key = JSON.stringify([property, value]);
    if (
      design.has(property) ||
      reviews.has(key) ||
      resolve(c, property, value).status !== "review"
    )
      throw new Error("Conflicting review choice " + key);
    reviews.add(key);
  }
  const rows = Object.entries(c.mappings).flatMap(([property, m]) =>
    Object.keys(m.values).map((value) => {
      if (design.has(property))
        throw new Error("Conflicting mapping for " + property);
      const result = resolve(c, property, value);
      if (result.status !== "mapped") throw new Error(JSON.stringify(result));
      return (
        "- " +
        property +
        " = " +
        value +
        " → " +
        result.prop +
        "=" +
        (c.booleanProps?.includes(result.prop)
          ? "{" + result.value + "}"
          : JSON.stringify(result.value))
      );
    }),
  );
  return {
    agent: c,
    markdown: [
      "# " + c.exportName + " · " + c.sourceVersion,
      c.guidance,
      "`import { " + c.exportName + ' } from "' + c.importPath + '"`',
      rows.join("\n"),
      (c.reviewChoices ?? [])
        .map(
          ({ property, value, reason }) =>
            "- " + property + " = " + value + " → Review required. " + reason,
        )
        .join("\n"),
      textBindings
        .map(([property, prop]) => "- " + property + " → text in " + prop)
        .join("\n"),
      "Design only · " + c.designOnly.join(", "),
      "Tokens · " + c.tokens.join(", "),
    ]
      .filter(Boolean)
      .join("\n\n"),
  };
}
export const schema = z.toJSONSchema(component);
