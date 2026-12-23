// A candidate as its row holds it, who may see it, and what it is now: its weight and state are worked out here alone,
// at each reading, from what was judged, what was done and the question it was taken up as.
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import type { LegKey, QuestionId } from "@civicsmith/slice-inquiry";
import type {
  CandidateId,
  CandidateState,
  DismissedAs,
  Evidence,
  JudgmentLabel,
  PairingKey,
  Respect,
  Side,
  SideName,
  SideRole,
  TurnedOut,
  Weight,
} from "../contract.ts";
import { candidateId } from "./ids.ts";
import { isPlural, isTeams } from "./sides.ts";
import type { Eyes } from "./sight.ts";
import type { ContradictionState } from "./state.ts";
import { ACT, CANDIDATE, EVIDENCE, RUN, STANDS_ON, TAKEN } from "./tables.ts";
import { bit, idOf, json, textOrNull } from "./values.ts";

export type Joining = {
  readonly key: PairingKey;
  readonly through:
    | { readonly question: string }
    | { readonly entity: string }
    | { readonly passage: { readonly document: string; readonly address: string } };
  readonly roles: { readonly a: SideRole; readonly b: SideRole } | null;
};
type Stretch = readonly [from: number, to: number];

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
  readonly quoted: { readonly a: Stretch; readonly b: Stretch } | null;
  readonly proposal: WorkProposalId | null;
  /** How many things it stands on. */
  readonly standsOn: number;
  /** Whether each side was held when the consumer last looked. */
  readonly was: { readonly a: boolean; readonly b: boolean };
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
  quoted: row.quoted === null ? null : json(row.quoted),
  proposal: textOrNull<WorkProposalId>(row.proposal),
  standsOn: Number(row.stands_on),
  was: { a: bit(row.held_a), b: bit(row.held_b) },
});

/** Whether a judgment says that the two are no conflict. */
// canon:n6qh7z — A candidate labeled precision or unrelated is never shown as a tension, and is counted
export const isNoConflict = ({ label }: Pick<Candidate, "label">): boolean =>
  label === "precision" || label === "unrelated";

/** Whether all that a candidate stands on is held, none of it purged. */
const isWhole = (state: ContradictionState, { id, standsOn }: Candidate): boolean =>
  Number(state.row(sql`SELECT count(*) AS n FROM ${STANDS_ON} WHERE candidate = ${id}`)?.n) === standsOn;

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
export const seesWhole = (eyes: Eyes, one: Candidate): boolean =>
  isWhole(eyes.state, one) && eyes.sees(one.a) && eyes.sees(one.b) && (!one.hides || seesRunOf(eyes, one.id));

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

// ---- what was done ----

export type SaidRespect = { readonly respect: Respect; readonly accepted: WorkProposalId | null };
export type Said = {
  /** Of a difference: the respects, with what was recommended when it was said. */
  readonly respects?: readonly SaidRespect[];
  readonly recommended?: readonly string[];
  readonly wrong?: SideName;
  readonly as?: DismissedAs;
  /** What a question concluded that the conflict was, its texts left out. */
  readonly turnedOut?: TurnedOut["kind"];
  readonly error?: Extract<TurnedOut, { readonly kind: "corrected" }>["error"];
  readonly obligation?: SideName;
  readonly reconciledBy?: Extract<TurnedOut, { readonly kind: "conflict_of_norms" }>["reconciledBy"];
};
export type Did =
  | "raised"
  | "said_to_conflict"
  | "said_to_differ"
  | "one_said_wrong"
  | "no_difference_found"
  | "dismissed"
  | "taken_up"
  | "resolved_by_question"
  | "reopened"
  | "recommendation_set_aside"
  | "expunged";
export type Act = {
  readonly n: number;
  readonly act: Sha256Hex;
  readonly did: Did;
  readonly by: Actor;
  readonly at: Instant;
  readonly question: QuestionId | null;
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
  said: row.said === null ? {} : json(row.said),
  undone: row.undone !== null,
});

/** The acts that decide a candidate where its sides stand, the latest that stands being what it is. */
const DECIDES: readonly Did[] = ["said_to_differ", "one_said_wrong", "dismissed"];
/** Those that make a duty of what was none. */
const MAKES_DUTY: readonly Did[] = ["said_to_conflict", "no_difference_found"];
export const isUndoable = ({ did, question }: Act): boolean =>
  question === null && (DECIDES.includes(did) || MAKES_DUTY.includes(did));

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

/** Whether something still shows what it was given to show: the passage held, the question's own conclusion standing. */
function shows(whole: Eyes, { evidence }: Shown): boolean {
  if ("passage" in evidence) {
    const { document, address } = evidence.passage;
    const piece = whole.piece(document, address);
    return piece !== null && !piece.withdrawn;
  }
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
  readonly acts: readonly Act[];
};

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
  const { state } = eyes;
  const acts = state.rows(sql`SELECT * FROM ${ACT} WHERE candidate = ${one.id} ORDER BY n DESC`).map(actRead);
  const taken = takenUpAs(eyes, one.id);
  const madeDuty = acts.find(({ did, undone }) => !undone && MAKES_DUTY.includes(did)) ?? null;
  const weight = weightOf(one, madeDuty);
  const answer = (as: CandidateState, decided: Act | null, shown = false): Standing => {
    return { weight, state: as, taken, decided, madeDuty, shown, acts };
  };
  if (taken !== null && !taken.concluded) return answer("taken_up", null);
  const decided =
    taken !== null
      ? (acts.find(({ question, said }) => question === taken.question && said.turnedOut !== undefined) ?? null)
      : (acts.find(({ did, undone, question }) => !undone && question === null && DECIDES.includes(did)) ?? null);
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
  const document = whole.documentOf(one);
  return [...(document === null ? [] : [document]), ...("rule" in one ? [idOf(one.rule.norm)] : [])];
}
