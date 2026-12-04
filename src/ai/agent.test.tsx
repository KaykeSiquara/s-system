import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { AgentPlan, type PlanStep } from "./AgentPlan";
import { ApprovalCard, type Decision } from "./ApprovalCard";
import { Citation, SourceList, type Source } from "./Citation";
import { ToolCallCard } from "./ToolCallCard";

const sourceA: Source = {
  id: "quote-a",
  title: "Quote from Supplier A",
  location: "page 2",
  excerpt: "Unit price R$ 12,40, delivery in 9 business days.",
};

describe("Citation", () => {
  it("is a link named after its source and moves focus to it", async () => {
    render(
      <>
        <p>
          Supplier A is the cheapest
          <Citation index={1} source={sourceA} />.
        </p>
        <SourceList sources={[sourceA]} />
      </>,
    );
    const link = screen.getByRole("link", { name: "Source 1: Quote from Supplier A, page 2" });
    expect(link).toHaveAttribute("href", "#ss-source-quote-a");
    await userEvent.click(link);
    expect(screen.getByText("Quote from Supplier A").closest("li")).toHaveFocus();
  });

  it("leaves modified clicks to the browser", async () => {
    render(
      <>
        <Citation index={1} source={sourceA} />
        <SourceList sources={[sourceA]} />
      </>,
    );
    // One session, so the held Control key carries into the click.
    const user = userEvent.setup();
    await user.keyboard("{Control>}");
    await user.click(screen.getByRole("link"));
    await user.keyboard("{/Control}");
    expect(screen.getByText("Quote from Supplier A").closest("li")).not.toHaveFocus();
  });

  it("shows the exact passage as a quotation", () => {
    render(<SourceList sources={[sourceA]} />);
    expect(screen.getByText(sourceA.excerpt!).closest("blockquote")).not.toBeNull();
  });
});

describe("ToolCallCard", () => {
  it("names the call and its status in words", () => {
    render(<ToolCallCard title="Checking the supplier's CNPJ" status="running" />);
    const card = screen.getByRole("article", { name: "Checking the supplier's CNPJ: Running" });
    expect(card).toHaveAttribute("aria-busy", "true");
  });

  it("keeps raw input and output behind a disclosure", async () => {
    render(
      <ToolCallCard
        title="Checking the supplier's CNPJ"
        tool="validate_cnpj"
        status="done"
        summary="Active, registered in 2014."
        input={{ cnpj: "12.345.678/0001-90" }}
        output={{ valid: true, status: "active" }}
      />,
    );
    const details = screen.getByText("Details").closest("details")!;
    expect(details).not.toHaveAttribute("open");
    await userEvent.click(screen.getByText("Details"));
    expect(details).toHaveAttribute("open");
    expect(within(details).getByText(/"valid": true/)).toBeInTheDocument();
  });

  it("marks a failure in words, not only colour", () => {
    render(<ToolCallCard title="Reading the PDF" status="error" summary="The file is password protected." />);
    expect(screen.getByRole("article", { name: "Reading the PDF: Failed" })).toBeInTheDocument();
    expect(screen.getByText("Failed")).toBeInTheDocument();
  });
});

const steps: PlanStep[] = [
  { id: "read", title: "Read the 3 quotes", status: "done", detail: "3 files, 14 items" },
  { id: "normalise", title: "Normalise units and freight", status: "done" },
  { id: "compare", title: "Compare total cost", status: "running" },
  { id: "draft", title: "Draft the reply to the best supplier", status: "pending" },
  { id: "send", title: "Send the reply", status: "pending" },
];

