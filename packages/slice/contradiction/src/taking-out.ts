// What is taken out of candidates that stay, once something read in a document is to go: of a letter whose file gave way,
// and of a document expunged that no side is in.
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { SideName } from "../contract.ts";
import { type Clearing, clear, keepHold } from "./clearing.ts";
import { evidenceReadIn, readBeside, sideNamed } from "./given-way.ts";
import { must } from "./outcome.ts";
import { pairKey, sideKey } from "./sides.ts";
import { type ContradictionState, runIn } from "./state.ts";
import { ACT, CANDIDATE, EVIDENCE, READ_BESIDE, REASONS, RECOMMENDATION, SIDE, WORDS } from "./tables.ts";
import { bit, json } from "./values.ts";

/** What was read in a document up to an instant and at it. */
type Read = { readonly document: Id<string>; readonly until: string };
const isOf = ({ until }: Read, at: unknown): boolean => Date.parse(String(at)) <= Date.parse(until);
type Kept = { readonly went?: true; readonly passage?: { readonly document: string } };
type Through = {
  readonly entity?: string;
  readonly passage?: { readonly document: string; readonly address?: string };
};

/** What one candidate still has of what was read in the file. */
export type Left = {
  readonly candidate: string;
  /** Its row, `null` where nothing of that goes but what showed a difference. */
  readonly row: Row | null;
  /** Whether a side stood in it, so that the words quoted and an entity that joined the two go. */
  readonly isSides: boolean;
  /** The sides whose passage goes. */
  readonly sides: readonly SideName[];
  /** Whether the machine's reason goes, and which of its recommendations. */
  readonly reason: boolean;
  readonly proposals: readonly string[];
  /** What showed a difference, by its place. */
  readonly shown: readonly number[];
};

/** What joined two sides, once it is of what went: an entity that a side's document named isn't named any more, and a
 *  passage by its document alone, by which it is told that it went. */
function throughLeft(row: Row, document: string, isSides: boolean): string | null {
  if (row.through === null) return null;
  const { entity, passage } = json<Through>(row.through);
  if (entity !== undefined) return isSides ? null : String(row.through);
  return passage?.document === document ? canonicalJson({ passage: { document } }) : String(row.through);
}

/** Everything left here of what was read in a document. */
export function leftOf(state: ContradictionState, went: Read): readonly Left[] {
  const { document } = went;
  const rows = state
    .rows(
      sql`SELECT c.* FROM ${CANDIDATE} c WHERE json_extract(c.through, '$.passage.document') = ${document} OR c.candidate IN (SELECT candidate FROM ${SIDE} WHERE document = ${document} UNION SELECT candidate FROM ${READ_BESIDE} WHERE document = ${document}) ORDER BY c.n`,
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
    const stood = sql`SELECT 1 AS held FROM ${SIDE} WHERE candidate = ${candidate} AND document = ${document}`;
    const isSides = state.row(stood) !== null;
    const { passage: joining } = json<Through>(row.through ?? "{}");
    const isRead = (thing: string): boolean =>
      isSides || joining?.document === document || readBeside(state, thing).some((one) => one === document);
    const reason = bit(row.machine) && isRead(candidate) && state.row(isWorded) !== null;
    const proposals = state
      .rows(
        sql`SELECT r.proposal, r.at FROM ${RECOMMENDATION} r JOIN ${REASONS} w ON w.proposal = r.proposal WHERE r.candidate = ${candidate} AND r.machine = 1`,
      )
      .flatMap(({ proposal, at }) => (isOf(went, at) && isRead(String(proposal)) ? [String(proposal)] : []));
    const isJoined = throughLeft(row, document, isSides) !== (row.through === null ? null : String(row.through));
    if (sides.length > 0 || reason || proposals.length > 0 || isJoined || (isSides && row.quoted !== null))
      found.set(candidate, { candidate, row, isSides, sides, reason, proposals, shown: [] });
  }
  const evidence = state.rows(
    sql`SELECT e.*, a.at FROM ${EVIDENCE} e JOIN ${ACT} a ON a.act = e.act WHERE json_extract(e.shown, '$.gone') IS NULL ORDER BY e.n`,
  );
  for (const row of evidence) {
    if (!isOf(went, row.at) || !evidenceReadIn(state, row).some((one) => one === document)) continue;
    const candidate = String(row.candidate);
    const { shown, ...rest } = found.get(candidate) ?? {
      ...{ candidate, row: null, isSides: false, sides: [], reason: false, proposals: [], shown: [] },
    };
    found.set(candidate, { ...rest, shown: [...shown, Number(row.n)] });
  }
  return [...found.values()];
}

/** Takes it out of one candidate, whose rows stay, with who did what and when, and every word that a member wrote. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:y69pab — A candidate is append-only
export function takeOut(state: ContradictionState, clearing: Clearing, document: Id<string>, left: Left): void {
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
      sql`UPDATE ${CANDIDATE} SET a = ${kept.a}, b = ${kept.b}, pair = ${pair}, quoted = ${left.isSides ? null : (row.quoted ?? null)}, through = ${throughLeft(row, document, left.isSides)} WHERE candidate = ${candidate}`,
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
