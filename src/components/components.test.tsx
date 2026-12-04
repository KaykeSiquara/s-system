import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { ConfidenceIndicator } from "../ai/ConfidenceIndicator";
import { StreamingResponse } from "../ai/stream/StreamingResponse";
import { Button } from "./Button";

describe("Button", () => {
  it("is a real button of type button by default", () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole("button", { name: "Save" })).toHaveAttribute("type", "button");
  });

  it("keeps its label, stays focusable and ignores clicks while loading", async () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Send to supplier
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Send to supplier" });
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).not.toBeDisabled();

    await userEvent.tab();
    expect(button).toHaveFocus();
    await userEvent.click(button);
    await userEvent.keyboard("{Enter}");
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe("ConfidenceIndicator", () => {
  it("states the level in words and hides the decorative marks", () => {
    const { container } = render(<ConfidenceIndicator level="low" reason="Total read from a blurred photo." />);
    expect(screen.getByText("Low confidence, check this")).toBeInTheDocument();
    expect(screen.getByText("Total read from a blurred photo.")).toBeInTheDocument();
    expect(container.querySelector(".ss-confidence__marks")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelectorAll("[data-filled]")).toHaveLength(1);
  });

  it("accepts translated labels", () => {
    render(<ConfidenceIndicator level="high" labels={{ high: "Confiança alta" }} />);
    expect(screen.getByText("Confiança alta")).toBeInTheDocument();
  });
});

describe("axe", () => {
  it("finds no violations in the components together", async () => {
    const { container } = render(
      <main>
        <h1>Quote comparison</h1>
        <Button variant="primary">Approve</Button>
        <Button loading>Sending</Button>
        <Button variant="danger">Discard</Button>
        <ConfidenceIndicator level="medium" />
        <StreamingResponse text="Supplier B delivers in two days." state="streaming" />
      </main>,
    );
    const result = await axe.run(container, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
      rules: { "color-contrast": { enabled: false } }, // jsdom has no layout; contrast is gated on the tokens
    });
    expect(result.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
});
