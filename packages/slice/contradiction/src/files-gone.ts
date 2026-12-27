// The consumer that removes what was read in a letter's file that gave way while the letter stays, which `given-way.ts`
// hides from the commit in which it did: by `whenExpunged` of `kernel/passages`, on the ground and in the name of the
// act that its giving way followed. Of a document that goes itself `consumer.ts` hears, and nothing is done here. What
// a litigation hold stops waits, hidden all the while.
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import { type FileWent, whenExpunged } from "@civicsmith/kernel-passages";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { SideName } from "../contract.ts";
import { type Clearing, clear, keepHold } from "./expunge.ts";
import { evidenceReadIn, sideNamed } from "./given-way.ts";
import { PRODUCED_BY } from "./names.ts";
import { must } from "./outcome.ts";
import { pairKey, sideKey } from "./sides.ts";
import { Eyes } from "./sight.ts";
import { type ContradictionState, runIn } from "./state.ts";
import { ACT, CANDIDATE, EVIDENCE, EXPUNGED, REASONS, RECOMMENDATION, SIDE, WORDS } from "./tables.ts";
import { bit, json } from "./values.ts";
import { lookAgain } from "./write.ts";

/** Before that of every package beneath, whose rows an ordinary run so finds, and before `contradiction-sides`. */
const PHASE = must(parsePhase(5), "the phase of what follows a file that gave way");

const isOf = ({ until }: FileWent, at: unknown): boolean => Date.parse(String(at)) <= Date.parse(until);
type Kept = { readonly went?: true; readonly passage?: { readonly document: string } };
type Through = {
  readonly entity?: string;
  readonly passage?: { readonly document: string; readonly address?: string };
};

/** What one candidate still has of what was read in the file. */
type Left = {
  readonly candidate: string;
  /** Its row, `null` where nothing of that goes but what showed a difference. */
  readonly row: Row | null;
  /** The sides whose passage goes. */
  readonly sides: readonly SideName[];
  /** Whether the machine's reason goes, and which of its recommendations. */
  readonly reason: boolean;
  readonly proposals: readonly string[];
  /** What showed a difference, by its place. */
  readonly shown: readonly number[];
};

/** What joined two sides, once it is of a file that went: an entity isn't named any more, and a passage by its document
 *  alone, by which it is told that it went. */
function throughLeft(row: Row, document: string): string | null {
  if (row.through === null) return null;
  const { entity, passage } = json<Through>(row.through);
  if (entity !== undefined) return null;
  return passage?.document === document ? canonicalJson({ passage: { document } }) : String(row.through);
}

/** Everything left here of what was read in a file. */
function leftOf(state: ContradictionState, went: FileWent): readonly Left[] {
  const { document } = went;
  const rows = state
    .rows(
      sql`SELECT c.* FROM ${CANDIDATE} c WHERE json_extract(c.through, '$.passage.document') = ${document} OR c.candidate IN (SELECT candidate FROM ${SIDE} WHERE document = ${document}) ORDER BY c.n`,
    )
    .filter(({ at }) => isOf(went, at));
  const found = new Map<string, Left>();
  for (const row of rows) {
    const candidate = String(row.candidate);
    const sides = (["a", "b"] as const).filter((name) => {
      const { went: isDone, passage } = json<Kept>(row[name]);
      return passage?.document === document && isDone !== true;
    });
    const isWorded = sql`SELECT 1 AS held FROM ${WORDS} WHERE act = ${candidate} AND beside = 'own'`;
    const reason = bit(row.machine) && state.row(isWorded) !== null;
    const proposals = state
      .rows(
        sql`SELECT r.proposal, r.at FROM ${RECOMMENDATION} r JOIN ${REASONS} w ON w.proposal = r.proposal WHERE r.candidate = ${candidate} AND r.machine = 1`,
      )
      .flatMap(({ proposal, at }) => (isOf(went, at) ? [String(proposal)] : []));
    const isJoined = throughLeft(row, document) !== (row.through === null ? null : String(row.through));
    if (sides.length > 0 || reason || proposals.length > 0 || isJoined || row.quoted !== null)
      found.set(candidate, { candidate, row, sides, reason, proposals, shown: [] });
  }
  const evidence = state.rows(
    sql`SELECT e.*, a.at FROM ${EVIDENCE} e JOIN ${ACT} a ON a.act = e.act WHERE json_extract(e.shown, '$.gone') IS NULL ORDER BY e.n`,
  );
  for (const row of evidence) {
    if (!isOf(went, row.at) || !evidenceReadIn(state, row).some((one) => one === document)) continue;
    const candidate = String(row.candidate);
    const { shown, ...rest } = found.get(candidate) ?? {
      ...{ candidate, row: null, sides: [], reason: false, proposals: [], shown: [] },
    };
    found.set(candidate, { ...rest, shown: [...shown, Number(row.n)] });
  }
  return [...found.values()];
}

