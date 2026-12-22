// Whether the grounds an owner answers keep the promise every fact keeps: a basis that cites, a grade of its scale or
// none, and, on a connection through an entity, each end's grade with the weaker beside them.

import { gradeRank, weakerGrade } from "@civicsmith/kernel-grammar";
import { parseActor } from "@civicsmith/kernel-store";
import type { Grade } from "../contract.ts";
import { isObject } from "./answer.ts";

const CONNECTION_LETTERS: readonly unknown[] = ["A", "B", "C", "D", null];
const CAPTURE_LETTERS: readonly unknown[] = ["A", "B", "C", null];

/** Whether grounds hold a basis that cites, a grade that `gradeConforms` allows, and ends' grades only beside one. */
// canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
// canon:66ts9h — A hunch carries no grade: it is held as a hunch, ungraded and labeled
// canon:c5jc81 — A dimension's fact is graded on the capture, connection or testimony scale
// canon:tx0bf8 — No dimension invents or composes a scale of its own
export function groundsConform(grounds: unknown, gradeConforms: (grade: unknown) => boolean): boolean {
  if (!isObject(grounds) || !isObject(grounds.basis)) return false;
  const cites = grounds.basis.cites;
  if (!Array.isArray(cites) || !cites.every((cited) => typeof cited === "string")) return false;
  if (!gradeConforms(grounds.grade)) return false;
  // What carries no grade of its own, a hunch or a declared relation, carries no end's grade either.
  return grounds.ends === undefined || (grounds.grade !== null && endsConform(grounds.ends));
}

/** Each end's grade conforms, and the weaker beside them is the weaker of the two by the one grade order: on a tie,
 *  either end's. */
// canon:fxhp1g — A connection through an entity takes the weaker end's letter, with each end's grade beside it
// canon:nyrrff — A connection's one letter is the weaker end's, shown first, with each end's grade beside it; the grade's first part stays who asserts
// canon:9ybv8j — Each relation carries two grades, never combined: its assertion's and its ends'
function endsConform(ends: unknown): boolean {
  if (!isObject(ends) || ![ends.from, ends.to, ends.weaker].every(relationshipGradeConforms)) return false;
  const [from, to, weaker] = [ends.from, ends.to, ends.weaker] as unknown as [Grade, Grade, Grade];
  const authorOf = (grade: Grade): unknown => ("author" in grade ? grade.author : undefined);
  const same = (a: Grade, b: Grade): boolean =>
    a.scale === b.scale && a.letter === b.letter && authorOf(a) === authorOf(b);
  return (same(weaker, from) || same(weaker, to)) && gradeRank(weaker) === gradeRank(weakerGrade(from, to));
}

/** A grade a relationship may carry: on the connection scale or as testimony, never on capture, which grades a copy
 *  and a fact read from it. */
export function relationshipGradeConforms(grade: unknown): boolean {
  if (!isObject(grade)) return false;
  switch (grade.scale) {
    // canon:gngw25 — Connection grade
    case "connection":
      return CONNECTION_LETTERS.includes(grade.letter);
    // canon:6dyrxm — Testimony is the lowest grade and no other
    // canon:4vcan1 — Testimony
    case "testimony":
      return grade.letter === "D" && parseActor(grade.author).ok;
    default:
      return false;
  }
}

/** A grade a dimension's fact may carry: any a relationship may, one on the capture scale, or none. */
// canon:c5jc81 — A dimension's fact is graded on the capture, connection or testimony scale
export function factGradeConforms(grade: unknown): boolean {
  if (grade === null) return true;
  // canon:8399w9 — Capture grade
  if (isObject(grade) && grade.scale === "capture") return CAPTURE_LETTERS.includes(grade.letter);
  return relationshipGradeConforms(grade);
}
