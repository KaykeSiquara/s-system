import type { ComponentType } from "react";
import { componentMeta, type ComponentMeta, type L } from "../../src/meta";
import { Agents } from "./Agents";
import { AiStates, Color, Introduction } from "./Foundations";

export type Group = "foundations" | "ai" | "components";

export type PageDef =
  | { readonly slug: string; readonly group: "foundations"; readonly title: L; readonly Component: ComponentType }
  | { readonly slug: string; readonly group: "ai" | "components"; readonly title: L; readonly doc: ComponentMeta };

const same = (name: string): L => ({ en: name, pt: name });

export const pages: readonly PageDef[] = [
  { slug: "introduction", group: "foundations", title: { en: "Introduction", pt: "Introdução" }, Component: Introduction },
  { slug: "color", group: "foundations", title: { en: "Color", pt: "Cor" }, Component: Color },
  { slug: "ai-states", group: "foundations", title: { en: "AI states", pt: "Estados de IA" }, Component: AiStates },
  { slug: "agents", group: "foundations", title: { en: "For coding agents", pt: "Para agentes de código" }, Component: Agents },
  ...componentMeta.map((doc) => ({ slug: doc.slug, group: doc.group, title: same(doc.name), doc })),
];

export const findPage = (slug: string) => pages.find((page) => page.slug === slug);
