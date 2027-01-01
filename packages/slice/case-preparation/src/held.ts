// A prepared case as it is kept, and where it stands: the one place that answers either.
import { canonicalJson, type Id, type Instant, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, type Statement, sql } from "@civicsmith/kernel-store";
import type { RuleMovement } from "@civicsmith/slice-case-check-forms";
import {
  type CaseComposed,
  type CaseKept,
  type CaseMoved,
  claimsOf,
  type MovedMark,
  whatMoved,
} from "@civicsmith/slice-case-checks";
import { type DraftHeld, draftHeld, draftNaming } from "@civicsmith/slice-case-drafts";
import type { FileBehind } from "@civicsmith/slice-case-evidence";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import { editionsOf } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { pieces, type State } from "./state.ts";
import { CASE_TEXT, DEALT, ENDED, PINNED, PREPARED } from "./tables.ts";
import { fromJson, json } from "./values.ts";
import { secretOf, veiled } from "./veil.ts";

/** One finding of a case: its question, its key in the text, the version pinned and its role. */
export type FindingHeld = C.PreparedShown["findings"][number] & { readonly key: string };
export type Ended = {
  readonly why: readonly C.VoidCause[];
  readonly findings: readonly QuestionId[];
  /** Which of what `determination_changed` stands for it was, for `caseShown` of `shown.ts` alone to tell. */
  readonly rules: readonly RuleMovement[];
};
export type Held = {
  readonly act: number;
  readonly preparation: C.PreparationId;
  readonly draft: CaseKept["draft"];
  readonly as: EditionRef;
  readonly by: Actor;
  readonly at: Instant;
  readonly sha256: Sha256Hex;
  readonly opens: C.PreparedShown["opens"];
  readonly words: Sha256Hex;
  readonly findings: readonly FindingHeld[];
  /** The calculations whose method notes its text states, with who wrote each. */
  readonly notes: CaseComposed["notes"];
  readonly namedAt: Instant;
  readonly pins: CaseKept["pins"];
  readonly evidencePins: CaseKept["evidencePins"];
  /** The files its text states, and what gives each. */
  readonly files: readonly FileBehind[];
  /** The text, `null` once it was cleared. Whether it may be given is `stateOf`'s to say. */
  readonly text: string | null;
  readonly mark: MovedMark | null;
  /** The void written, `null` for none; and whether it was closed as published. */
  readonly ended: Ended | null;
  readonly closed: boolean;
};

/** What a case was checked over and what it carries, as `pinned` holds it. */
export type Pinned = Pick<Held, "pins" | "evidencePins" | "files">;

function heldOf(state: State, row: Row): Held {
  const [project, preparation] = [String(row.project), String(row.preparation)];
  const pinned = pieces(state, PINNED, project, preparation);
  if (pinned === null) throw new TypeError("case-preparation: a prepared case has nothing it was checked over");
  // Where its secret is gone nothing is read by these digests, and they are like no other.
  const secret = secretOf(state, project, preparation) ?? "";
  const { pins, evidencePins, files } = fromJson<Pinned>(veiled(secret, "pinned", pinned));
  const ended = state.rows(
    project,
    sql`SELECT became, causes, findings, rules FROM ${ENDED} WHERE project = ${project} AND preparation = ${preparation}`,
  );
  const voided = ended.find(({ became }) => became === "void");
  const [dealt] = state.rows(
    project,
    sql`SELECT mark FROM ${DEALT} WHERE project = ${project} AND preparation = ${preparation}`,
  );
  return {
    act: Number(row.act),
    preparation: preparation as C.PreparationId,
    draft: {
      project: project as Id<string>,
      draft: String(row.draft) as Held["draft"]["draft"],
      stands: fromJson(row.stands),
    },
    as: { case: String(row.case_id) as Id<"CASE">, edition: Number(row.edition) },
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
    sha256: veiled(secret, "text", String(row.sha256)) as Sha256Hex,
    opens: String(row.opens) as Held["opens"],
    words: String(row.words) as Sha256Hex,
    findings: fromJson(row.findings),
    notes: fromJson(row.notes),
    namedAt: String(row.named_at) as Instant,
    pins,
    evidencePins,
    files,
    text: pieces(state, CASE_TEXT, project, preparation),
    mark: dealt === undefined ? null : fromJson<MovedMark | null>(dealt.mark),
    ended:
      voided === undefined
        ? null
        : { why: fromJson(voided.causes), findings: fromJson(voided.findings), rules: fromJson(voided.rules) },
    closed: ended.some(({ became }) => became === "published"),
  };
}
/** Each finding whose claim a prepared case states, those beneath its own among them, `null` where that can't be told.
 *  It is asked before each part of a file that is carried, so nothing else of the case is read. */
