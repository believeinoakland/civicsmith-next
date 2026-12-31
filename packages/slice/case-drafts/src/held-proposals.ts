// The proposals held for a project's drafts: those no member has decided on, and those one has, which stand apart since
// the first never leave in an export.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { SetAside, WorkProposalId, WorkRequestId } from "@civicsmith/kernel-work";
import type { DraftCite, Drafting } from "../contract.ts";
import { getText, putText, runIn, type Shelf } from "./state.ts";
import { DECIDED, DECIDED_WORDS, PROPOSAL, PROPOSAL_WORDS } from "./tables.ts";
import { json, textOrNull } from "./values.ts";

/** A proposal, open or set aside; one taken up since it was set aside too. */
export type Held = {
  readonly id: WorkProposalId;
  readonly draft: string;
  readonly n: number;
  readonly request: WorkRequestId | null;
  readonly proposal: Drafting;
  readonly by: Actor;
  readonly machine: boolean;
  readonly at: Instant;
  /** Who set it aside, when and why, `null` for an open one; and who took it up since and when, or `null`. */
  readonly aside: SetAside | null;
  readonly taken: Omit<SetAside, "reason"> | null;
  /** Whether its words are those of the member who took it up, since they left each as it was. */
  readonly theirs: boolean;
  /** Whether it was removed, and a hold elsewhere in the team keeps what the AI wrote: it is told only to whoever may be
   *  told all of that. */
  readonly isLeft: boolean;
};

/** What became of one that was set aside. One that was closed was so by nobody. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function becameOf(row: Row): Pick<Held, "aside" | "taken"> {
  const decided = { by: String(row.decided_by) as Actor, at: String(row.decided_at) as Instant };
  if (row.decided === "set_aside") return { aside: { ...decided, reason: textOrNull(row.reason) }, taken: null };
  return { aside: json<SetAside>(String(row.aside)), taken: row.decided === "closed" ? null : decided };
}
/** Whether whoever took up what a row holds left every word of it as it was. */
export const isTheirs = (row: Row): boolean => row.decided === "as_proposed" || Number(row.theirs ?? 0) === 1;
/** Whether a hold elsewhere alone keeps what a row holds (`Held.isLeft`). */
export const isLeftIn = (row: Row): boolean => row.decided === "closed" && row.aside !== null;
function heldOf(shelf: Shelf, row: Row, isAside = false): Held {
  const id = String(row.proposal) as WorkProposalId;
  return {
    id,
    draft: String(row.draft),
    n: Number(row.n),
    request: textOrNull<WorkRequestId>(row.request),
    proposal: json<Drafting>(getText(shelf, isAside ? DECIDED_WORDS : PROPOSAL_WORDS, id)),
    by: String(row.by_actor) as Actor,
    machine: Number(row.machine) === 1,
    at: String(row.at) as Instant,
    ...(isAside ? becameOf(row) : { aside: null, taken: null }),
    theirs: isTheirs(row),
    isLeft: isAside && isLeftIn(row),
  };
}
/** One that was set aside, taken up since or not; `null` for one that wasn't, and for one whose words went. */
export function asideProposal(shelf: Shelf, id: string): Held | null {
  const row = shelf.row(
    sql`SELECT * FROM ${DECIDED} WHERE project = ${shelf.project} AND proposal = ${id} AND (decided = 'set_aside' OR aside IS NOT NULL)`,
  );
  return row === null || getText(shelf, DECIDED_WORDS, id) === null ? null : heldOf(shelf, row, true);
}
/** One not decided on yet, `null` for any other. */
export function heldProposal(shelf: Shelf, id: string): Held | null {
  const row = shelf.row(sql`SELECT * FROM ${PROPOSAL} WHERE project = ${shelf.project} AND proposal = ${id}`);
  return row === null ? null : heldOf(shelf, row);
}
/** One decided on, however it was; `null` for any other, and for one whose words went. */
export function decidedProposal(shelf: Shelf, id: string): Held | null {
  const row = shelf.row(sql`SELECT * FROM ${DECIDED} WHERE project = ${shelf.project} AND proposal = ${id}`);
  return row === null || getText(shelf, DECIDED_WORDS, id) === null ? null : heldOf(shelf, row, true);
}
/** The proposals after a place in their order, the open ones or those set aside whose words are held, one at a time, so
 *  that a page reads no more than it answers. */
export function* heldAfter(shelf: Shelf, n: number, request: string | null, aside: boolean): Generator<Held> {
  for (let after = n; ; ) {
    const row = shelf.row(
      aside
        ? sql`SELECT * FROM ${DECIDED} WHERE project = ${shelf.project} AND (decided = 'set_aside' OR aside IS NOT NULL) AND n > ${after} AND (${request} IS NULL OR request = ${request}) ORDER BY n LIMIT 1`
        : sql`SELECT * FROM ${PROPOSAL} WHERE project = ${shelf.project} AND n > ${after} AND (${request} IS NULL OR request = ${request}) ORDER BY n LIMIT 1`,
    );
    if (row === null) return;
    after = Number(row.n);
    if (aside && getText(shelf, DECIDED_WORDS, String(row.proposal)) === null) continue;
    yield heldOf(shelf, row, aside);
  }
}

