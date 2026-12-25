// Generated from the theme and contracts by scripts/theme.mjs.
// prettier-ignore
const palette = {"action":"#263db0","on-action":"#ffffff","ink":"#15182b","surface":"#ffffff","outline":"#737d96","muted":"#515971","error":"#a23223"};
// prettier-ignore
const expectedSets = [{"name":"Button","axes":{"Variant":["Primary","Secondary"],"Size":["Small","Medium"]},"text":["Label"]},{"name":"Checkbox","axes":{"Selected":["True","False"],"Disabled":["True","False"]},"text":["Label"]},{"name":"Combobox","axes":{"Size":["Small","Medium"],"Disabled":["True","False"]},"text":["Label"]},{"name":"Dialog","axes":{"Size":["Small","Medium"],"Outside dismiss":["True","False"]},"text":["Title"]},{"name":"Select","axes":{"Size":["Small","Medium"],"Disabled":["True","False"]},"text":["Label"]},{"name":"TextField","axes":{"State":["Default","Disabled","Invalid"]},"text":["Label"]}];
async function build(target) {
  const fontName = { family: "Inter", style: "Semi Bold" };
  await figma.loadFontAsync(fontName);
  const paint = (r, g, b) => ({
    type: "SOLID",
    color: { r: r / 255, g: g / 255, b: b / 255 },
  });
  const hex = (key) =>
    paint(
      ...palette[key]
        .slice(1)
        .match(/../g)
        .map((pair) => parseInt(pair, 16)),
    );
  const action = hex("action");
  const page = target ? target.page : figma.createPage();
  if (!target) {
    page.name = "Components · 0.0.3";
    await figma.setCurrentPageAsync(page);
  }
  const collection = target
    ? null
    : figma.variables.createVariableCollection("Usoro");
  function token(name, paint) {
    if (target) return target.color(name);
    const v = figma.variables.createVariable(name, collection, "COLOR");
    v.setValueForMode(collection.defaultModeId, paint.color);
    return figma.variables.setBoundVariableForPaint(paint, "color", v);
  }
  const brand = token("action", action),
    surface = token("surface", hex("surface")),
    inverse = token("on-action", hex("on-action"));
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
  const key = set.addComponentProperty("Label", "TEXT", "Save changes");
  for (const child of nodes)
    child.children[0].componentPropertyReferences = { characters: key };
  set.description =
    "Use Primary for the main action. Medium maps to md and Small to sm. Form submission is a separate behavior.";
  if (target) return set;
  figma.viewport.scrollAndZoomIntoView([set]);
  figma.closePlugin("Button created on a new page");
}

// Add only missing sets to the active page. Preserve existing local work.
async function transactionSets(all) {
  const page = figma.currentPage;
  const existing = page.findAllWithCriteria({ types: ["COMPONENT_SET"] });
  const wanted = all
    ? ["Button", "Checkbox", "TextField", "Dialog", "Select", "Combobox"]
    : ["Dialog", "Select", "Combobox"];
  const names = wanted.filter((name) => !existing.some((s) => s.name === name));
  if (!names.length)
    return figma.closePlugin(
      all
        ? "All six sets already exist here."
        : "All three sets already exist here.",
    );
  for (const style of ["Regular", "Semi Bold"])
    await figma.loadFontAsync({ family: "Inter", style });
  const left =
    page.children.reduce((x, n) => Math.max(x, n.x + n.width), 0) + 120;
  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  const vars = await figma.variables.getLocalVariablesAsync("COLOR");
  const collection =
    collections.find((c) => /^Usoro( ·|$)/.test(c.name)) ||
    figma.variables.createVariableCollection("Usoro");
  function color(name) {
    const hex = parseInt(palette[name].slice(1), 16);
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
      vars.push(variable);
    }
    return figma.variables.setBoundVariableForPaint(
      { type: "SOLID", color: rgb },
      "color",
      variable,
    );
  }
  const ink = color("ink"),
    muted = color("muted"),
    outline = color("outline"),
    surface = color("surface");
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
    if (name === "Button") {
      const button = await build({ page, color });
      button.x = left;
      button.y = top;
      top += button.height + 96;
      built.push(button);
      continue;
    }
    if (name === "Checkbox" || name === "TextField") {
      const field = name === "TextField";
      const label = field ? "Display name" : "Notify me";
      const variants = [];
      const labels = [];
      const specs = field
        ? ["State=Default", "State=Disabled", "State=Invalid"]
        : [
            "Selected=False, Disabled=False",
            "Selected=True, Disabled=False",
            "Selected=False, Disabled=True",
            "Selected=True, Disabled=True",
          ];
      for (const spec of specs) {
        const c = figma.createComponent();
        c.name = spec;
        const disabled =
          spec.includes("Disabled=True") || spec === "State=Disabled";
        const invalid = spec === "State=Invalid";
        if (field) {
          stack(c, 320, 6);
          labels.push(text(c, "Label", label, 14, ink, true));
          const control = figma.createFrame();
          c.appendChild(control);
          control.name = "Input";
          control.layoutMode = "HORIZONTAL";
          control.resize(320, 44);
          control.primaryAxisSizingMode = control.counterAxisSizingMode =
            "FIXED";
          control.counterAxisAlignItems = "CENTER";
          control.cornerRadius = 8;
          control.paddingLeft = control.paddingRight = 12;
          control.fills = [
            disabled ? Object.assign({}, ink, { opacity: 0.05 }) : surface,
          ];
          control.strokes = [invalid ? color("error") : outline];
          control.strokeAlign = "INSIDE";
          text(
            control,
            "Value",
            invalid ? "G" : "Gideon",
            16,
            disabled ? muted : ink,
          );
          if (invalid)
            text(
              c,
              "Validation",
              "Enter at least two characters.",
              14,
              color("error"),
            );
        } else {
          const selected = spec.includes("Selected=True");
          c.resize(220, 36);
          c.layoutMode = "HORIZONTAL";
          c.primaryAxisSizingMode = "AUTO";
          c.counterAxisSizingMode = "FIXED";
          c.counterAxisAlignItems = "CENTER";
          c.itemSpacing = 10;
          c.opacity = disabled ? 0.5 : 1;
          c.fills = [];
          const box = figma.createFrame();
          c.appendChild(box);
          box.name = "Indicator";
          box.layoutMode = "HORIZONTAL";
          box.resize(20, 20);
          box.primaryAxisSizingMode = box.counterAxisSizingMode = "FIXED";
          box.primaryAxisAlignItems = box.counterAxisAlignItems = "CENTER";
          box.fills = [selected ? color("action") : surface];
          box.cornerRadius = 4;
          if (selected) text(box, "Check", "✓", 14, color("on-action"), true);
          else {
            box.strokes = [outline];
            box.strokeAlign = "INSIDE";
          }
          labels.push(text(c, "Label", label, 16, ink));
        }
        variants.push(c);
      }
      const set = figma.combineAsVariants(variants, page);
      set.name = name;
      set.resize(736, field ? 292 : 184);
      set.x = left;
      set.y = top;
      const prop = set.addComponentProperty("Label", "TEXT", label);
      labels.forEach((t) => {
        t.componentPropertyReferences = { characters: prop };
      });
      variants.forEach((c, i) => {
        c.x = i % 2 ? 384 : 32;
        c.y = 32 + (i < 2 ? 0 : field ? 122 : 84);
      });
      set.description = field
        ? "Ask for validation copy when invalid."
        : "Supply a change handler when controlling the selected state.";
      top += set.height + 96;
      built.push(set);
      continue;
    }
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

