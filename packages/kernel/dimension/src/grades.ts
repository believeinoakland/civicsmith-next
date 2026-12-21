// The one grade order every dimension and every reader of grades shares: a grade's rank, the weaker of two, and
// whether a grade is established. Pure: it reads nothing but the grades given.
import type { Grade, GradeRank } from "../contract.ts";

const RANKS: Readonly<Record<string, GradeRank>> = { A: 4, B: 3, C: 2, D: 1 };

/** A value the contract's type admits as a grade, judged at run time so a hunch's `null` or a stray value passed where
 *  a grade is typed is a defect that throws, never ranked. */
function rankOf(grade: Grade): GradeRank {
  if (typeof grade !== "object" || grade === null || typeof grade.scale !== "string")
    throw new TypeError("dimension: a grade is ranked, and a hunch carries none");
  // Undetermined ranks below D, so an unknown never strengthens a chain: no canon entry orders it against D, and the
  // coordinating session decided it under Bob's delegation (harvest map §6 item 276).
  if (grade.letter === null) return 0;
  const rank = RANKS[grade.letter];
  if (rank === undefined) throw new TypeError("dimension: a grade's letter is one of A, B, C and D");
  return rank;
}

// canon:nvqmnn — Each step of derivation can only weaken a grade
export function gradeRank(grade: Grade): GradeRank {
  return rankOf(grade);
}

// canon:nvqmnn — Each step of derivation can only weaken a grade
// canon:fxhp1g — A connection through an entity takes the weaker end's letter, with each end's grade beside it
export function weakerGrade(first: Grade, second: Grade): Grade {
  return rankOf(first) <= rankOf(second) ? first : second;
}

// canon:8wq9qp — The recognizer states how it resolved a reference, and earns A, B or C accordingly
export function isEstablished(grade: Grade): boolean {
  return rankOf(grade) >= 3;
}
