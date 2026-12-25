// The hunches a basis leans on, and the connections they make while they are held.

import type {
  NeighboursCursor,
  NeighboursRead,
  Relationship,
  RelationshipId,
  RelationshipKindName,
} from "@civicsmith/kernel-dimension";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { VersionUnknown } from "@civicsmith/slice-inquiry";
import { type HeldLeg, heldQuestion, type QuestionUnknown } from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { Look } from "./earns.ts";
import { FOR_THE_TEAM } from "./legs.ts";
import { namedBy } from "./now.ts";
import { legsSeen } from "./show.ts";
import type { State } from "./state.ts";
import { accept, digestOf, refuse } from "./values.ts";
import { basisNamed, type Walked, walk } from "./walk.ts";

/** The hunches of every finding of a walk, the one asked for first, each with whether the call may see it; and whether
 *  the call may see everything the walk read. */
// canon:h3n85m — A case cannot be published while a hunch it leans on is uncleared
export function hunchesIn(
  state: State,
  ctx: CallContext,
  walked: Walked,
): { readonly hunches: readonly (C.HunchHeld & { readonly seen: boolean })[]; readonly seen: boolean } {
  let all = true;
  const hunches = [...walked.findings.values()].flatMap((one) => {
    const known = one === walked.root || heldQuestion(state.given.held, ctx, one.question.id).ok;
    const seen = legsSeen(state, ctx, one.basis.legs).map((leg) => leg && known);
    all &&= !seen.includes(false) && known;
    return one.basis.legs.flatMap((leg, place) =>
      leg.hunch
        ? [
            {
              question: one.question.id,
              version: one.version,
              leg: leg.leg,
              by: leg.by,
              at: leg.at,
              note: leg.note,
              seen: seen[place] === true,
            },
          ]
        : [],
    );
  });
  return { hunches, seen: all };
}

type Asked = { readonly question: string; readonly version: string | null };
type Answered = { readonly hunches: readonly C.HunchHeld[]; readonly whole: boolean };

// canon:2t8z0b — A standing "Hunches to clear" list sits where the work lives
export async function hunchesRun(
  state: State,
  ctx: CallContext,
  asked: Asked,
): Promise<Outcome<Answered, QuestionUnknown | VersionUnknown>> {
  const held = heldQuestion(state.given.held, ctx, asked.question);
  if (!held.ok) return held;
  const question = held.value;
  const basis = basisNamed(state, ctx, question, asked.version);
  if (basis === null) return refuse("version_unknown");
  const walked = await walk(new Look(state), {
    ...FOR_THE_TEAM,
    question,
    version: asked.version,
    basis,
    stands: new Map(),
  });
  const { hunches, seen } = hunchesIn(state, ctx, walked);
  return accept({
    hunches: hunches.flatMap(({ seen: shown, ...hunch }) => (shown ? [hunch] : [])),
    whole: seen && !walked.deeper && !walked.unread,
  });
}

// ---- while it is held, a hunch joins what it names ----

const joins = (question: C.HunchHeld["question"], held: HeldLeg, kind: RelationshipKindName): readonly Relationship[] =>
  namedBy(held.target).map((to) => ({
    id: digestOf(question, held.leg, to) as RelationshipId,
    from: question,
    to,
    kind,
    owner: PACKAGE_NAME,
    valid: { valid: { from: null, to: null } },
    timeless: true,
    grounds: { basis: { cites: held.target.kind === "content" ? [held.target.document] : [] }, grade: null },
    undeterminedAt: false,
    inquiry: question,
  }));

/** The hunches held in the live basis of the question a walk is in, at the node asked: from the question, all of them;
 *  from anything else, those that name it. */
// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
// canon:3ms3r3 — While open, a hunch links the evidence it joins
export const hunchNeighbours =
  (state: State, kind: () => RelationshipKindName): NeighboursRead =>
  (ctx, ask) => {
    const nothing = accept({ items: [], next: null, hub: null });
    if (ask.inquiry == null || (ask.kinds !== null && !ask.kinds.includes(kind()))) return nothing;
    const held = heldQuestion(state.given.held, ctx, ask.inquiry);
    if (!held.ok) return nothing;
    const { id, live } = held.value;
    const hunches = live.legs.filter((leg) => leg.hunch);
    const seen = legsSeen(state, ctx, hunches);
    const all = hunches
      .filter((_, place) => seen[place])
      .flatMap((leg) => joins(id, leg, kind()))
      .filter((one) => ask.node === id || one.to === ask.node);
    const from = ask.after === null ? 0 : all.findIndex((one) => String(one.id) === String(ask.after)) + 1;
    const items = all.slice(from, from + ask.limit);
    const next = from + items.length < all.length ? items.at(-1)?.id : undefined;
    return accept({ items, next: (next as string | undefined as NeighboursCursor | undefined) ?? null, hub: null });
  };
