import { useEffect, useRef, useState } from "react";
import { Button, StreamingResponse, type AiState } from "../../src";

const ANSWER =
  "Supplier A is the cheapest at R$ 12,40 per unit. Delivery takes nine days. " +
  "Supplier B costs 8% more but delivers in two days. " +
  "Supplier C did not quote item 3, so its total is not comparable. " +
  "I recommend Supplier B if the deadline is this week.";

/** A stand-in for a model: emits the answer a few characters at a time. */
function useFakeStream() {
  const [text, setText] = useState("");
  const [state, setState] = useState<AiState>("idle");
  const timer = useRef<number | undefined>(undefined);
  const stop = (next: AiState) => {
    window.clearInterval(timer.current);
    setState(next);
  };
  const start = () => {
    window.clearInterval(timer.current);
    setText("");
    setState("streaming");
    let i = 0;
    timer.current = window.setInterval(() => {
      i += 3 + Math.floor(Math.random() * 4);
      setText(ANSWER.slice(0, i));
      if (i >= ANSWER.length) stop("done");
    }, 45);
  };
  useEffect(() => () => window.clearInterval(timer.current), []);
  return { text, state, start, stop };
}

export default function StreamingAnnouncements() {
  const { text, state, start, stop } = useFakeStream();
  const [log, setLog] = useState<string[]>([]);
  const streaming = state === "streaming";
  return (
    <div className="docs-stack docs-stack--full">
      <div className="docs-row">
        <Button
          variant="primary"
          loading={streaming}
          onClick={() => {
            setLog([]);
            start();
          }}
        >
          Compare quotes
        </Button>
        <Button disabled={!streaming} onClick={() => stop("cancelled")}>
          Stop
        </Button>
        <Button disabled={!streaming} onClick={() => stop("error")}>
          Simulate a failure
        </Button>
      </div>
      <div className="docs-split">
        <StreamingResponse
          text={text}
          state={state}
          onAnnounce={(message, politeness) => setLog((lines) => [...lines, `${politeness}: ${message}`])}
        />
        <div>
          <p className="docs-log__title">What the screen reader is told</p>
          <ol className="docs-log">
            {log.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
