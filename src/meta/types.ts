// Component metadata shared by the docs site and the MCP server. No React here:
// the server reads it in Node, and the docs pair each example file with its demo.

/** A string in every language the docs ship. */
export type L = { readonly en: string; readonly pt: string };

export interface PropMeta {
  readonly name: string;
  readonly type: string;
  readonly default?: string;
  readonly description: L;
}

export interface KeyMeta {
  readonly keys: readonly string[];
  readonly action: L;
}

export interface ExampleMeta {
  readonly title: L;
  /** File name in docs/examples, without the extension. */
  readonly file: string;
}

export interface DecisionMeta {
  readonly title: L;
  readonly body: L;
}

export interface ComponentMeta {
  readonly slug: string;
  readonly group: "ai" | "components";
  /** Component names are code, the same in every language. */
  readonly name: string;
  readonly summary: L;
  readonly examples: readonly ExampleMeta[];
  readonly props: readonly PropMeta[];
  readonly keyboard?: readonly KeyMeta[];
  readonly decisions: readonly DecisionMeta[];
}
