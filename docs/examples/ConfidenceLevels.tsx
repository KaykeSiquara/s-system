import { ConfidenceIndicator } from "../../src";

export default function ConfidenceLevels() {
  return (
    <div className="docs-stack">
      <ConfidenceIndicator level="high" reason="Read from a typed PDF." />
      <ConfidenceIndicator level="medium" reason="Unit inferred from the item description." />
      <ConfidenceIndicator level="low" reason="Total read from a blurred photo." />
    </div>
  );
}
