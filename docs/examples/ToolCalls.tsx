import { ToolCallCard } from "../../src";

export default function ToolCalls() {
  return (
    <div className="docs-stack docs-stack--full">
      <ToolCallCard
        title="Checking Bravo Office's CNPJ"
        tool="validate_cnpj"
        status="done"
        summary="Active, registered in 2014."
        input={{ cnpj: "12.345.678/0001-90" }}
        output={{ valid: true, status: "active", opened: "2014-03-11" }}
      />
      <ToolCallCard title="Converting boxes of 10 to units" tool="convert_unit" status="running" />
      <ToolCallCard
        title="Reading Cadeira Certa's quote"
        tool="read_document"
        status="error"
        summary="The PDF is password protected. Ask the supplier for an open copy."
      />
    </div>
  );
}
