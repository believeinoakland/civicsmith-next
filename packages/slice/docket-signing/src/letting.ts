// An owner lets what was deleted as unlawful to hold be brought in public again. Why is kept first, where members read it,
// and only then is the public docket told (`SAID_MOVES`).
import type { NotAnOwner, NotASession } from "@civicsmith/kernel-authority";
import { type Id, type Instant, parseId, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import { DOCKET_TEXT_MAX, type DocumentUnknown, type TextMalformed } from "@civicsmith/slice-docket";
import {
  type CaseUnknown,
  docketEntryAt,
  type EntryRef,
  type EntryUnknown,
  letInAgain,
  unlawfulOver,
} from "@civicsmith/slice-public-docket";
import { CASE_KIND, editionsOf, publishedEdition } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { given } from "./prepare.ts";
import { giveReason, isSession, moved, owns, runIn, SAID_MOVES, type State, takeReason } from "./state.ts";
import { LET_IN, REASONS } from "./tables.ts";
import { accept, fact, must, refuse, refuseWith, type Told } from "./values.ts";

type Asked = {
  readonly material: { readonly case: string; readonly entry: number } | { readonly document: string };
  readonly reason: string;
};
type Refused = Told<
  CaseUnknown | EntryUnknown | DocumentUnknown | C.NotRefused | NotAnOwner | NotASession | TextMalformed
>;
export const reasonOf = ({ case: of, entry }: EntryRef): string => `${of}#${entry}`;

/** The deletion that keeps what is asked for from being brought in public, or why there is none. */
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
function deletionOver(
  state: State,
  ctx: CallContext,
  asked: Asked["material"],
  same: string,
): { readonly ok: true; readonly value: EntryRef } | Refused {
  const { publicDocket, publication, record } = state.given;
  if ("document" in asked) {
    const document = asked.document as Id<string>;
    if (!heldAndVisible(record, ctx, document).ok) return refuse("document_unknown");
    // What a stopped call of theirs left comes first: the public docket may have that already, and would name another.
    const [left] = state.rows(
      sql`SELECT case_id, entry FROM ${LET_IN} WHERE state = 'said' AND by_actor = ${ctx.caller} AND asked = ${same}`,
    );
    if (left !== undefined) return accept({ case: String(left.case_id) as Id<"CASE">, entry: Number(left.entry) });
    const by = unlawfulOver(publicDocket, document);
    return by === null ? refuse("not_refused", { items: [document] }) : accept(by);
  }
  const of = parseId(CASE_KIND, asked.case);
  if (!of.ok || editionsOf(publication, of.value).length === 0) return refuse("case_unknown");
  const found = docketEntryAt(publicDocket, of.value, asked.entry);
  const isDeletion = found.ok && ["document_deletion", "copy_deletion"].includes(found.value.kind);
  if (!isDeletion) return refuseWith("entry_unknown", [fact("entry", asked.entry)]);
  const [row] = state.rows(
    sql`SELECT state FROM ${LET_IN} WHERE case_id = ${of.value} AND entry = ${asked.entry} AND state = 'let_in'`,
  );
  if (row !== undefined) return refuseWith("not_refused", [fact("entry", asked.entry)]);
  return accept({ case: of.value, entry: asked.entry });
}

/** A digest, under the package's own secret, of what is asked to be let in. */
const sameAs = (state: State, asked: Asked["material"]): string =>
  sha256(`${state.secret()}\n${JSON.stringify("document" in asked ? [asked.document] : [asked.case, asked.entry])}`);
/** What a stopped call left of letting in what a deletion took, with why. */
const leftOf = (state: State, { case: of, entry }: EntryRef): Row | undefined =>
  state.rows(
    sql`SELECT l.by_actor, l.at, r.words FROM ${LET_IN} l LEFT JOIN ${REASONS} r ON r.kind = 'let_in' AND r.which = ${reasonOf({ case: of, entry })} WHERE l.case_id = ${of} AND l.entry = ${entry} AND l.state = 'said'`,
  )[0];

/** Tells the public docket of what was kept, and keeps that it has it; or takes back what was kept where it refuses. */
function tellBelow(state: State, ctx: CallContext | null, by: EntryRef, owner: Actor): ReturnType<typeof letInAgain> {
  const letIn = letInAgain(state.given.publicDocket, by, owner);
  if (!letIn.ok) {
    moved(SAID_MOVES, "said", "refused");
    state.transact(ctx, (tx) => {
      runIn(tx, sql`DELETE FROM ${LET_IN} WHERE case_id = ${by.case} AND entry = ${by.entry}`);
      return accept(takeReason(tx, "let_in", reasonOf(by)));
    });
    return letIn;
  }
  moved(SAID_MOVES, "said", "has_it");
  state.transact(ctx, (tx) =>
    accept(
      void runIn(
        tx,
        sql`UPDATE ${LET_IN} SET state = 'let_in' WHERE case_id = ${by.case} AND entry = ${by.entry} AND state = 'said'`,
      ),
    ),
  );
  return letIn;
}

// canon:xx89t3 — Every authored act is attributed
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export async function letInRun(
  state: State,
  ctx: CallContext,
  asked: Asked,
): Promise<{ readonly ok: true; readonly value: { readonly by: EntryRef; readonly at: Instant } } | Refused> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const same = sameAs(state, asked.material);
  const over = deletionOver(state, ctx, asked.material, same);
  if (!over.ok) return over;
  const by = over.value;
  const { project } = must(
    publishedEdition(state.given.publication, { case: by.case, edition: 1 }),
    "a case's edition",
  );
  if (!owns(state, ctx.caller, project)) return refuse("not_an_owner", { items: [project] });
  const reason = given("reason", asked.reason, DOCKET_TEXT_MAX.reason);
  if (!reason.ok) return reason as Refused;

  const left = leftOf(state, by);
  if (left !== undefined && left.by_actor !== ctx.caller) {
    // Another owner's act, which the public docket may have already: it stays theirs, and what is asked is asked anew.
    tellBelow(state, null, by, String(left.by_actor) as Actor);
    return letInRun(state, ctx, asked);
  }
  // The same again was said when it was said first.
  const at = left?.words === reason.value ? (String(left.at) as Instant) : state.instant();
  const said = left === undefined ? moved(SAID_MOVES, "none", "kept") : "said";
  state.transact(ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${LET_IN} (case_id, entry, project, by_actor, at, asked, state) VALUES (${by.case}, ${by.entry}, ${project}, ${ctx.caller}, ${at}, ${same}, ${said}) ON CONFLICT (case_id, entry) DO UPDATE SET at = excluded.at, asked = excluded.asked`,
    );
    return accept(giveReason(tx, { kind: "let_in", which: reasonOf(by), project }, reason.value));
  });
  const letIn = tellBelow(state, ctx, by, ctx.caller);
  if (letIn.ok) return accept({ by, at });
  return letIn.code === "signer_not_owner"
    ? refuse("not_an_owner", { items: [project] })
    : refuseWith(letIn.code, [fact("entry", by.entry)]);
}
