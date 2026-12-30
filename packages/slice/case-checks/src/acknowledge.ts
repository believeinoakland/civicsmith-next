// An owner's acknowledgment of one thing the case may carry only where one says that they know of it. The case is
// composed as it stands, and what is given back must be how the thing stands there. If it moves before the act is
// written, or later, the act reads as moved (`standing.ts`), so nothing need be asked again in the transaction.

import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { sql } from "@civicsmith/kernel-store";
import type { Acknowledged } from "@civicsmith/slice-case-check-forms";
import { draftHeld, draftNaming } from "@civicsmith/slice-case-drafts";
import { type AsShown, CASE_PREPARATION_TEXT_MAX } from "@civicsmith/slice-case-evidence";
import { draftFor } from "@civicsmith/slice-review-copies";
import { composedToLook, compositionOf, editionOf } from "./compose.ts";
import { type Acknowledgeable, thingKey } from "./making.ts";
import { markingBy } from "./marking.ts";
import type { Thing } from "./standing.ts";
import { isSession, keptUnder, nextAct, runIn, type State } from "./state.ts";
import { ACKNOWLEDGED, ACKNOWLEDGED_SALT, ACKNOWLEDGED_WORDS } from "./tables.ts";
import { accept, refuse, refuseFor, textOf, textRefused } from "./values.ts";

const { reason: REASON_MAX } = CASE_PREPARATION_TEXT_MAX;
export type AcknowledgeArgs = {
  readonly project: string;
  readonly draft: string;
  readonly shown: string;
  readonly of:
    | { readonly conflict: string; readonly finding: string }
    | { readonly selfAttested: string; readonly reason: string }
    | { readonly ownMatter: true }
    | { readonly personFacts: true }
    | { readonly marking: true };
};

/** The one door by which an owner comes to a draft, asked at the call and in the transaction (rule: who may act). */
// canon:yw3b6b — A hidden project answers as an id that names nothing
function ownerOn(state: State, ctx: CallContext, { project, draft }: AcknowledgeArgs) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const position = state.given.position(ctx, project as Id<string>);
  if (position !== "owner" && position !== "joined") return refuse("draft_unknown");
  const held = draftHeld(state.given.caseDrafts, project as Id<string>, draft);
  if (held === null) return refuse("draft_unknown");
  if (position !== "owner") return refuse("not_an_owner");
  if (held.stands.as === "published") return refuse("draft_published");
  return held.aside ? refuse("draft_aside") : accept(held);
}
const thingOf = (of: AcknowledgeArgs["of"], owner: string): Thing =>
  "conflict" in of
    ? { kind: "conflict", thing: of.conflict, finding: of.finding }
    : "selfAttested" in of
      ? { kind: "self_attested", thing: of.selfAttested, finding: "" }
      : "marking" in of
        ? markingBy(owner)
        : { kind: "ownMatter" in of ? "own_matter" : "person_facts", thing: "", finding: "" };

/** How a thing stands in the case as it would be composed now, where that is how it was shown; else `null`. Nothing of
 *  how far the project's thinking is opened is known here, and it is among the words that an owner of a member's own
 *  matter, or of a case that may give a fact about a person, reads; so of these the case is composed as it would be opened to the public too. */
async function standsAs(
  state: State,
  ctx: CallContext,
  { project, draft, shown }: AcknowledgeArgs,
  of: Thing,
): Promise<Acknowledgeable | null> {
  for (const opens of of.thing === "" ? (["closed", "public"] as const) : (["closed"] as const)) {
    const read = draftFor(state.given.copies, ctx, project as Id<string>, draft);
    if (!read.ok) return null;
    // A draft of a new case prepared before is named for an edition already, by which who read its statement is told.
    const { draft: whole } = read.value;
    const as = editionOf(whole) ?? draftNaming(state.given.caseDrafts, whole.project, whole.draft)?.as ?? null;
    const made = await composedToLook(state, ctx, {
      draft: whole,
      opens,
      as,
      attested: null,
      at: state.instant(),
    });
    const stands = made.ok ? compositionOf(made.value).making.acknowledgeable.get(thingKey(of)) : undefined;
    if (stands?.shown === (shown as AsShown)) return stands;
  }
  return null;
}

// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:kz6rn4 — The disclosure is stated and attributed
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
export async function acknowledgeRun(state: State, ctx: CallContext, args: AcknowledgeArgs) {
  const door = ownerOn(state, ctx, args);
  if (!door.ok) return door;
  const reason = "reason" in args.of ? textOf(args.of.reason, REASON_MAX) : null;
  if ("reason" in args.of) {
    if (reason === null) return textRefused("reason", args.of.reason, REASON_MAX);
    // The case states it for good.
    if (beginsWithAddress(reason)) return refuseFor("text_malformed", { name: "field", code: "reason" });
  }
  const of = thingOf(args.of, ctx.caller);
  const stands = await standsAs(state, ctx, args, of);
  if (stands === null) return refuse("shown_moved");
  if (!stands.asked) return refuse("not_asked_again");
  return state.transact(ctx, args.project, (tx) => {
    const again = ownerOn(state, ctx, args);
    if (!again.ok) return again;
    const { project, draft } = again.value;
    const [act, at, salt] = [nextAct(state, tx, project), state.instant(), state.drawn()];
    runIn(
      tx,
      sql`INSERT INTO ${ACKNOWLEDGED} (project, act, draft, kind, thing, finding, stood, by_actor, at, gone) VALUES (${project}, ${act}, ${draft}, ${of.kind}, ${of.thing}, ${of.finding}, ${keptUnder(salt, stands)}, ${ctx.caller}, ${at}, 0)`,
    );
    runIn(tx, sql`INSERT INTO ${ACKNOWLEDGED_SALT} (project, act, salt) VALUES (${project}, ${act}, ${salt})`);
    if (reason !== null)
      runIn(tx, sql`INSERT INTO ${ACKNOWLEDGED_WORDS} (project, act, reason) VALUES (${project}, ${act}, ${reason})`);
    return accept<Acknowledged>({ by: ctx.caller, at });
  });
}
