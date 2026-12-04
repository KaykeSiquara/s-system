import type { ComponentType } from "react";

// Each example file is both the live demo and the code shown under it, so the two never diverge.
const modules = import.meta.glob<ComponentType>("../examples/*.tsx", { eager: true, import: "default" });
const sources = import.meta.glob<string>("../examples/*.tsx", { eager: true, import: "default", query: "?raw" });

export interface Example {
  readonly Component: ComponentType;
  readonly code: string;
}

export function getExample(file: string): Example {
  const path = `../examples/${file}.tsx`;
  const Component = modules[path];
  const code = sources[path];
  if (!Component || code === undefined) throw new Error(`Missing example file docs/examples/${file}.tsx`);
  return { Component, code };
}