/** Takes it out of one candidate, whose rows stay, with who did what and when, and every word that a member wrote. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:y69pab — A candidate is append-only
function takeOut(state: ContradictionState, clearing: Clearing, document: Id<string>, left: Left): void {
  const { tx } = clearing;
  const { candidate, row } = left;
  if (row !== null) {
    const at = String(row.at);
    const kept = { a: String(row.a), b: String(row.b) };
    for (const name of left.sides) {
      const side = sideNamed(state, kept[name], at);
      kept[name] = canonicalJson({ ...side, went: true });
      const address = "passage" in side ? side.passage.address : null;
      runIn(
        tx,
        sql`UPDATE ${SIDE} SET side_key = ${sideKey(side)}, address = ${address} WHERE candidate = ${candidate} AND side = ${name}`,
      );
    }
    // A side of another letter that went, and waits, is named here as it is told.
    const pair = pairKey(sideNamed(state, kept.a, at), sideNamed(state, kept.b, at));
    runIn(
      tx,
      sql`UPDATE ${CANDIDATE} SET a = ${kept.a}, b = ${kept.b}, pair = ${pair}, quoted = NULL, through = ${throughLeft(row, document)} WHERE candidate = ${candidate}`,
    );
  }
  if (left.reason)
    must(clear(clearing, WORDS, { act: candidate, candidate, beside: "own" }), "an expunging of a reason");
  for (const proposal of left.proposals)
    must(clear(clearing, REASONS, { proposal, candidate }), "an expunging of a recommendation's reasons");
  for (const n of left.shown)
    runIn(tx, sql`UPDATE ${EVIDENCE} SET named = ${document}, shown = '{"gone":true}' WHERE n = ${n}`);
  keepHold(state, tx, clearing, candidate);
}

const lookAt = (state: ContradictionState, tx: Transaction, left: readonly Left[]): void =>
  lookAgain(
    Eyes.whole(state),
    tx,
    left.map(({ candidate }) => candidate),
  );

/** The consumer `contradiction-expunged`. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const filesGone = (state: ContradictionState): ConsumerSpec =>
  whenExpunged({
    ...{ store: state.given.store, record: state.given.record, clock: state.given.clock },
    ...{ producedBy: PRODUCED_BY, name: "contradiction-expunged", phase: PHASE, tables: EXPUNGED },
    files: true,
    held: (_tx, _ctx, went) => went.filter((one) => one.went === "file" && leftOf(state, one).length > 0),
    // What it moves for a reader is told once, though a hold may keep the rows.
    marks: (tx, _ctx, went) => {
      for (const one of went) if (one.went === "file") lookAt(state, tx, leftOf(state, one));
    },
    remove: () => {},
    under: [],
    stays: () => [],
    // A candidate is of no one document, so what goes of it goes by the hold's answer for the whole store.
    elsewhere: (went) =>
      went.went === "file"
        ? [
            {
              over: { form: "whole" },
              remove: (tx, _ctx, { ground, by, hold }) => {
                for (const left of leftOf(state, went)) takeOut(state, { tx, by, ground, hold }, went.document, left);
              },
            },
          ]
        : [],
  });
