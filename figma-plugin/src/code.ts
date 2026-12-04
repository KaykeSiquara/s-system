// Runs in Figma's plugin sandbox. It reads and writes variables and talks to
// the UI; every decision about contrast is in core.ts.

import type { Level } from "@kaykesiquara/contrast-gate";
import { themes } from "../../src/tokens/tokens";
import {
  checkCollection,
  parsePairs,
  systemColours,
  type CollectionSnapshot,
  type Snapshot,
  type VariableSnapshot,
  type VariableValue,
} from "./core";

export type UiMessage =
  | { type: "init" }
  | { type: "check"; collectionId: string; pairs: string; level: Level }
  | { type: "create" };

const SYSTEM_COLLECTION = "S-System";

figma.showUI(__html__, { width: 440, height: 620, themeColors: true, title: "S-System contrast gate" });

figma.ui.onmessage = async (message: UiMessage) => {
  try {
    if (message.type === "init") await sendCollections();
    if (message.type === "check") {
      const pairs = parsePairs(message.pairs);
      const snapshot = await takeSnapshot(message.collectionId);
      const report = checkCollection(snapshot, message.collectionId, pairs, message.level);
      figma.ui.postMessage({ type: "report", report });
    }
    if (message.type === "create") {
      const id = await createSystemVariables();
      await sendCollections(id);
      figma.notify("Created the S-System colour variables with Light and Dark modes.");
    }
  } catch (error) {
    figma.ui.postMessage({ type: "error", message: (error as Error).message });
  }
};

async function sendCollections(selectedId?: string) {
  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  figma.ui.postMessage({
    type: "collections",
    selectedId,
    collections: collections.map((c) => ({ id: c.id, name: c.name, modes: c.modes.map((m) => m.name) })),
  });
}

/** Copies the collection's colour variables, and every variable their aliases reach, into plain data. */
async function takeSnapshot(collectionId: string): Promise<Snapshot> {
  const root = await figma.variables.getVariableCollectionByIdAsync(collectionId);
  if (!root) throw new Error("That collection is gone. Pick another one.");

  const collections = new Map<string, CollectionSnapshot>();
  const variables = new Map<string, VariableSnapshot>();
  const queue = [...root.variableIds];

  while (queue.length > 0) {
    const id = queue.shift();
    if (!id || variables.has(id)) continue;
    const variable = await figma.variables.getVariableByIdAsync(id);
    if (!variable || variable.resolvedType !== "COLOR") continue;

    if (!collections.has(variable.variableCollectionId)) {
      const collection = await figma.variables.getVariableCollectionByIdAsync(variable.variableCollectionId);
      if (collection) {
        collections.set(collection.id, {
          id: collection.id,
          name: collection.name,
          defaultModeId: collection.defaultModeId,
          modes: collection.modes.map((m) => ({ modeId: m.modeId, name: m.name })),
        });
      }
    }

    const valuesByMode: Record<string, VariableValue> = {};
    for (const [modeId, value] of Object.entries(variable.valuesByMode)) {
      if (typeof value === "object" && value !== null && "type" in value && value.type === "VARIABLE_ALIAS") {
        valuesByMode[modeId] = { alias: value.id };
        queue.push(value.id);
      } else if (typeof value === "object" && value !== null && "r" in value) {
        valuesByMode[modeId] = { r: value.r, g: value.g, b: value.b, a: "a" in value ? value.a : 1 };
      }
    }
    variables.set(id, { id, name: variable.name, collectionId: variable.variableCollectionId, valuesByMode });
  }

  return { collections: [...collections.values()], variables: [...variables.values()] };
}

async function createSystemVariables(): Promise<string> {
  const existing = await figma.variables.getLocalVariableCollectionsAsync();
  if (existing.some((c) => c.name === SYSTEM_COLLECTION)) {
    throw new Error(`This file already has a collection named "${SYSTEM_COLLECTION}". Rename or delete it first.`);
  }
  const collection = figma.variables.createVariableCollection(SYSTEM_COLLECTION);
  const light = collection.modes[0]?.modeId;
  if (!light) throw new Error("Figma created the collection without a mode.");
  collection.renameMode(light, "Light");
  const dark = collection.addMode("Dark");
  const modeIds: Record<string, string> = { light, dark };

  for (const colour of systemColours(themes)) {
    const variable = figma.variables.createVariable(colour.name, collection, "COLOR");
    variable.scopes = colour.name.includes("text") || colour.name.endsWith("on-accent") ? ["TEXT_FILL"] : ["ALL_FILLS", "STROKE_COLOR"];
    for (const [theme, rgb] of Object.entries(colour.values)) {
      const modeId = modeIds[theme];
      if (modeId) variable.setValueForMode(modeId, { r: rgb.r, g: rgb.g, b: rgb.b, a: 1 });
    }
  }
  return collection.id;
}
