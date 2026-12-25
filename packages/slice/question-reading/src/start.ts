// Starting this package. Its items are `slice/inquiry`'s, which reads its own state by the handle it is given: so the
// handle made here is that one, and no other would do.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { QuestionReading, QuestionReadingStart } from "../contract.ts";

export const startQuestionReading = ({ inquiries }: QuestionReadingStart): Outcome<QuestionReading, never> => ({
  ok: true,
  value: inquiries,
});
