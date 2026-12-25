const find = (query) => document.querySelector(query);
const form = find("form");
const component = find("#component");
const revision = find("#revision");
const publish = find("#publish");
const message = find("#message");
const secret = location.hash.slice(1);
history.replaceState(null, "", "/edit");
const lists = ["examples", "cautions", "links"];
let current;
let ticket;
let dirty = false;

async function request(action, payload) {
  const response = await fetch("/edit/" + action, {
    method: "POST",
    headers: {
      Authorization: "Bearer " + secret,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}

function status(text, error = false) {
  message.classList.toggle("error", error);
  message.textContent = text;
}

function show(label, html, preview = false) {
  find("#state").textContent = label;
  find("#state").classList.toggle("draft", preview);
  // Only the server's escaped docs fragment is markup.
  find("#copy").innerHTML = html;
}

function invalidate() {
  ticket = undefined;
  publish.disabled = true;
  if (!current) return;
  const n = current.history[0].revision;
  show(n ? "Published · Revision " + n : "Contract copy", current.html);
}

function fill(index) {
  const item = current.history[index];
  form.elements.purpose.value = item.purpose;
  for (const field of lists)
    form.elements[field].value = item[field].join("\n");
  dirty = index !== 0;
  invalidate();
  status(
    dirty
      ? "Preview this earlier copy to restore it as a new revision."
      : "Preview before publishing. Unpublished edits disappear when you close this tab.",
  );
}

async function openComponent(id) {
  const data = await request("open", { id });
  current = data;
  component.replaceChildren(
    ...data.components.map(([value, label]) => new Option(label, value)),
  );
  component.value = data.id;
  const { sourceVersion, importPath, exportName } = data.key;
  find("#version").textContent = "Component v" + sourceVersion;
  find("h2").textContent = exportName;
  find("#source").textContent =
    "import { " + exportName + " } from " + JSON.stringify(importPath);
  revision.replaceChildren(
    ...data.history.map(
      ({ revision: n }, i) =>
        new Option(
          (n ? "Revision " + n : "Contract copy") + (i ? "" : " · Current"),
          i,
        ),
    ),
  );
  previousIndex = 0;
  fill(0);
}

async function run(action) {
  find("fieldset").disabled = component.disabled = true;
  invalidate();
  try {
    await action();
  } catch (error) {
    if (current) component.value = current.id;
    status(error.message, true);
  } finally {
    find("fieldset").disabled = component.disabled = !current;
  }
}

const discard = () =>
  !dirty || window.confirm("Discard your unpublished edits?");
component.onchange = () => {
  if (!discard()) component.value = current.id;
  else run(() => openComponent(component.value));
};
let previousIndex = 0;
revision.onchange = () => {
  if (!discard()) revision.selectedIndex = previousIndex;
  else {
    previousIndex = revision.selectedIndex;
    fill(previousIndex);
  }
};
form.oninput = (event) => {
  if (event.target.tagName !== "TEXTAREA") return;
  dirty = true;
  invalidate();
  status("Private edits. Preview to review your changes.");
};
form.onsubmit = (event) => {
  event.preventDefault();
  const content = { purpose: form.elements.purpose.value.trim() };
  for (const field of lists)
    content[field] = form.elements[field].value
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
  run(async () => {
    const { id, base } = current;
    const result = await request("preview", { id, base, content });
    ticket = result.ticket;
    show("Private preview", result.html, true);
    publish.disabled = false;
    status("Only you can see this draft. Publish locally when it’s ready.");
    if (matchMedia("(max-width:780px)").matches)
      find("article").scrollIntoView({ block: "start" });
  });
};
publish.onclick = () => {
  const payload = { id: current.id, base: current.base, ticket };
  run(async () => {
    const result = await request("publish", payload);
    await openComponent(current.id);
    status(
      "Published revision " +
        result.revision +
        ". Refresh the docs and agent JSON to see it.",
    );
  });
};
run(() => openComponent());
