import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Button } from "./Button";
import { Combobox } from "./Combobox";
import { Dialog } from "./Dialog";
import { Alert, Badge } from "./Feedback";
import { Checkbox, Field, Select, TextArea, TextInput } from "./Field";
import { Table, type Column, type TableSort } from "./Table";
import { Tabs } from "./Tabs";
import { ToastProvider, useToast } from "./Toast";

describe("Field", () => {
  it("labels the control and wires help and error to it", () => {
    render(
      <Field label="Unit price" description="Use a comma for cents." error="Enter a number." required>
        <TextInput inputMode="decimal" />
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "Unit price" });
    expect(input).toBeRequired();
    expect(input).toHaveAttribute("aria-invalid", "true");
    // The "!" symbol is aria-hidden: the word carries the error.
    expect(input).toHaveAccessibleDescription("Use a comma for cents. Enter a number.");
  });

  it("keeps a control's own describedby alongside the field's", () => {
    render(
      <>
        <p id="extra">Extra note</p>
        <Field label="Notes" description="Optional.">
          <TextArea aria-describedby="extra" />
        </Field>
      </>,
    );
    expect(screen.getByRole("textbox", { name: "Notes" })).toHaveAccessibleDescription("Optional. Extra note");
  });

  it("uses a native select", async () => {
    render(
      <Field label="Unit">
        <Select defaultValue="box">
          <option value="unit">Unit</option>
          <option value="box">Box of 10</option>
        </Select>
      </Field>,
    );
    const select = screen.getByRole("combobox", { name: "Unit" });
    expect(select.tagName).toBe("SELECT");
    await userEvent.selectOptions(select, "unit");
    expect(select).toHaveValue("unit");
  });

  it("works without a Field around it", () => {
    render(<TextInput aria-label="Search" />);
    expect(screen.getByRole("textbox", { name: "Search" })).not.toHaveAttribute("aria-invalid");
  });
});

describe("Checkbox", () => {
  it("is a native checkbox named by its label, toggled by Space", async () => {
    render(<Checkbox label="Include freight" description="Adds each supplier's shipping cost." />);
    const box = screen.getByRole("checkbox", { name: "Include freight" });
    expect(box).toHaveAccessibleDescription("Adds each supplier's shipping cost.");
    box.focus();
    await userEvent.keyboard(" ");
    expect(box).toBeChecked();
  });
});

function DialogHarness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Delete quote</Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Delete this quote?"
        description="The agent will stop using it in the comparison."
        actions={
          <>
            <Button variant="danger" onClick={() => setOpen(false)}>
              Delete
            </Button>
            <Button onClick={() => setOpen(false)}>Keep</Button>
          </>
        }
      />
    </>
  );
}

