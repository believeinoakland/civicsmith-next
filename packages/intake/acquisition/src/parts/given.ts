// What was given to the packages that hold names, dates and memberships: kept here as it was given, since each is told in
// the same words once no reading gives it any longer. A thing is written before it is given, so that a run cut off after
// it was taken still knows of it.
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
import { canonicalExtent, type Extent } from "@civicsmith/found-passages";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Reference } from "@civicsmith/substrate-entities";
import { owe } from "../queue.ts";
import { asFlag, asJson, flagIn, runIn, type State, textIn } from "../state.ts";
import { GIVEN, GIVEN_BY } from "../tables.ts";
import { digestOf, plain } from "../values.ts";
import type { PartRow } from "./held.ts";

/** What is given, by the kind of interpretation that draws it. */
export type GivenKind = "names" | "dates" | "agenda_files";
/** A thing to give: its value as it is given, and the digest it is one by, in which a place counts by its canonical form
 *  and not by its name for a reader, which another reading may give otherwise. */
export type Thing = { readonly digest: string; readonly value: JsonValue };
export type GivenRow = Thing & {
  readonly state: "giving" | "given" | "refused" | "gone";
  /** What the holder answered: a date's id; or, for one refused, why. */
  readonly answered: string | null;
  readonly resolved: boolean;
};
const givenIn = (row: Row): GivenRow => ({
  digest: String(row.digest),
  value: JSON.parse(String(row.value)) as JsonValue,
  state: String(row.state) as GivenRow["state"],
  answered: textIn(row.answered),
  resolved: flagIn(row.resolved),
});
export function givenRow(state: State, document: string, kind: GivenKind, digest: string): GivenRow | null {
  const row = state.row(
    sql`SELECT * FROM ${GIVEN} WHERE document = ${document} AND kind = ${kind} AND digest = ${digest}`,
  );
  return row === null ? null : givenIn(row);
}

const placed = (extent: unknown): string => canonicalExtent(extent as Extent);
export const digestOfReference = ({ passage, text, key, name }: Reference): string =>
  digestOf(asJson([placed(passage.extent), text, key, name]));
export const thingOfReference = (reference: Reference): Thing => ({
  digest: digestOfReference(reference),
  value: plain(reference),
});
export const digestOfDate = (extent: unknown, kind: string, value: string): string =>
  digestOf(asJson([placed(extent), kind, value]));
export const digestOfFile = (extent: unknown, file: string): string => digestOf(asJson([placed(extent), file]));

/** Whether any of the references was given, as exactly that, and resolved to an entity. */
export const isResolved = (state: State, document: string, references: readonly Reference[]): boolean =>
  references.some((one) => givenRow(state, document, "names", digestOfReference(one))?.resolved === true);

/** Writes that a giver gives things. One given already stands as it was first given. */
export function giving(
  tx: Transaction,
  { document }: Pick<PartRow, "document">,
  kind: GivenKind,
  giver: string,
  things: readonly Thing[],
): void {
  for (const { digest, value } of things) {
    runIn(
      tx,
      sql`INSERT INTO ${GIVEN} (document, kind, digest, value, state) VALUES (${document}, ${kind}, ${digest}, ${asJson(value)}, 'giving') ON CONFLICT (document, kind, digest) DO UPDATE SET state = 'giving' WHERE state = 'gone'`,
    );
    runIn(
      tx,
      sql`INSERT INTO ${GIVEN_BY} (document, kind, digest, giver) VALUES (${document}, ${kind}, ${digest}, ${giver}) ON CONFLICT DO NOTHING`,
    );
  }
}
/** Writes what became of a thing given. */
export const setGiven = (
  tx: Transaction,
  document: string,
  kind: GivenKind,
  digest: string,
  to: Partial<Pick<GivenRow, "answered" | "resolved">> & Pick<GivenRow, "state">,
): void =>
  void runIn(
    tx,
    sql`UPDATE ${GIVEN} SET state = ${to.state}, answered = coalesce(${to.answered ?? null}, answered), resolved = ${asFlag(to.resolved ?? false)} WHERE document = ${document} AND kind = ${kind} AND digest = ${digest}`,
  );
/** Drops a thing that its holder can't take now, so that it is given when it is met again. */
export function neverGiven(tx: Transaction, document: string, kind: GivenKind, digest: string): void {
  runIn(tx, sql`DELETE FROM ${GIVEN} WHERE document = ${document} AND kind = ${kind} AND digest = ${digest}`);
  runIn(tx, sql`DELETE FROM ${GIVEN_BY} WHERE document = ${document} AND kind = ${kind} AND digest = ${digest}`);
}
export const givenBy = (state: State, document: string, kind: GivenKind, giver: string): readonly string[] =>
  state
    .rows(sql`SELECT digest FROM ${GIVEN_BY} WHERE document = ${document} AND kind = ${kind} AND giver = ${giver}`)
    .map((row) => String(row.digest));
/** A giver gives these things and no others: what it gave besides is no longer given, unless another part or a member's
 *  statement gives it. It is written after everything new was given, since giving a thing anew takes its mark away. */
export function givesOnly(
  state: State,
  tx: Transaction,
  { document }: Pick<PartRow, "document">,
  kind: GivenKind,
  giver: string,
  things: readonly Thing[],
): void {
  giving(tx, { document }, kind, giver, things);
  const now = new Set(things.map(({ digest }) => digest));
  for (const digest of givenBy(state, document, kind, giver))
    if (!now.has(digest))
      runIn(
        tx,
        sql`DELETE FROM ${GIVEN_BY} WHERE document = ${document} AND kind = ${kind} AND digest = ${digest} AND giver = ${giver}`,
      );
  if (staleOf(state, document, 1).length > 0) owe(state, tx, { document, kind: "stale" });
}
/** Things that were given, or were about to be, and that nothing gives now. */
export const staleOf = (
  state: State,
  document: string,
  most: number,
): readonly (GivenRow & { readonly kind: GivenKind })[] =>
  state
    .rows(
      sql`SELECT * FROM ${GIVEN} g WHERE g.document = ${document} AND g.state <> 'gone' AND NOT EXISTS (SELECT 1 FROM ${GIVEN_BY} b WHERE b.document = g.document AND b.kind = g.kind AND b.digest = g.digest) ORDER BY g.kind, g.digest LIMIT ${most}`,
    )
    .map((row) => ({ ...givenIn(row), kind: String(row.kind) as GivenKind }));