// canon:2jr8tk — A finding asserts no completeness, so it can be reused; a case asserts it about its claims, so it can be trusted
export function claimsHeld(state: State, project: string, preparation: string): ReturnType<typeof claimsOf> {
  const pinned = pieces(state, PINNED, project, preparation);
  const secret = secretOf(state, project, preparation) ?? "";
  return pinned === null ? null : claimsOf(fromJson<Pinned>(veiled(secret, "pinned", pinned)).pins);
}
const all = (state: State, project: string, statement: Statement): readonly Held[] =>
  state.rows(project, statement).map((row) => heldOf(state, row));

/** One prepared case, by whatever was given as its id; `null` for none. It applies no sight. */
export const heldBy = (state: State, project: string, preparation: string): Held | null =>
  all(state, project, sql`SELECT * FROM ${PREPARED} WHERE project = ${project} AND preparation = ${preparation}`)[0] ??
  null;
/** A page of a project's prepared cases before an act, newest first. */
export const heldBefore = (state: State, project: string, act: number, limit: number): readonly Held[] =>
  all(
    state,
    project,
    sql`SELECT * FROM ${PREPARED} WHERE project = ${project} AND act < ${act} ORDER BY act DESC LIMIT ${limit}`,
  );
/** The prepared cases of a project that nothing written has ended, newest first; those alone
 *  whose findings name `containing`, where it is given. */
export const unended = (state: State, project: string, containing: string | null = null): readonly Held[] =>
  all(
    state,
    project,
    sql`SELECT * FROM ${PREPARED} p WHERE p.project = ${project} AND instr(p.findings, ${containing === null ? "" : json(containing)}) > 0 AND NOT EXISTS (SELECT 1 FROM ${ENDED} e WHERE e.project = p.project AND e.preparation = p.preparation) ORDER BY p.act DESC`,
  );
/** The last prepared case of an edition, whichever draft it came from. */
export const lastOf = (state: State, project: string, as: EditionRef): Held | null =>
  all(
    state,
    project,
    sql`SELECT * FROM ${PREPARED} WHERE project = ${project} AND case_id = ${as.case} AND edition = ${as.edition} ORDER BY act DESC LIMIT 1`,
  )[0] ?? null;

/** A prepared case as it is judged again, `null` where its text is gone. */
export const keptOf = ({ draft, text, as, opens, pins, evidencePins, at }: Held): CaseKept | null =>
  text === null ? null : { draft, text, as, opens, pins, evidencePins, at };
/** How the draft's words stood, by the stamps of its parts: another once any was written, and the same whichever case
 *  the draft is then for. A stamp is drawn and says nothing of the words, so no secret goes in: one is drawn anew in a
 *  copy put back, where the words are as they were. */
export const wordsOf = ({ parts }: Pick<DraftHeld, "parts">): Sha256Hex =>
  sha256(canonicalJson(Object.entries(parts).map(([part, { stamp }]) => [part, stamp])));
/** Whether the draft's words changed since; so they did where the draft can't be read. */
export function draftMoved(state: State, { draft: { project, draft }, words }: Held): boolean {
  const now = draftHeld(state.given.caseDrafts, project, draft);
  return now === null || wordsOf(now) !== words;
}

// ---- where it stands ----

/** Whether the edition published under a prepared case's number has its very text. */
export const isPublished = (state: State, { as, sha256 }: Held): boolean =>
  editionsOf(state.given.publication, as.case).some((one) => one.edition === as.edition && one.sha256 === sha256);

