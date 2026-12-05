import { useEffect, useRef, useState } from "react";
import {
  Button,
  Citation,
  ConfidenceIndicator,
  SourceList,
  StreamingResponse,
  type AiState,
  type Source,
} from "@kaykesiquara/s-system";

const QUESTION = "Which supplier should I pick for this week's order?";

const ANSWER =
  "Supplier A is the cheapest at R$ 12,40 per unit, but it delivers in nine days. " +
  "Supplier B costs 8% more and is the only one that delivers this week. " +
  "I recommend Supplier B if the deadline is this week.";

const SOURCES: Source[] = [
  {
    id: "quote-a",
    title: "Quote from Supplier A",
    location: "PDF, page 1",
    excerpt: "R$ 12,40 per unit, delivery in 9 business days.",
  },
  {
    id: "quote-b",
    title: "Quote from Supplier B",
    location: "WhatsApp, 14:02",
    excerpt: "13,40 a unidade, entrego em 2 dias.",
  },
];

export default function ChatScreen() {
  const [text, setText] = useState("");
  const [state, setState] = useState<AiState>("idle");
  const timer = useRef<number | undefined>(undefined);

  const finish = (next: AiState) => {
    window.clearInterval(timer.current);
    setState(next);
  };

  const start = () => {
    window.clearInterval(timer.current);
    setText("");
    setState("streaming");
    let i = 0;
    timer.current = window.setInterval(() => {
      i += 3;
      setText(ANSWER.slice(0, i));
      if (i >= ANSWER.length) finish("done");
    }, 45);
  };

  useEffect(() => {
    start();
    return () => window.clearInterval(timer.current);
  }, []);

  const streaming = state === "streaming";
  const showSources = state === "done" || state === "cancelled";

  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: "var(--ss-space-6, 24px)" }}>
      <h1>Chat</h1>
      <p>
        <strong>You:</strong> {QUESTION}
      </p>

      <StreamingResponse
        text={text}
        state={state}
        footer={
          showSources ? (
            <>
              <p>
                <Citation index={1} source={SOURCES[0]!} />
                <Citation index={2} source={SOURCES[1]!} />
              </p>
              <SourceList sources={SOURCES} aria-label="Sources" />
            </>
          ) : undefined
        }
      />

      {state === "done" && (
        <ConfidenceIndicator level="high" reason="Both figures come from the supplier quotes." />
      )}

      <div style={{ marginTop: "var(--ss-space-4, 16px)" }}>
        {streaming ? (
          <Button onClick={() => finish("cancelled")}>Stop</Button>
        ) : (
          <Button variant="primary" onClick={start}>
            Ask again
          </Button>
        )}
      </div>
    </main>
  );
}
