import { Tabs } from "../../src";

export default function TabsQuote() {
  return (
    <Tabs
      label="Quote from Bravo Office"
      items={[
        { id: "summary", label: "Summary", content: <p>R$ 5.360,00 for 40 chairs, delivered in 2 days.</p> },
        { id: "items", label: "Items", content: <p>40 × ergonomic chair, R$ 134,00 each.</p> },
        { id: "history", label: "History", content: <p>No changes yet.</p>, disabled: true },
        { id: "source", label: "Source", content: <p>WhatsApp message, received today at 14:02.</p> },
      ]}
    />
  );
}