/** What a prepared case is looked at with, each thing read once and only when it is asked. */
class Looking {
  readonly state: State;
  readonly held: Held;
  #moved: CaseMoved | null | undefined;
  constructor(state: State, held: Held) {
    this.state = state;
    this.held = held;
  }
  /** What moved since it was last dealt with; `null` where that can't be asked, its text being gone or a read failing. */
  moved(): CaseMoved | null {
    if (this.#moved === undefined) this.#moved = this.#ask();
    return this.#moved;
  }
  // canon:8ghvb1 — Undetermined is a first-class answer
  #ask(): CaseMoved | null {
    const kept = keptOf(this.held);
    if (kept === null) return null;
    try {
      return whatMoved(this.state.given.checking, kept, this.held.mark);
    } catch {
      return null;
    }
  }
  /** Whether the draft is named for the edition by the very act that prepared this case. */
  isNamed(): boolean {
    const { draft, as, by, namedAt } = this.held;
    const now = draftNaming(this.state.given.caseDrafts, draft.project, draft.draft);
    return (
      now !== null && now.as.case === as.case && now.as.edition === as.edition && now.by === by && now.at === namedAt
    );
  }
  /** Every cause by which it is void, those written first; none where it is not. */
  why(): readonly C.VoidCause[] {
    const written = this.held.ended?.why ?? [];
    // Of one ended by an act, or of which nothing is left to ask by, what was written is all there is to tell.
    const found = this.moved()?.causes ?? [];
    return [
      ...new Set([...written, ...found, ...(this.held.ended === null && !this.isNamed() ? ["replaced" as const] : [])]),
    ];
  }
}

/** The table of where a prepared case stands: the first row that fits is the answer (rule: where a prepared case
 *  stands). Nothing in it waits. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
export const STANDS: readonly {
  readonly reads: C.HeldState["is"];
  readonly when: (looking: Looking) => C.HeldState | null;
}[] = [
  {
    reads: "published",
    when: (looking) => (isPublished(looking.state, looking.held) ? { is: "published", as: looking.held.as } : null),
  },
  {
    reads: "void",
    when: (looking) => {
      const why = looking.why();
      if (looking.held.ended === null && why.length === 0) return null;
      const findings = [...(looking.held.ended?.findings ?? []), ...(looking.moved()?.findings ?? [])];
      return { is: "void", why, findings: [...new Set(findings)] };
    },
  },
  {
    reads: "undetermined",
    when: (looking) => {
      const moved = looking.moved();
      return moved === null || moved.untold ? { is: "undetermined" } : null;
    },
  },
  { reads: "held", when: () => ({ is: "held" }) },
];

/** Which of what `determination_changed` stands for moved under a case, by what was written and by what moved since. */
export const rulesMoved = ({ ended }: Held, moved: CaseMoved | null): Ended["rules"] => [
  ...new Map([...(ended?.rules ?? []), ...(moved?.rules ?? [])].map((one) => [json(one), one])).values(),
];
/** Where a prepared case stands at this instant, with what moved as it was asked: `null` where nothing could be asked.
 *  It applies no sight, and names every finding that moved. It writes nothing: what is told of a void is told by `toldOf` of
 *  `voiding.ts`, or by `lastingOf`. */
export function stateOf(state: State, held: Held): { readonly stands: C.HeldState; readonly moved: CaseMoved | null } {
  const looking = new Looking(state, held);
  for (const { when } of STANDS) {
    const stands = when(looking);
    if (stands !== null) return { stands, moved: stands.is === "published" ? null : looking.moved() };
  }
  throw new TypeError("case-preparation: a prepared case stands in no row of the table");
}
/** Where a prepared case stands, for who asks within another's transaction, in which nothing can be written here: as
 *  `stateOf`, but of a void that nobody wrote yet only by what every later look finds too. One found alone by how
 *  things stand at this instant reads undetermined until a look has written it, so that none told as void reads held
 *  again. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:8ghvb1 — Undetermined is a first-class answer
export function lastingOf(state: State, held: Held): C.HeldState {
  const { stands, moved } = stateOf(state, held);
  if (stands.is !== "void" || held.ended !== null) return stands;
  // Asked on from this very look the feeds tell nothing more, and only what stands so at this instant is found again.
  const still = moved === null ? null : new Looking(state, { ...held, mark: moved.mark }).moved();
  const why = stands.why.filter((one) => one === "replaced" || (still !== null && !isAmong(still.causes, one)));
  return why.length === 0 ? { is: "undetermined" } : { ...stands, why };
}
const isAmong = (causes: readonly C.VoidCause[], one: C.VoidCause): boolean => causes.includes(one);
/** Whether a case still has its check: it is held, or that can't be told. Only of such a one is the text given. */
export const isOpen = ({ is }: C.HeldState): boolean => is === "held" || is === "undetermined";
