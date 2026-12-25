// Questions that another package opens, in its own transaction, for something it keeps; and concludes, where it alone
// may.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { joinTransaction, type PackageName } from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import { heldQuestion, limitWhenMade, openHeld, textJudged, writeHeld } from "@civicsmith/slice-question-keeping";
import { citableStill, judgeLeg, type LegJudged } from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import { carry } from "./carry.ts";
import { CONCLUDING_PASSES, concludingWrites } from "./concluding.ts";
import { LEGS_MAX } from "./declare.ts";
import { actRefused, owe, State, writeIn } from "./state.ts";
import { accept, atPlace, refuse, refuseOver } from "./values.ts";

/** A package's hold on the questions it opens. */
class Opener {
  readonly state: State;
  readonly owner: PackageName;
  constructor(state: State, owner: PackageName) {
    this.state = state;
    this.owner = owner;
  }
  static of(hold: C.QuestionOpener | Opener): Opener {
    if (!(hold instanceof Opener)) throw new TypeError("citing: the hold was not made by bindQuestionOpener");
    return hold;
  }
}
/** Legs judged for one package, one project and one call, which must not serve any other. */
class Ready {
  readonly opener: Opener;
  readonly ctx: CallContext;
  readonly project: string | null;
  readonly legs: readonly {
    readonly judged: LegJudged;
    readonly note: string | null;
    readonly drafted: DraftMark | null;
  }[];
  constructor(opener: Opener, ctx: CallContext, project: string | null, legs: Ready["legs"]) {
    this.opener = opener;
    this.ctx = ctx;
    this.project = project;
    this.legs = legs;
  }
}

export const bindQuestionOpener: typeof C.bindQuestionOpener = (citing, owner) => {
  const state = State.of(citing);
  if (state.openers.has(owner)) return refuse("opener_bound");
  state.openers.add(owner);
  return accept(new Opener(state, owner) as object as C.QuestionOpener);
};

/** Why a member may not ask a question in a project: naming one needs them to have joined it. */
function projectRefused(state: State, ctx: CallContext, project: Id<string> | null) {
  if (project === null) return null;
  const position = state.given.position(ctx, project);
  if (position === null) return "project_absent";
  if (position === "uninvited") return "not_a_participant";
  return position === "invited" ? "not_joined" : null;
}

// canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
// canon:npv4r3 — A member draws the legs for a conclusion
export const readyLegs: typeof C.readyLegs = async (hold, ctx, project, legs) => {
  const opener = Opener.of(hold);
  const { state } = opener;
  const refused = actRefused(state, ctx) ?? projectRefused(state, ctx, project);
  if (refused !== null) return refuse(refused);
  if (legs.length > LEGS_MAX) return refuseOver("legs_over", "bound", LEGS_MAX);
  // What it is about bears on the letters of a leg alone, and none of these has one.
  const on = { limitedTo: limitWhenMade(state.given.held, project, false), about: [] };
  const ready: Ready["legs"][number][] = [];
  const keys = new Set<string>();
  for (const [place, { target, role, note: given, drafted, limited }] of legs.entries()) {
    const note = given === null ? accept(null) : textJudged(given, "note");
    if (!note.ok) return atPlace(note, place);
    const judged = await judgeLeg(state.given.reading, ctx, on, { as: "cited", rests: { target }, role }, limited);
    if (!judged.ok) return atPlace(judged, place);
    // A transaction is what `citableStill` asks for; nothing is written in it.
    const stands = state.transact(ctx, (tx) => citableStill(state.given.reading, tx, ctx, null, judged.value));
    if (!stands.ok) return atPlace(stands, place);
    if (keys.has(stands.value.leg)) return atPlace(refuseOver("leg_held", "leg", stands.value.leg), place);
    keys.add(stands.value.leg);
    ready.push({ judged: judged.value, note: note.value, drafted });
  }
  return accept(new Ready(opener, ctx, project, ready) as object as C.LegsReady);
};

