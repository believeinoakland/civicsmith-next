// Version 1 of the grading method. A case published under it is graded again by strangers for as long as it is read, so
// once one is published nothing here changes what it answers: another arithmetic is another version, in a file of its
// own beside this one. For the same reason it takes nothing from code that later work may change: the axes, the order
// of the letters and which legs rest on a finding are its own here, though others hold the same elsewhere.

import type { GradeLetter } from "@civicsmith/kernel-grammar";
import type {
  Axis,
  AxisReading,
  Bound,
  ChainFacts,
  InertWhy,
  LegFacts,
  LegKind,
  LegReading,
  LoweredBy,
  SetReading,
  Strength,
  UndeterminedWhy,
} from "../contract.ts";

export const DEPTH_BOUND = 6 as const;

// canon:yps7gc — A grade is on one of three axes: capture, connection and testimony
const AXES: readonly Axis[] = ["capture", "connection", "testimony"];

const RANKS = { A: 4, B: 3, C: 2, D: 1 } as const;
const rank = (letter: GradeLetter): number => RANKS[letter];

const ON_FINDING: readonly LegKind[] = ["inquiry", "published_case", "imported_finding"];
const onFinding = (kind: LegKind): boolean => ON_FINDING.includes(kind);

/** What a letter becomes where it is taken from a withheld source's document that nothing independent shows to be
 *  genuine. D stands: there is no letter below it. */
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
const LOWER = { A: "B", B: "C", C: "D", D: "D" } as const;

/** A leg on one axis before its place in the basis is judged. `needsSupport` is a letter that counts only where
 *  another leg bears it out. */
type Letter =
  | {
      readonly state: "counted";
      readonly letter: GradeLetter;
      readonly loweredBy: readonly LoweredBy[];
      readonly beneath: readonly { readonly finding: string; readonly leg: number }[];
      readonly needsSupport: boolean;
      /** Whether what lies beneath the leg rests on a withheld source. */
      readonly withheldBeneath: boolean;
    }
  | { readonly state: "inert"; readonly why: InertWhy }
  | { readonly state: "undetermined"; readonly why: UndeterminedWhy };

const inert = (why: InertWhy): Letter => ({ state: "inert", why });
const undetermined = (why: UndeterminedWhy): Letter => ({ state: "undetermined", why });

/** The weakest of the bounds: `none` where there is no bound, and `unknown` where one cannot be told. */
function weakest(bounds: readonly Bound[]): GradeLetter | "none" | "unknown" {
  let least: GradeLetter | "none" = "none";
  for (const { letter } of bounds) {
    if (letter === null) return "unknown";
    if (least === "none" || rank(letter) < rank(least)) least = letter;
  }
  return least;
}

/** Steps 1 and 2: the letter a leg has of its own on an axis. */
// canon:e4bb4x — A leg with no earned grade is inert, and where other legs are graded does not suspend the conclusion
// canon:z92465 — A leg citing content may claim no more than the weaker of the capture grade and the derivation cap
function ownLetter(leg: LegFacts, axis: Axis): Letter {
  // On a leg on a finding a testimony letter refers to nothing.
  const isAccount = leg.testimony && leg.kind === "content";
  // canon:6dyrxm — Testimony is the lowest grade and no other
  // canon:yps7gc — A grade is on one of three axes: capture, connection and testimony
  const letter =
    axis === "testimony"
      ? leg.testimony
        ? "D"
        : "none"
      : axis === "capture" && isAccount
        ? "none"
        : weakest(leg.own[axis]);
  if (letter === "none") return inert("no_grade");
  if (letter === "unknown") return leg.kind === "content" ? inert("not_established") : undetermined("bound_unknown");
  // canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
  const counts = leg.sourceWithheld === "document" ? LOWER[letter] : letter;
  const loweredBy: LoweredBy[] = counts === letter ? [] : ["source_withheld"];
  // canon:4c74gj — A connection's grade states how it was established, and nothing else
  // canon:55n1ah — Grade D rests on a person's word alone
  const least = isAccount ? "D" : counts;
  if (least !== counts) loweredBy.push("account");
  return { state: "counted", letter: least, loweredBy, beneath: [], needsSupport: false, withheldBeneath: false };
}

