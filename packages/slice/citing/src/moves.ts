// A leg moved: narrowed to the words that matter, or taken to a newer copy of its document; or kept where it is.
import { extentRelation, readExtent } from "@civicsmith/found-passages";
import { heldDocuments, newerDocuments } from "@civicsmith/intake-review";
import { type Id, type JsonValue, type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type { LegTarget } from "@civicsmith/slice-basis";
import { type Content, contentNamed, OBSERVATION_ID } from "@civicsmith/slice-content";
import {
  type HeldLeg,
  type HeldNext,
  type HeldQuestion,
  hunchOwed,
  type LegKey,
  textJudged,
} from "@civicsmith/slice-question-keeping";
import {
  citableStill,
  judgeLeg,
  type LegJudged,
  legRead,
  type TargetRefused,
} from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import { judgeCarried, placeCarried, saidJudged, versionMade, versionRefused, versionToDerive } from "./accounts.ts";
import { carry } from "./carry.ts";
import type { ArgsOf } from "./declare.ts";
import { clashing } from "./legs.ts";
import { answered, movedTo } from "./pairings.ts";
import { atOnce, course, named, owe, rekeyed, type State, withdrawnFrom } from "./state.ts";
import { accept, refuse } from "./values.ts";

export type Passage = Extract<LegTarget, { readonly kind: "content" }>;
/** The passage of a document that a leg rests on. A member's own account is no document: it is cited whole, and has no
 *  part to narrow to and no other copy. */
export const passageOf = ({ target }: HeldLeg) =>
  target.kind !== "content" || parseId(OBSERVATION_ID, target.document).ok ? refuse("no_passage") : accept(target);
/** The piece a passage names, as it is held; `null` where the call may not see it. */
export const pieceOf = (state: State, ctx: CallContext, { document, address }: Passage): Content | null =>
  contentNamed(state.given.contents, ctx, [{ document, address }])[0] ?? null;

/** A place a leg is to be moved to. */
type Place = { readonly document: Id<string>; readonly place: JsonValue | null };

/** What a leg on a place in a document is never refused for. */
const OF_FORM = { leg_malformed: true, leg_kind_unknown: true, leg_never: true } as const;
type OfForm = keyof typeof OF_FORM;
const isOfForm = (code: TargetRefused): code is OfForm => Object.hasOwn(OF_FORM, code);

type Moving = { readonly question: string; readonly leg: string; readonly where: C.LegIn };
type Did = {
  readonly did: "leg_narrowed" | "newer_copy_adopted";
  readonly limited: boolean;
  /** Moves what is kept by the leg's key along with it, once the question is written. */
  readonly alongWith: (tx: Transaction, after: HeldQuestion, from: HeldLeg, to: HeldLeg) => void;
};

/** Moves one leg to another place, by the act's own judging of that place. In the live basis the leg is replaced; of a
 *  version another is written beside it, alike in all but that leg. */
// canon:rc826r — Narrowing is a member's act that writes a new version of the basis, one leg narrower
// canon:ge2m5x — The record never moves an authored edge's target without a member's act, even when the passage is byte-identical
// canon:tkrc1g — A version is frozen once written, and editing makes a new version
async function moved(
  state: State,
  ctx: CallContext,
  { question, leg: key, where }: Moving,
  { did, limited, alongWith }: Did,
  placed: (from: Passage) => Outcome<Place, "not_narrower" | "not_a_newer_copy">,
) {
  const [name, othersLimited] = where.in === "version" ? [where.name, where.limited ?? false] : [null, false];
  /** All but how its legs may rest there now: judged before the act waits, and again as it is written. */
  const planned = (before: HeldQuestion) => {
    const beside = where.in === "version" ? besideJudged(state, ctx, before, where) : accept(null);
    if (!beside.ok) return beside;
    const basis = beside.value?.origin ?? before.live;
    const from = named(state, ctx, basis.legs, key);
    if (!from.ok) return from;
    const passage = passageOf(from.value);
    if (!passage.ok) return passage;
    const rests = placed(passage.value);
    if (!rests.ok) return rests;
    return accept({
      from: from.value,
      rests: rests.value,
      beside: beside.value,
      legs: basis.legs,
      // The others of the live basis stand as they are; a version's are written anew.
      others: beside.value === null ? [] : basis.legs.filter((one) => one !== from.value),
    });
  };
  const wrote = await course(
    state,
    ctx,
    { question },
    {
      judge: async (before) => {
        const plan = planned(before);
        if (!plan.ok) return plan;
        const { from, rests, others } = plan.value;
        const asked = { as: "cited", rests, role: from.role } as const;
        const leg = await judgeLeg(state.given.reading, ctx, before, asked, limited);
        if (!leg.ok) {
          const { code } = leg;
          if (isOfForm(code))
            throw new TypeError(`citing: a passage was refused as a leg of another kind is (${code})`);
          return { ...leg, code };
        }
        const carried = await judgeCarried(state, ctx, before, others, othersLimited);
        return carried.ok ? accept({ leg: leg.value, others: carried.value }) : carried;
      },
      write: (tx, before, judged: { readonly leg: LegJudged; readonly others: ReadonlyMap<LegKey, LegJudged> }) => {
        const plan = planned(before);
        if (!plan.ok) return plan;
        const { from, beside, legs: stood, others } = plan.value;
        const now = citableStill(state.given.reading, tx, ctx, before, judged.leg);
        if (!now.ok) return now;
        const at = state.instant();
        const given = { by: ctx.caller, at };
        const to = carry("moved", from, { ...given, owed: hunchOwed(before, now.value.target), placed: now.value });
        const carried = placeCarried(state, tx, ctx, before, others, judged.others, othersLimited);
        if (!carried.ok) return carried;
        const anew = new Map(
          carried.value.map(({ leg, placed: stands }) => [
            leg,
            carry("into_version", leg, {
              ...given,
              owed: hunchOwed(before, leg.target),
              placed: stands,
              ground: leg.ground,
            }),
          ]),
        );
        const legs = stood.map((one) => (one === from ? to : (anew.get(one) ?? one)));
        const refused = clashing(
          state,
          ctx,
          legs.filter((one) => one !== to),
          to,
        );
        if (refused !== null) return refused;
        const next: HeldNext =
          beside === null
            ? { live: { ...before.live, legs }, withdrawn: withdrawnFrom(legs, before.withdrawn) }
            : {
                versions: [
                  ...before.versions,
                  versionMade({
                    ...{ name: beside.name, description: beside.description, legs, at },
                    claim: beside.origin.claim,
                    grounds: beside.origin.grounds,
                    derivedFrom: beside.origin.name,
                    legLeftBehind: beside.origin.legLeftBehind,
                    by: { by: "member", member: ctx.caller },
                    state: "considering",
                    ...{ drafted: null, regrouped: null, moved: null, suggested: null },
                  }),
                ],
              };
        return accept({
          next,
          did,
          said: { on: to, version: name },
          also: (after) => {
            alongWith(tx, after, from, to);
            owe(tx, before.id, to.target, at);
          },
          more: to,
        });
      },
      passes: where.in === "version" ? { question_over: "versions_over" } : {},
      cites: true,
    },
  );
  if (!wrote.ok) return wrote;
  const { after, more: leg } = wrote.value;
  return accept({
    question: after.id,
    leg: await legRead(state.given.reading, ctx, after, name, leg.leg),
    version: name,
  });
}
/** The version that another is to be written beside, and what that one says of itself. */
function besideJudged(
  state: State,
  ctx: CallContext,
  question: HeldQuestion,
  { version, name, description }: Extract<C.LegIn, { readonly in: "version" }>,
) {
  const origin = versionToDerive(state, ctx, question, version);
  if (!origin.ok) return origin;
  const refused = versionRefused(question, name);
  if (refused !== null) return refused;
  const said = saidJudged(description, null);
  return said.ok ? accept({ origin: origin.value, name, description: said.value.description }) : said;
}

export async function narrowRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.narrowLeg>) {
  const { place, limited = false } = args;
  const did = {
    did: "leg_narrowed",
    limited,
    alongWith: (tx, after, from, to) => rekeyed(tx, after, from.leg, to.leg),
  } as const satisfies Did;
  const wrote = await moved(state, ctx, args, did, (from) => {
    // A place that can't be read goes on, since who judges it as a place tells the member what is wrong with it.
    const read = readExtent(place);
    const piece = pieceOf(state, ctx, from);
    // canon:k73qpv — Narrow
    const isNarrower = piece !== null && read.ok && extentRelation(piece.place, read.extent) === "narrower";
    return read.ok && !isNarrower ? refuse("not_narrower") : accept({ document: from.document, place });
  });
  if (wrote.ok) return wrote;
  const { code } = wrote;
  if (code === "not_a_newer_copy") throw new TypeError("citing: a leg was narrowed to a newer copy");
  return { ...wrote, code };
}

