async function build() {
  const fontName = { family: "Inter", style: "Semi Bold" };
  await figma.loadFontAsync(fontName);
  const paint = (r, g, b) => ({
    type: "SOLID",
    color: { r: r / 255, g: g / 255, b: b / 255 },
  });
  const action = paint(38, 61, 176),
    white = paint(255, 255, 255);
  const page = figma.createPage();
  page.name = "Components · 0.0.3";
  await figma.setCurrentPageAsync(page);
  const collection =
    figma.variables.createVariableCollection("Usoro · 0.0.3");
  function token(name, paint) {
    const v = figma.variables.createVariable(name, collection, "COLOR");
    v.setValueForMode(collection.defaultModeId, paint.color);
    return figma.variables.setBoundVariableForPaint(paint, "color", v);
  }
  const brand = token("action", action),
    surface = token("surface", white),
    inverse = token("on-action", white);
  const nodes = [];
  for (const variant of ["Primary", "Secondary"]) {
    for (const size of ["Medium", "Small"]) {
      const primary = variant === "Primary",
        medium = size === "Medium";
      const c = figma.createComponent();
      c.name = "Variant=" + variant + ", Size=" + size;
      c.layoutMode = "HORIZONTAL";
      c.resize(112, medium ? 44 : 36);
      c.counterAxisSizingMode = "FIXED";
      c.primaryAxisSizingMode = "AUTO";
      c.paddingLeft = c.paddingRight = 16;
      c.primaryAxisAlignItems = "CENTER";
      c.counterAxisAlignItems = "CENTER";
      c.cornerRadius = 8;
      c.fills = [primary ? brand : surface];
      c.strokes = [brand];
      c.strokeAlign = "INSIDE";
      const label = figma.createText();
      label.name = "Label";
      label.fontName = fontName;
      label.fontSize = medium ? 16 : 14;
      label.characters = "Save changes";
      label.fills = [primary ? inverse : brand];
      c.appendChild(label);
      c.x = medium ? 32 : 240;
      c.y = primary ? 32 : 112;
      nodes.push(c);
    }
  }
  const set = figma.combineAsVariants(nodes, page);
  set.name = "Button";
  set.resize(440, 192);
  nodes.forEach((c, i) => {
    c.x = i % 2 ? 240 : 32;
    c.y = i < 2 ? 32 : 112;
  });
  set.description =
    "Use Primary for the main action. Medium maps to md and Small to sm. Form submission is a separate behavior.";
  figma.viewport.scrollAndZoomIntoView([set]);
  figma.closePlugin("Button created on a new page");
}
build().catch((e) => figma.closePlugin(String(e)));