/** Step 3 on connection: the leg's own connection beside what lies beneath it. */
// canon:656z9m — A finding that rests on another finding or a published case inherits that strength as one leg
function bounded(beneath: Letter, own: Letter): Letter {
  if (beneath.state !== "counted" || own.state === "inert") return beneath;
  if (own.state === "undetermined") return own;
  // On equal letters the one beneath sets it: nothing the leg says of itself made it weaker.
  return rank(beneath.letter) > rank(own.letter) ? { ...own, withheldBeneath: beneath.withheldBeneath } : beneath;
}

/** Step 4: the statements applied to the leg. */
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
function underStatements(letter: Letter, leg: LegFacts, axis: Axis): Letter {
  if (letter.state !== "counted") return letter;
  let now = letter;
  for (const { effect } of leg.applied)
    if (effect.did === "lowered" && effect.axis === axis && rank(effect.to) < rank(now.letter))
      now = {
        ...now,
        letter: effect.to,
        loweredBy: now.loweredBy.includes("bias_statement") ? now.loweredBy : [...now.loweredBy, "bias_statement"],
        beneath: [],
      };
  return now;
}

const setAside = (leg: LegFacts): boolean => leg.applied.some(({ effect }) => effect.did !== "lowered");

/** The finding of the chain a leg reaches into, or `null`: a hunch and a leg set aside carry nothing up. */
const reaches = (leg: LegFacts): string | null =>
  onFinding(leg.kind) && leg.inherits?.from === "finding" && !leg.hunch && !setAside(leg) ? leg.inherits.finding : null;

/** Which findings rest on each other in a circle, each under the number of its circle; one in none has none. All that
 *  those read come to rest on is asked, however deep, since a circle may close past the depth a reading follows. It
 *  keeps its own stack, since a chain given from outside may be long. */
// canon:0fa375 — Derivation through nested inquiries has a depth bound, and reaching it is undetermined
function circles(facts: ChainFacts, starts: readonly string[]): ReadonlyMap<string, number> {
  // Tarjan's strongly connected components.
  const order = new Map<string, number>();
  const low = new Map<string, number>();
  const open: string[] = [];
  const isOpen = new Set<string>();
  const circle = new Map<string, number>();
  const enter = (finding: string): { finding: string; below: readonly string[]; next: number } => {
    order.set(finding, order.size);
    low.set(finding, order.size - 1);
    open.push(finding);
    isOpen.add(finding);
    return { finding, below: (facts.get(finding) ?? []).map(reaches).filter((one) => one !== null), next: 0 };
  };
  const lower = (finding: string, to: number): void => {
    low.set(finding, Math.min(low.get(finding) as number, to));
  };
  const path: ReturnType<typeof enter>[] = [];
  const left = [...starts];
  for (;;) {
    const at = path[path.length - 1];
    if (at === undefined) {
      const start = left.pop();
      if (start === undefined) break;
      if (!order.has(start)) path.push(enter(start));
      continue;
    }
    const below = at.below[at.next++];
    if (below !== undefined) {
      if (!order.has(below)) path.push(enter(below));
      else if (isOpen.has(below)) lower(at.finding, order.get(below) as number);
      continue;
    }
    path.pop();
    const above = path[path.length - 1];
    if (above !== undefined) lower(above.finding, low.get(at.finding) as number);
    if (low.get(at.finding) !== order.get(at.finding)) continue;
    const together = open.splice(open.lastIndexOf(at.finding));
    for (const one of together) {
      isOpen.delete(one);
      if (together.length > 1 || at.below.includes(one)) circle.set(one, order.get(at.finding) as number);
    }
  }
  return circle;
}

type LegSet = readonly LegReading[];

const UNRATED: SetReading = { state: "unrated", letter: null };
const undeterminedAt = (places: readonly number[]): SetReading => ({
  state: "undetermined",
  letter: null,
  undeterminedAt: [...places].sort((a, b) => a - b),
});

/** A set of legs, all needed. */
// canon:1agfmv — Across legs all needed, strength is the weakest; across independent grounds, the strongest ground
// canon:nqc3yr — An absent grade never shares a rank with a real one
function readSet(legs: LegSet): SetReading {
  const open = legs.filter((leg) => leg.state === "undetermined").map((leg) => leg.leg);
  if (open.length > 0) return undeterminedAt(open);
  let set: SetReading = UNRATED;
  for (const leg of legs)
    if (leg.state === "counted" && (set.state !== "graded" || rank(leg.letter) < rank(set.letter)))
      set = { state: "graded", letter: leg.letter, setBy: leg.leg };
  return set;
}

