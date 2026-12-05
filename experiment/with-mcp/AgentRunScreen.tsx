import { useState, type CSSProperties } from "react";
import {
  AgentPlan,
  ApprovalCard,
  ToolCallCard,
  type Decision,
  type PlanStep,
} from "@kaykesiquara/s-system";

const steps: PlanStep[] = [
  { id: "find", title: "Find the supplier's current price for A4 paper", status: "done" },
  { id: "draft", title: "Draft an order email to Papelaria Central", status: "done" },
  { id: "send", title: "Send the email", status: "needs-approval" },
];

const email = {
  to: "vendas@papelariacentral.example",
  subject: "Order request: 20 boxes of A4 paper",
  body: [
    "Hello,",
    "",
    "We would like to order 20 boxes of A4 paper (500 sheets per ream, 5 reams per box) at your listed price of R$ 189,90 per box.",
    "",
    "Please confirm availability and a delivery date this week.",
    "",
    "Thank you,",
    "Office Purchasing",
  ].join("\n"),
};

const stack: CSSProperties = {
  display: "grid",
  gap: "var(--ss-space-5)",
  maxWidth: "48rem",
  margin: "0 auto",
  padding: "var(--ss-space-5)",
  color: "var(--ss-text)",
  background: "var(--ss-bg)",
};

const emailBox: CSSProperties = {
  margin: 0,
  padding: "var(--ss-space-4)",
  whiteSpace: "pre-wrap",
  font: "inherit",
  color: "var(--ss-text)",
  background: "var(--ss-surface-sunken)",
  border: "1px solid var(--ss-border)",
};

export default function AgentRunScreen() {
  const [decision, setDecision] = useState<Decision | undefined>();

  const planSteps: PlanStep[] = steps.map((s) => {
    if (s.id !== "send" || !decision) return s;
    return { ...s, status: decision.kind === "approved" ? "done" : "skipped" };
  });

  return (
    <main style={stack}>
      <h1 style={{ margin: 0 }}>Buying office supplies</h1>

      <AgentPlan title="Plan" headingLevel={2} steps={planSteps} />

      <section aria-labelledby="lookup-heading" style={{ display: "grid", gap: "var(--ss-space-3)" }}>
        <h2 id="lookup-heading" style={{ margin: 0 }}>
          What the agent checked
        </h2>
        <ToolCallCard
          title="Looking up Papelaria Central's price for A4 paper"
          tool="get_supplier_price"
          status="done"
          summary="R$ 189,90 per box, in stock."
          input={{ supplier: "Papelaria Central", sku: "A4-500-BOX5" }}
          output={{ unitPrice: 189.9, currency: "BRL", unit: "box", inStock: true }}
        />
      </section>

      <section aria-labelledby="email-heading" style={{ display: "grid", gap: "var(--ss-space-3)" }}>
        <h2 id="email-heading" style={{ margin: 0 }}>
          Drafted email
        </h2>
        <p style={{ margin: 0, color: "var(--ss-text-muted)" }}>
          To: {email.to}
          <br />
          Subject: {email.subject}
        </p>
        <pre style={emailBox}>{email.body}</pre>
      </section>

      <ApprovalCard
        title="Send this email to Papelaria Central"
        rationale="The price matches the lookup above. Nothing is sent until you approve."
        changes={[
          { field: "Recipient", after: email.to },
          { field: "Subject", after: email.subject },
          { field: "Order", after: "20 boxes at R$ 189,90" },
        ]}
        {...(decision ? { decision } : {})}
        onApprove={() => setDecision({ kind: "approved", by: "you" })}
        onReject={(reason) => setDecision({ kind: "rejected", by: "you", reason })}
      />
    </main>
  );
}
