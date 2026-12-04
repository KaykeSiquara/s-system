import { aiMeta } from "./ai";
import { baseMeta } from "./base";
import type { ComponentMeta } from "./types";

export * from "./types";
export { aiMeta, baseMeta };

export const componentMeta: readonly ComponentMeta[] = [...aiMeta, ...baseMeta];