async function audit() {
  const sets = figma.currentPage.findAllWithCriteria({
    types: ["COMPONENT_SET"],
  });
  const missing = [];
  const nodes = {};
  for (const spec of expectedSets) {
    const matches = sets.filter((s) => s.name === spec.name && !s.remote);
    if (matches.length !== 1) {
      missing.push(spec.name + " needs exactly one local set");
      continue;
    }
    const set = matches[0];
    nodes[spec.name] = set.id;
    const variants = set.children.filter((c) => c.type === "COMPONENT");
    let combos = [{}];
    for (const [axis, choices] of Object.entries(spec.axes)) {
      const next = [];
      for (const row of combos)
        for (const choice of choices)
          next.push(Object.assign({}, row, { [axis]: choice }));
      combos = next;
    }
    if (variants.length !== combos.length)
      missing.push(spec.name + " check variant count");
    for (const row of combos) {
      const hits = variants.filter((c) =>
        Object.keys(row).every(
          (k) => c.variantProperties && c.variantProperties[k] === row[k],
        ),
      );
      if (hits.length !== 1)
        missing.push(spec.name + " check " + JSON.stringify(row));
    }
    for (const name of spec.text) {
      const prop = Object.keys(set.componentPropertyDefinitions).find(
        (k) =>
          k.split("#")[0] === name &&
          set.componentPropertyDefinitions[k].type === "TEXT",
      );
      if (
        !prop ||
        variants.some(
          (c) =>
            !c
              .findAllWithCriteria({ types: ["TEXT"] })
              .some(
                (t) =>
                  t.componentPropertyReferences &&
                  t.componentPropertyReferences.characters === prop,
              ),
        )
      )
        missing.push(spec.name + " check " + name + " binding");
    }
  }
  const report = JSON.stringify({ nodes, missing }, null, 2)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;");
  figma.showUI(
    '<main style="font:14px system-ui;padding:12px"><b>Local component audit</b><p>Copy this report. Verify overrides, appearance and instance ownership on the duplicate.</p><textarea aria-label="Audit report" readonly style="width:100%;height:315px">' +
      report +
      "</textarea></main>",
    { width: 450, height: 460 },
  );
}

async function applyColors() {
  const collections = (
    await figma.variables.getLocalVariableCollectionsAsync()
  ).filter((c) => /^Usoro( ·|$)/.test(c.name));
  if (collections.length !== 1)
    throw new Error("Choose a duplicate with a single Usoro collection.");
  const collection = collections[0];
  const vars = await figma.variables.getLocalVariablesAsync("COLOR");
  const changes = vars.filter(
    (v) =>
      v.variableCollectionId === collection.id &&
      Object.prototype.hasOwnProperty.call(palette, v.name),
  );
  if (!changes.length)
    throw new Error("No matching Usoro colors on this copy.");
  for (const v of changes) {
    const n = parseInt(palette[v.name].slice(1), 16);
    v.setValueForMode(collection.defaultModeId, {
      r: (n >> 16) / 255,
      g: ((n >> 8) & 255) / 255,
      b: (n & 255) / 255,
    });
  }
  figma.closePlugin(
    "Updated default colors · " + changes.map((v) => v.name).join(", "),
  );
}

async function run() {
  if (figma.command === "audit") return audit();
  if (figma.command === "palette") return applyColors();
  if (figma.command === "starter") return transactionSets(true);
  if (figma.command === "transactions") return transactionSets();
  if (figma.command === "button") return build();
  throw new Error("Choose an Usoro command.");
}
run().catch((e) => figma.closePlugin(String(e)));
