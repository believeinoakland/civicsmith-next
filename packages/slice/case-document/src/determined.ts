// What the document alone can tell of its determinations and outcomes: that each says what it must, rests on something,
// is shown by something, and says no more than the norm, the breach or the evidence allows.

import { compare } from "@civicsmith/found-civil-time";
import type { AcceptedWork } from "@civicsmith/slice-case-facts";
import type {
  CaseDetermination,
  CaseDocument,
  CaseOutcome,
  Cite,
  JudgedRef,
  SaidAndShown,
  ShownBy,
} from "../contract.ts";
import { blank, plain } from "./stated.ts";

type Resolves = (cite: Cite) => boolean;

const same = (one: string, other: string): boolean => plain(one).toLowerCase() === plain(other).toLowerCase();

const isCarried = (one: ShownBy): one is Extract<ShownBy, { readonly to: unknown }> => !("notCarried" in one);
/** Whether something is shown at all, and by nothing the case names and does not have. */
const isShown = (by: readonly ShownBy[], resolves: Resolves): boolean =>
  by.length > 0 && by.every((one) => !isCarried(one) || resolves(one));
const isStated = ({ says, shownBy }: SaidAndShown, resolves: Resolves): boolean =>
  !blank(says) && isShown(shownBy, resolves);

/** The places of a list at which something stands a second time. */
function repeated(keys: readonly string[]): ReadonlySet<number> {
  const seen = new Set<string>();
  const again = new Set<number>();
  for (const [place, key] of keys.entries()) {
    if (seen.has(key)) again.add(place);
    seen.add(key);
  }
  return again;
}

/** Whether what is said of accepting another team's finding, wherever something rests on it, says all it must. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
export const isAcceptanceTold = (work: AcceptedWork): boolean =>
  (work.recreated !== "recreated_in_part" || work.missing.length > 0) &&
  ![work.accepted.reason, ...work.missing, ...work.unconfirmed, ...work.openIssues].some(blank);

// ---- determinations ----

const breachesOf = (one: CaseOutcome): readonly JudgedRef[] =>
  one.is === "success" ? [] : one.is === "cure" ? [one.breach, one.curedBy] : [one.breach];

/** Every word a determination may not leave out. */
const wordsOf = ({ act, rests, norms }: CaseDetermination): readonly string[] => [
  act.what,
  act.office,
  ...act.actedBy,
  ...rests.flatMap((on) => {
    if (on.from === "this_case") return [];
    if (on.from === "published") return [on.claim];
    const { accepted, stake } = on;
    return [on.finding, on.claim, accepted.team, ...(typeof stake === "string" ? [] : [stake.says])];
  }),
  ...norms.flatMap(({ title, citedAs, portion, inForce, binding }) => [
    title,
    citedAs,
    ...(portion === null ? [] : [portion]),
    inForce.because,
    binding.body,
    binding.because,
  ]),
];

/** Whether an act was found to fall short of any norm, without which there is no cause to state, nor to say is not
 *  established. */
// canon:nh6ewp — The published form of an obligation-against-act finding
export const fellShort = (norms: CaseDetermination["norms"]): boolean =>
  norms.some(({ outcome }) => outcome === "noncompliant");

// canon:zx7qjw — A determination rests on published, held or accepted findings
// canon:c4nwjv — A determination names one act and one or more norms, with an outcome for each norm
// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
export function unsupportedDeterminations(doc: CaseDocument, resolves: Resolves): readonly number[] {
  const members = new Set(doc.findings.map(({ key }) => key));
  const named = new Set(doc.outcomes.flatMap(breachesOf).map(({ determination }) => determination));
  const again = repeated(doc.determinations.map(({ determination }) => determination));
  return [...doc.determinations.entries()].flatMap(([place, one]) => {
    const { rests, norms, cause } = one;
    const own = rests.flatMap((on) => (on.from === "this_case" ? [on.finding] : []));
    const norm = repeated(norms.map((judged) => JSON.stringify([judged.norm, judged.portion])));
    const sound =
      !again.has(place) &&
      rests.length > 0 &&
      own.every((key) => members.has(key)) &&
      // An edition of this case not yet published, this one included, is none a determination could rest on.
      rests.every((on) => on.from !== "published" || on.case !== doc.case || on.edition < doc.edition) &&
      (own.length > 0 || rests.some((on) => on.from === "published" && on.case === doc.case) || named.has(place)) &&
      rests.every((on) => on.from !== "accepted" || isAcceptanceTold(on.accepted)) &&
      norms.length > 0 &&
      norm.size === 0 &&
      !wordsOf(one).some(blank) &&
      norms.every(({ asked, done }) => isStated(asked, resolves) && (done === null || isStated(done, resolves))) &&
      (cause === "not_established" || (isStated(cause, resolves) && cause.shownBy.some(isCarried)));
    return sound ? [] : [place];
  });
}

