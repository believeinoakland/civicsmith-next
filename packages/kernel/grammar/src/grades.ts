// The one grade order: a grade's rank and the weaker of two, read from its letter alone.
import type { Graded, GradeRank } from "../contract.ts";

const RANKS: Readonly<Record<string, GradeRank>> = { A: 4, B: 3, C: 2, D: 1 };

// canon:nvqmnn — Each step of derivation can only weaken a grade
export function gradeRank(grade: Graded): GradeRank {
  // Judged at run time, so a hunch's `null` or a stray value passed where a grade is typed is a defect, never ranked.
  if (typeof grade !== "object" || grade === null || typeof grade.scale !== "string")
    throw new TypeError("grammar: a grade is ranked, and a hunch carries none");
  // Undetermined ranks below D, so an unknown never strengthens a chain; no canon entry orders it against D.
  if (grade.letter === null) return 0;
  const rank = Object.hasOwn(RANKS, grade.letter) ? RANKS[grade.letter] : undefined;
  if (rank === undefined) throw new TypeError("grammar: a grade's letter is one of A, B, C and D");
  return rank;
}

// canon:nvqmnn — Each step of derivation can only weaken a grade
export function weakerGrade<G extends Graded>(first: G, second: G): G {
  return gradeRank(first) <= gradeRank(second) ? first : second;
}
