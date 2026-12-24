// What an owner acknowledges of a case: a conflict it discloses, a document nothing outside confirms, or that a member's
// own matter names nobody private. Each is acknowledged by itself, over how it was shown.

import { sha256 } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { OF_MATTER, ofConflict, ofDocument } from "./acks.ts";
import type { Composition } from "./compose.ts";
import { compose } from "./compose.ts";
import { accept, refuse } from "./outcome.ts";
import type { RunOf } from "./runs.ts";
import { OWNERS, reach, reasonOf } from "./sight.ts";
import { putWords, runIn } from "./state.ts";
import { ACKNOWLEDGED } from "./tables.ts";
import { keyOf } from "./values.ts";

/** How each thing that may be acknowledged stands now, as it is shown; `null` where there is no such thing. */
function shownNow(made: Composition, of: Parameters<typeof keyOfAck>[0]): string | null {
  if ("conflict" in of)
    return (
      made.conflicts.find(({ candidate, finding }) => candidate === of.conflict && finding === of.finding)?.shown ??
      null
    );
  if ("selfAttested" in of) {
    const stated = [...made.materials.stated.values()].find(({ document }) => document === of.selfAttested);
    if (stated === undefined || !stated.relied || stated.shown.lacking.length === 0) return null;
    return sha256(keyOf([stated.document, stated.material.sha256, stated.shown.lacking]));
  }
  return made.ownMatterShown;
}
const keyOfAck = (
  of:
    | { readonly conflict: string; readonly finding: string }
    | { readonly selfAttested: string }
    | { readonly ownMatter: true },
): string =>
  "conflict" in of
    ? ofConflict(of.conflict, of.finding)
    : "selfAttested" in of
      ? ofDocument(of.selfAttested)
      : OF_MATTER;

// canon:kz6rn4 — The disclosure is stated and attributed
// canon:0pr841 — Publish a document whose co-attestation failed, by an acknowledgment
// canon:343836 — A write over a stale base is never silently applied
export const acknowledgeRun: RunOf<typeof C.acknowledgeForCase> = async (state, ctx, args) => {
  const reached = await reach(state, ctx, args, OWNERS);
  if (!reached.ok) return reached;
  const { shelf, draft } = reached.value;
  const { of } = args;
  const reason = "reason" in of ? reasonOf(state, of.reason) : null;
  if ("reason" in of && reason === null) return refuse("text_malformed");
  const made = await compose({
    shelf,
    ctx,
    draft,
    opens: "closed",
    publisher: ctx.caller,
    preparedAt: state.instant(),
    named: null,
  });
  if (shownNow(made, of) !== args.shown) return refuse("shown_moved");
  // canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
  if ("selfAttested" in of && !made.askedAgain.has(of.selfAttested)) return refuse("not_asked_again");
  const at = state.instant();
  const id = `ack:${state.draw(16)}`;
  const key = keyOfAck(of);
  shelf.write(ctx.caller, (tx) => {
    const [before] = runIn(
      tx,
      sql`SELECT ack FROM ${ACKNOWLEDGED} WHERE project = ${shelf.project} AND draft = ${draft.draft} AND thing = ${key}`,
    );
    if (before !== undefined) {
      putWords(tx, shelf, String(before.ack), null);
      runIn(tx, sql`DELETE FROM ${ACKNOWLEDGED} WHERE project = ${shelf.project} AND ack = ${before.ack ?? null}`);
    }
    runIn(
      tx,
      sql`INSERT INTO ${ACKNOWLEDGED} (project, ack, draft, thing, shown, by_actor, at) VALUES (${shelf.project}, ${id}, ${draft.draft}, ${key}, ${args.shown}, ${ctx.caller}, ${at})`,
    );
    putWords(tx, shelf, id, reason);
  });
  return accept({ by: ctx.caller, at });
};