describe("Dialog", () => {
  it("is a named modal that traps focus and returns it on Escape", async () => {
    render(<DialogHarness />);
    const trigger = screen.getByRole("button", { name: "Delete quote" });
    await userEvent.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Delete this quote?" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleDescription("The agent will stop using it in the comparison.");
    expect(dialog).toContainElement(document.activeElement as HTMLElement);

    for (let i = 0; i < 5; i++) {
      await userEvent.tab();
      expect(dialog).toContainElement(document.activeElement as HTMLElement);
    }
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it("starts on the last action, the safe one", async () => {
    render(<DialogHarness />);
    await userEvent.click(screen.getByRole("button", { name: "Delete quote" }));
    expect(screen.getByRole("button", { name: "Keep" })).toHaveFocus();
  });

  it("keeps focus where it is when the parent re-renders", async () => {
    function Rename() {
      const [name, setName] = useState("");
      return (
        <Dialog open onClose={() => undefined} title="Rename" actions={<Button>Save</Button>}>
          <Field label="Name">
            <TextInput value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
        </Dialog>
      );
    }
    render(<Rename />);
    const input = screen.getByRole("textbox", { name: "Name" });
    await userEvent.click(input);
    await userEvent.keyboard("Chairs");
    expect(input).toHaveValue("Chairs");
    expect(input).toHaveFocus();
  });

  it("has a named close button", async () => {
    render(<DialogHarness />);
    await userEvent.click(screen.getByRole("button", { name: "Delete quote" }));
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("Combobox", () => {
  it("filters and keeps focus in the input", async () => {
    const onSelect = vi.fn();
    render(<Combobox label="Supplier" options={["Acme Móveis", "Bravo Office", "Cadeira Certa"]} onSelect={onSelect} />);
    const input = screen.getByRole("combobox", { name: "Supplier" });
    await userEvent.type(input, "br");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(onSelect).toHaveBeenCalledWith("Bravo Office", 0);
    expect(input).toHaveFocus();
  });
});

describe("Tabs", () => {
  const items = [
    { id: "summary", label: "Summary", content: <p>3 quotes compared.</p> },
    { id: "items", label: "Items", content: <p>14 items.</p> },
    { id: "history", label: "History", content: <p>Nothing yet.</p>, disabled: true },
    { id: "sources", label: "Sources", content: <p>3 files.</p> },
  ];

  it("moves and selects with arrows, skipping disabled tabs, with one tab stop", async () => {
    render(<Tabs label="Quote" items={items} />);
    const summary = screen.getByRole("tab", { name: "Summary" });
    expect(summary).toHaveAttribute("aria-selected", "true");
    expect(screen.getAllByRole("tab").filter((t) => t.tabIndex === 0)).toHaveLength(1);

    summary.focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    const sources = screen.getByRole("tab", { name: "Sources" });
    expect(sources).toHaveFocus();
    expect(sources).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel", { name: "Sources" })).toHaveTextContent("3 files.");

    await userEvent.keyboard("{ArrowRight}");
    expect(summary).toHaveFocus();
    await userEvent.keyboard("{End}");
    expect(sources).toHaveFocus();
    await userEvent.keyboard("{Home}");
    expect(summary).toHaveFocus();
  });

  it("puts the panel next in the tab order", async () => {
    render(<Tabs label="Quote" items={items} />);
    screen.getByRole("tab", { name: "Summary" }).focus();
    await userEvent.tab();
    expect(screen.getByRole("tabpanel", { name: "Summary" })).toHaveFocus();
  });
});

interface Quote {
  id: string;
  supplier: string;
  total: number;
  days: number;
}

const quotes: Quote[] = [
  { id: "a", supplier: "Acme Móveis", total: 496, days: 9 },
  { id: "b", supplier: "Bravo Office", total: 536, days: 2 },
];

const columns: Column<Quote>[] = [
  { key: "supplier", header: "Supplier", primary: true },
  { key: "total", header: "Total", align: "end", sortable: true, cell: (q) => `R$ ${q.total}` },
  { key: "days", header: "Delivery (days)", align: "end", sortable: true },
];

function SortableTable() {
  const [sort, setSort] = useState<TableSort>({ key: "total", direction: "ascending" });
  const rows = [...quotes].sort((a, b) => {
    const k = sort.key as "total" | "days";
    return sort.direction === "ascending" ? a[k] - b[k] : b[k] - a[k];
  });
  return <Table caption="Quotes" columns={columns} rows={rows} rowKey={(q) => q.id} sort={sort} onSortChange={setSort} />;
}

describe("Table", () => {
  it("is a captioned table with explicit roles", () => {
    render(<SortableTable />);
    const table = screen.getByRole("table", { name: "Quotes" });
    expect(within(table).getAllByRole("row")).toHaveLength(3);
    expect(within(table).getAllByRole("columnheader")).toHaveLength(3);
  });

  it("states the sort on the header and changes it with a button", async () => {
    render(<SortableTable />);
    const total = screen.getByRole("columnheader", { name: /Total/ });
    expect(total).toHaveAttribute("aria-sort", "ascending");
    expect(screen.getByRole("columnheader", { name: /Delivery/ })).toHaveAttribute("aria-sort", "none");
    expect(screen.getByRole("columnheader", { name: "Supplier" })).not.toHaveAttribute("aria-sort");

    await userEvent.click(within(total).getByRole("button"));
    expect(total).toHaveAttribute("aria-sort", "descending");
    expect(screen.getAllByRole("row")[1]).toHaveTextContent("Bravo Office");
  });

  it("offers a sort picker for the card layout, in sync with the headers", async () => {
    render(<SortableTable />);
    const picker = screen.getByRole("combobox", { name: "Sort by" });
    expect(picker).toHaveValue("total:ascending");
    await userEvent.selectOptions(picker, "Delivery (days), lowest first");
    expect(screen.getByRole("columnheader", { name: /Delivery/ })).toHaveAttribute("aria-sort", "ascending");
    expect(screen.getAllByRole("row")[1]).toHaveTextContent("Bravo Office");
  });

  it("hides the card-layout labels from assistive technology", () => {
    render(<SortableTable />);
    const cell = screen.getByText("R$ 496").closest("td")!;
    expect(cell.querySelector(".ss-table__label")).toHaveAttribute("aria-hidden", "true");
  });

  it("shows an empty state across all columns", () => {
    render(<Table caption="Quotes" columns={columns} rows={[]} rowKey={(q) => q.id} empty="No quotes yet." />);
    expect(screen.getByRole("cell", { name: "No quotes yet." })).toHaveAttribute("colspan", "3");
  });
});

describe("Badge and Alert", () => {
  it("carries the tone in a symbol and a word", () => {
    const { container } = render(<Badge tone="ai">AI draft</Badge>);
    expect(screen.getByText("AI draft")).toBeInTheDocument();
    expect(container.querySelector(".ss-badge__symbol")).toHaveAttribute("aria-hidden", "true");
  });

  it("is only live when asked to be", () => {
    const { rerender } = render(<Alert title="Prices are from last week." />);
    expect(screen.queryByRole("status")).toBeNull();
    rerender(<Alert tone="danger" live title="The quote could not be saved." />);
    expect(screen.getByRole("alert")).toHaveTextContent("The quote could not be saved.");
  });
});

function ToastButtons() {
  const toast = useToast();
  return (
    <>
      <Button onClick={() => toast.show({ message: "Quote saved." })}>Save</Button>
      <Button onClick={() => toast.show({ tone: "danger", message: "Could not reach the server." })}>Fail</Button>
      <Button
        onClick={() => toast.show({ message: "Quote removed.", action: { label: "Undo", onAction: () => undefined } })}
      >
        Remove
      </Button>
    </>
  );
}

describe("Toast", () => {
  beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
  afterEach(() => vi.useRealTimers());

  const setup = () => {
    render(
      <ToastProvider>
        <ToastButtons />
      </ToastProvider>,
    );
    return userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
  };

  it("announces through a live region that exists before the message", async () => {
    const user = setup();
    const region = screen.getByRole("status");
    expect(region).toHaveTextContent(/^$/);
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(region).toHaveTextContent("Quote saved.");
  });

  it("leaves after its duration, but not while the pointer is over it", async () => {
    const user = setup();
    await user.click(screen.getByRole("button", { name: "Save" }));
    await user.hover(screen.getByText("Quote saved."));
    act(() => vi.advanceTimersByTime(10_000));
    expect(screen.getByText("Quote saved.")).toBeInTheDocument();
    await user.unhover(screen.getByText("Quote saved."));
    act(() => vi.advanceTimersByTime(10_000));
    expect(screen.queryByText("Quote saved.")).toBeNull();
  });

  it("never times out an error or a toast with an action", async () => {
    const user = setup();
    await user.click(screen.getByRole("button", { name: "Fail" }));
    await user.click(screen.getByRole("button", { name: "Remove" }));
    act(() => vi.advanceTimersByTime(60_000));
    expect(screen.getByText("Could not reach the server.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Undo" })).toBeInTheDocument();
    await user.click(screen.getAllByRole("button", { name: "Dismiss" })[0]!);
    expect(screen.queryByText("Could not reach the server.")).toBeNull();
  });
});

describe("axe", () => {
  it("finds no violations in the base components together", async () => {
    vi.useRealTimers();
    const { container } = render(
      <ToastProvider>
        <main>
          <h1>New purchase</h1>
          <Field label="Item" description="What you are buying." error="Required." required>
            <TextInput />
          </Field>
          <Field label="Unit">
            <Select>
              <option>Unit</option>
            </Select>
          </Field>
          <Checkbox label="Include freight" />
          <Combobox label="Supplier" options={["Acme", "Bravo"]} />
          <Tabs label="Quote" items={[{ id: "a", label: "A", content: "Panel" }, { id: "b", label: "B", content: "Panel" }]} />
          <SortableTable />
          <Badge tone="warning">Waiting for you</Badge>
          <Alert tone="info" title="Prices are from last week." />
        </main>
      </ToastProvider>,
    );
    const result = await axe.run(container, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
      rules: { "color-contrast": { enabled: false } },
    });
    expect(result.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
});
