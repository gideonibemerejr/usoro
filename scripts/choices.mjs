// Presentation for validated snapshots. The docs-only scaffold has no npm dependencies.
export function choicesFor(c) {
  const rows = [];
  for (const [property, mapping] of Object.entries(c.mappings)) {
    for (const [value, target] of Object.entries(mapping.values)) {
      const prop = mapping.prop;
      const boolean = c.booleanProps?.includes(prop);
      if (
        !Object.hasOwn(c.props, prop) ||
        !c.props[prop].includes(target) ||
        (boolean && target !== "false" && target !== "true")
      ) {
        throw new Error(
          "Invalid mapping for " + c.id + " / " + property + " / " + value,
        );
      }
      rows.push({
        property,
        value,
        status: "Mapped",
        detail:
          prop + "=" + (boolean ? "{" + target + "}" : JSON.stringify(target)),
      });
    }
  }
  for (const { property, value, reason } of c.reviewChoices ?? [])
    rows.push({ property, value, status: "Review required", detail: reason });
  for (const [property, prop] of Object.entries(c.textBindings ?? {}))
    rows.push({
      property,
      status: "Text binding",
      detail: "Pass the visible text to " + prop + ".",
    });
  for (const property of c.designOnly)
    rows.push({
      property,
      status: "Design only",
      detail: "Check the interaction in the browser. No prop is needed.",
    });
  return rows;
}
