import { useState } from "react";
import { Combobox } from "../../src";

const suppliers = ["Acme Móveis", "Bravo Office", "Cadeira Certa", "Delta Corp", "Ergo Brasil"];

export default function ComboboxSupplier() {
  const [chosen, setChosen] = useState<string | null>(null);
  return (
    <div className="docs-stack">
      <Combobox
        label="Preferred supplier"
        description="Type to filter. Arrows move, Enter chooses, Esc closes."
        options={suppliers}
        onSelect={(supplier) => setChosen(supplier)}
      />
      <p aria-live="polite">{chosen ? `Chosen: ${chosen}` : null}</p>
    </div>
  );
}
