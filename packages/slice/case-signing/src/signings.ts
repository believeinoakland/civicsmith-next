// A signing: where it stands, its marks, how one is recorded and stopped, and what a caller is told of it.
import type { SigningKey } from "@civicsmith/kernel-credentials";
import {
  canonicalJson,
  compareInstants,
  type Id,
  type Instant,
  instantAt,
  type Sha256Hex,
  sha256,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { CaseDraftId } from "@civicsmith/slice-case-drafts";
import {
  type OwnersLooks,
  ownersAwaited,
  ownersLooked,
  type PreparationId,
  preparedWithheld,
  type VoidCause,
} from "@civicsmith/slice-case-preparation";
import type { OpenedTo } from "@civicsmith/slice-project-stances";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import { editionsOf } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import type { Named } from "./door.ts";
import { moveFilesOf } from "./files.ts";
import type { Mark } from "./marks.ts";
import { runIn, type State } from "./state.ts";
import { ASKING, GIVEN, OWING, REFERENCE, SESSION, SIGNATURE, SIGNING, STOPPED, WITHHELD } from "./tables.ts";
import { accept } from "./values.ts";

// canon:8ghvb1 — Undetermined is a first-class answer
export const PUBLISHING_TRIED_HOURS: typeof C.PUBLISHING_TRIED_HOURS = 24;
const HOUR = 60 * 60 * 1000;

export type Signing = Named & {
  readonly place: number;
  readonly preparation: PreparationId;
  /** The how-manieth signing of its prepared case it is, from one. */
  readonly number: number;
  /** The digest of the case's text; `null` once it was stopped, since that text may quote what is expunged later. */
  readonly text: Sha256Hex | null;
  readonly as: EditionRef;
  readonly draft: CaseDraftId;
  readonly by: Actor;
  readonly deliveredBy: Actor;
  readonly key: SigningKey;
  readonly signedAt: Instant;
  readonly opens: OpenedTo;
  readonly stoppedAt: Instant | null;
};
const signingOf = (row: Row): Signing =>
  ({
    project: String(row.project),
    place: Number(row.place),
    preparation: String(row.preparation),
    number: Number(row.number),
    text: row.text_digest === null ? null : String(row.text_digest),
    as: { case: String(row.case_id), edition: Number(row.edition) },
    draft: String(row.draft),
    by: String(row.by_actor),
    deliveredBy: String(row.delivered_by),
    key: String(row.key),
    signedAt: String(row.signed_at),
    opens: String(row.opens),
    stoppedAt: row.stopped_at === null ? null : String(row.stopped_at),
  }) as unknown as Signing;

// ---- the rows ----

/** Every signing of a project, in the order they were made. */
export const signingsOf = (state: State, project: Id<string>): readonly Signing[] =>
  state.rows(project, sql`SELECT * FROM ${SIGNING} WHERE project = ${project} ORDER BY place`).map(signingOf);
/** The signings of one prepared case, the last first. */
export const ofPreparation = (state: State, { project, preparation }: Named): readonly Signing[] =>
  state
    .rows(
      project,
      sql`SELECT * FROM ${SIGNING} WHERE project = ${project} AND preparation = ${preparation} ORDER BY number DESC`,
    )
    .map(signingOf);
/** A signing as its row stands now. */
export function asItIs(state: State, { project, place }: Signing): Signing {
  const [row] = state.rows(project, sql`SELECT * FROM ${SIGNING} WHERE project = ${project} AND place = ${place}`);
  if (row === undefined) throw new TypeError("case-signing: a signing is gone");
  return signingOf(row);
}

// ---- where it stands ----

/** When the signing's very text became public, or `null`. The published record alone says so: an edition of that number
 *  with another text is another's. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export function publicSince(state: State, { as, text }: Pick<Signing, "as" | "text">): Instant | null {
  const its = editionsOf(state.given.publication, as.case).find((one) => one.edition === as.edition);
  return its?.sha256 === text ? its.publishedAt : null;
}
export type Stands =
  | { readonly is: "stopped"; readonly at: Instant }
  | { readonly is: "published"; readonly at: Instant }
  | { readonly is: "publishing"; readonly until: Instant };
/** Where a signing stands: the contract's table, its rows in order. */
export function standsOf(state: State, signing: Signing): Stands {
  if (signing.stoppedAt !== null) return { is: "stopped", at: signing.stoppedAt };
  const at = publicSince(state, signing);
  if (at !== null) return { is: "published", at };
  return {
    is: "publishing",
    until: instantAt(Date.parse(signing.signedAt) + PUBLISHING_TRIED_HOURS * HOUR, "millisecond"),
  };
}
/** Whether its hours are over: from then on nothing of it is carried or published. */
const isOver = (state: State, until: Instant): boolean => compareInstants(until, state.instant()) <= 0;

// ---- its marks ----

/** A mark is the signing's number and a digest over what it is of, so that one given back for another case or another
 *  number is none of its. A prepared case has one text for good, and no digest of that goes in: whoever is shown a mark
 *  could test it. */
const markOf = (what: "ref" | "stamp", { project, preparation }: Named, number: number): string =>
  `${number}-${sha256(canonicalJson([what, project, preparation, number])).slice(0, 32)}`;
/** The signing of a prepared case that is to come next, or that a number names. */
export const refOf = (of: Named, number: number): C.SigningRef => markOf("ref", of, number) as C.SigningRef;
export const stampOf = (signing: Signing): C.SigningStamp => markOf("stamp", signing, signing.number) as C.SigningStamp;
/** The number a mark gives, or `null` for a text that is no mark. */
export const numberIn = (mark: string): number | null => {
  const read = /^([1-9][0-9]{0,8})-[0-9a-f]{32}$/.exec(mark);
  return read === null ? null : Number(read[1]);
};

// ---- what is left to do of it ----

/** Sets from when a signing is looked at again, `null` for how often it was tried in vain where that begins anew. */
export function owe(tx: Transaction, { project, place }: Signing, again: Instant, tries = 0): void {
  runIn(
    tx,
    sql`INSERT INTO ${OWING} (project, place, again, tries) VALUES (${project}, ${place}, ${again}, ${tries}) ON CONFLICT (project, place) DO UPDATE SET again = excluded.again, tries = excluded.tries`,
  );
}
/** Marks that nothing is left to do of it. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
export const settled = (tx: Transaction, { project, place }: Signing): void =>
  void runIn(tx, sql`DELETE FROM ${OWING} WHERE project = ${project} AND place = ${place}`);
export const isOwing = (state: State, { project, place }: Signing): boolean =>
  state.rows(project, sql`SELECT 1 FROM ${OWING} WHERE project = ${project} AND place = ${place}`).length > 0;

// ---- recording and stopping ----

/** A question that a finding was divided from, or one divided beside it, not published as the case was signed. */
export type Held = {
  readonly finding: Id<string>;
  readonly other: Id<string>;
  readonly as: "parent" | "sibling";
};
export type ToRecord = Omit<Signing, "place" | "text" | "stoppedAt"> & {
  readonly text: Sha256Hex;
  readonly session: string;
  readonly given: Sha256Hex;
  readonly signatures: C.Signatures;
  readonly withheld: readonly Mark[];
  readonly references: readonly Held[];
};
/** Writes a signing in a transaction, all but its files, and ends what asked for one of its draft. */
export function record(state: State, tx: Transaction, made: ToRecord): Signing {
  const { project, as } = made;
  const [last] = runIn(tx, sql`SELECT max(place) AS last FROM ${SIGNING} WHERE project = ${project}`);
  const place = Number(last?.last ?? 0) + 1;
  runIn(
    tx,
    sql`INSERT INTO ${SIGNING} (project, place, preparation, number, text_digest, case_id, edition, draft, by_actor, delivered_by, key, signed_at, opens) VALUES (${project}, ${place}, ${made.preparation}, ${made.number}, ${made.text}, ${as.case}, ${as.edition}, ${made.draft}, ${made.by}, ${made.deliveredBy}, ${made.key}, ${made.signedAt}, ${made.opens})`,
  );
  runIn(tx, sql`INSERT INTO ${SESSION} (project, place, session) VALUES (${project}, ${place}, ${made.session})`);
  runIn(tx, sql`INSERT INTO ${GIVEN} (project, place, digest) VALUES (${project}, ${place}, ${made.given})`);
  for (const mark of made.withheld)
    runIn(tx, sql`INSERT INTO ${WITHHELD} (project, place, mark) VALUES (${project}, ${place}, ${mark})`);
  for (const { finding, other, as: linkAs } of made.references)
    runIn(
      tx,
      sql`INSERT INTO ${REFERENCE} (project, place, finding, other, link_as) VALUES (${project}, ${place}, ${finding}, ${other}, ${linkAs})`,
    );
  const { signatures } = made;
  const all = [
    ["case", "", signatures.case],
    ...signatures.findings.map((one) => ["finding", one.finding, one.signature]),
    ...signatures.evidence.map((one) => ["evidence", one.material, one.signature]),
  ];
  for (const [nth, [part, name, signature]] of all.entries())
    runIn(
      tx,
      sql`INSERT INTO ${SIGNATURE} (project, place, nth, part, name, signature) VALUES (${project}, ${place}, ${nth}, ${part ?? ""}, ${name ?? ""}, ${signature ?? ""})`,
    );
  endAskings(tx, made, made.signedAt);
  const signing = { ...made, place, stoppedAt: null };
  owe(tx, signing, instantAt(state.given.clock.now() + HOUR, "millisecond"));
  return signing;
}
/** Ends what asked the owners to sign a draft's case. */
export const endAskings = (
  tx: Transaction,
  { project, draft }: Pick<Signing, "project" | "draft">,
  at: Instant,
): void =>
  void runIn(
    tx,
    sql`UPDATE ${ASKING} SET ended_at = ${at} WHERE project = ${project} AND draft = ${draft} AND ended_at IS NULL`,
  );
/** The signatures of a signing that is neither public nor stopped, as they were given. */
export function signaturesOf(state: State, { project, place }: Signing): C.Signatures {
  const rows = state
    .rows(project, sql`SELECT * FROM ${SIGNATURE} WHERE project = ${project} AND place = ${place} ORDER BY nth`)
    .map((row) => ({ part: String(row.part), name: String(row.name), signature: String(row.signature) }));
  const of = (part: string) => rows.filter((row) => row.part === part);
  return {
    case: of("case")[0]?.signature ?? "",
    findings: of("finding").map(({ name, signature }) => ({ finding: name, signature })),
    evidence: of("evidence").map(({ name, signature }) => ({ material: name, signature })),
  };
}
export const clearSignatures = (tx: Transaction, { project, place }: Signing): void =>
  void runIn(tx, sql`DELETE FROM ${SIGNATURE} WHERE project = ${project} AND place = ${place}`);
/** Whether these signatures are the ones a signing was made with. */
export function isGiven(state: State, { project, place }: Signing, digest: Sha256Hex): boolean {
  const [row] = state.rows(project, sql`SELECT digest FROM ${GIVEN} WHERE project = ${project} AND place = ${place}`);
  return row !== undefined && String(row.digest) === digest;
}
/** What the case of a signing withholds the source of, by its marks. */
export const withheldBy = (state: State, { project, place }: Signing): readonly Mark[] =>
  state
    .rows(project, sql`SELECT mark FROM ${WITHHELD} WHERE project = ${project} AND place = ${place}`)
    .map((row) => String(row.mark) as Mark);

/** Why a signing is stopped: the code; what had changed, where its check no longer held; and which checks failed or
 *  what was wanted, by their codes. */
export type Reason = {
  readonly why: C.StoppedBy;
  readonly changed: readonly VoidCause[];
  readonly failed: readonly string[];
};
/** Stops a signing that is neither public nor stopped already, and answers whether it did. Whether it is public is asked
 *  in the turn that writes. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export function stop(
  state: State,
  signing: Signing,
  { why, changed, failed }: Reason,
  ctx: CallContext | null,
): boolean {
  if (standsOf(state, asItIs(state, signing)).is !== "publishing") return false;
  const { project, place } = signing;
  const at = state.instant();
  state.transact(project, ctx, (tx) => {
    runIn(
      tx,
      sql`UPDATE ${SIGNING} SET stopped_at = ${at}, text_digest = NULL WHERE project = ${project} AND place = ${place}`,
    );
    runIn(
      tx,
      sql`INSERT INTO ${STOPPED} (project, place, why, changed, failed) VALUES (${project}, ${place}, ${why}, ${JSON.stringify(changed)}, ${JSON.stringify(failed)})`,
    );
    clearSignatures(tx, signing);
    runIn(tx, sql`DELETE FROM ${WITHHELD} WHERE project = ${project} AND place = ${place}`);
    runIn(tx, sql`DELETE FROM ${REFERENCE} WHERE project = ${project} AND place = ${place}`);
    if (moveFilesOf(tx, signing, "stopped") > 0) owe(tx, signing, at);
    else settled(tx, signing);
    return accept(true);
  });
  return true;
}
export const GAVE_UP: Reason = { why: "gave_up", changed: [], failed: [] };
export const NOT_AGREED: Reason = { why: "owners_not_agreed", changed: [], failed: [] };
/** What the owners of a project may see, taken right before a turn that asks whether they agree. */
export const looksAt = (state: State, project: Id<string>): Promise<OwnersLooks> =>
  ownersLooked(state.given.preparing, project);
/** Whether every owner agrees to a case now, nothing being left for them to decide on, and none took it back since it was
 *  signed, `null` for one not signed. It is asked in the very turn that goes by it. */
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
export const isAgreed = (
  state: State,
  { project, preparation }: Named,
  since: Instant | null,
  looks: OwnersLooks | null,
): boolean => ownersAwaited(state.given.preparing, project, preparation, since, looks)?.length === 0;
/** Why nothing more of a signing that reads `publishing` may be done, though the stop isn't written yet, or `null`.
 *  Without looks, as where nothing can be waited for, it goes by the owners' acts alone. */
export function whyOver(state: State, signing: Signing, until: Instant, looks: OwnersLooks | null): Reason | null {
  if (isOver(state, until)) return GAVE_UP;
  return isAgreed(state, signing, signing.signedAt, looks) ? null : NOT_AGREED;
}
/** A signing as an act comes to it: one that is over is stopped by whoever comes first. */
export function metBy(state: State, ctx: CallContext, signing: Signing, looks: OwnersLooks): Signing {
  const stands = standsOf(state, signing);
  const over = stands.is === "publishing" ? whyOver(state, signing, stands.until, looks) : null;
  if (over !== null) stop(state, signing, over, ctx);
  return asItIs(state, signing);
}

// ---- what a caller is told ----

/** Whether the caller may see all that the case rests on, as an owner. */
function seesAll(state: State, ctx: CallContext, { project, preparation }: Named): boolean {
  const told = preparedWithheld(state.given.preparing, ctx, project, preparation);
  return told.ok && !told.value.unseen;
}
/** What a stop's code is told as to whoever may not be told all of it. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
const TOLD_TO_ALL: ReadonlySet<C.StoppedBy> = new Set<C.StoppedBy>(["not_held", "owners_not_agreed", "gave_up"]);
/** Why a signing was stopped, as this caller is told it. */
export function reasonTold(
  state: State,
  ctx: CallContext,
  signing: Signing,
): Pick<Extract<C.SigningStands, { readonly is: "stopped" }>, "why" | "changed" | "failed"> {
  const { project, place } = signing;
  const [row] = state.rows(project, sql`SELECT * FROM ${STOPPED} WHERE project = ${project} AND place = ${place}`);
  if (row === undefined) throw new TypeError("case-signing: a stop has no reason");
  const why = String(row.why) as C.StoppedBy;
  const changed = JSON.parse(String(row.changed)) as readonly VoidCause[];
  if (seesAll(state, ctx, signing)) return { why, changed, failed: JSON.parse(String(row.failed)) };
  return { why: TOLD_TO_ALL.has(why) ? why : "case_not_ready", changed, failed: null };
}
/** A signing as a caller who has joined its project is told it. */
export function shown(state: State, ctx: CallContext, signing: Signing): C.SigningShown {
  const stands = standsOf(state, signing);
  return {
    preparation: signing.preparation,
    as: signing.as,
    by: signing.by,
    deliveredBy: signing.deliveredBy,
    key: signing.key,
    signedAt: signing.signedAt,
    stands: stands.is === "stopped" ? { ...stands, ...reasonTold(state, ctx, signing) } : stands,
    stamp: stampOf(signing),
  };
}
