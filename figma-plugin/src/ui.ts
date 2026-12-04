import pairsFile from "../../tokens/pairs.json";
import type { Report } from "./core";

type FromPlugin =
  | { type: "collections"; selectedId?: string; collections: { id: string; name: string; modes: string[] }[] }
  | { type: "report"; report: Report }
  | { type: "error"; message: string };

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const collection = $<HTMLSelectElement>("collection");
const level = $<HTMLSelectElement>("level");
const pairs = $<HTMLTextAreaElement>("pairs");
const status = $<HTMLParagraphElement>("status");
const results = $<HTMLDivElement>("results");
const checkButton = $<HTMLButtonElement>("check");
const createButton = $<HTMLButtonElement>("create");

pairs.value = JSON.stringify(pairsFile, null, 2);

const send = (message: unknown) => parent.postMessage({ pluginMessage: message }, "*");

checkButton.addEventListener("click", () => {
  if (!collection.value) return;
  setBusy(true, "Checking…");
  send({ type: "check", collectionId: collection.value, pairs: pairs.value, level: level.value });
});

createButton.addEventListener("click", () => {
  setBusy(true, "Creating variables…");
  send({ type: "create" });
});

window.onmessage = (event: MessageEvent<{ pluginMessage: FromPlugin }>) => {
  const message = event.data.pluginMessage;
  if (!message) return;
  if (message.type === "collections") {
    collection.replaceChildren(
      ...message.collections.map((c) => {
        const option = document.createElement("option");
        option.value = c.id;
        option.textContent = `${c.name} (${c.modes.join(", ")})`;
        return option;
      }),
    );
    if (message.selectedId) collection.value = message.selectedId;
    const none = message.collections.length === 0;
    collection.disabled = none;
    setBusy(false, none ? "This file has no variable collections. Create the S-System variables, or add your own." : "");
  }
  if (message.type === "report") {
    renderReport(message.report);
    const { checked, failed, skipped } = message.report;
    setBusy(
      false,
      `${failed === 0 ? "All pairs pass" : `${failed} of ${checked} checks fail`} at ${message.report.level}.` +
        (skipped ? ` ${skipped} skipped.` : ""),
    );
  }
  if (message.type === "error") setBusy(false, message.message, true);
};

function setBusy(busy: boolean, text: string, isError = false) {
  checkButton.disabled = busy || collection.disabled;
  createButton.disabled = busy;
  checkButton.setAttribute("aria-busy", String(busy));
  status.textContent = text;
  status.dataset.tone = isError ? "danger" : "";
}

function renderReport(report: Report) {
  results.replaceChildren(
    ...report.modes.map((mode) => {
      const section = document.createElement("section");
      const table = document.createElement("table");
      const caption = table.createCaption();
      const failing = mode.results.filter((r) => !r.pass).length;
      caption.textContent = `${mode.mode}: ${failing === 0 ? "all pass" : `${failing} fail`}`;
      table.createTHead().innerHTML = '<tr><th scope="col">Pair</th><th scope="col">Ratio</th><th scope="col">Result</th></tr>';
      const body = table.createTBody();
      // Failures first: they are what the person opened the plugin for.
      for (const r of [...mode.results].sort((a, b) => Number(a.pass) - Number(b.pass))) {
        const row = body.insertRow();
        const name = document.createElement("th");
        name.scope = "row";
        name.innerHTML = `<span class="swatch" style="background:${r.bgHex};color:${r.fgHex}" aria-hidden="true">Aa</span> `;
        name.append(r.name);
        row.append(name);
        row.insertCell().textContent = `${r.ratio.toFixed(2)} : 1 (min ${r.minimum})`;
        const result = row.insertCell();
        result.textContent = r.pass ? "✓ Pass" : "✕ Fail";
        result.dataset.tone = r.pass ? "success" : "danger";
      }
      section.append(table);
      if (mode.skipped.length > 0) {
        const details = document.createElement("details");
        const summary = document.createElement("summary");
        summary.textContent = `${mode.skipped.length} skipped in ${mode.mode}`;
        const list = document.createElement("ul");
        for (const s of mode.skipped) {
          const item = document.createElement("li");
          item.textContent = `${s.pair}: ${s.reason}`;
          list.append(item);
        }
        details.append(summary, list);
        section.append(details);
      }
      return section;
    }),
  );
}

send({ type: "init" });
