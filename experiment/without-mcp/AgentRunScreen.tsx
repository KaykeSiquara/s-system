import { useState } from "react";
import { Badge, Button, Card } from "@kaykesiquara/s-system";

type StepStatus = "done" | "waiting";

interface Step {
  id: number;
  title: string;
  detail: string;
  status: StepStatus;
}

const steps: Step[] = [
  {
    id: 1,
    title: "Build the shopping list",
    detail: "Collected the office supplies the team requested: A4 paper, pens and toner.",
    status: "done",
  },
  {
    id: 2,
    title: "Look up the supplier price",
    detail: "Queried the supplier catalog for current unit prices.",
    status: "done",
  },
  {
    id: 3,
    title: "Send the order email",
    detail: "Waiting for your approval before the email goes out.",
    status: "waiting",
  },
];

const toolCall = {
  name: "supplier_price_lookup",
  input: {
    supplier: "Papelaria Central",
    items: ["A4 paper 500 sheets", "Blue pens (box of 50)", "Toner HP 85A"],
  },
  result: {
    currency: "BRL",
    prices: [
      { item: "A4 paper 500 sheets", unit: 24.9, quantity: 20 },
      { item: "Blue pens (box of 50)", unit: 39.0, quantity: 4 },
      { item: "Toner HP 85A", unit: 189.0, quantity: 2 },
    ],
    total: 1032.0,
  },
};

const email = {
  to: "sales@papelariacentral.example",
  subject: "Purchase request: office supplies",
  body: `Hello,

We would like to order the following items at the prices quoted in your catalog:

- 20 x A4 paper 500 sheets (R$ 24,90 each)
- 4 x Blue pens, box of 50 (R$ 39,00 each)
- 2 x Toner HP 85A (R$ 189,00 each)

Total: R$ 1.032,00

Please confirm availability and the delivery date.

Best regards,
Purchasing team`,
};

type Decision = "pending" | "approved" | "rejected";

const pre: React.CSSProperties = {
  margin: 0,
  padding: 12,
  borderRadius: 6,
  background: "rgba(127,127,127,0.12)",
  fontFamily: "monospace",
  fontSize: 13,
  overflowX: "auto",
  whiteSpace: "pre-wrap",
};

export default function AgentRunScreen() {
  const [decision, setDecision] = useState<Decision>("pending");

  const shownSteps = steps.map((s) =>
    s.status === "waiting" && decision !== "pending"
      ? {
          ...s,
          detail:
            decision === "approved"
              ? "Approved by you. Ready to send."
              : "Rejected by you. The email will not be sent.",
        }
      : s
  );

  return (
    <main
      style={{
        maxWidth: 760,
        margin: "0 auto",
        padding: 24,
        display: "flex",
        flexDirection: "column",
        gap: 20,
      }}
    >
      <header>
        <h1 style={{ margin: 0 }}>Office supplies purchase</h1>
        <p style={{ margin: "4px 0 0" }}>Agent run, review needed before sending.</p>
      </header>

      <Card>
        <h2 style={{ marginTop: 0 }}>Plan</h2>
        <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 12 }}>
          {shownSteps.map((s) => (
            <li key={s.id} style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
              <div>
                <strong>
                  {s.id}. {s.title}
                </strong>
                <div>{s.detail}</div>
              </div>
              <Badge>
                {s.status === "done"
                  ? "Done"
                  : decision === "pending"
                  ? "Waiting for you"
                  : decision === "approved"
                  ? "Approved"
                  : "Rejected"}
              </Badge>
            </li>
          ))}
        </ol>
      </Card>

      <Card>
        <h2 style={{ marginTop: 0 }}>Tool call</h2>
        <p>
          <strong>Tool:</strong> <code>{toolCall.name}</code>
        </p>
        <h3>Input</h3>
        <pre style={pre}>{JSON.stringify(toolCall.input, null, 2)}</pre>
        <h3>Result</h3>
        <pre style={pre}>{JSON.stringify(toolCall.result, null, 2)}</pre>
      </Card>

      <Card>
        <h2 style={{ marginTop: 0 }}>Drafted email</h2>
        <dl style={{ margin: 0 }}>
          <dt>To</dt>
          <dd style={{ margin: "0 0 8px" }}>{email.to}</dd>
          <dt>Subject</dt>
          <dd style={{ margin: "0 0 8px" }}>{email.subject}</dd>
        </dl>
        <pre style={{ ...pre, fontFamily: "inherit", fontSize: 14 }}>{email.body}</pre>

        <div style={{ display: "flex", gap: 12, marginTop: 16, alignItems: "center" }} role="group" aria-label="Email decision">
          <Button onClick={() => setDecision("approved")} disabled={decision !== "pending"}>
            Approve and send
          </Button>
          <Button variant="secondary" onClick={() => setDecision("rejected")} disabled={decision !== "pending"}>
            Reject
          </Button>
          {decision !== "pending" && (
            <span role="status">
              {decision === "approved" ? "Email approved." : "Email rejected."}
            </span>
          )}
        </div>
      </Card>
    </main>
  );
}
