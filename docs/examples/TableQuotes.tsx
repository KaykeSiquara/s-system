import { useState } from "react";
import { Badge, Checkbox, Table, type Column, type TableSort } from "../../src";

interface Quote {
  id: string;
  supplier: string;
  total: number;
  days: number;
  status: "complete" | "check" | "missing";
}

const quotes: Quote[] = [
  { id: "a", supplier: "Acme Móveis", total: 4960, days: 9, status: "complete" },
  { id: "b", supplier: "Bravo Office", total: 5360, days: 2, status: "complete" },
  { id: "c", supplier: "Cadeira Certa", total: 4710, days: 5, status: "missing" },
  { id: "d", supplier: "Delta Corp", total: 5120, days: 4, status: "check" },
];

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

const columns: Column<Quote>[] = [
  { key: "supplier", header: "Supplier", primary: true },
  { key: "total", header: "Total", align: "end", sortable: true, cell: (q) => brl.format(q.total) },
  { key: "days", header: "Delivery", align: "end", sortable: true, cell: (q) => `${q.days} days` },
  {
    key: "status",
    header: "Status",
    cell: (q) =>
      q.status === "complete" ? (
        <Badge tone="success">Complete</Badge>
      ) : q.status === "check" ? (
        <Badge tone="warning">Check CNPJ</Badge>
      ) : (
        <Badge tone="danger">Item 3 missing</Badge>
      ),
  },
];

export default function TableQuotes() {
  const [sort, setSort] = useState<TableSort>({ key: "total", direction: "ascending" });
  const [narrow, setNarrow] = useState(false);
  const rows = [...quotes].sort((a, b) => {
    const key = sort.key as "total" | "days";
    return sort.direction === "ascending" ? a[key] - b[key] : b[key] - a[key];
  });
  return (
    <div className="docs-stack docs-stack--full">
      <Checkbox
        label="Narrow container"
        description="The table answers its container's width, not the window's."
        checked={narrow}
        onChange={(e) => setNarrow(e.target.checked)}
      />
      <div style={{ maxWidth: narrow ? "22rem" : undefined }}>
        <Table
          caption="Quotes for 40 office chairs"
          columns={columns}
          rows={rows}
          rowKey={(q) => q.id}
          sort={sort}
          onSortChange={setSort}
        />
      </div>
    </div>
  );
}
