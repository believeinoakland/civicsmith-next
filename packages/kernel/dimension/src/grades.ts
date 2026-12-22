// Whether a grade is established, by the one grade order of `kernel/grammar`.
import { gradeRank } from "@civicsmith/kernel-grammar";
import type { Grade } from "../contract.ts";

// canon:8wq9qp — The recognizer states how it resolved a reference, and earns A, B or C accordingly
export function isEstablished(grade: Grade): boolean {
  return gradeRank(grade) >= 3;
}
