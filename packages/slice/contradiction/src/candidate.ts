// A candidate as its row holds it, who may see it, and what it is now: its weight and state are worked out here alone,
// at each reading, from what was judged, what was done and the question it was taken up as.
import { type Id, type Instant, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import type { LegKey, QuestionId } from "@civicsmith/slice-inquiry";
import type {
  CandidateId,
  CandidateState,
  DismissedAs,
  Evidence,
  JoinedBy,
  JudgedNoConflict,
  JudgmentLabel,
  PairingKey,
  Resolution,
  Respect,
  Side,
  SideName,
  SideRole,
  Weight,
} from "../contract.ts";
import { candidateId } from "./ids.ts";
import { isPlural, isTeams, pairKey } from "./sides.ts";
import type { Eyes } from "./sight.ts";
import type { ContradictionState } from "./state.ts";
import { ACT, CANDIDATE, EVIDENCE, GONE, RECOMMENDATION, RUN, SIDE, STANDS_ON, TAKEN, WORDS } from "./tables.ts";
import { asData, bit, idOf, json, textOrNull } from "./values.ts";
import { type Did, WAYS } from "./ways.ts";

type PassageSide = Extract<Side, { readonly passage: unknown }>;
export type Joining = {
  readonly key: PairingKey;
  readonly through:
    | { readonly question: string }
    | { readonly entity: string }
    | { readonly passage: { readonly document: string; readonly address: string } };
  readonly roles: { readonly a: SideRole; readonly b: SideRole } | null;
};
/** Where words stand in a side's, and their digest, by which it is told whether they still do. */
export type Stretch = readonly [from: number, to: number, digest: Sha256Hex];

export type Candidate = {
  readonly n: number;
  readonly id: CandidateId;
  readonly a: Side;
  readonly b: Side;
  readonly joined: Joining | null;
  /** What was judged; `null` where a member put the two side by side, which says that they conflict. */
  readonly label: JudgmentLabel | null;
  readonly by: Actor;
  readonly machine: boolean;
  readonly at: Instant;
  readonly hides: boolean;
  /** Whether a side was read only in part when it was raised. */
  readonly inPart: boolean;
  readonly quoted: { readonly a: Stretch; readonly b: Stretch } | null;
  readonly proposal: WorkProposalId | null;
  /** How many things it stands on. */
  readonly standsOn: number;
  /** What the feed told of it last: whether each side was held, and where it stood. */
  readonly told: { readonly a: boolean; readonly b: boolean; readonly state: CandidateState };
};

export const candidateRead = (row: Row): Candidate => ({
  n: Number(row.n),
  id: String(row.candidate) as CandidateId,
  a: json(row.a),
  b: json(row.b),
  joined:
    row.join_key === null
      ? null
      : {
          key: String(row.join_key) as PairingKey,
          through: json(row.through),
          roles: row.roles === null ? null : json(row.roles),
        },
  label: textOrNull<JudgmentLabel>(row.label),
  by: String(row.raised_by) as Actor,
  machine: bit(row.machine),
  at: String(row.at) as Instant,
  hides: bit(row.hides),
  inPart: bit(row.in_part),
  quoted: row.quoted === null ? null : json(row.quoted),
  proposal: textOrNull<WorkProposalId>(row.proposal),
  standsOn: Number(row.stands_on),
  told: { a: bit(row.held_a), b: bit(row.held_b), state: String(row.told) as CandidateState },
});

/** Whether a judgment says that the two are no conflict. */
// canon:n6qh7z — A candidate labeled precision or unrelated is never shown as a tension, and is counted
export const isNoConflict = ({ label }: Pick<Candidate, "label">): boolean =>
  label === "precision" || label === "unrelated";

/** The documents that a table an amount of a candidate stands in was declared from, whether or not each is held still:
 *  those it stood on as it was raised, and any the table was declared from since. One that was gone before is none. */
function tableDocuments(state: ContradictionState, { id, at }: Pick<Candidate, "id" | "at">): readonly Id<string>[] {
  const rows = state.rows(
    sql`SELECT DISTINCT data_table FROM ${SIDE} WHERE candidate = ${id} AND data_table IS NOT NULL ORDER BY data_table`,
  );
  if (rows.length === 0) return [];
  const stood = new Set(
    state.rows(sql`SELECT named FROM ${STANDS_ON} WHERE candidate = ${id}`).map((row) => row.named),
  );
  return rows
    .flatMap((row) => state.given.tables(null, String(row.data_table) as never))
    .filter(({ passage, at: declared }) => stood.has(passage.document) || Date.parse(declared) >= Date.parse(at))
    .map(({ passage }) => passage.document as string as Id<string>);
}
/** Whether all that a candidate stands on is held, none of it purged, nor any document of a table it stands in gone. */
const isWhole = ({ state, whole }: Eyes, one: Candidate): boolean =>
  Number(state.row(sql`SELECT count(*) AS n FROM ${STANDS_ON} WHERE candidate = ${one.id}`)?.n) === one.standsOn &&
  tableDocuments(state, one).every((document) => whole.thing(document));
/** The candidates over a table that lost a document no expunging of which waits to be done here: it was purged. */
export function purgedFrom({ state, whole }: Eyes): readonly string[] {
  const rows = state.rows(
    sql`SELECT candidate, at FROM ${CANDIDATE} WHERE candidate IN (SELECT candidate FROM ${SIDE} WHERE data_table IS NOT NULL) ORDER BY n`,
  );
  const waits = new Set(state.rows(sql`SELECT document FROM ${GONE}`).map((row) => String(row.document)));
  return rows
    .map((row) => ({ id: String(row.candidate) as CandidateId, at: String(row.at) as Instant }))
    .filter((one) => tableDocuments(state, one).some((document) => !waits.has(document) && !whole.thing(document)))
    .map(({ id }) => id);
}

/** The candidates a side of which is in one of some documents, as its passage, by the words of a rule, or by a row of a
 *  table declared from it. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function candidatesIn(state: ContradictionState, documents: readonly string[]): readonly string[] {
  const tables = state
    .rows(sql`SELECT DISTINCT data_table FROM ${SIDE} WHERE data_table IS NOT NULL ORDER BY data_table`)
    .map((row) => String(row.data_table))
    .filter((table) =>
      state.given.tables(null, table as never).some(({ passage }) => documents.includes(passage.document)),
    );
  return state
    .rows(
      sql`SELECT candidate FROM ${SIDE} WHERE document IN (SELECT value FROM json_each(${JSON.stringify(documents)})) UNION SELECT candidate FROM ${SIDE} WHERE data_table IN (SELECT value FROM json_each(${JSON.stringify(tables)})) ORDER BY 1`,
    )
    .map((row) => String(row.candidate));
}
/** Those of them that go as one document does, held or not: each but one over a table that had lost that document before
 *  it was raised. */
export const candidatesOn = (state: ContradictionState, document: string): readonly string[] =>
  candidatesIn(state, [document]).filter((id) => {
    const row = state.row(
      sql`SELECT c.at, (SELECT count(*) FROM ${SIDE} s WHERE s.candidate = c.candidate AND s.document = ${document}) AS own FROM ${CANDIDATE} c WHERE c.candidate = ${id}`,
    );
    if (row === null) return false;
    const one = { id: id as CandidateId, at: String(row.at) as Instant };
    return Number(row.own) > 0 || tableDocuments(state, one).some((each) => each === document);
  });

/** Whether a thing a run over a hidden project made, on which no member has acted, is the call's to see. One whose
 *  project is not held here, as in a copy put back, is nobody's. */
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
export function seesRunOf(eyes: Eyes, thing: string): boolean {
  const project = textOrNull(eyes.state.row(sql`SELECT project FROM ${RUN} WHERE thing = ${thing}`)?.project);
  return project !== null && eyes.reads(project);
}

/** Whether the call may see a candidate, a judgment of no conflict among them: both sides, and, while nobody has acted
 *  on what a run over a hidden project judged, that project. */
// canon:gmn2hs — A candidate is shown only to a member who may see both sides
export const seesSides = (eyes: Eyes, one: Candidate): boolean =>
  isWhole(eyes, one) && eyes.sees(one.a) && eyes.sees(one.b) && (!one.hides || seesRunOf(eyes, one.id));
/** Whether it is there for the call at all: one it sees so, but for one that only a text kept from it joined. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const seesWhole = (eyes: Eyes, one: Candidate): boolean =>
  seesSides(eyes, one) && joiningTold(eyes, one) !== "kept";

/** A candidate of an id, whoever may see it; none that gave way to another. */
export function candidateHeld(state: ContradictionState, id: string): Candidate | null {
  const row = state.row(sql`SELECT * FROM ${CANDIDATE} WHERE candidate = ${id} AND gave_way = 0`);
  return row === null ? null : candidateRead(row);
}
/** The conflict of an id given from outside, as the call may see it whole. */
export function candidateSeen(eyes: Eyes, given: unknown): Candidate | null {
  const id = candidateId(given);
  const one = id === null ? null : candidateHeld(eyes.state, id);
  return one !== null && !isNoConflict(one) && seesWhole(eyes, one) ? one : null;
}

/** The candidates over two sides that the call may see: the conflict, and the judgment that there is none, one given on
 *  all of their text before one given on a part of it. */
export function candidatesOver(
  eyes: Eyes,
  a: Side,
  b: Side,
): { readonly conflict: Candidate | null; readonly none: Candidate | null } {
  const all = eyes.state
    .rows(sql`SELECT * FROM ${CANDIDATE} WHERE pair = ${pairKey(a, b)} AND gave_way = 0 ORDER BY hides, n`)
    .map(candidateRead)
    .filter((one) => seesWhole(eyes, one));
  const none = all.filter(isNoConflict);
  return {
    conflict: all.find((one) => !isNoConflict(one)) ?? null,
    none: none.find(({ inPart }) => !inPart) ?? none[0] ?? null,
  };
}
export const noConflictOf = (eyes: Eyes, one: Candidate): JudgedNoConflict => ({
  judged: one.id,
  label: one.label === "precision" ? "precision" : "unrelated",
  readInPart: one.inPart,
  ...(isOfKept(eyes, one)
    ? { by: null, at: null, reason: null, membersOnly: true }
    : {
        by: one.machine ? "machine" : { member: one.by },
        at: one.at,
        reason: textsOf(eyes.state, one.id).words,
      }),
});

const arePassages = (sides: readonly [Side, Side]): sides is readonly [PassageSide, PassageSide] =>
  sides.every((side) => "passage" in side);
/** Whether a kept text may have joined two sides, for all that the call is told: two passages, the document of either of
 *  which holds one. Then nothing is told by what a candidate over them keeps of its raising. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
const mayHideJoining = (eyes: Eyes, sides: readonly [Side, Side]): sides is readonly [PassageSide, PassageSide] =>
  arePassages(sides) && sides.some(({ passage }) => eyes.keptIn(passage.document) !== null);

/** Whether a question was opened of a candidate over two sides, which gave it the two as its legs. */
const isOfThem = ({ state }: Eyes, question: string, [a, b]: readonly [Side, Side]): boolean =>
  state.row(
    sql`SELECT 1 AS found FROM ${TAKEN} t JOIN ${CANDIDATE} c ON c.candidate = t.candidate WHERE t.question = ${question} AND c.pair = ${pairKey(a, b)} LIMIT 1`,
  ) !== null;

/** Whether something joins two sides now, as the call may be told: the one place that says so, for a pair that is
 *  formed and for a candidate over which something may be kept. An entity joins two passages by what both documents name
 *  to the call, and by no naming that is disputed or stale. A question opened of a candidate over the two joins nothing
 *  where a kept text may have joined them before. */
// canon:m3nb22 — A count is a disclosure
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function joins(eyes: Eyes, through: Joining["through"], sides: readonly [Side, Side]): boolean {
  if ("passage" in through) return eyes.piece(through.passage.document, through.passage.address) !== null;
  if ("question" in through)
    return eyes.thing(through.question) && !(mayHideJoining(eyes, sides) && isOfThem(eyes, through.question, sides));
  if (!arePassages(sides)) return true;
  return sides.every(({ passage }) => eyes.concerned(passage.document).since.has(through.entity));
}

type JoinedOpenly = { readonly joining: Joining; readonly since: number };
/** What joins two passages now, and since when: an entity, or a question one basis of which has the two as legs of
 *  opposite roles; of several the one that is oldest, and `null` where nothing does. */
// canon:8qveea — Six rules bring two assertions together to be compared
const joinedOpenly = (eyes: Eyes, a: PassageSide, b: PassageSide): JoinedOpenly | null =>
  eyes.once("joined openly", pairKey(a, b), () => {
    const found: JoinedOpenly[] = [];
    const [one, other] = [eyes.concerned(a.passage.document), eyes.concerned(b.passage.document)];
    for (const entity of one.entities) {
      const through = { entity };
      if (!joins(eyes, through, [a, b])) continue;
      const since = Math.max(one.since.get(entity) ?? 0, other.since.get(entity) ?? 0);
      found.push({ joining: { key: "same_entity", through, roles: null }, since });
    }
    for (const question of eyes.dependents(a.passage.document)) {
      const through = { question };
      if (!joins(eyes, through, [a, b])) continue;
      for (const { legs } of eyes.bases(question)) {
        const citedAt = ({ passage }: PassageSide, role: SideRole): number =>
          Math.min(
            ...legs.flatMap(({ target, hunch, role: held, at }) =>
              !hunch &&
              held === role &&
              target.kind === "content" &&
              target.document === passage.document &&
              target.address === passage.address
                ? [Date.parse(at)]
                : [],
            ),
          );
        for (const roles of [
          { a: "supports", b: "cuts_against" },
          { a: "cuts_against", b: "supports" },
        ] as const) {
          const since = Math.max(citedAt(a, roles.a), citedAt(b, roles.b));
          if (Number.isFinite(since)) found.push({ joining: { key: "opposite_roles", through, roles }, since });
        }
      }
    }
    return found.reduce<JoinedOpenly | null>(
      (first, each) => (first === null || each.since < first.since ? each : first),
      null,
    );
  });

type Raising = Pick<Candidate, "a" | "b" | "joined">;
/** What joined two sides, as the call is told it: `null` where a member did, or where it may not see through what. Where
 *  a kept text may have, what joins the two openly now is told, whatever did; and `kept` where nothing does: for this
 *  call the candidate doesn't stand. It is asked at each telling, so that a text kept later holds back what was made
 *  before. */
// canon:m3nb22 — A count is a disclosure
// canon:64jrjc — Pairing runs as a member, and never reveals that a hidden project holds a conflicting claim
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function joiningTold(eyes: Eyes, { a, b, joined }: Raising): Joining | null | "kept" {
  const sides = [a, b] as const;
  if (mayHideJoining(eyes, sides)) return joinedOpenly(eyes, ...sides)?.joining ?? "kept";
  if (joined === null) return null;
  return "entity" in joined.through || joins(eyes, joined.through, sides) ? joined : null;
}
/** Since when something open joins the two sides of a candidate, where a kept text may have before; else `null`. */
export function openSince(eyes: Eyes, { a, b }: Raising): number | null {
  const sides = [a, b] as const;
  return mayHideJoining(eyes, sides) ? (joinedOpenly(eyes, ...sides)?.since ?? null) : null;
}
/** The same, of a candidate that stands for the call. */
export function joiningSeen(eyes: Eyes, one: Candidate): Joining | null {
  const told = joiningTold(eyes, one);
  return told === "kept" ? null : told;
}
export const joinedShown = ({ key, through, roles }: Joining): JoinedBy => ({ key, through: asData(through), roles });

// ---- what was done ----

export type SaidRespect = { readonly respect: Respect; readonly accepted: WorkProposalId | null };
export type Said = {
  /** Of a difference: the respects, with what was recommended when it was said. */
  readonly respects?: readonly SaidRespect[];
  readonly recommended?: readonly string[];
  readonly wrong?: SideName;
  readonly as?: DismissedAs;
  /** What a question concluded that the conflict was, its texts left out. */
  readonly turnedOut?: Resolution["kind"];
  readonly error?: Extract<Resolution, { readonly kind: "corrected" }>["error"];
  readonly obligation?: SideName;
  readonly reconciledBy?: Extract<Resolution, { readonly kind: "conflict_of_norms" }>["reconciledBy"];
};
export type Act = {
  readonly n: number;
  readonly act: Sha256Hex;
  readonly did: Did;
  readonly by: Actor;
  readonly at: Instant;
  readonly question: QuestionId | null;
  /** The recommendation it was done on. */
  readonly recommendation: WorkProposalId | null;
  readonly said: Said;
  readonly undone: boolean;
};
export const actRead = (row: Row): Act => ({
  n: Number(row.n),
  act: String(row.act) as Sha256Hex,
  did: String(row.did) as Did,
  by: String(row.by_actor) as Actor,
  at: String(row.at) as Instant,
  question: textOrNull<QuestionId>(row.question),
  recommendation: textOrNull<WorkProposalId>(row.recommendation),
  said: row.said === null ? {} : json(row.said),
  undone: row.undone !== null,
});

/** Every act on a candidate, the newest first, whoever may see it. */
export const actsOn = (state: ContradictionState, candidate: string): readonly Act[] =>
  state.rows(sql`SELECT * FROM ${ACT} WHERE candidate = ${candidate} ORDER BY n DESC`).map(actRead);
const isThroughSeen = (eyes: Eyes, { question }: Act): boolean => question === null || eyes.thing(question);
/** Whether an act took a respect from a recommendation. */
export const takes = ({ said }: Act, proposal: string): boolean =>
  said.respects?.some(({ accepted }) => accepted === proposal) === true;

/** Whether a recommendation is the call's to see: one of a run over a hidden project is, until a member takes a respect
 *  from it, that project's alone. */
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
export function seesRecommendation(eyes: Eyes, held: Row): boolean {
  const proposal = String(held.proposal);
  if (!bit(held.hides) || seesRunOf(eyes, proposal)) return true;
  return actsOn(eyes.state, String(held.candidate)).some((act) => isThroughSeen(eyes, act) && takes(act, proposal));
}

/** What was done on a candidate, the newest first. An act through a question the call may not see, or on a
 *  recommendation it may not, is left out, so that everything worked out from these is as if it had not been done. */
// canon:m3nb22 — A count is a disclosure
export function actsSeen(eyes: Eyes, candidate: string): readonly Act[] {
  const { state } = eyes;
  return actsOn(state, candidate).filter((act) => {
    if (!isThroughSeen(eyes, act)) return false;
    if (act.recommendation === null) return true;
    const held = state.row(sql`SELECT * FROM ${RECOMMENDATION} WHERE proposal = ${act.recommendation}`);
    return held !== null && seesRecommendation(eyes, held);
  });
}

type Texts = { readonly words: string | null; readonly a: string | null; readonly b: string | null };
/** What an act wrote, or, by a candidate's own id, why it was raised: each text `null` where none was written or it
 *  is gone. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function textsOf(state: ContradictionState, act: string): Texts {
  const rows = state.rows(sql`SELECT beside, words FROM ${WORDS} WHERE act = ${act}`);
  const text = (beside: string) => textOrNull(rows.find((row) => row.beside === beside)?.words);
  return { words: text("own"), a: text("a"), b: text("b") };
}

/** Whether who raised a candidate, when and why are kept from the call: a document that a side is in, or that of the
 *  passage which joined the two, holds a text kept from it, on which the reason may rest, or which may have joined them.
 *  It goes by the documents alone, so that nothing is told of what did. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function isOfKept(eyes: Eyes, { a, b, joined }: Raising): boolean {
  const through = joined !== null && "passage" in joined.through ? [joined.through.passage.document] : [];
  const documents = [...eyes.documentsOf(a), ...eyes.documentsOf(b), ...through];
  return documents.some((one) => eyes.keptIn(one) !== null);
}
/** A candidate's place in a list, by the order raised; of one whose raising is kept from the call a place above every
 *  other, drawn from its id, since between two others it would tell when it was raised. */
// canon:m3nb22 — A count is a disclosure
export const placeOf = (eyes: Eyes, one: Candidate): number =>
  isOfKept(eyes, one) ? 2 ** 46 + Number.parseInt(sha256(one.id).slice(0, 11), 16) : one.n;

/** Whether an act where the sides stand is one that `reopened` takes back while it stands. */
export const isUndoable = ({ did, question }: Act): boolean =>
  question === null && (WAYS[did].decides || WAYS[did].makesDuty);

/** The question a candidate was taken up as that decides it: one that is open or concluded, the call's to see. */
export type TakenUp = {
  readonly question: QuestionId;
  readonly by: Actor;
  readonly at: Instant;
  readonly concluded: boolean;
  readonly legs: { readonly a: LegKey; readonly b: LegKey };
};
// canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
export function takenUpAs(eyes: Eyes, id: string): TakenUp | null {
  for (const row of eyes.state.rows(sql`SELECT * FROM ${TAKEN} WHERE candidate = ${id} ORDER BY n DESC`)) {
    const question = eyes.question(String(row.question));
    if (question === null || (question.state !== "open" && question.state !== "concluded")) continue;
    return {
      question: question.id,
      by: String(row.by_actor) as Actor,
      at: String(row.at) as Instant,
      concluded: question.state === "concluded",
      legs: { a: String(row.leg_a) as LegKey, b: String(row.leg_b) as LegKey },
    };
  }
  return null;
}

export type Shown = { readonly named: string | null; readonly evidence: Evidence };
/** What was given to show each respect an act named, whoever may see it. */
export const evidenceOf = (state: ContradictionState, act: string, respect: string): readonly Shown[] =>
  state
    .rows(sql`SELECT * FROM ${EVIDENCE} WHERE act = ${act} AND respect = ${respect} ORDER BY n`)
    .map((row) => ({ named: textOrNull(row.named), evidence: json<Evidence>(row.shown) }));

/** Whether something still shows what it was given to show: the passage held, its document in use; the question's own
 *  conclusion standing. */
function shows(whole: Eyes, { evidence }: Shown): boolean {
  if ("passage" in evidence) return whole.isHeld({ passage: evidence.passage });
  return "question" in evidence ? whole.question(evidence.question)?.conclusion != null : true;
}
/** Whether something shows every respect in which the two were said to differ. Between two projects' conclusions
 *  naming the difference is enough. */
// canon:gmrm05 — A difference stated with evidence resolves in one act; without it, the candidate is explained, not yet shown
// canon:0fk9vy — A coordinate offered to dissolve a conflict is itself a claim that needs evidence
// canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
export function isShown(eyes: Eyes, one: Candidate, { act, said }: Act): boolean {
  if (isPlural(one.a, one.b)) return true;
  return (said.respects ?? []).every(({ respect }) =>
    evidenceOf(eyes.state, act, respect).some((given) => shows(eyes.whole, given)),
  );
}

/** Where a candidate stands, as a call sees it. */
export type Standing = {
  readonly weight: Weight;
  readonly state: CandidateState;
  readonly taken: TakenUp | null;
  /** The act that says how it stands: how the two differ, which is wrong, why it was dismissed, or what its question
   *  concluded. `null` while none does. */
  readonly decided: Act | null;
  /** The act by which a member made it a duty, `null` where none did. */
  readonly madeDuty: Act | null;
  /** Of a difference that decides, whether something shows it. */
  readonly shown: boolean;
  /** What was done on it, the newest first, of what the call may see. */
  readonly acts: readonly Act[];
};

/** A candidate as one call sees it, with where it stands. */
export type ActedOn = { readonly eyes: Eyes; readonly one: Candidate; readonly standing: Standing };

// canon:m3g05t — A world candidate is a lead; an undetermined candidate is a lead, never a duty
// canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
// canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
// canon:wb1wff — The two real cases share a detector, never an obligation
function weightOf({ a, b, label }: Candidate, madeDuty: Act | null): Weight {
  if (!isTeams(a) || !isTeams(b)) return "lead";
  if (madeDuty !== null) return "duty";
  if (isPlural(a, b)) return "plurality";
  return label === "undetermined" ? "lead" : "duty";
}

export function standingOf(eyes: Eyes, one: Candidate): Standing {
  const acts = actsSeen(eyes, one.id);
  const taken = takenUpAs(eyes, one.id);
  const madeDuty = acts.find(({ did, undone }) => !undone && WAYS[did].makesDuty) ?? null;
  const weight = weightOf(one, madeDuty);
  const answer = (as: CandidateState, decided: Act | null, shown = false): Standing => {
    return { weight, state: as, taken, decided, madeDuty, shown, acts };
  };
  if (taken !== null && !taken.concluded) return answer("taken_up", null);
  const decided =
    taken !== null
      ? (acts.find(({ question, said }) => question === taken.question && said.turnedOut !== undefined) ?? null)
      : (acts.find(({ did, undone, question }) => !undone && question === null && WAYS[did].decides) ?? null);
  if (decided === null) return answer(taken === null ? "open" : "taken_up", null);
  if (decided.did === "dismissed") return answer("dismissed", decided);
  if (decided.said.respects === undefined) return answer("resolved", decided);
  const shown = isShown(eyes, one, decided);
  return answer(shown ? "resolved" : "explained", decided, shown);
}

/** What a candidate stands on: the question, project, document or norm each side is of. */
// canon:a19qth — Purge clears declared tables only, and names the store it clears
export function stoodOn(whole: Eyes, one: Side): readonly Id<string>[] {
  if ("claim" in one) return [one.claim.question];
  if ("conclusion" in one) return [one.conclusion.question, one.conclusion.project];
  return [...whole.documentsOf(one), ...("rule" in one ? [idOf(one.rule.norm)] : [])];
}
