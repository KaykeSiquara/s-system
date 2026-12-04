/**
 * Where a streamed text can be cut into something worth announcing.
 *
 * A sentence is complete when its closing punctuation is followed by
 * whitespace. The whitespace matters: while a stream is still arriving,
 * "1." may become "1.5", so a full stop at the very end of the text is not
 * yet a boundary. A blank line is always a boundary, which covers lists,
 * headings and code blocks that have no full stop.
 */
const BOUNDARY = /[.!?…]+["'”’)\]]*(?=\s)|\n{2,}/g;

export interface SentenceCut {
  /** Complete sentences found after `from`, trimmed, never empty. */
  readonly sentences: string[];
  /** Index just after the last boundary. Pass it back as `from` next time. */
  readonly next: number;
}

export function takeCompleteSentences(text: string, from = 0): SentenceCut {
  const sentences: string[] = [];
  let start = from;
  BOUNDARY.lastIndex = from;
  for (let match = BOUNDARY.exec(text); match; match = BOUNDARY.exec(text)) {
    const end = match.index + match[0].length;
    const sentence = text.slice(start, end).trim();
    if (sentence) sentences.push(sentence);
    start = end;
  }
  return { sentences, next: start };
}

/** Whatever follows the last boundary: the unfinished tail of the stream. */
export function remainder(text: string, from: number): string {
  return text.slice(from).trim();
}