type GradedSet = Extract<SetReading, { state: "graded" }>;
/** The strongest or the weakest of graded readings, and on equal letters the one whose leg comes first. */
const chosen = (sets: readonly GradedSet[], strongest: boolean): GradedSet | undefined =>
  [...sets].sort(
    (a, b) => (strongest ? rank(b.letter) - rank(a.letter) : rank(a.letter) - rank(b.letter)) || a.setBy - b.setBy,
  )[0];

const isGraded = (set: SetReading): set is GradedSet => set.state === "graded";
const openIn = (set: SetReading): readonly number[] => (set.state === "undetermined" ? set.undeterminedAt : []);

/** Step 6: an axis from its legs. */
// canon:1agfmv — Across legs all needed, strength is the weakest; across independent grounds, the strongest ground
// canon:b9wq02 — A supporting leg in no ground is a necessary leg beside the grounds
// canon:vpfkms — A leg that cuts against is in no part of the strength, and its grade is kept beside the answer
function readAxis(legs: LegSet): AxisReading {
  const necessary: LegReading[] = [];
  const labeled = new Map<string, LegReading[]>();
  for (const leg of legs) {
    if (leg.role !== "supports") continue;
    if (leg.ground === null) {
      necessary.push(leg);
      continue;
    }
    const set = labeled.get(leg.ground);
    if (set === undefined) labeled.set(leg.ground, [leg]);
    else set.push(leg);
  }
  const needed = necessary.length > 0 ? readSet(necessary) : null;
  const grounds = [...labeled].map(([label, set]) => ({ label, reading: readSet(set) }));

  const strongest = chosen(grounds.map((ground) => ground.reading).filter(isGraded), true);
  const open = [
    ...(needed === null ? [] : openIn(needed)),
    // A ground that is not known could only be stronger than one that is graded.
    ...(strongest === undefined ? grounds.flatMap((ground) => openIn(ground.reading)) : []),
  ];
  const parts = [needed, strongest].filter((part) => part !== null && part !== undefined).filter(isGraded);
  const answer = open.length > 0 ? undeterminedAt(open) : (chosen(parts, false) ?? UNRATED);
  const strongestLabel = grounds.find(({ reading }) => reading === strongest)?.label;
  const readFrom = [...necessary, ...(strongestLabel === undefined ? [] : (labeled.get(strongestLabel) ?? []))];
  // canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
  const sourceWithheld = isGraded(answer) && readFrom.some((leg) => leg.state === "counted" && leg.sourceWithheld);
  return { ...answer, needed, grounds, legs, sourceWithheld };
}

type Axes = Readonly<Record<Axis, AxisReading>>;
const onEachAxis = <T>(read: (axis: Axis) => T): Readonly<Record<Axis, T>> => ({
  capture: read("capture"),
  connection: read("connection"),
  testimony: read("testimony"),
});

