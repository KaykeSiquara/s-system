import { useState } from "react";
import { Button } from "../../src";

export default function ButtonVariants() {
  const [saving, setSaving] = useState(false);
  return (
    <div className="docs-row">
      <Button
        variant="primary"
        loading={saving}
        onClick={() => {
          setSaving(true);
          setTimeout(() => setSaving(false), 1500);
        }}
      >
        Approve purchase
      </Button>
      <Button>Edit quote</Button>
      <Button variant="ghost">Cancel</Button>
      <Button variant="danger">Delete request</Button>
      <Button size="sm">Small</Button>
      <Button size="lg">Large</Button>
    </div>
  );
}
