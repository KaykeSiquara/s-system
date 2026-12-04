import { useState } from "react";
import { ApprovalCard, Button, type Decision } from "../../src";

export default function ApprovalFlow() {
  const [decision, setDecision] = useState<Decision | undefined>();
  return (
    <div className="docs-stack docs-stack--full">
      <ApprovalCard
        title="Send the counter-offer to Bravo Office"
        rationale="Bravo is the only supplier that delivers this week. Asking them to match a lower price first."
        changes={[
          { field: "Unit price", before: "R$ 134,00", after: "R$ 128,00" },
          { field: "Delivery", after: "Friday" },
        ]}
        {...(decision ? { decision } : {})}
        onApprove={() => setDecision({ kind: "approved", by: "you" })}
        onReject={(reason) => setDecision({ kind: "rejected", by: "you", reason })}
      />
      {decision ? (
        <Button size="sm" variant="ghost" onClick={() => setDecision(undefined)}>
          Reset example
        </Button>
      ) : null}
    </div>
  );
}