describe("AgentPlan", () => {
  it("marks the current step and says where the agent is", () => {
    render(<AgentPlan title="Buying office chairs" steps={steps} />);
    const current = screen.getByText("Compare total cost").closest("li");
    expect(current).toHaveAttribute("aria-current", "step");
    expect(screen.getByText("Step 3 of 5")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Buying office chairs" })).toBeInTheDocument();
  });

  it("gives every step a status in words", () => {
    render(<AgentPlan title="Plan" steps={steps} />);
    expect(screen.getAllByText("Done")).toHaveLength(2);
    expect(screen.getByText("In progress")).toBeInTheDocument();
    expect(screen.getAllByText("Not started")).toHaveLength(2);
  });

  it("summarises a finished plan", () => {
    render(<AgentPlan title="Plan" steps={steps.map((s) => ({ ...s, status: "done" as const }))} />);
    expect(screen.getByText("5 of 5 steps done")).toBeInTheDocument();
    expect(document.querySelector("[aria-current]")).toBeNull();
  });

  it("renders per-step controls", () => {
    render(
      <AgentPlan
        title="Plan"
        steps={steps}
        renderStepActions={(step) =>
          step.status === "pending" ? <button type="button">Skip {step.title}</button> : null
        }
      />,
    );
    expect(screen.getAllByRole("button", { name: /^Skip/ })).toHaveLength(2);
  });
});

function ApprovalHarness({ onApprove = vi.fn(), onReject = vi.fn() }) {
  const [decision, setDecision] = useState<Decision | undefined>();
  return (
    <>
      <button type="button">Before</button>
      <ApprovalCard
        title="Send the counter-offer to Supplier B"
        rationale="Supplier A is cheaper but cannot deliver this week."
        changes={[
          { field: "Unit price", before: "R$ 13,40", after: "R$ 12,90" },
          { field: "Delivery", after: "Friday" },
        ]}
        {...(decision ? { decision } : {})}
        onApprove={() => {
          onApprove();
          setDecision({ kind: "approved", by: "you" });
        }}
        onReject={(reason) => {
          onReject(reason);
          setDecision({ kind: "rejected", by: "you", reason });
        }}
      />
    </>
  );
}

describe("ApprovalCard", () => {
  it("labels removed and added values for screen readers", () => {
    render(<ApprovalHarness />);
    expect(screen.getByText("R$ 13,40").closest("del")).toHaveTextContent("Removed: R$ 13,40");
    expect(screen.getByText("R$ 12,90").closest("ins")).toHaveTextContent("Added: R$ 12,90");
  });

  it("moves focus to the decision record when the buttons go away", async () => {
    const onApprove = vi.fn();
    render(<ApprovalHarness onApprove={onApprove} />);
    await userEvent.click(screen.getByRole("button", { name: "Approve" }));
    expect(onApprove).toHaveBeenCalledOnce();
    expect(screen.getByText("Approved by you.").closest("p")).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Approve" })).toBeNull();
  });

  it("requires a reason to reject and explains why", async () => {
    const onReject = vi.fn();
    render(<ApprovalHarness onReject={onReject} />);
    await userEvent.click(screen.getByRole("button", { name: "Reject" }));
    const field = screen.getByLabelText("Why are you rejecting this?");
    expect(field).toHaveFocus();

    await userEvent.click(screen.getByRole("button", { name: "Reject with this reason" }));
    expect(onReject).not.toHaveBeenCalled();
    expect(field).toHaveAttribute("aria-invalid", "true");
    expect(field).toHaveAccessibleDescription(
      "The agent reads this and plans again. Write a reason so the agent can correct course.",
    );
    expect(field).toHaveFocus();

    await userEvent.type(field, "Price must stay under R$ 12,50");
    await userEvent.click(screen.getByRole("button", { name: "Reject with this reason" }));
    expect(onReject).toHaveBeenCalledWith("Price must stay under R$ 12,50");
    expect(screen.getByText(/Rejected by you/).closest("p")).toHaveFocus();
  });

  it("returns focus to Reject when the person cancels", async () => {
    render(<ApprovalHarness />);
    await userEvent.click(screen.getByRole("button", { name: "Reject" }));
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByRole("button", { name: "Reject" })).toHaveFocus();
  });
});

describe("axe", () => {
  it("finds no violations in the agent components together", async () => {
    const { container } = render(
      <main>
        <h1>Purchase</h1>
        <AgentPlan title="Buying office chairs" headingLevel={2} steps={steps} />
        <ToolCallCard title="Checking the CNPJ" tool="validate_cnpj" status="done" input={{ cnpj: "x" }} />
        <p>
          Cheapest <Citation index={1} source={sourceA} />
        </p>
        <SourceList sources={[sourceA]} />
        <ApprovalHarness />
      </main>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Reject" }));
    const result = await axe.run(container, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
      rules: { "color-contrast": { enabled: false } },
    });
    expect(result.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
});