export const openFor: typeof C.openFor = (hold, tx, ctx, asked) => {
  const opener = Opener.of(hold);
  const { state, owner } = opener;
  const { words, drafted, project, about, acknowledged, of, surfaced, concludesItself } = asked;
  const ready: unknown = asked.legs;
  if (ready !== null) {
    if (!(ready instanceof Ready)) throw new TypeError("citing: the legs were not made by readyLegs");
    if (ready.opener !== opener || ready.ctx !== ctx || ready.project !== project)
      throw new TypeError("citing: legs made ready for another question were given");
    // canon:g2e3qw — A machine authors no division, no grouping and no leg role
    if (surfaced !== null) throw new TypeError("citing: a question the machine raises was given legs");
  }
  // One a member's act opens is theirs to ask; one the machine raises needs nobody signed in, and nobody away either.
  // canon:xby15b — Only a member adopts, defers or sets aside a proposed finding; a machine may open a question from it
  const refused =
    surfaced === null
      ? (actRefused(state, ctx) ?? projectRefused(state, ctx, project))
      : ctx.away
        ? "not_a_session"
        : null;
  if (refused !== null) return refuse(refused);
  const at = state.instant();
  const legs = [];
  for (const [place, one] of (ready === null ? [] : ready.legs).entries()) {
    const placed = citableStill(state.given.reading, tx, ctx, null, one.judged);
    if (!placed.ok) return atPlace(placed, place);
    const stated = { capture: null, connection: null };
    const given = { by: ctx.caller, at, owed: false, placed: placed.value, stated, hunch: false };
    legs.push(carry("cited", null, { ...given, note: one.note, drafted: one.drafted }));
  }
  const opened = openHeld(state.given.writing, tx, ctx, {
    ...{ words, drafted, about, acknowledged, project, legs, surfaced },
    requirement: null,
    opened: { by: owner, of, concludesItself },
    dividedFrom: null,
  });
  if (!opened.ok) return opened;
  const { question, already } = opened.value;
  // The transaction is the opener's, so this package's own rows are written by its own handle, in the same commit.
  const own = joinTransaction(tx, state.given.store);
  if (!already) for (const { target } of legs) owe(own, question.id, target, at);
  return accept({ question: question.id, already });
};

// canon:vg3drg — A contradiction inquiry is resolved by the question's own conclusion, never by one project's stance
export const concludeFor: typeof C.concludeFor = (hold, tx, ctx, { question, seen, ...asked }) => {
  const { state, owner } = Opener.of(hold);
  const wrote = writeIn(
    state,
    tx,
    ctx,
    { question, seen },
    (before) => concludingWrites(state, tx, ctx, before, asked, owner, new Map()),
    CONCLUDING_PASSES,
  );
  if (!wrote.ok) {
    const { code } = wrote;
    if (code === "question_earlier") throw new TypeError("citing: a question a package opened is in an earlier form");
    return { ...wrote, code };
  }
  const { after } = wrote.value;
  if (after.conclusion === null) throw new TypeError("citing: a question was concluded with no conclusion");
  return accept({ seen: after.seen, conclusion: after.conclusion });
};

// canon:vg3drg — A contradiction inquiry is resolved by the question's own conclusion, never by one project's stance
export const handBack: typeof C.handBack = (hold, tx, _ctx, id) => {
  const { state, owner } = Opener.of(hold);
  // The package opened it, so it is read and written as it stands, whoever's call this is.
  const whole = state.given.whole();
  const question = heldQuestion(state.given.held, whole, id);
  if (!question.ok) return question;
  const { origin, state: stands, concludedBy } = question.value;
  if (origin.from !== "package" || origin.package !== owner) return refuse("question_unknown");
  // One concluded keeps its conclusion, and is anybody's to conclude once it is reopened; one divided is closed.
  if (concludedBy === null || stands === "divided") return accept(true);
  const act = { did: "handed_back", said: {}, acknowledged: [] } as const;
  const written = writeHeld(state.given.writing, tx, whole, question.value, { concludedBy: null }, act);
  if (!written.ok) throw new TypeError(`citing: a question could not be handed back (${written.code})`);
  return accept(true);
};