/** Takes a chain and the findings of it that will be read, and returns the reader of one of them with its legs. */
export function strengthReader(
  facts: ChainFacts,
  starts: readonly string[],
): (start: string, legsOf: readonly LegFacts[]) => Omit<Strength, "version"> {
  const circle = circles(facts, starts);
  // One finding may lie beneath many, so each is read once at each depth, whichever finding is asked for.
  const read = new Map<string, Axes>();

  const beneath = (leg: LegFacts, axis: Axis, from: string, depth: number): Letter => {
    const { inherits } = leg;
    if (inherits === null || inherits.from === "unread") return undetermined("unread");
    if (inherits.from === "edition") {
      const frozen = inherits.strength[axis];
      if (frozen.state !== "graded")
        return frozen.state === "unrated" ? inert("beneath_unrated") : undetermined("inherited");
      return {
        state: "counted",
        letter: frozen.letter,
        loweredBy: [],
        beneath: [],
        needsSupport: false,
        withheldBeneath: frozen.sourceWithheld,
      };
    }
    const { finding } = inherits;
    // canon:0fa375 — Derivation through nested inquiries has a depth bound, and reaching it is undetermined
    if (depth >= DEPTH_BOUND) return undetermined("depth_reached");
    const legs = facts.get(finding);
    if (legs === undefined) return undetermined("unread");
    if (circle.has(finding) && circle.get(finding) === circle.get(from)) return undetermined("depth_reached");
    const below = readFinding(finding, legs, depth + 1)[axis];
    if (below.state === "unrated") return inert("beneath_unrated");
    if (below.state === "undetermined") {
      const reached = below.undeterminedAt.some((place) => {
        const one = below.legs[place];
        return one?.state === "undetermined" && one.why === "depth_reached";
      });
      return undetermined(reached ? "depth_reached" : "inherited");
    }
    const setter = below.legs[below.setBy];
    const further = setter?.state === "counted" ? setter.beneath : [];
    return {
      state: "counted",
      letter: below.letter,
      loweredBy: [],
      beneath: [{ finding, leg: below.setBy }, ...further],
      needsSupport: false,
      withheldBeneath: below.sourceWithheld,
    };
  };

  const letterOf = (leg: LegFacts, axis: Axis, from: string, depth: number): Letter => {
    // canon:trfjmv — A hunch carries no grade and counts for nothing in any strength reading
    if (leg.hunch) return inert("hunch");
    if (setAside(leg)) return inert("set_aside");
    let letter: Letter;
    if (!onFinding(leg.kind)) letter = ownLetter(leg, axis);
    else {
      letter = beneath(leg, axis, from, depth);
      if (axis === "connection") letter = bounded(letter, ownLetter(leg, axis));
    }
    letter = underStatements(letter, leg, axis);
    // canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
    const tip = leg.credit === "team" || leg.credit === "project";
    return letter.state === "counted" && tip ? { ...letter, needsSupport: true } : letter;
  };

  const readFinding = (finding: string, legs: readonly LegFacts[], depth: number): Axes => {
    const key = JSON.stringify([finding, depth]);
    const done = read.get(key);
    if (done !== undefined) return done;
    const letters = legs.map((leg) => onEachAxis((axis) => letterOf(leg, axis, finding, depth)));

    /** Step 5. */
    // canon:83qa0p — Testimony credited only to the team or the project counts only beside an independent corroborating leg
    const bearsOut = (place: number): boolean => {
      const leg = legs[place];
      const on = letters[place];
      if (leg === undefined || on === undefined || leg.role !== "supports" || leg.kind !== "content") return false;
      return AXES.some((axis) => on[axis].state === "counted" && !on[axis].needsSupport);
    };
    const supported = legs.map((leg, place) => leg.independentOf.some((other) => other !== place && bearsOut(other)));
    const axes = onEachAxis((axis) =>
      readAxis(
        letters.map((on, place): LegReading => {
          const { role, ground, sourceWithheld } = legs[place] as LegFacts;
          // canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
          const letter = on[axis];
          const isMarked = sourceWithheld !== null || (letter.state === "counted" && letter.withheldBeneath);
          const at = { leg: place, role, ground, sourceWithheld: isMarked };
          if (letter.state !== "counted") return { ...at, ...letter };
          if (letter.needsSupport && supported[place] !== true) return { ...at, state: "inert", why: "uncorroborated" };
          const { needsSupport: _, withheldBeneath: __, ...counted } = letter;
          return { ...at, ...counted };
        }),
      ),
    );
    read.set(key, axes);
    return axes;
  };

  return (start, legsOf) => {
    const axes = readFinding(start, legsOf, 1);
    return {
      axes,
      hunches: legsOf.filter((leg) => leg.hunch).length,
      // canon:bxd3z6 — Every ungraded leg is named
      ungraded: [...legsOf.keys()].filter((place) => AXES.every((axis) => axes[axis].legs[place]?.state !== "counted")),
      // canon:p43tzz — A capture or testimony grade on a leg that points at an inquiry is refused, or named and not counted
      withoutReferent: legsOf.flatMap((leg, place) => [
        ...(onFinding(leg.kind) && leg.own.capture.length > 0 ? [{ leg: place, axis: "capture" as const }] : []),
        ...(onFinding(leg.kind) && leg.testimony ? [{ leg: place, axis: "testimony" as const }] : []),
      ]),
    };
  };
}
