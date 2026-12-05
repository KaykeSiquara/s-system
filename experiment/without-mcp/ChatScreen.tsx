import { useCallback, useEffect, useRef, useState } from "react";
import { Button, Card, Badge, Progress, Stack, Text } from "@kaykesiquara/s-system";

const QUESTION = "Why is the sky blue?";

const ANSWER =
  "The sky looks blue because of Rayleigh scattering. Sunlight contains all colors, " +
  "but shorter wavelengths such as blue are scattered by air molecules far more than " +
  "longer wavelengths such as red. This scattered blue light reaches your eyes from " +
  "every direction, so the sky appears blue during the day.";

const SOURCES = [
  { id: 1, title: "Rayleigh scattering", url: "https://en.wikipedia.org/wiki/Rayleigh_scattering" },
  { id: 2, title: "Why is the sky blue?", url: "https://spaceplace.nasa.gov/blue-sky/" },
];

const CONFIDENCE = 0.87;

export default function ChatScreen() {
  const [text, setText] = useState("");
  const [streaming, setStreaming] = useState(true);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const clear = useCallback(() => {
    if (timer.current) {
      clearInterval(timer.current);
      timer.current = null;
    }
  }, []);

  useEffect(() => {
    let i = 0;
    timer.current = setInterval(() => {
      i += 2;
      setText(ANSWER.slice(0, i));
      if (i >= ANSWER.length) {
        clear();
        setStreaming(false);
      }
    }, 40);
    return clear;
  }, [clear]);

  const stop = () => {
    clear();
    setStreaming(false);
  };

  const percent = Math.round(CONFIDENCE * 100);

  return (
    <Stack gap="md" style={{ maxWidth: 720, margin: "0 auto", padding: 24 }}>
      <Card>
        <Text weight="bold">You</Text>
        <Text>{QUESTION}</Text>
      </Card>

      <Card aria-live="polite">
        <Text weight="bold">Assistant</Text>
        <Text>
          {text}
          {streaming && <span aria-hidden="true">▍</span>}
        </Text>
        {streaming && (
          <Button variant="secondary" onClick={stop}>
            Stop
          </Button>
        )}
      </Card>

      <Card>
        <Text weight="bold">Sources</Text>
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          {SOURCES.map((s) => (
            <li key={s.id}>
              <a href={s.url} target="_blank" rel="noreferrer">
                [{s.id}] {s.title}
              </a>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <Stack gap="sm">
          <Text weight="bold">
            Confidence <Badge>{percent}%</Badge>
          </Text>
          <Progress value={percent} max={100} aria-label="Model confidence" />
        </Stack>
      </Card>
    </Stack>
  );
}
