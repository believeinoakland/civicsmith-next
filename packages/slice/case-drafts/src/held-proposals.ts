// The proposals held for a project's drafts: those no member has decided on, and those one has, which stand apart since
// the first never leave in an export.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { WorkProposalId, WorkRequestId } from "@civicsmith/kernel-work";
import type { DraftCite, Drafting } from "../contract.ts";
import { getText, putText, runIn, type Shelf } from "./state.ts";
import { DECIDED, DECIDED_WORDS, PROPOSAL, PROPOSAL_WORDS } from "./tables.ts";
import { json, textOrNull } from "./values.ts";

/** A proposal no member has decided on. */
export type Held = {
  readonly id: WorkProposalId;
  readonly draft: string;
  readonly n: number;
  readonly request: WorkRequestId | null;
  readonly proposal: Drafting;
  readonly by: Actor;
  readonly machine: boolean;
  readonly at: Instant;
};

function heldOf(shelf: Shelf, row: Row): Held {
  const id = String(row.proposal) as WorkProposalId;
  return {
    id,
    draft: String(row.draft),
    n: Number(row.n),
    request: textOrNull<WorkRequestId>(row.request),
    proposal: json<Drafting>(getText(shelf, PROPOSAL_WORDS, id)),
    by: String(row.by_actor) as Actor,
    machine: Number(row.machine) === 1,
    at: String(row.at) as Instant,
  };
}
export function heldProposal(shelf: Shelf, id: string): Held | null {
  const row = shelf.row(sql`SELECT * FROM ${PROPOSAL} WHERE project = ${shelf.project} AND proposal = ${id}`);
  return row === null ? null : heldOf(shelf, row);
}
/** What a proposal decided on proposed for a draft; `null` for one not held there, and for one whose words went. */
export function decidedProposal(shelf: Shelf, draft: string, id: string): Drafting | null {
  const { project } = shelf;
  const row = shelf.row(
    sql`SELECT proposal FROM ${DECIDED} WHERE project = ${project} AND draft = ${draft} AND proposal = ${id}`,
  );
  const text = row === null ? null : getText(shelf, DECIDED_WORDS, id);
  return text === null ? null : json<Drafting>(text);
}
/** The proposals after a place in their order, one at a time, so that a page reads no more than it answers. */
export function* heldAfter(shelf: Shelf, n: number, request: string | null): Generator<Held> {
  for (let after = n; ; ) {
    const row = shelf.row(
      sql`SELECT * FROM ${PROPOSAL} WHERE project = ${shelf.project} AND n > ${after} AND (${request} IS NULL OR request = ${request}) ORDER BY n LIMIT 1`,
    );
    if (row === null) return;
    after = Number(row.n);
    yield heldOf(shelf, row);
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

/** Moves a proposal among those decided: by whom, `null` where no member did; how; and why, where they said. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export function moveDecided(
  tx: Transaction,
  shelf: Shelf,
  id: string,
  by: Actor | null,
  decided: "as_proposed" | "edited" | "own_words" | "set_aside" | "closed",
  reason: string | null,
): void {
  const { project } = shelf;
  runIn(
    tx,
    sql`INSERT INTO ${DECIDED} (project, proposal, draft, n, proposes, request, by_actor, machine, at, decided_by, decided_at, decided, reason) SELECT project, proposal, draft, n, proposes, request, by_actor, machine, at, ${by}, ${shelf.state.instant()}, ${decided}, ${reason} FROM ${PROPOSAL} WHERE project = ${project} AND proposal = ${id}`,
  );
  putText(tx, shelf, DECIDED_WORDS, id, getText(shelf, PROPOSAL_WORDS, id));
  putText(tx, shelf, PROPOSAL_WORDS, id, null);
  runIn(tx, sql`DELETE FROM ${PROPOSAL} WHERE project = ${project} AND proposal = ${id}`);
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
