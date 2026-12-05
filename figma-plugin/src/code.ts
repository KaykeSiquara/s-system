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
      const { id, split } = await createSystemVariables();
      await sendCollections(id);
      figma.notify(
        split
          ? "This Figma plan allows one mode per collection, so the colours are in two collections: S-System Light and S-System Dark."
          : "Created the S-System colour variables with Light and Dark modes.",
      );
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

/**
 * Creates S-System's colours as one collection with Light and Dark modes. On a
 * Figma plan that allows a single mode per collection, it makes two collections
 * instead, "S-System Light" and "S-System Dark". Nothing half-made is left behind.
 */
async function createSystemVariables(): Promise<{ id: string; split: boolean }> {
  const names = [SYSTEM_COLLECTION, `${SYSTEM_COLLECTION} Light`, `${SYSTEM_COLLECTION} Dark`];
  for (const c of await figma.variables.getLocalVariableCollectionsAsync()) {
    if (!names.includes(c.name)) continue;
    // An empty one is what an interrupted attempt leaves; it is safe to replace.
    if (c.variableIds.length === 0) c.remove();
    else throw new Error(`This file already has a collection named "${c.name}". Rename or delete it first.`);
  }

  const collection = figma.variables.createVariableCollection(SYSTEM_COLLECTION);
  let dark: string;
  let light: string;
  try {
    light = firstMode(collection, "Light");
    dark = collection.addMode("Dark");
  } catch {
    // Most often the plan's one-mode limit.
    collection.remove();
    return { id: createSingleModeCollections(), split: true };
  }
  try {
    fill(collection, { light, dark });
  } catch (error) {
    collection.remove();
    throw error;
  }
  return { id: collection.id, split: false };
}

/** One collection per theme, for plans that allow a single mode. Returns the Light one. */
function createSingleModeCollections(): string {
  const made: VariableCollection[] = [];
  try {
    for (const [theme, label] of [["light", "Light"], ["dark", "Dark"]] as const) {
      const collection = figma.variables.createVariableCollection(`${SYSTEM_COLLECTION} ${label}`);
      made.push(collection);
      fill(collection, { [theme]: firstMode(collection, label) });
    }
    return made[0]!.id;
  } catch (error) {
    for (const c of made) c.remove();
    throw error;
  }
}

function firstMode(collection: VariableCollection, name: string): string {
  const modeId = collection.modes[0]?.modeId;
  if (!modeId) throw new Error("Figma created the collection without a mode.");
  collection.renameMode(modeId, name);
  return modeId;
}

function fill(collection: VariableCollection, modeIds: Record<string, string>) {
  for (const colour of systemColours(themes)) {
    const variable = figma.variables.createVariable(colour.name, collection, "COLOR");
    variable.scopes = colour.name.includes("text") || colour.name.endsWith("on-accent") ? ["TEXT_FILL"] : ["ALL_FILLS", "STROKE_COLOR"];
    for (const [theme, rgb] of Object.entries(colour.values)) {
      const modeId = modeIds[theme];
      if (modeId) variable.setValueForMode(modeId, { r: rgb.r, g: rgb.g, b: rgb.b, a: 1 });
    }
  }
}
