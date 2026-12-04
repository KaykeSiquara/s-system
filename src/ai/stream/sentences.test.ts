import { describe, expect, it } from "vitest";
import { remainder, takeCompleteSentences } from "./sentences";

describe("takeCompleteSentences", () => {
  it("cuts at punctuation followed by whitespace", () => {
    const cut = takeCompleteSentences("First one. Second one! Third");
    expect(cut.sentences).toEqual(["First one.", "Second one!"]);
    expect(remainder("First one. Second one! Third", cut.next)).toBe("Third");
  });

  it("does not treat a full stop at the end of the stream as a boundary yet", () => {
    // The next token may turn "1." into "1.5".
    expect(takeCompleteSentences("The total is 1.").sentences).toEqual([]);
    expect(takeCompleteSentences("The total is 1.5 units. ").sentences).toEqual([
      "The total is 1.5 units.",
    ]);
  });

  it("keeps decimal numbers and money in one piece", () => {
    const cut = takeCompleteSentences("Supplier A asks R$ 1.234,56 per unit. Supplier B is cheaper. ");
    expect(cut.sentences).toEqual(["Supplier A asks R$ 1.234,56 per unit.", "Supplier B is cheaper."]);
  });

  it("treats a blank line as a boundary, for lists and headings", () => {
    const cut = takeCompleteSentences("Summary\n\n- item one\n- item two\n\n");
    expect(cut.sentences).toEqual(["Summary", "- item one\n- item two"]);
  });

  it("keeps closing quotes and brackets with their sentence", () => {
    const cut = takeCompleteSentences('She said "stop." Then (finally.) it ended. ');
    expect(cut.sentences).toEqual(['She said "stop."', "Then (finally.)", "it ended."]);
  });

  it("resumes from the index it returned, without repeating", () => {
    const text = "One. Two. Thr";
    const first = takeCompleteSentences(text);
    const more = text + "ee. Four";
    const second = takeCompleteSentences(more, first.next);
    expect(first.sentences).toEqual(["One.", "Two."]);
    expect(second.sentences).toEqual(["Three."]);
  });

  it("treats ellipses and repeated marks as one boundary", () => {
    expect(takeCompleteSentences("Wait... What?! Yes. ").sentences).toEqual(["Wait...", "What?!", "Yes."]);
  });
});
