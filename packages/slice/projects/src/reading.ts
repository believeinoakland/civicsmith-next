// A question as the project reads it: at the version it stands on, with its own stance taken on each question beneath
// and its own lens applied; and what became of the version since.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { compareInstants } from "@civicsmith/kernel-grammar";
import { flagOn } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import {
  type AppliedStatement,
  againstBar,
  freezeStrength,
  GRADING_VERSION,
  gradeFinding,
  type LegFacts,
} from "@civicsmith/slice-basis";
import { chainOf, versionStanding } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import type { Act } from "./acts.ts";
import { must } from "./outcome.ts";
import { type Reading, type StanceHeld, whoAndWhen } from "./sight.ts";
import type { Stance, StanceAct } from "./stance.ts";
import { MOVED } from "./tables.ts";
import { causesOn } from "./understood.ts";
import type { Said } from "./words.ts";

/** The version the project stands on, for each question where it stands on one. */
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
export const standsIn = (reading: Reading): ReadonlyMap<Id<string>, string> =>
  new Map(
    reading
      .stances()
      .flatMap(({ stance: { question, state, stands } }) =>
        state === "left" || stands === null ? [] : [[question as Id<string>, stands.version] as const],
      ),
  );

export const appliedIn = ({ applied }: Stance): readonly C.AppliedInProject[] =>
  applied.map((act) => ({
    statement: act.statement,
    effect: act.effect as AppliedStatement["effect"],
    leg: act.leg,
    fingerprint: act.fingerprint as C.AppliedInProject["fingerprint"],
    ...whoAndWhen(act),
  }));

export type Read = {
  readonly reading: C.ProjectReading;
  /** The documents its legs rest on, of those the call may see. */
  readonly documents: readonly Id<string>[];
};

/** A question as the project reads it, `null` for one the call may not see. A version that is there no more leaves
 *  every letter untold. */
// canon:3ez2qf — A shared question is read under the team's statements; each project applies its own lens to its own reading, and owes that reading's bias debt
// canon:xndp3h — Strength is derived, never stated
// canon:vpfkms — A leg that cuts against is in no part of the strength, and its grade is kept beside the answer
export async function readingOf(reading: Reading, question: string): Promise<Read | null> {
  const { state, ctx, eyes } = reading;
  if (eyes.question(question) === null) return null;
  const held = reading.stance(question)?.stance ?? null;
  const stance = held?.state === "left" ? null : held;
  const version = stance?.stands?.version ?? null;
  const applied = stance === null ? [] : appliedIn(stance);
  const bar = reading.work().work.bar?.bar ?? null;
  const chain = await chainOf(state.given.inquiries, ctx, {
    question: question as Id<string>,
    version,
    stands: standsIn(reading),
    audience: "team",
    credits: [],
  });
  if (!chain.ok)
    return {
      documents: [],
      reading: {
        version,
        strength: UNTOLD,
        against: againstBar(bar, UNTOLD),
        supports: 0,
        cutsAgainst: 0,
        applied,
        withheld: false,
        whole: false,
      },
    };
  const { facts, findings, whole, seen } = chain.value;
  const legs = findings.get(question)?.legs ?? [];
  const mine = (facts.get(question) ?? []).map((leg, at): LegFacts => {
    const on = applied.filter((one) => one.leg !== null && one.leg === legs[at]?.leg);
    return on.length === 0 ? leg : { ...leg, applied: [...leg.applied, ...on.map(asApplied)] };
  });
  const graded = must(
    gradeFinding(GRADING_VERSION, new Map([...facts, [question, mine]]), question),
    "the grading of a question",
  );
  const strength = freezeStrength(graded);
  const shown = mine.filter((_, at) => legs[at]?.seen === true);
  return {
    documents: [...findings.values()].flatMap((finding) =>
      finding.legs.flatMap(({ seen, target }) => (seen && target.kind === "content" ? [target.document] : [])),
    ),
    reading: {
      version,
      strength,
      against: againstBar(bar, strength),
      supports: shown.filter(({ role }) => role === "supports").length,
      cutsAgainst: shown.filter(({ role }) => role === "cuts_against").length,
      // One on a leg that the account read has not is kept, and says nothing of this reading.
      applied: applied.filter(({ leg }) => leg === null || legs.some((one) => one.leg === leg)),
      withheld: !seen,
      whole,
    },
  };
}
const asApplied = ({ statement, effect }: C.AppliedInProject): AppliedStatement => ({
  statement: `${statement.set}:${statement.statement}`,
  effect,
});
const untold = { state: "undetermined", letter: null } as const;
const UNTOLD = { capture: untold, connection: untold, testimony: untold };

