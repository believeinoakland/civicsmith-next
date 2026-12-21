// Hops as their owners answered them, presented by their kind's class; a path's grade, lead and undetermined mark; and
// the one fact-based order of paths.
import { bounds, type Validity, type When } from "@civicsmith/found-civil-time";
import { type Grade, gradeRank, type Relationship, weakerGrade } from "@civicsmith/kernel-dimension";
import { compareInstants, type Id, type Instant, parseInstant } from "@civicsmith/kernel-grammar";
import type { Hop, Path, Presented } from "../contract.ts";
import type { KindEntry } from "./handle.ts";

/** When a hop or a path holds from: an instant; `"always"`, where it holds at all times; or `null`, where its
 *  validity does not settle a start. */
export type Start = Instant | "always" | null;

/** A hop with when it holds from: `"always"` for a timeless relationship. */
export type Step = { readonly hop: Hop; readonly start: Start };

/** A path with what it is ordered by. */
export type Found = { readonly path: Path; readonly start: Start; readonly key: string };

/** The grade a declared hop counts as in a path. */
// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
const DECLARED_AT: Grade = Object.freeze({ scale: "connection", letter: "D" });

/** How a relationship is presented, by its kind's class; its ends' grades are given in the walk's direction. */
// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
function presented(item: Relationship, kind: KindEntry, forward: boolean): Presented {
  if (kind.class === "declared") return { presented: "declared", letter: "D" };
  if (kind.class === "hunch") return { presented: "hunch" };
  const grade = item.grounds.grade;
  // The registry refuses a graded kind's relationship without a grade, so one here is a defect.
  if (grade === null) throw new TypeError("traverse: a graded relationship reached the walk without its grade");
  const ends = item.grounds.ends;
  if (ends === undefined) return { presented: "graded", grade, ends: null };
  return {
    presented: "graded",
    grade,
    ends: forward ? { from: ends.from, to: ends.to } : { from: ends.to, to: ends.from },
  };
}

/** One relationship as a hop leaving `node`, with when it holds from: always, where its owner answers it timeless,
 *  whatever its validity, which then states no bound (harvest map §6 item 286). */
// canon:fhtf5y — There is one read across every registered owner, bounded and answering as of a date
// canon:tmvq8b — Every hop is cited and graded, and the weakest hop governs the path
export function stepOf(item: Relationship, node: Id<string>, kind: KindEntry): Step {
  const forward = item.from === node;
  const hop: Hop = {
    id: item.id,
    owner: item.owner,
    kind: item.kind,
    leaves: node,
    reaches: forward ? item.to : item.from,
    forward,
    cites: item.grounds.basis.cites,
    presented: presented(item, kind, forward),
    undetermined: item.undeterminedAt,
    derivation: item.derivation ?? null,
  };
  return { hop, start: item.timeless === true ? "always" : startOf(item.valid) };
}

/** The first instant a validity's start bound covers, or `null` where no start is stated, it states no zone to read it
 *  in, or civil-time cannot read it: an unknown start is never taken as "always" and never guessed. */
function startOf(validity: Validity): Instant | null {
  const { from, precision, zone } = validity.valid;
  let when: When | null = null;
  if (typeof from === "string") {
    if (precision === "instant") when = from;
    else if (zone !== undefined) when = { value: from, precision: precision ?? "day", zone };
  } else if (from !== null) {
    const boundZone = from.zone ?? zone;
    const boundPrecision = from.precision ?? (precision === "instant" ? undefined : precision);
    if (typeof from.value === "string" && boundZone !== undefined && boundPrecision !== undefined)
      when = { value: from.value, precision: boundPrecision, zone: boundZone };
    else if (from.value === undefined || from.value === null) when = from.at ?? null;
  }
  if (when === null) return null;
  const covered = bounds(when);
  if ("refused" in covered || covered.earliest === null) return null;
  const instant = parseInstant(covered.earliest);
  return instant.ok ? instant.value : null;
}

/** A path of steps: its grade, the weakest hop's by the one grade order with a declared hop counting as D, or `null`
 *  through a hunch; a lead through a declared or hunch hop; undetermined where a hop is; and when it holds from, the
 *  latest of its hops' starts, a timeless hop setting none: `null` where a hop's start is not settled, and always where
 *  every hop is timeless. */
// canon:tmvq8b — Every hop is cited and graded, and the weakest hop governs the path
// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
// canon:nvqmnn — Each step of derivation can only weaken a grade
export function pathOf(steps: readonly Step[]): Found {
  let grade: Grade | null = null;
  let hunch = false;
  let lead = false;
  let undetermined = false;
  let start: Instant | null = null;
  let startKnown = true;
  let timeless = true;
  for (const { hop, start: from } of steps) {
    const shown = hop.presented;
    if (shown.presented === "hunch") hunch = true;
    if (shown.presented !== "graded") lead = true;
    const own = shown.presented === "graded" ? shown.grade : DECLARED_AT;
    grade = grade === null ? own : weakerGrade(grade, own);
    if (hop.undetermined) undetermined = true;
    if (from === "always") continue;
    timeless = false;
    if (from === null) startKnown = false;
    else if (start === null || compareInstants(from, start) > 0) start = from;
  }
  const hops = steps.map((step) => step.hop);
  return {
    path: { hops, grade: hunch ? null : grade, lead, undetermined },
    start: !startKnown ? null : timeless && steps.length > 0 ? "always" : start,
    key: hops.map((hop) => `${hop.id}\u0001${hop.owner}`).join("\u0000"),
  };
}

const rankOf = (found: Found): number => (found.path.grade === null ? -1 : gradeRank(found.path.grade));

/** The one order of paths: fewest hops; then the strongest weakest hop; then the earliest instant the path holds from,
 *  a path that holds always before every instant and a path whose start is not settled after those whose is; then the
 *  hops' ids (and owners, since an id is unique only within its owner). A total order over facts, never a score. */
// canon:y0f0b8 — Follow from here: every connection within bounds, and the most direct path by a fact-based order
// canon:b5a5re — The read writes nothing, asserts nothing, ranks nothing, and logs no one's exploring
export function comparePaths(a: Found, b: Found): number {
  if (a.path.hops.length !== b.path.hops.length) return a.path.hops.length - b.path.hops.length;
  const strength = rankOf(b) - rankOf(a);
  if (strength !== 0) return strength;
  if (a.start !== b.start) {
    if (a.start === null) return 1;
    if (b.start === null) return -1;
    if (a.start === "always") return -1;
    if (b.start === "always") return 1;
    const order = compareInstants(a.start, b.start);
    if (order !== 0) return order;
  }
  return a.key < b.key ? -1 : a.key > b.key ? 1 : 0;
}
