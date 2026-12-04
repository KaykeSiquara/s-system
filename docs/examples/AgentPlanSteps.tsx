import { useState } from "react";
import { AgentPlan, Button, type PlanStep } from "../../src";

const titles = [
  "Read the 4 quotes",
  "Check each supplier's CNPJ",
  "Normalise units and freight",
  "Compare total cost",
  "Send the counter-offer",
];

export default function AgentPlanSteps() {
  const [done, setDone] = useState(1);
  const [skipped, setSkipped] = useState<string[]>([]);
  const steps: PlanStep[] = titles.map((title, i) => {
    const id = String(i);
    if (skipped.includes(id)) return { id, title, status: "skipped" };
    if (i < done) return { id, title, status: "done" };
    if (i === done) return { id, title, status: i === titles.length - 1 ? "needs-approval" : "running" };
    return { id, title, status: "pending" };
  });
  return (
    <AgentPlan
      title="Buying 40 office chairs"
      steps={steps}
      actions={
        <>
          <Button size="sm" disabled={done >= titles.length - 1} onClick={() => setDone((d) => d + 1)}>
            Next step
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setDone(1);
              setSkipped([]);
            }}
          >
            Restart
          </Button>
        </>
      }
      renderStepActions={(step) =>
        step.status === "pending" ? (
          <Button size="sm" variant="ghost" onClick={() => setSkipped((s) => [...s, step.id])}>
            Skip<span className="ss-visually-hidden"> {step.title}</span>
          </Button>
        ) : null
      }
    />
  );
}
