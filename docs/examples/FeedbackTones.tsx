import { Alert, Badge } from "../../src";

export default function FeedbackTones() {
  return (
    <div className="docs-stack">
      <div className="docs-row">
        <Badge>Draft</Badge>
        <Badge tone="info">New</Badge>
        <Badge tone="success">Approved</Badge>
        <Badge tone="warning">Waiting for you</Badge>
        <Badge tone="danger">Rejected</Badge>
        <Badge tone="ai">AI draft</Badge>
      </div>
      <Alert tone="info" title="Prices are from last week.">
        Ask suppliers to confirm before approving.
      </Alert>
      <Alert tone="warning" title="Delta Corp's CNPJ could not be checked.">
        The registry did not answer. Try again later.
      </Alert>
      <Alert tone="danger" title="Cadeira Certa did not quote item 3." />
      <Alert tone="ai" title="Written by the agent.">
        Review the figures before sending.
      </Alert>
    </div>
  );
}