/** The documents the source served after it last served this one, the last served first; none where that can't be read. */
const newerThan = (state: State, document: Id<string>): readonly Id<string>[] =>
  newerDocuments(state.given.reviewing)(document) ?? [];
/** Whether the call may see a document. */
export const isDocumentSeen = (state: State, ctx: CallContext, document: string): boolean =>
  heldDocuments(state.given.reviewing, ctx, [document as Id<string>])[0] != null;

export async function adoptRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.adoptNewerCopy>) {
  const { document, place, limited } = args;
  const did = {
    did: "newer_copy_adopted",
    limited,
    alongWith: (tx, after, from, to) => {
      const passage = passageOf(from);
      if (!passage.ok) throw new TypeError("citing: a leg on no passage was moved to a newer copy");
      const newer = newerThan(state, passage.value.document);
      const place = newer.indexOf(document as Id<string>);
      const still = place === -1 ? newer : newer.slice(0, place);
      movedTo(tx, after, { from: from.leg, to: to.leg }, document, still, ctx.caller, state.instant());
    },
  } as const satisfies Did;
  const wrote = await moved(state, ctx, args, did, (from) => {
    // Its own document is another copy of the passage once that is read otherwise than the leg's piece was.
    if (document === from.document)
      return pieceOf(state, ctx, from)?.current === false
        ? accept({ document: from.document, place })
        : refuse("not_a_newer_copy");
    const newer = newerThan(state, from.document).find((one) => one === document);
    return newer === undefined || !isDocumentSeen(state, ctx, newer)
      ? refuse("not_a_newer_copy")
      : accept({ document: newer, place });
  });
  if (wrote.ok) return wrote;
  const { code } = wrote;
  if (code === "not_narrower") throw new TypeError("citing: a leg was moved to a newer copy by narrowing it");
  return { ...wrote, code };
}

// canon:x3v5c1 — The member adopts or keeps; either act closes the notice, and a machine may do neither
export async function keepRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.keepCited>) {
  const { question, document } = args;
  const wrote = await course(
    state,
    ctx,
    { question, evenDivided: true },
    {
      judge: atOnce,
      write: (tx, before) => {
        const legs = [before.live, ...before.versions].flatMap((basis) => basis.legs);
        const leg = named(state, ctx, legs, args.leg);
        if (!leg.ok) return leg;
        const passage = passageOf(leg.value);
        if (!passage.ok) return passage;
        const reason = args.reason === null ? accept(null) : textJudged(args.reason, "reason");
        if (!reason.ok) return reason;
        const pair = { question: before.id, leg: leg.value.leg, document };
        // A copy the call may not see is one nobody offered them.
        if (!isDocumentSeen(state, ctx, document) || !answered(tx, pair, "kept", ctx.caller, state.instant()))
          return refuse("nothing_to_keep");
        return accept({ next: {}, did: "cited_copy_kept", said: { reason: reason.value, on: leg.value }, more: null });
      },
    },
  );
  return wrote.ok ? accept({ question: wrote.value.after.id }) : wrote;
}
