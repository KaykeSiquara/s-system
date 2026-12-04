import { Citation, SourceList, type Source } from "../../src";

const sources: Source[] = [
  {
    id: "quote-a",
    title: "Quote from Supplier A",
    location: "PDF, page 1",
    excerpt: "R$ 12,40 per unit, delivery in 9 business days.",
  },
  {
    id: "quote-b",
    title: "Quote from Supplier B",
    location: "WhatsApp, 14:02",
    excerpt: "13,40 a unidade, entrego em 2 dias.",
  },
];

export default function CitationSources() {
  return (
    <div className="docs-stack docs-stack--full">
      <p>
        Supplier A is the cheapest
        <Citation index={1} source={sources[0]!} />, but Supplier B is the only one that delivers this week
        <Citation index={2} source={sources[1]!} />.
      </p>
      <SourceList sources={sources} aria-label="Sources" />
    </div>
  );
}
