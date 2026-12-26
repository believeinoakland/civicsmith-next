// An owner lets what was deleted as unlawful to hold be brought in public again. Why is kept first, where members read it,
// and only then is the public docket told (`SAID_MOVES`).
import type { NotAnOwner, NotASession } from "@civicsmith/kernel-authority";
import { type Id, type Instant, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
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
import { LET_IN } from "./tables.ts";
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
): { readonly ok: true; readonly value: EntryRef } | Refused {
  const { publicDocket, publication, record } = state.given;
  if ("document" in asked) {
    const document = asked.document as Id<string>;
    if (!heldAndVisible(record, ctx, document).ok) return refuse("document_unknown");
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

export async function letInRun(
  state: State,
  ctx: CallContext,
  asked: Asked,
): Promise<{ readonly ok: true; readonly value: { readonly by: EntryRef; readonly at: Instant } } | Refused> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const over = deletionOver(state, ctx, asked.material);
  if (!over.ok) return over;
  const by = over.value;
  const { project } = must(
    publishedEdition(state.given.publication, { case: by.case, edition: 1 }),
    "a case's edition",
  );
  if (!owns(state, ctx.caller, project)) return refuse("not_an_owner", { items: [project] });
  const reason = given("reason", asked.reason, DOCKET_TEXT_MAX.reason);
  if (!reason.ok) return reason as Refused;

  const at = state.instant();
  const said = moved(SAID_MOVES, "none", "kept");
  state.transact(ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${LET_IN} (case_id, entry, project, by_actor, at, state) VALUES (${by.case}, ${by.entry}, ${project}, ${ctx.caller}, ${at}, ${said}) ON CONFLICT (case_id, entry) DO UPDATE SET by_actor = excluded.by_actor, at = excluded.at`,
    );
    return accept(giveReason(tx, { kind: "let_in", which: reasonOf(by), project }, reason.value));
  });
  const letIn = letInAgain(state.given.publicDocket, by, ctx.caller);
  if (!letIn.ok) {
    moved(SAID_MOVES, said, "refused");
    state.transact(ctx, (tx) => {
      runIn(tx, sql`DELETE FROM ${LET_IN} WHERE case_id = ${by.case} AND entry = ${by.entry}`);
      return accept(takeReason(tx, "let_in", reasonOf(by)));
    });
    return letIn.code === "signer_not_owner"
      ? refuse("not_an_owner", { items: [project] })
      : refuseWith(letIn.code, [fact("entry", by.entry)]);
  }
  moved(SAID_MOVES, said, "has_it");
  state.transact(ctx, (tx) =>
    accept(
      void runIn(
        tx,
        sql`UPDATE ${LET_IN} SET state = 'let_in' WHERE case_id = ${by.case} AND entry = ${by.entry} AND state = ${said}`,
      ),
    ),
  );
  return accept({ by, at });
}
