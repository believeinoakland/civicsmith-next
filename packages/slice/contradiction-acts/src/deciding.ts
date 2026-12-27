// What a member decides of a candidate where its two sides stand: how they differ, that one is wrong, that no
// difference lets both stand, that a lead is not pursued; and taking that back. Whether an act may be made is judged
// here; which act gives way to it, and whether its words can be held, `slice/contradiction` says.
import { heldDocument } from "@civicsmith/intake-review";
import type { Id } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { cite, type NotCitableNow, type ObservationWithdrawn, type PlaceRefused } from "@civicsmith/slice-content";
import type {
  CandidateShown,
  CandidateToActOn,
  DismissedAs,
  Evidence,
  Respect,
  RespectFact,
  SideName,
  TextMalformed,
} from "@civicsmith/slice-contradiction";
import { questionOf } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { type ActRefused, act, actedOn, areHeld, isClosed, shownNow } from "./acting.ts";
import { type Answer, accept, type Judged, refuse } from "./outcome.ts";
import { respectsRead } from "./recommendations.ts";
import { isTeams, NAMES, otherName, questionIn } from "./sides.ts";
import type { ActsState } from "./state.ts";

type EvidenceRefused = C.ShowsNothing | NotCitableNow | PlaceRefused | ObservationWithdrawn;
/** What a member gave to show one respect, each held and the call's to see. */
// canon:0fk9vy — A coordinate offered to dissolve a conflict is itself a claim that needs evidence
async function evidenceRead(
  state: ActsState,
  ctx: CallContext,
  { one, facts }: { readonly one: CandidateToActOn; readonly facts: readonly RespectFact[] },
  respect: Respect,
  asked: C.EvidenceAsked,
): Promise<Judged<Evidence, EvidenceRefused>> {
  const { given } = state;
  if ("fact" in asked) {
    const fact = facts.find((each) => each.what === asked.fact && each.respect === respect);
    return fact === undefined || fact.same !== false ? refuse("shows_nothing") : accept({ fact });
  }
  if ("question" in asked) {
    // What a side says is what the difference is to be shown of, and shows none.
    if (NAMES.some((name) => questionIn(one[name].side) === asked.question)) return refuse("shows_nothing");
    const read = questionOf(given.inquiries, ctx, asked.question);
    return !read.ok || read.value.conclusion === null ? refuse("shows_nothing") : accept({ question: read.value.id });
  }
  const document = asked.passage.document as Id<string>;
  const cited = await cite(given.contents, ctx, document, asked.passage.place);
  if (cited.ok) return accept({ passage: { document: cited.value.document, address: cited.value.address } });
  const { code, outside, facts: told } = cited;
  if (code === "document_unknown") return refuse("shows_nothing");
  const held = code === "document_not_in_use" ? await call(given.ops, ctx, heldDocument, { document }) : null;
  const heldFor = held?.ok === true ? held.value.heldFrom : null;
  return refuse(code, {
    items: [document],
    ...(heldFor === null ? {} : { heldFor: String(heldFor) }),
    ...(outside === undefined ? {} : { outside }),
    ...(told === undefined ? {} : { facts: told }),
  });
}

type Differing = {
  readonly candidate: string;
  readonly respects: readonly {
    readonly respect: Respect;
    readonly accepted: string | null;
    readonly shownBy: readonly C.EvidenceAsked[];
  }[];
  readonly words: string | null;
  readonly said: { readonly a: string | null; readonly b: string | null };
};
type DifferRefused = C.NotStanding | C.OnlyALead | C.RespectUnknown | C.RecommendationUnknown | C.WordsMissing;

/** The respects a member may say that a candidate differs in as it stands, or why they may not. */
function differRead(one: CandidateToActOn, { respects: asked, words }: Differing) {
  type Read = Extract<ReturnType<typeof respectsRead<Differing["respects"][number]>>, { readonly ok: true }>["value"];
  const judge = (): Judged<Read, DifferRefused> => {
    const closed = isClosed(one);
    if (!closed.ok) return closed;
    if (one.weight === "lead") return refuse("only_a_lead");
    const respects = respectsRead(one, asked);
    if (!respects.ok) return respects;
    // canon:k5fkfs — Accepting a recommendation is an attributed act that names the proposal accepted
    const isUnaided = respects.value.some(({ accepted }) => accepted === null);
    return words === null && isUnaided ? refuse("words_missing") : respects;
  };
  return judge();
}

