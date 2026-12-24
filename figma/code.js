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
  const collection = figma.variables.createVariableCollection("Usoro · 0.0.3");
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

// Add only missing sets to the active page. Preserve existing local work.
async function transactionSets() {
  const page = figma.currentPage;
  const existing = page.findAllWithCriteria({ types: ["COMPONENT_SET"] });
  const names = ["Dialog", "Select", "Combobox"].filter(
    (name) => !existing.some((s) => s.name === name),
  );
  if (!names.length)
    return figma.closePlugin("All three sets already exist here.");
  for (const style of ["Regular", "Semi Bold"])
    await figma.loadFontAsync({ family: "Inter", style });
  const left =
    page.children.reduce((x, n) => Math.max(x, n.x + n.width), 0) + 120;
  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  const vars = await figma.variables.getLocalVariablesAsync("COLOR");
  const collection =
    collections.find((c) => /^Usoro( ·|$)/.test(c.name)) ||
    figma.variables.createVariableCollection("Usoro");
  function color(name, hex) {
    let variable = vars.find(
      (v) => v.variableCollectionId === collection.id && v.name === name,
    );
    const rgb = {
      r: (hex >> 16) / 255,
      g: ((hex >> 8) & 255) / 255,
      b: (hex & 255) / 255,
    };
    if (!variable) {
      variable = figma.variables.createVariable(name, collection, "COLOR");
      variable.setValueForMode(collection.defaultModeId, rgb);
    }
    return figma.variables.setBoundVariableForPaint(
      { type: "SOLID", color: rgb },
      "color",
      variable,
    );
  }
  const ink = color("ink", 0x15182b),
    muted = color("muted", 0x515971),
    outline = color("outline", 0x737d96),
    surface = color("surface", 0xffffff);
  function stack(node, width, gap) {
    node.resize(width, 60);
    node.layoutMode = "VERTICAL";
    node.primaryAxisSizingMode = "AUTO";
    node.counterAxisSizingMode = "FIXED";
    node.itemSpacing = gap;
    node.fills = [];
  }
  function text(parent, name, value, size, paint, bold = false) {
    const t = figma.createText();
    parent.appendChild(t);
    t.name = name;
    t.fontName = { family: "Inter", style: bold ? "Semi Bold" : "Regular" };
    t.fontSize = size;
    t.lineHeight = {
      unit: "PIXELS",
      value: size === 20 ? 28 : size === 16 ? 24 : 20,
    };
    t.characters = value;
    t.fills = [paint];
    return t;
  }
  const built = [];
  let top = 0;
  for (const name of names) {
    const dialog = name === "Dialog";
    const axis = dialog ? "Outside dismiss" : "Disabled";
    const binding = dialog ? "Title" : "Label";
    const label = dialog
      ? "Review transaction"
      : name === "Select"
        ? "Status"
        : "Account";
    const variants = [],
      labels = [];
    for (const flag of ["False", "True"])
      for (const size of ["Medium", "Small"]) {
        const md = size === "Medium";
        const c = figma.createComponent();
        c.name = "Size=" + size + ", " + axis + "=" + flag;
        stack(c, dialog ? (md ? 512 : 384) : 320, dialog ? 20 : 6);
        if (dialog) {
          c.paddingLeft = c.paddingRight = c.paddingTop = c.paddingBottom = 24;
          c.fills = [surface];
          c.cornerRadius = 16;
          c.effects = [
            {
              type: "DROP_SHADOW",
              color: { r: 0, g: 0, b: 0, a: 0.1 },
              offset: { x: 0, y: 20 },
              radius: 25,
              spread: -5,
              visible: true,
              blendMode: "NORMAL",
            },
          ];
        } else {
          c.opacity = flag === "True" ? 0.5 : 1;
          labels.push(text(c, binding, label, 14, ink, true));
        }
        const row = figma.createFrame();
        c.appendChild(row);
        row.name = dialog ? "Header" : "Control";
        row.layoutMode = "HORIZONTAL";
        row.resize(c.width - (dialog ? 48 : 0), dialog ? 36 : md ? 44 : 36);
        row.layoutSizingHorizontal = "FILL";
        row.primaryAxisSizingMode = "FIXED";
        row.counterAxisSizingMode = "FIXED";
        row.counterAxisAlignItems = "CENTER";
        row.itemSpacing = dialog ? 16 : 8;
        row.fills = dialog ? [] : [surface];
        if (!dialog) {
          row.paddingLeft = row.paddingRight = 12;
          row.cornerRadius = 8;
          row.strokes = [outline];
          row.strokeAlign = "INSIDE";
        }
        const main = dialog
          ? text(row, binding, label, 20, ink, true)
          : text(
              row,
              "Example value",
              name === "Select" ? "All statuses" : "All accounts",
              md ? 16 : 14,
              name === "Select" ? ink : muted,
            );
        main.layoutSizingHorizontal = "FILL";
        if (dialog) labels.push(main);
        const glyph = text(
          row,
          dialog ? "Close" : "Toggle",
          dialog ? "×" : "⌄",
          dialog ? 20 : 16,
          dialog ? muted : ink,
        );
        glyph.textAlignHorizontal = "CENTER";
        glyph.textAutoResize = "HEIGHT";
        glyph.resize(dialog ? 36 : name === "Combobox" ? 32 : 16, glyph.height);
        if (dialog) {
          const body = text(
            c,
            "Children",
            "TX-1042 · Northline Supply",
            16,
            muted,
          );
          body.layoutSizingHorizontal = "FILL";
        }
        c.x = left + (md ? 32 : dialog ? 576 : 384);
        c.y = top + 32 + (flag === "False" ? 0 : dialog ? 176 : 112);
        variants.push(c);
      }
    const set = figma.combineAsVariants(variants, page);
    set.name = name;
    set.resize(dialog ? 992 : 736, dialog ? 384 : 256);
    set.x = left;
    set.y = top;
    variants.forEach((v, i) => {
      v.x = i % 2 ? (dialog ? 576 : 384) : 32;
      v.y = 32 + (i < 2 ? 0 : dialog ? 176 : 112);
    });
    const key = set.addComponentProperty(binding, "TEXT", label);
    for (const t of labels) t.componentPropertyReferences = { characters: key };
    set.description = dialog
      ? "Supply trigger and children in React. Outside dismiss maps to isDismissable. Verify keyboard focus in Storybook."
      : "Pass stable item IDs in React. Disabled maps to isDisabled. " +
        (name === "Combobox"
          ? "Keep query and selected ID separate."
          : "Use for a finite list.");
    built.push(set);
    top += set.height + 96;
  }
  page.selection = built;
  figma.viewport.scrollAndZoomIntoView(built);
  return figma.closePlugin("Added " + names.join(", "));
}

(figma.command === "transactions" ? transactionSets() : build()).catch((e) =>
  figma.closePlugin(String(e)),
);
