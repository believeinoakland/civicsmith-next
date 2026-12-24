// Why a finding is to be looked at again, worked out at each reading from what each of its legs names, one step down;
// from the record's flag on it; from what was judged of its sides; and, for one published, from its edition.
import { canonicalJson, type Id, type Instant, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import {
  AXES,
  type Axis,
  type FrozenStrength,
  freezeStrength,
  GRADING_VERSION,
  gradeFinding,
  type LegRole,
  type LegTarget,
} from "@civicsmith/slice-basis";
import { type Side, type SideMark, tensionsOn } from "@civicsmith/slice-contradiction";
import { readFiling } from "@civicsmith/slice-docket";
import {
  acceptedWork,
  type Flag,
  type ImportedFinding,
  type ImportPage,
  importedEdition,
  importedFindings,
} from "@civicsmith/slice-import";
import {
  type BasisHeld,
  type Chain,
  chainOf,
  type FlagEvent,
  flagOf,
  type LegCondition,
  type LegKey,
} from "@civicsmith/slice-inquiry";
import { editionsOf, editionsOfFinding, type FindingPublished } from "@civicsmith/slice-publication";
import { occurrenceAt } from "@civicsmith/substrate-obligations";
import type * as C from "../contract.ts";
import { basesOf } from "./bearings.ts";
import { conflictNow, contestsOf, importedOf, type LetterNow, lettersNow } from "./heard.ts";
import { looked } from "./noticed.ts";
import type { Eyes } from "./sight.ts";
import { CLOSED, REEVALUATED } from "./tables.ts";
import { asData, compared, plain } from "./values.ts";

type Through = C.Cause["through"][number];
/** A cause before it has its id: what tells one move of it from the next, and the legs it is reached through. */
type Made = {
  readonly why: C.CauseCode;
  readonly more: object;
  readonly move: JsonValue;
  readonly target: LegTarget | null;
  readonly since: string | null;
  readonly through: readonly Through[];
  /** When the record heard of a move whose owner cannot say when it was made: it tells that move from an earlier one
   *  of the same kind, for as long as the record's flag stands. */
  readonly heard?: string;
};
/** Everything found of one question: its causes, whether or not a member closed them; what could not be read; and, for
 *  each event under the record's flag, the causes that answer it. */
export type Looked = {
  readonly causes: readonly C.Cause[];
  /** For a cause told by when the record heard of it, that instant and the id it has once the flag is cleared. */
  readonly heard: ReadonlyMap<string, { readonly at: string; readonly cause: string }>;
  readonly unread: readonly C.Unread[];
  /** The letters read on the way, to be kept by whoever writes next. */
  readonly letters: readonly LetterNow[];
  readonly flag: { readonly stamp: string; readonly answeredBy: readonly (readonly string[])[] } | null;
};

/** The same move of the same thing under the same question has one id at every reading, and a later move another. */
// canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
const causeId = (question: string, { why, target, move, heard }: Made): C.CauseId => {
  const named = [question, why, target, move, ...(heard === undefined ? [] : [heard])];
  return sha256(canonicalJson(plain(named))).slice(0, 40) as string as C.CauseId;
};

// ---- a leg, and what became of what it names ----

type Leg = {
  readonly version: string | null;
  readonly key: LegKey;
  readonly target: LegTarget;
  readonly role: LegRole;
  readonly conditions: readonly LegCondition[];
  /** The leg as the question holds it, `null` in a version that is accepted no more. */
  readonly held: BasisHeld["legs"][number] | null;
  readonly chain: Chain;
};
const throughOf = ({ key, version, role }: Leg): Through => ({ leg: key, version, role });

/** What a condition of a leg is told as. A new reading of a cited document is no cause here: `slice/inquiry` tells of
 *  it. */
const PLAIN: Partial<Record<LegCondition["what"], C.CauseCode>> = {
  out_of_use: "out_of_use",
  account_withdrawn: "account_withdrawn",
  gone: "gone",
  set_aside: "set_aside",
  reopened: "reopened",
  concluded_anew: "concluded_anew",
  acceptance_ended: "acceptance_ended",
  norm_superseded: "norm_superseded",
  obligation_revised: "obligation_revised",
  obligation_withdrawn: "obligation_withdrawn",
  occurrence_moved: "occurrence_moved",
  stale: "calculation_stale",
  underived: "underived",
};
const OF_EDITION: readonly string[] = ["edition_withdrawn", "edition_withheld", "edition_deleted"];

/** The number of the newest edition of what a leg on a case names, `null` where it can't be told. */
// canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
async function latestOf(eyes: Eyes, target: LegTarget): Promise<number | null> {
  if (target.kind === "published_case") {
    const all = editionsOf(eyes.state.given.publication, target.case).map(({ edition }) => edition);
    const latest = Math.max(...all);
    return latest > target.edition ? latest : null;
  }
  if (target.kind !== "imported_finding") return null;
  const newer = (await importedRead(eyes, target))?.newer ?? null;
  return newer !== null && newer > target.edition ? newer : null;
}

type Imported = Extract<LegTarget, { readonly kind: "imported_finding" }>;
type ImportedRead = {
  readonly newer: number | null;
  readonly flags: readonly { readonly flag: string; readonly at: Instant | null }[];
};
/** What the call may read of another team's edition that a leg names, `null` where it can't be read. */
// canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
function importedRead(eyes: Eyes, target: Imported): Promise<ImportedRead | null> {
  return eyes.once("imported", canonicalJson(plain(target)), async () => {
    const { state, ctx } = eyes;
    const named = importedOf(state, target.imported);
    const shown = named === null ? null : await looked(eyes, importedEdition, named);
    if (named !== null && shown !== null) {
      const flags: Flag[] = [...(shown.flags as readonly Flag[])];
      for (let after: string | null = null; ; ) {
        const page: ImportPage<ImportedFinding> | null = await looked(eyes, importedFindings, {
          at: named,
          after,
          limit: 200,
        });
        if (page === null) return null;
        for (const one of page.items)
          if (one.ref.finding === target.finding) flags.push(...(one.flags as readonly Flag[]));
        after = page.next;
        if (after === null) break;
      }
      const open = flags.filter(({ cleared }) => cleared === null).map(({ flag, at }) => ({ flag, at }));
      return { newer: shown.publisher.newer?.edition ?? null, flags: open };
    }
    // A call that no op admits, as one of the scheduler's, is told by the handle, where an acceptance is in force.
    const work = await acceptedWork(state.given.importing, ctx, target as Parameters<typeof acceptedWork>[2]);
    if (!work.ok) return null;
    const editions = work.value.raised.flatMap((one) => (one.happened === "new_edition" ? [one.edition] : []));
    return {
      newer: editions.length === 0 ? null : Math.max(...editions),
      flags: work.value.openIssues.map(({ flag }) => ({ flag, at: null })),
    };
  });
}

async function ofConditions(
  eyes: Eyes,
  leg: Leg,
): Promise<{ readonly made: readonly Made[]; readonly isRead: boolean }> {
  const made: Made[] = [];
  let isRead = true;
  for (const { what, since, move } of leg.conditions) {
    const base = { target: leg.target, since, move, through: [throughOf(leg)] };
    const why = PLAIN[what];
    if (why !== undefined) made.push({ ...base, why, more: {} });
    if (!("edition" in leg.target)) continue;
    const { edition: cited } = leg.target;
    if (OF_EDITION.includes(what)) made.push({ ...base, why: what as C.CauseCode, more: { cited } });
    if (what !== "superseded") continue;
    const latest = await latestOf(eyes, leg.target);
    if (latest === null) isRead = false;
    else made.push({ ...base, why: "later_edition", more: { cited, latest } });
  }
  if (leg.target.kind === "imported_finding" && !leg.conditions.some(({ what }) => what === "gone")) {
    const read = await importedRead(eyes, leg.target);
    // One whose acceptance ended is told by that, and need not be read.
    if (read === null && !leg.conditions.some(({ what }) => what === "acceptance_ended")) isRead = false;
    for (const { flag, at } of read?.flags ?? [])
      made.push({ why: "flagged", more: {}, move: flag, target: leg.target, since: at, through: [throughOf(leg)] });
  }
  if (leg.target.kind === "occurrence") {
    const { obligation, occurrence } = leg.target;
    const asked = { obligation, occurrence, asOf: eyes.state.second() };
    const read = await occurrenceAt(eyes.state.given.obligations, eyes.ctx, asked);
    if (!read.ok && read.code === "occurrence_unread") isRead = false;
  }
  return { made, isRead };
}

// ---- strengths ----

const RANK: Readonly<Record<string, number>> = { A: 4, B: 3, C: 2, D: 1 };
/** The axes on which one strength reads weaker than another. A letter that can no longer be told is weaker than one
 *  that could. */
const weakerOn = (was: FrozenStrength, now: FrozenStrength): readonly Axis[] =>
  AXES.filter((axis) => (RANK[was[axis].letter ?? ""] ?? 0) > (RANK[now[axis].letter ?? ""] ?? 0));

function strengthIn(chain: Chain, finding: string): FrozenStrength | null {
  const read = gradeFinding(GRADING_VERSION, chain.facts, finding);
  return read.ok ? freezeStrength(read.value) : null;
}

/** What tells one move of a letter from the next. */
const moveOf = (letters: readonly LetterNow[], axis: Axis): JsonValue => {
  const read = letters.find((one) => one.axis === axis);
  return [axis, read?.letter ?? null, read?.n ?? 0];
};

/** When a member last acted on a question: changed its live basis, concluded it, or recorded a re-evaluation of it. */
function actedOn(eyes: Eyes, question: string): string {
  const live = basesOf(eyes, question).find(({ version }) => version === null)?.at ?? "";
  const concluded = eyes.question(question)?.conclusion?.at ?? "";
  const row = eyes.state.row(sql`SELECT max(at) AS at FROM ${REEVALUATED} WHERE question = ${question}`);
  return [live, concluded, String(row?.at ?? "")].reduce((a, b) => (Date.parse(b) > (Date.parse(a) || 0) ? b : a), "");
}

/** Where a question a leg rests on reads weaker than when the leg was cited, once a member has acted on that question
 *  since: until one has, what moved beneath it is its own to look at first. What moves is the letter, so an act that
 *  leaves it as it was raises nothing again. */
// canon:byg757 — A cascade goes one hop
// canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
function ofWeaker(eyes: Eyes, leg: Leg, letters: LetterNow[]): readonly Made[] {
  const { target, held, chain } = leg;
  if (target.kind !== "inquiry" || held === null || held.cited === null) return [];
  const now = strengthIn(chain, target.inquiry);
  if (now === null) return [];
  const read = lettersNow(eyes.state, target.inquiry, "", now);
  letters.push(...read);
  const acted = actedOn(eyes, target.inquiry);
  if (!(Date.parse(acted) > Date.parse(held.at))) return [];
  const { strength } = held.cited;
  return weakerOn(strength, now).map((axis) => ({
    why: "rests_on_weaker",
    more: { axis, cited: strength[axis], now: now[axis] },
    move: moveOf(read, axis),
    target,
    since: acted,
    through: [throughOf(leg)],
  }));
}

// ---- sides found wrong, and conflicts ----

const TENSIONS_ASKED = 200;
/** The marks on each side, asked as many at a time as one asking takes. */
function marksOf(eyes: Eyes, sides: readonly Side[]): readonly (readonly SideMark[])[] {
  const marks: (readonly SideMark[])[] = [];
  for (let from = 0; from < sides.length; from += TENSIONS_ASKED) {
    const asked = sides.slice(from, from + TENSIONS_ASKED);
    marks.push(...tensionsOn(eyes.state.given.contradictions, eyes.ctx, asked).map((one) => one.marks));
  }
  return marks;
}
/** The side a leg names, `null` for what is never one. A leg on a question names the claim that question stands on. */
function sideOf({ target, chain }: Leg): Side | null {
  if (target.kind === "content") return { passage: { document: target.document, address: target.address } } as Side;
  if (target.kind === "standard" && target.portion !== null)
    return { rule: { norm: target.norm, portion: target.portion } } as Side;
  if (target.kind !== "inquiry") return null;
  const version = chain.findings.get(target.inquiry)?.version ?? null;
  return version === null ? null : { claim: { question: target.inquiry, version } };
}
type SideHeld = { readonly side: Side; readonly leg: Leg | null; readonly version: string | null };
/** Every side a version of a question holds: its claim; the conclusion standing on it of each project whose thinking
 *  the call reads; and what its legs name. */
function sidesOf(eyes: Eyes, question: Id<"INQ">, base: BasisHeld, legs: readonly Leg[]): readonly SideHeld[] {
  const { version, claim } = base;
  const own: SideHeld[] = [];
  if (version !== null && claim !== null) own.push({ side: { claim: { question, version } }, leg: null, version });
  for (const { project, drawing } of eyes.drawings(question)) {
    if (drawing.concluded === null || drawing.stands === null || drawing.stands.version !== version) continue;
    if (eyes.reads(project))
      own.push({ side: { conclusion: { question, project, ...drawing.stands } } as Side, leg: null, version });
  }
  const named = legs.flatMap((leg): readonly SideHeld[] => {
    const side = leg.version === version ? sideOf(leg) : null;
    return side === null ? [] : [{ side, leg, version }];
  });
  return [...own, ...named];
}

// canon:1z5vwa — A stale mark moves nothing by itself; findings resting on that side get a re-evaluation notice
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
function ofWrong(eyes: Eyes, sides: readonly SideHeld[]): readonly Made[] {
  const marks = marksOf(
    eyes,
    sides.map(({ side }) => side),
  );
  return sides.flatMap(({ leg }, i) =>
    (marks[i] ?? []).flatMap((mark): readonly Made[] => {
      const base = { target: leg?.target ?? null, through: leg === null ? [] : [throughOf(leg)] };
      const { candidate } = mark;
      if (mark.mark === "stale") {
        const { by, reason, at } = mark;
        return [{ ...base, why: "found_wrong", more: { candidate, by, reason }, move: [candidate, at], since: at }];
      }
      if (mark.mark !== "found_wrong_unseen") return [];
      const { project } = mark;
      const at = conflictNow(eyes.state, candidate).wrong;
      return [{ ...base, why: "found_wrong_unseen", more: { project }, move: [candidate, project, at], since: at }];
    }),
  );
}

// ---- a published finding ----

/** The newest edition of each case that a finding is a member of, one withdrawn or deleted left out: its publisher
 *  stands behind it no more. */
export function editionsStanding(eyes: Eyes, question: Id<"INQ">): readonly FindingPublished[] {
  return eyes.once("editions", question, () => {
    const newest = new Map<string, FindingPublished>();
    const { publication } = eyes.state.given;
    for (let after: Parameters<typeof editionsOfFinding>[3] = null; ; ) {
      const page = editionsOfFinding(publication, question, null, after, 200);
      for (const one of page.items) newest.set(one.at.case, one);
      after = page.next;
      if (after === null) break;
    }
    return [...newest.values()].filter(({ standing }) => !standing.withdrawn && standing.deletedBy === null);
  });
}
/** The account an edition published: the accepted one that states the claim it did. Whoever asks is given the same,
 *  since both the claim and the account are theirs to read. */
const publishedBase = (eyes: Eyes, question: string, { claim }: FindingPublished): BasisHeld | null =>
  claim === null
    ? null
    : (basesOf(eyes, question)
        .filter((base) => base.version !== null && base.claim === claim)
        .at(-1) ?? null);

const CONFLICTS: readonly SideMark["mark"][] = ["in_tension", "explained", "held_irreconcilable"];
async function ofPublished(
  eyes: Eyes,
  question: Id<"INQ">,
  legs: readonly Leg[],
  only: { readonly version: string | null } | null,
  letters: LetterNow[],
): Promise<readonly Made[]> {
  const { state } = eyes;
  const made: Made[] = [];
  for (const finding of editionsStanding(eyes, question)) {
    const edition = finding.at;
    const ofFinding = { target: null, through: [] };
    const base = publishedBase(eyes, question, finding);
    if (only !== null && only.version !== base?.version) continue;

    // canon:3r4djs — How responses are found and placed after publication
    for (const { filing, since } of contestsOf(state, edition)) {
      const read = await looked(eyes, readFiling, { filing });
      if (read?.states != null && "contests" in read.states && read.states.contests)
        made.push({ ...ofFinding, why: "contested", more: { edition, filing }, move: [filing, since], since });
    }
    if (base === null) continue;

    // canon:pjbq25 — A published finding that now reads weaker than its edition carries that as a cause
    // Read as the team reads it: how each account was credited in the edition is not told here, and one with no credit
    // counts for nothing in public.
    const chain = await chainIn(eyes, question, base.version);
    const now = chain === null ? null : strengthIn(chain, question);
    if (chain !== null && now !== null) {
      const read = lettersNow(state, question, base.version ?? "", now);
      letters.push(...read);
      const beneath = [...chain.findings.values()].flatMap((one) =>
        one.seen ? one.legs.flatMap(({ seen, conditions }) => (seen ? conditions : [])) : [],
      );
      const since = latest(beneath.map((one) => one.since));
      for (const axis of weakerOn(finding.strength, now)) {
        const more = { edition, axis, frozen: finding.strength[axis], now: now[axis] };
        made.push({ ...ofFinding, why: "weakened", more, move: [edition, moveOf(read, axis)], since });
      }
    }

    // canon:ar00xf — A tension found after publication leaves the signed edition as it is
    const publishedAt = editionsOf(state.given.publication, edition.case).find(
      (one) => one.edition === edition.edition,
    )?.publishedAt;
    const sides = sidesOf(eyes, question, base, legs);
    const marks = marksOf(
      eyes,
      sides.map(({ side }) => side),
    ).flat();
    for (const mark of marks) {
      const { candidate } = mark;
      const isSeen = CONFLICTS.includes(mark.mark);
      if (!isSeen && mark.mark !== "unseen") continue;
      const since = conflictNow(state, candidate).stands;
      if (since === null || publishedAt === undefined || Date.parse(since) <= Date.parse(publishedAt)) continue;
      if (isSeen)
        made.push({
          ...ofFinding,
          why: "conflict_found",
          more: { edition, candidate },
          move: [edition, candidate, since],
          since,
        });
      if (mark.mark !== "unseen") continue;
      const { project } = mark;
      const move = [edition, candidate, project, since];
      made.push({ ...ofFinding, why: "conflict_found_unseen", more: { edition, project }, move, since });
    }
  }
  return made;
}

// ---- the record's own flag ----

/** What of an event the causes above tell already, by the event's cause. */
const TOLD_BY: Readonly<Record<FlagEvent["cause"], readonly C.CauseCode[]>> = {
  gated_deletion: ["gone"],
  upstream_retraction: [
    ...(["later_edition", "edition_withdrawn", "edition_withheld", "edition_deleted"] as const),
    "acceptance_ended",
  ],
  source_status: ["out_of_use"],
  substantive_annotation: [],
  date_moved: [],
  participant_corrected: [],
};
const TOLD_AS: Partial<Record<FlagEvent["cause"], C.CauseCode>> = {
  source_status: "source_moved",
  substantive_annotation: "annotated",
  date_moved: "date_moved",
  participant_corrected: "participant_corrected",
};

/** What an event under the record's flag is told as, where nothing else tells it (`own`), and the causes that answer
 *  it. A cause answers one event of each kind at each leg, so that a second, as a retraction after a hold, is told
 *  itself: `told` holds what earlier events were answered by. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
function ofEvent(
  event: FlagEvent,
  legs: readonly Leg[],
  made: readonly Made[],
  told: Set<string>,
): { readonly own: Made | null; readonly answers: readonly Made[] } {
  const live = event.through.filter((one) => one.live);
  const reached = legs.filter((leg) => live.some((one) => one.leg === leg.key && one.version === leg.version));
  const keyOf = ({ why, move }: Made): string => canonicalJson(plain([event.cause, why, move]));
  const answering = made.filter(
    (one) =>
      TOLD_BY[event.cause].includes(one.why) &&
      one.through.some(({ leg }) => reached.some(({ key }) => key === leg)) &&
      !told.has(keyOf(one)),
  );
  if (answering.length > 0) {
    for (const one of answering) told.add(keyOf(one));
    return { own: null, answers: answering };
  }
  const move = [event.cause, event.source, event.at];
  const [first] = reached;
  const why = TOLD_AS[event.cause];
  if (first !== undefined && why !== undefined) {
    const own = { why, more: {}, move, target: first.target, since: event.at, through: reached.map(throughOf) };
    return { own, answers: [own] };
  }
  const { cause, source, edition } = event;
  const own: Made = {
    why: "record_flagged",
    more: { event: { cause, source, edition } },
    move: [...move, plain(edition)],
    target: null,
    since: event.at,
    through: [],
  };
  return { own, answers: [own] };
}

// ---- all of it ----

function chainIn(eyes: Eyes, question: string, version: string | null): Promise<Chain | null> {
  return eyes.once("chain", JSON.stringify([question, version]), async () => {
    const asked = {
      question: question as Id<string>,
      version,
      stands: new Map<Id<string>, string>(),
      audience: "team" as const,
      credits: [],
    };
    const read = await chainOf(eyes.state.given.inquiries, eyes.ctx, asked);
    return read.ok ? read.value : null;
  });
}
const latest = (all: readonly (string | null)[]): string | null =>
  all.reduce((a, b) => (a === null || (b !== null && Date.parse(b) > Date.parse(a)) ? b : a), null);

/** The newest first, what has no date before all that has one. */
export const newestCause = (a: C.Cause, b: C.Cause): number =>
  a.since === null || b.since === null
    ? compared(a.since === null ? 0 : 1, b.since === null ? 0 : 1) || compared(a.cause, b.cause)
    : Date.parse(b.since) - Date.parse(a.since) || compared(a.cause, b.cause);

/** The same move reached through several legs is one cause. */
function joined(question: string, made: readonly Made[]): readonly C.Cause[] {
  const all = new Map<string, C.Cause>();
  for (const one of made) {
    const cause = causeId(question, one);
    const held = all.get(cause);
    const through = new Map([...(held?.through ?? []), ...one.through].map((leg) => [canonicalJson(plain(leg)), leg]));
    const since = held === undefined ? one.since : latest([held.since, one.since]);
    all.set(
      cause,
      asData<C.Cause>({ cause, through: [...through.values()], target: one.target, since, why: one.why, ...one.more }),
    );
  }
  return [...all.values()].sort(newestCause);
}

/** What of a question is to be looked at again, of what the call may see: of its live basis and every accepted version,
 *  or of one alone, which the record's own flag says nothing of; `null` where there is no such version. */
// canon:zj8j2j — The obligation is derived on read from facts about the target
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export async function lookAt(
  eyes: Eyes,
  question: Id<"INQ">,
  only: { readonly version: string | null } | null = null,
): Promise<Looked | null> {
  const bases = basesOf(eyes, question).filter((base) => only === null || base.version === only.version);
  const versions = bases.length === 0 && only !== null ? [only.version] : bases.map(({ version }) => version);
  const legs: Leg[] = [];
  for (const version of versions) {
    const chain = await chainIn(eyes, question, version);
    const read = chain?.findings.get(question);
    if (chain === null || read === undefined)
      return only === null ? { causes: [], heard: new Map(), unread: [], letters: [], flag: null } : null;
    const held = new Map(bases.find((base) => base.version === version)?.legs.map((leg) => [leg.leg, leg]));
    const facts = chain.facts.get(question);
    for (const [i, { leg: key, target, seen, conditions }] of read.legs.entries()) {
      const role = facts?.[i]?.role;
      if (seen && role !== undefined)
        legs.push({ version, key, target, role, conditions, held: held.get(key) ?? null, chain });
    }
  }
  const made: Made[] = [];
  const letters: LetterNow[] = [];
  const unread = new Map<string, C.Unread>();
  for (const leg of legs) {
    const { made: some, isRead } = await ofConditions(eyes, leg);
    made.push(...some, ...ofWeaker(eyes, leg, letters));
    if (!isRead) unread.set(leg.key, asData<C.Unread>({ leg: leg.key, target: leg.target }));
  }
  const sides = bases.flatMap((base) => sidesOf(eyes, question, base, legs));
  made.push(...ofWrong(eyes, sides), ...(await ofPublished(eyes, question, legs, only, letters)));

  const flag = flagOf(eyes.state.given.inquiries, eyes.ctx, question);
  const answeredBy: (readonly string[])[] = [];
  const events = flag.ok && flag.value !== null ? flag.value.events : [];
  const [untold, told] = [[...made], new Set<string>()];
  const [dated, heard] = [new Map<string, string>(), new Map<string, { at: string; cause: string }>()];
  for (const event of events) {
    if (!event.seen) {
      // Answered by nothing this call may close, so that the flag stands for whoever sees it.
      answeredBy.push([]);
      continue;
    }
    const { own, answers } = ofEvent(event, legs, untold, told);
    if (own !== null && (only === null || own.why !== "record_flagged")) made.push(own);
    for (const one of answers.filter(({ since }) => since === null)) {
      dated.set(causeId(question, one), event.at);
      heard.set(causeId(question, { ...one, heard: event.at }), { at: event.at, cause: causeId(question, one) });
    }
    answeredBy.push(answers.map((one) => causeId(question, one.since === null ? { ...one, heard: event.at } : one)));
  }
  const all = made.map((one): Made => {
    const at = one.since === null ? dated.get(causeId(question, one)) : undefined;
    return at === undefined ? one : { ...one, since: at, heard: at };
  });
  return {
    causes: joined(question, all),
    heard,
    unread: [...unread.values()],
    letters,
    flag: flag.ok && flag.value !== null ? { stamp: flag.value.stamp, answeredBy } : null,
  };
}

/** The causes of a question that members have closed, each with when one last did. */
export const closedOn = (eyes: Eyes, question: string): ReadonlyMap<string, string> =>
  new Map(
    eyes.state
      .rows(
        sql`SELECT c.cause, max(r.at) AS at FROM ${CLOSED} c JOIN ${REEVALUATED} r ON r.act = c.act WHERE c.question = ${question} GROUP BY c.cause`,
      )
      .map((row) => [String(row.cause), String(row.at)]),
  );
/** Whether a member closed a cause since what it is about last moved. */
// canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
export function isClosed(looked: Looked, closed: ReadonlyMap<string, string>, cause: string): boolean {
  const heard = looked.heard.get(cause);
  if (heard === undefined) return closed.has(cause);
  return Date.parse(closed.get(heard.cause) ?? "") >= Date.parse(heard.at);
}
/** The id by which a cause is closed: the one it keeps once the record's flag is cleared. */
export const closingId = ({ heard }: Looked, cause: string): string => heard.get(cause)?.cause ?? cause;