// canon:gmrm05 — A difference stated with evidence resolves in one act; without it, the candidate is explained, not yet shown
// canon:gkan9r — A resolution records its kind, in three families: dissolved, corrected, genuine
// canon:s8y2p6 — A fact is filled in with its source, a judgment is recommended, and nothing is preselected
export async function differRun(
  state: ActsState,
  ctx: CallContext,
  args: Differing,
): Answer<CandidateShown, ActRefused | DifferRefused | EvidenceRefused | TextMalformed> {
  const first = actedOn(state, ctx, args.candidate);
  if (!first.ok) return first;
  const one = first.value;
  const read = differRead(one, args);
  if (!read.ok) return read;
  // What may take waiting is asked before the act's transaction opens, which refuses what went meanwhile.
  const asOf = state.instant();
  const isFact = args.respects.some(({ shownBy }) => shownBy.some((each) => "fact" in each));
  const facts = isFact ? (await shownNow(state, ctx, one.candidate)).facts : [];
  const shown = new Map<Respect, Evidence[]>();
  for (const { respect, shownBy } of args.respects)
    for (const asked of shownBy) {
      const evidence = await evidenceRead(state, ctx, { one, facts }, respect, asked);
      if (!evidence.ok) return evidence;
      shown.set(respect, [...(shown.get(respect) ?? []), evidence.value]);
    }
  return act(state, ctx, args.candidate, (now) => {
    const again = differRead(now, args);
    if (!again.ok) return again;
    const respects = again.value.map(({ respect, accepted }) => ({
      respect,
      accepted,
      shownBy: shown.get(respect) ?? [],
    }));
    return accept({ did: "said_to_differ", respects, words: args.words, said: args.said, asOf });
  });
}

/** Whether a side is a conclusion its project stands on still, set against another project's. */
// canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
export const isStoodOn = (one: CandidateToActOn, name: SideName): boolean =>
  "conclusion" in one[name].side && "conclusion" in one[otherName(name)].side && one[name].held;

// canon:77cw21 — "One of them is wrong" names which side and a written reason
// canon:1z5vwa — A stale mark moves nothing by itself; findings resting on that side get a re-evaluation notice
export const wrongRun = (
  state: ActsState,
  ctx: CallContext,
  { candidate, wrong, reason }: { readonly candidate: string; readonly wrong: SideName; readonly reason: string },
): Answer<CandidateShown, ActRefused | C.NotStanding | C.OnlyALead | C.NoWrongSide | TextMalformed> =>
  act(state, ctx, candidate, (one) => {
    const closed = isClosed(one);
    if (!closed.ok) return closed;
    if (one.weight === "lead") return refuse("only_a_lead");
    if (isStoodOn(one, wrong)) return refuse("no_wrong_side");
    return accept({ did: "one_said_wrong", wrong, words: reason });
  });

// canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
export const noDifferenceRun = (
  state: ActsState,
  ctx: CallContext,
  { candidate, reason }: { readonly candidate: string; readonly reason: string },
): Answer<CandidateShown, ActRefused | C.NotStanding | C.SideNotHeld | C.NotPlurality | TextMalformed> =>
  act(state, ctx, candidate, (one) => {
    const closed = isClosed(one);
    if (!closed.ok) return closed;
    if (one.weight !== "plurality") return refuse("not_plurality");
    const held = areHeld(one);
    return held.ok ? accept({ did: "no_difference_found", words: reason }) : held;
  });

// canon:m3g05t — A world candidate is a lead; an undetermined candidate is a lead, never a duty
// canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
export const dismissRun = (
  state: ActsState,
  ctx: CallContext,
  { candidate, as, words }: { readonly candidate: string; readonly as: DismissedAs; readonly words: string | null },
): Answer<CandidateShown, ActRefused | C.NotStanding | C.NotALead | C.RealInTheRecord | TextMalformed> =>
  act(state, ctx, candidate, (one) => {
    const closed = isClosed(one);
    if (!closed.ok) return closed;
    if (one.weight !== "lead") return refuse("not_a_lead");
    if (as === "real_not_pursued" && isTeams(one.a.side) && isTeams(one.b.side)) return refuse("real_in_the_record");
    return accept({ did: "dismissed", as, words });
  });

// canon:abaztj — A contradiction settled or dismissed on the spot can be reopened by a member, with a reason
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const reopenRun = (
  state: ActsState,
  ctx: CallContext,
  { candidate, reason }: { readonly candidate: string; readonly reason: string },
): Answer<CandidateShown, ActRefused | C.NothingToReopen | TextMalformed> =>
  act(state, ctx, candidate, (one) =>
    one.undoable ? accept({ did: "reopened", words: reason }) : refuse("nothing_to_reopen"),
  );