/** The place in their order of a proposal, decided or not; 0 for one that is not held. */
export const placeOf = (shelf: Shelf, id: string): number =>
  Number(
    shelf.row(
      sql`SELECT n FROM ${PROPOSAL} WHERE project = ${shelf.project} AND proposal = ${id} UNION ALL SELECT n FROM ${DECIDED} WHERE project = ${shelf.project} AND proposal = ${id}`,
    )?.n ?? 0,
  );
export const nextPlace = (tx: Transaction, shelf: Shelf): number =>
  Number(
    runIn(
      tx,
      sql`SELECT max(n) AS n FROM (SELECT n FROM ${PROPOSAL} WHERE project = ${shelf.project} UNION ALL SELECT n FROM ${DECIDED} WHERE project = ${shelf.project})`,
    )[0]?.n ?? 0,
  ) + 1;

/** Moves a proposal among those decided: by whom, `null` where no member did; how; why, where they said; and whether its
 *  words are theirs, as `Held` has it. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export function moveDecided(
  tx: Transaction,
  shelf: Shelf,
  id: string,
  by: Actor | null,
  decided: "as_proposed" | "edited" | "own_words" | "set_aside" | "closed",
  reason: string | null,
  theirs = false,
): void {
  const { project } = shelf;
  runIn(
    tx,
    sql`INSERT INTO ${DECIDED} (project, proposal, draft, n, proposes, request, by_actor, machine, at, decided_by, decided_at, decided, reason, theirs) SELECT project, proposal, draft, n, proposes, request, by_actor, machine, at, ${by}, ${shelf.state.instant()}, ${decided}, ${reason}, ${theirs ? 1 : 0} FROM ${PROPOSAL} WHERE project = ${project} AND proposal = ${id}`,
  );
  putText(tx, shelf, DECIDED_WORDS, id, getText(shelf, PROPOSAL_WORDS, id));
  putText(tx, shelf, PROPOSAL_WORDS, id, null);
  runIn(tx, sql`DELETE FROM ${PROPOSAL} WHERE project = ${project} AND proposal = ${id}`);
}

/** Closes one that goes with its account, of which a hold elsewhere in the team keeps what the AI wrote (`Held.isLeft`).
 *  One that was open is told to nobody any more, and is no place in their order, as one that went is none. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function leaveClosed(tx: Transaction, shelf: Shelf, { id, aside }: Held, isOpen: boolean): void {
  const { project } = shelf;
  if (isOpen) {
    moveDecided(tx, shelf, id, null, "closed", null);
    runIn(tx, sql`UPDATE ${DECIDED} SET n = 0 WHERE project = ${project} AND proposal = ${id}`);
  } else if (aside !== null && getText(shelf, DECIDED_WORDS, id) !== null)
    // One that was named too has lost what of it was the caller's by now, and is closed.
    runIn(
      tx,
      sql`UPDATE ${DECIDED} SET aside = ${JSON.stringify(aside)}, decided = 'closed', reason = NULL WHERE project = ${project} AND proposal = ${id} AND decided = 'set_aside'`,
    );
}

/** Keeps that one set aside is taken up, by whom and how, beside who had set it aside, when and why. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export function takeFromAside(
  tx: Transaction,
  shelf: Shelf,
  { id, aside }: Held,
  by: Actor,
  uptake: "as_proposed" | "edited" | "own_words",
  theirs: boolean,
): void {
  runIn(
    tx,
    sql`UPDATE ${DECIDED} SET aside = ${JSON.stringify(aside)}, decided_by = ${by}, decided_at = ${shelf.state.instant()}, decided = ${uptake}, reason = NULL, theirs = ${theirs ? 1 : 0} WHERE project = ${shelf.project} AND proposal = ${id}`,
  );
}

/** What a proposal cites, by which it is judged who may see it. Sentences flagged cite nothing of their own. */
export const citesIn = (proposal: Drafting): readonly DraftCite[] =>
  proposal.is === "flags" ? [] : proposal.sentences.flatMap(({ cites }) => cites as readonly DraftCite[]);

/** What every proposal held for a draft cites, decided on or not, but one whose words were expunged. */
export const citesProposed = (shelf: Shelf, draft: string): readonly DraftCite[] =>
  (
    [
      [PROPOSAL, PROPOSAL_WORDS],
      [DECIDED, DECIDED_WORDS],
    ] as const
  ).flatMap(([table, words]) =>
    shelf
      .rows(sql`SELECT proposal FROM ${table} WHERE project = ${shelf.project} AND draft = ${draft}`)
      .flatMap(({ proposal }) => {
        const text = getText(shelf, words, String(proposal));
        return text === null ? [] : citesIn(json<Drafting>(text));
      }),
  );
