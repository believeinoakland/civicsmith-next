// What a member of the project is shown of a prepared case, in a list and whole.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { judgeCase, seenOfCase } from "@civicsmith/slice-case-checks";
import { CASE_PREPARATION_PAGE_MAX } from "@civicsmith/slice-case-evidence";
import type * as C from "../contract.ts";
import type { AnswerOf } from "./declare.ts";
import { draftMoved, type Held, heldBefore, heldBy, isOpen, keptOf, rulesMoved } from "./held.ts";
import { looksOf, objectionsTo, ownersOf, seesAllOf } from "./owners.ts";
import { actBefore, isSession, positionAt, positionIn, type State } from "./state.ts";
import { accept, limitOf, refuse } from "./values.ts";
import { toldOf } from "./voiding.ts";

export type Named = { readonly project: string; readonly preparation: string };
/** The one door by which a member comes to a prepared case, asked at each call and again after whatever waited, in the
 *  turn that writes (rule: who may act). `as` is what the act asks of them. */
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
export function reached(state: State, ctx: CallContext, named: Named): ReachedBy<never>;
export function reached(state: State, ctx: CallContext, named: Named, as: "owner"): ReachedBy<"not_an_owner">;
export function reached(
  state: State,
  ctx: CallContext,
  named: Named,
  as: "preparer",
): ReachedBy<"not_an_owner" | "prepared_by_another">;
export function reached(
  state: State,
  ctx: CallContext,
  { project, preparation }: Named,
  as: "member" | "owner" | "preparer" = "member",
): ReachedBy<"not_an_owner" | "prepared_by_another"> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const position = positionIn(state, ctx, project);
  if (position === null) return refuse("preparation_unknown");
  const held = heldBy(state, project, preparation);
  if (held === null) return refuse("preparation_unknown");
  if (as !== "member" && position !== "owner") return refuse("not_an_owner");
  return as === "preparer" && held.by !== ctx.caller ? refuse("prepared_by_another") : accept(held);
}
type ReachedBy<K extends string> =
  | { readonly ok: true; readonly value: Held }
  | { readonly ok: false; readonly code: "not_a_session" | "preparation_unknown" | K };

/** A prepared case as it is listed, in this call's sight, but for where its owners stand. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function caseShown(state: State, ctx: CallContext, held: Held): Omit<C.PreparedShown, "owners"> {
  const { preparation, draft, as, by, at, sha256, opens } = held;
  const seen = seenOfCase(state.given.checking, ctx, held.pins);
  const isSeen = new Set<string>(seen.findings);
  const { stands, moved } = toldOf(state, held);
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  const isWhole = !seen.unseen && positionIn(state, ctx, held.draft.project) === "owner";
  const rules = isWhole ? rulesMoved(held, moved) : [];
  return {
    preparation,
    draft: draft.draft,
    as,
    by,
    at,
    // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
    sha256: stands.is === "void" ? null : sha256,
    findings: held.findings.flatMap(({ key: _, ...one }) => (isSeen.has(one.finding) ? [one] : [])),
    beneath: seen.beneath,
    unseen: seen.unseen,
    opens,
    draftMoved: draftMoved(state, held),
    // A finding beneath one of the case's may have moved too: what isn't among those it states is said by `unseen` alone.
    state:
      stands.is === "void"
        ? {
            ...stands,
            findings: stands.findings.filter((one) => isSeen.has(one)),
            ...(rules.length > 0 && { rules }),
          }
        : stands,
  };
}
/** The same with where its owners stand, by the looks taken of them. */
export function shownOf(state: State, ctx: CallContext, held: Held, looks: C.OwnersLooks | null): C.PreparedShown {
  const shown = caseShown(state, ctx, held);
  const isStillOpen = isOpen(shown.state);
  // Who can't agree yet, for want of sight, is told only to one who can share it with them.
  const isShared = isStillOpen && !shown.unseen && positionIn(state, ctx, held.draft.project) === "owner";
  return {
    ...shown,
    owners: ownersOf(state, held, isStillOpen, looks).map(({ owner, stands: its, at: since }) => ({
      owner,
      stands: its,
      at: since,
      seesAll: isShared ? seesAllOf(state, held, owner) : null,
    })),
  };
}

/** A prepared case as it is listed, after the commit of an act on it. Of one that nobody has agreed to, or that may be
 *  signed no more, no looks are needed. */
export function shownAgain(
  state: State,
  ctx: CallContext,
  project: string,
  preparation: string,
  looks: C.OwnersLooks | null = null,
): C.PreparedShown {
  const held = heldBy(state, project, preparation);
  if (held === null) throw new TypeError("case-preparation: a case an act was on is not held");
  return shownOf(state, ctx, held, looks);
}

export async function listRun(
  state: State,
  ctx: CallContext,
  { project, after, limit }: { readonly project: string; readonly after: string | null; readonly limit: number },
) {
  // Asked before what waits too, so that a project the caller can't learn of answers as soon as one that isn't there.
  if (!isSession(ctx)) return refuse("not_a_session");
  if (positionIn(state, ctx, project) === null) return refuse("project_unknown");
  const looks = await looksOf(state, project);
  if (positionIn(state, ctx, project) === null) return refuse("project_unknown");
  const from = actBefore(state, project, after);
  if (!from.ok) return from;
  const most = limitOf(limit, CASE_PREPARATION_PAGE_MAX);
  const found = heldBefore(state, project, from.value, most + 1);
  const page = found.slice(0, most);
  const last = page.at(-1);
  return accept({
    items: page.map((held) => shownOf(state, ctx, held, looks)),
    next: found.length > most && last !== undefined ? positionAt(state, project, last.act) : null,
  });
}

/** The text of a case for a call that is shown it: `null` once the case has its check no more, or where it rests on
 *  anything the caller may not see (rule: the text). */
const textFor = (held: Held, shown: C.PreparedShown): string | null =>
  isOpen(shown.state) && !shown.unseen ? held.text : null;

// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
// canon:cg6zej — Publication ceremony
export async function readRun(
  state: State,
  ctx: CallContext,
  named: Named,
): Promise<Outcome<AnswerOf<typeof C.readPrepared>, "not_a_session" | "preparation_unknown">> {
  const entered = reached(state, ctx, named);
  if (!entered.ok) return entered;
  const looks = await looksOf(state, named.project);
  const door = reached(state, ctx, named);
  if (!door.ok) return door;
  const first = shownOf(state, ctx, door.value, looks);
  const text = textFor(door.value, first);
  const untold = { notices: null, documents: null, bar: null, weighed: null, objections: null } as const;
  const kept = keptOf(door.value);
  if (text === null || kept === null || state.given.position(ctx, named.project as Id<string>) !== "owner")
    return accept({ ...first, text, ...untold });
  const judged = await judgeCase(state.given.checking, ctx, kept);
  const looksNow = await looksOf(state, named.project);
  // That waited, so whether anything may be given is asked again.
  const again = reached(state, ctx, named);
  if (!again.ok) return again;
  const shown = shownOf(state, ctx, again.value, looksNow);
  const now = textFor(again.value, shown);
  if (now === null || state.given.position(ctx, named.project as Id<string>) !== "owner")
    return accept({ ...shown, text: now, ...untold });
  const objections = objectionsTo(state, again.value);
  if (!judged.ok) return accept({ ...shown, text: now, ...untold, objections });
  const { notices, documents, bar, findings: weighed } = judged.value;
  return accept({ ...shown, text: now, notices, documents, bar, weighed, objections });
}