// canon:fn3v54 — A determination of noncompliance is refused against a benchmark, and against a norm whose binding is undetermined
// canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
// canon:nh6ewp — The published form of an obligation-against-act finding
export const overstatedDeterminations = ({ determinations }: CaseDocument): readonly number[] =>
  [...determinations.entries()].flatMap(([place, { norms, cause }]) =>
    (cause === "not_established" || fellShort(norms)) &&
    norms.every(({ outcome, binding, done, questions }) => {
      const isUnclear = outcome === "unclear";
      return (
        (outcome !== "noncompliant" || binding.answer === "binds") &&
        (isUnclear || done !== null) &&
        isUnclear === questions.length > 0 &&
        !questions.some(blank)
      );
    })
      ? []
      : [place],
  );

// ---- outcomes ----

/** Whether all that shows something is the team's own acts. */
// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
const isOwnActsAlone = (by: readonly ShownBy[]): boolean =>
  by.every((one) => isCarried(one) && (one.to === "action" || (one.to === "timeline" && one.lane === "we_did")));

/** How the act that cured a breach stands to the breach by their dates. `undetermined` where either has none, or they
 *  may be of one time. */
// canon:gvzb94 — An action uses five kinds of link, from a closed list
export function cureStands(
  { determinations }: CaseDocument,
  { breach, curedBy }: Extract<CaseOutcome, { is: "cure" }>,
): "before" | "after" | "undetermined" {
  const [broke, cured] = [breach, curedBy].map(({ determination }) => determinations[determination]?.act.when ?? null);
  if (!broke || !cured) return "undetermined";
  const stands = compare(cured, broke);
  return stands === "before" || stands === "after" ? stands : "undetermined";
}

function isOutcomeSound(doc: CaseDocument, one: CaseOutcome, resolves: Resolves): boolean {
  const judged = ({ determination, norm }: JudgedRef) => {
    const made = doc.determinations[determination];
    const by = made?.norms[norm];
    return made === undefined || by === undefined ? null : { office: made.act.office, ...by };
  };
  if (blank(one.says) || !isShown(one.shownBy, resolves)) return false;
  if (one.is === "success") return !isOwnActsAlone(one.shownBy);
  // canon:b7ns0f — Consequences belong to breaches only, and a success record is never a consequence
  const breach = judged(one.breach);
  if (breach?.outcome !== "noncompliant") return false;
  if (one.is === "harm_addressed") return true;
  // canon:gvzb94 — An action uses five kinds of link, from a closed list
  const cure = judged(one.curedBy);
  return (
    cure?.outcome === "compliant" &&
    one.curedBy.determination !== one.breach.determination &&
    cure.norm === breach.norm &&
    cure.portion === breach.portion &&
    same(cure.office, breach.office) &&
    cureStands(doc, one) !== "before"
  );
}

const outcomeKey = (one: CaseOutcome): string =>
  one.is === "success"
    ? one.success
    : one.is === "harm_addressed"
      ? one.consequence
      : JSON.stringify([one.breach.determination, one.breach.norm, one.curedBy.determination, one.curedBy.norm]);

// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
export function unsupportedOutcomes(doc: CaseDocument, resolves: Resolves): readonly number[] {
  const again = repeated(doc.outcomes.map(outcomeKey));
  return [...doc.outcomes.entries()].flatMap(([place, one]) =>
    again.has(place) || !isOutcomeSound(doc, one, resolves) ? [place] : [],
  );
}

// ---- the words of both ----

/** Words somebody wrote in a determination or an outcome, what shows them, and the names they may use beside. */
export type Worded = SaidAndShown & {
  readonly at: { readonly determination: number } | { readonly outcome: number };
  readonly names: readonly string[];
};

// canon:pemzc2 — The case's statements about itself are held to the same sentence-by-sentence check
export function wordedIn({ determinations, outcomes }: CaseDocument): readonly Worded[] {
  const namesOf = (place: number): readonly string[] => {
    const act = determinations[place]?.act;
    return act === undefined ? [] : [act.what, act.office, ...act.actedBy];
  };
  return [
    ...determinations.flatMap(({ norms, cause }, determination) =>
      [
        ...norms.flatMap(({ asked, done, title, citedAs }) =>
          [asked, ...(done === null ? [] : [done])].map((one) => ({ one, beside: [title, citedAs] })),
        ),
        ...(cause === "not_established" ? [] : [{ one: cause, beside: [] }]),
      ].map(({ one, beside }) => ({ ...one, at: { determination }, names: [...namesOf(determination), ...beside] })),
    ),
    ...outcomes.map((one, outcome) => ({
      says: one.says,
      shownBy: one.shownBy,
      at: { outcome },
      names: breachesOf(one).flatMap(({ determination }) => namesOf(determination)),
    })),
  ];
}

/** The cites that show something, and whether something the case does not carry does too. */
export const carriedOf = (by: readonly ShownBy[]): { readonly cites: readonly Cite[]; readonly beyond: boolean } => ({
  cites: by.filter(isCarried),
  beyond: !by.every(isCarried),
});