// ---- what became of the version stood on ----

/** How the version stands now, for the call: whether it is as it was, no longer accepted, gone, or cannot be told. */
type VersionNow = "holds" | "not_accepted" | "expunged" | null;
function versionNow(
  { state, ctx, shelf }: Reading,
  question: string,
  stands: NonNullable<Stance["stands"]>,
): VersionNow {
  const ask = (by: typeof ctx) => versionStanding(state.given.inquiries, by, question as Id<string>, stands.version);
  const read = ask(ctx);
  if (!read.ok) return ask(shelf.whole).ok ? null : "expunged";
  return read.value.state === "accepted" && read.value.digest === stands.digest ? "holds" : "not_accepted";
}

/** A cause with the name it is closed by, which another move of the same thing does not have. */
type Named = { readonly name: string; readonly cause: C.LookAgain["causes"][number] };
export type Again = { readonly look: C.LookAgain; readonly names: readonly string[] };

const timesMoved = ({ shelf }: Reading, question: string): number =>
  Number(
    shelf.row(sql`SELECT times FROM ${MOVED} WHERE project = ${shelf.project} AND question = ${question}`)?.times ?? 0,
  );

/** What is to be looked at again in a stance, less what was looked at since it last moved. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:zj8j2j — The obligation is derived on read from facts about the target
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
export async function lookAgain(reading: Reading, { book, stance }: StanceHeld): Promise<Again> {
  const { state, ctx, shelf } = reading;
  const { question, stands } = stance;
  const causes: Named[] = [];
  const unread: C.LookAgain["unread"][number][] = [];
  let withheld = false;
  const asked = reading.eyes.question(question);
  if (asked === null) unread.push("question");
  if (asked !== null && stands !== null) {
    const times = timesMoved(reading, question);
    const own = (is: Exclude<Named["cause"]["is"], "finding">): Named => ({
      name: `${is} ${times}`,
      cause: { is, at: null },
    });
    if (asked.state === "divided") causes.push(own("question_divided"));
    if (asked.state === "deferred" || asked.state === "dismissed") causes.push(own("question_set_aside"));
    const now = versionNow(reading, question, stands);
    if (now === "not_accepted") causes.push(own("version_not_accepted"));
    if (now === "expunged") causes.push(own("version_expunged"));
    if (now === null) unread.push("version");
    if (asked.state !== "divided" && now !== "expunged" && now !== null) {
      const found = await causesOn(state.given.understanding, ctx, question, stands.version);
      if (found.ok) {
        causes.push(
          ...found.value.causes.map(
            (cause): Named => ({ name: `finding ${cause.cause}`, cause: { is: "finding", cause } }),
          ),
        );
        unread.push(...found.value.unread);
      } else unread.push("version");
      const read = versionStanding(state.given.inquiries, ctx, question, stands.version);
      withheld = read.ok && read.value.withheld;
    }
  }
  // The flag on a stance that does not stand concluded is among the project's other flags.
  if (stance.state === "concluded") {
    const flag = must(flagOn(shelf.record, shelf.whole, book.id), "the reading of a stance's flag");
    if (flag !== null) {
      const at = (flag.later.at(-1)?.at ?? flag.setAt) as Instant;
      causes.push({ name: `flagged ${at}`, cause: { is: "flagged", at } });
    }
  }
  return {
    look: {
      causes: causes.filter(({ name }) => !stance.closed.has(name)).map(({ cause }) => cause),
      unread,
      withheld,
    },
    names: causes.map(({ name }) => name),
  };
}

// ---- the stance as it is listed ----

function standsOn(reading: Reading, said: Said, { question, stands }: Stance): C.StandsOn | null {
  if (stands === null) return null;
  const now = versionNow(reading, question, stands);
  return {
    version: stands.version,
    digest: stands.digest,
    ...whoAndWhen(stands.by),
    why: stands.by.did === "stood_on" ? said.must(stands.by, "why") : null,
    holds: now === null ? null : now === "holds",
  };
}

/** The claim a version states, which is the one adopted from it, word for word, since a version is frozen. It is read
 *  there and never copied, so it is `null` once the version was expunged. */
