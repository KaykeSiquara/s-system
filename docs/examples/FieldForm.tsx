import { useState } from "react";
import { Checkbox, Field, Select, TextArea, TextInput } from "../../src";

export default function FieldForm() {
  const [quantity, setQuantity] = useState("0");
  const error = /^\d+$/.test(quantity) && Number(quantity) > 0 ? undefined : "Enter a whole number above zero.";
  return (
    <div className="docs-stack">
      <Field label="Item" description="What the company needs to buy." required>
        <TextInput defaultValue="Office chair, ergonomic" />
      </Field>
      <Field label="Quantity" required {...(error ? { error } : {})}>
        <TextInput inputMode="numeric" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
      </Field>
      <Field label="Unit">
        <Select defaultValue="unit">
          <option value="unit">Unit</option>
          <option value="box">Box of 10</option>
        </Select>
      </Field>
      <Field label="Notes for suppliers" description="Optional.">
        <TextArea placeholder="Delivery to the 3rd floor, no lift." />
      </Field>
      <Checkbox label="Include freight" description="Adds each supplier's shipping cost to the total." defaultChecked />
    </div>
  );
}