// canon:tkrc1g — A version is frozen once written, and editing makes a new version
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function claimOf(
  { state, ctx }: Reading,
  question: string,
  { version, digest }: StanceAct<"concluded">,
): string | null {
  const read = versionStanding(state.given.inquiries, ctx, question as Id<string>, version);
  return read.ok && read.value.digest === digest ? read.value.claim : null;
}

/** An act of a stance, as its record gives it. */
// canon:sbm7k6 — A project's record of conclusions and withdrawals is append-only, and the latest entry is its stance
export function entryOf(reading: Reading, said: Said, question: string, act: Act): C.StanceEntry | null {
  const done = { act: act.act, ...whoAndWhen(act) };
  switch (act.did) {
    case "drawn_on":
      return { ...done, did: "drawn_on" };
    case "set":
      return { ...done, did: "set", to: act.to, why: said.must(act, "why") };
    case "stood_on":
      return { ...done, did: "stood_on", version: act.version, why: said.must(act, "why") };
    case "applied":
      return { ...done, did: "applied", statement: act.statement, leg: act.leg, effect: act.effect };
    case "looked_again":
      return { ...done, did: "looked_again", note: said.must(act, "text"), lens: act.lens };
    case "withdrawn":
      return { ...done, did: "withdrawn", why: said.must(act, "why") };
    case "concluded":
      return concluded(reading, said, question, act as StanceAct<"concluded">);
    default:
      return null;
  }
}
function concluded(
  reading: Reading,
  said: Said,
  question: string,
  act: StanceAct<"concluded">,
): NonNullable<C.StanceListed["conclusion"]> {
  const stated = said.of(act, "falsifier");
  // canon:gwrwm8 — "No falsifier stated" is a first-class value that names who accepted the absence and when
  const falsifier: C.FalsifierKept = act.none
    ? { none: true, acceptedBy: act.by, acceptedAt: act.at }
    : stated === null || stated.words === null
      ? { stated: null, gone: stated?.gone ?? "expunged" }
      : { stated: stated.words };
  return {
    act: act.act,
    ...whoAndWhen(act),
    did: "concluded",
    version: act.version,
    digest: act.digest,
    claim: claimOf(reading, question, act),
    falsifier,
    falsifierDrafted: act.texts.falsifier ?? null,
    comment: said.of(act, "comment"),
    lens: act.lens,
  };
}

/** Whether something is to be looked at: `null` where that could not be told. */
function isToLook({ causes, unread, withheld }: C.LookAgain): boolean | null {
  if (causes.length > 0) return true;
  return unread.length > 0 || withheld ? null : false;
}

/** A stance as it is listed, `null` for one on a question the call may not see. `look` is what `lookAgain` answered, or
 *  `null` where it was not asked. */
export function stanceShown(
  reading: Reading,
  { book, stance }: StanceHeld,
  look: C.LookAgain | null,
  said: Said = reading.said(book.id),
): C.StanceListed | null {
  const asked = reading.eyes.question(stance.question);
  if (asked === null) return null;
  const { aside, conclusion, drawn, last } = stance;
  return {
    stance: book.id as C.StanceId,
    act: last.act,
    question: stance.question,
    words: asked.words,
    questionState: asked.state,
    state: stance.state,
    stands: standsOn(reading, said, stance),
    conclusion: conclusion === null ? null : concluded(reading, said, stance.question, conclusion),
    aside: aside === null ? null : { ...whoAndWhen(aside), why: said.must(aside, "why") },
    lookAgain: look === null ? null : isToLook(look),
    ...whoAndWhen(drawn),
  };
}
export async function stanceListed(reading: Reading, held: StanceHeld): Promise<C.StanceListed | null> {
  return stanceShown(reading, held, (await lookAgain(reading, held)).look);
}

/** The last instant anything was done on a stance, newest first. */
export const lastFirst = (one: StanceHeld, other: StanceHeld): number =>
  compareInstants(other.stance.last.at, one.stance.last.at) || other.book.acts.length - one.book.acts.length;
