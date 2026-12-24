// What members do with a question in their project: draw on it, set it aside, stand on an account of it, conclude, take
// that back, look again, and apply the project's lens to their own reading.
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { flagOn, recordReevaluation } from "@civicsmith/kernel-record";
import type { Transaction } from "@civicsmith/kernel-store";
import type { AppliedStatement } from "@civicsmith/slice-basis";
import { type StatementRef, stampLens, statementInForce, workFinished } from "@civicsmith/slice-bias";
import {
  acceptOwnVersion,
  chainOf,
  type LegKey,
  type LegUncitable,
  type Question,
  type QuestionId,
  type VersionStanding,
  versionStanding,
} from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import type { Doing, Text, Texts } from "./acts.ts";
import { type Book, keepAct } from "./books.ts";
import { TEXT_MAX } from "./limits.ts";
import { takeMoves } from "./moves.ts";
import { type Answer, accept, type Judged, must, refuse } from "./outcome.ts";
import { appliedIn, lookAgain, stanceListed, standsIn } from "./reading.ts";
import type { RunOf } from "./runs.ts";
import { type ActCodes, actsAs, type Reading, type StanceHeld } from "./sight.ts";
import type { ProjectsState } from "./state.ts";
import { lineOf } from "./values.ts";
import { reasonOf, stirred, textOf, writing } from "./write.ts";

type Reached = { readonly reading: Reading; readonly held: StanceHeld; readonly asked: Question };

/** What the project holds on a question the member sees and it draws on, as they saw it last. */
// canon:343836 — A write over a stale base is never silently applied
function reach(
  state: ProjectsState,
  ctx: CallContext,
  args: { readonly project: string; readonly question: string; readonly was: string },
): Judged<Reached, ActCodes | "question_unknown" | C.NotDrawnOn | C.Moved> {
  const acting = actsAs(state, ctx, args.project);
  if (!acting.ok) return acting;
  const reading = acting.value;
  const asked = reading.eyes.question(args.question);
  if (asked === null) return refuse("question_unknown");
  const held = reading.stance(args.question);
  if (held === null || held.stance.state === "left") return refuse("not_drawn_on");
  return held.stance.last.act === args.was ? accept({ reading, held, asked }) : refuse("moved");
}

/** The stance as it is shown after a write, with the alarm set for what tells of it. */
async function listed(reading: Reading, question: string): Promise<C.StanceListed> {
  const again = reading.again();
  const shown = await stanceListed(again, again.stance(question) as StanceHeld);
  if (shown === null) throw new TypeError("projects: a stance just written is not shown to whoever wrote it");
  return stirred(reading, shown);
}

async function written(
  { reading, held }: Reached,
  doing: Doing,
  texts: Texts,
  did: C.ProjectChanged["did"],
): Answer<{ readonly stance: C.StanceListed }, never> {
  const { question } = held.stance;
  const done = writing(reading, (tx) =>
    accept(keepAct(reading.shelf, tx, reading.ctx, held.book, doing, texts, { did, question })),
  );
  return done.ok ? accept({ stance: await listed(reading, question) }) : done;
}

// ---- drawing on a question, and setting it aside ----

// canon:37c2ek — A question can serve several projects, each with its own relationship to it
// canon:gs4p67 — A project does not own a line of inquiry
export const drawRun: RunOf<typeof C.drawOn> = async (state, ctx, args) => {
  const acting = actsAs(state, ctx, args.project);
  if (!acting.ok) return acting;
  const reading = acting.value;
  const asked = reading.eyes.question(args.question);
  if (asked === null) return refuse("question_unknown");
  const question = asked.id;
  const held = reading.stance(question);
  if (held !== null && held.stance.state !== "left")
    return accept({ stance: (await stanceListed(reading, held)) as C.StanceListed, already: true });
  if (asked.state === "divided") return refuse("question_divided");
  if (asked.state === "deferred" || asked.state === "dismissed") return refuse("question_aside");
  const done = writing(reading, (tx) =>
    accept(
      keepAct(
        reading.shelf,
        tx,
        ctx,
        held?.book ?? { kind: "stance", question },
        { did: "drawn_on", question },
        {},
        { did: "drawn_on", question },
      ),
    ),
  );
  if (!done.ok) return done;
  return accept({ stance: await listed(reading, question), already: false });
};

// canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
export const setRun: RunOf<typeof C.setStance> = async (state, ctx, args) => {
  const reached = reach(state, ctx, args);
  if (!reached.ok) return reached;
  const { stance } = reached.value.held;
  // canon:frcdtw — A conclusion never reverts by itself; reopening is a member's act with a name and a date
  if (stance.state === "concluded") return refuse("stance_concluded");
  if (stance.state === args.to) return refuse("stance_unchanged");
  const why = reasonOf(args.reason, TEXT_MAX.reason);
  if (why === null) return refuse("text_malformed");
  return written(reached.value, { did: "set", to: args.to }, { why }, "stance_set");
};

const isAside = ({ stance }: StanceHeld): boolean => stance.state === "deferred" || stance.state === "dismissed";

// ---- the version stood on ----

/** The version named, as the call may see it. */
const versionOf = ({ state, ctx }: Reading, question: string, version: string) =>
  versionStanding(state.given.inquiries, ctx, question as Id<string>, version);

export const standRun: RunOf<typeof C.standOn> = async (state, ctx, args) => {
  const reached = reach(state, ctx, args);
  if (!reached.ok) return reached;
  const { reading, held, asked } = reached.value;
  if (asked.state === "divided") return refuse("question_divided");
  if (held.stance.state === "concluded") return refuse("stance_concluded");
  if (isAside(held)) return refuse("stance_aside");
  let digest: Sha256Hex | null = null;
  if (args.version !== null) {
    const read = versionOf(reading, asked.id, args.version);
    if (!read.ok) return read;
    if (read.value.state !== "accepted") return refuse("version_not_accepted");
    digest = read.value.digest;
  }
  if ((held.stance.stands?.version ?? null) === args.version) return refuse("stance_unchanged");
  const why = reasonOf(args.reason, TEXT_MAX.reason);
  if (why === null) return refuse("text_malformed");
  return written(reached.value, { did: "stood_on", version: args.version, digest }, { why }, "stood_on");
};

// ---- concluding ----

/** What would overturn the conclusion, as text to keep, `null` where its absence was accepted. */
// canon:dj84ef — A conclusion's falsifier is accounted for: stated, or its absence stated
// canon:5b31a1 — Concluding with no falsifier is refused unless the member explicitly says there is none
function falsifierOf(
  given: { readonly stated: string } | { readonly none: true },
  drafted: Text["drafted"],
): Judged<Text | null, "falsifier_unaccounted" | "falsifier_malformed" | C.TextMalformed> {
  if ("none" in given) return accept(null);
  const stated = given.stated.trim();
  if (stated === "") return refuse("falsifier_unaccounted");
  if (/[\r\n\u2028\u2029]/.test(stated)) return refuse("falsifier_malformed");
  const words = lineOf(stated, TEXT_MAX.falsifier);
  return words === null ? refuse("text_malformed") : accept({ words, drafted });
}

/** Whether a question is one only its own conclusion resolves. */
// canon:vg3drg — A contradiction inquiry is resolved by the question's own conclusion, never by one project's stance
const isConcludedElsewhere = ({ origin }: Question): boolean =>
  origin.from === "package" && origin.package === "@civicsmith/slice-contradiction";

/** What stands to be looked at in a stance now, by the name of each cause, once the consumers' feeds were read. */
async function standingCauses(reading: Reading, held: StanceHeld): Promise<readonly string[]> {
  takeMoves(reading.shelf);
  return (await lookAgain(reading, held)).names;
}

// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
// canon:sda1e6 — A project's conclusion is written on the project; a question outside any project carries its own
// canon:30aymh — The bar is never a gate on strength, a leg or concluding; it refuses mechanically at publication and an outward act
export const concludeRun: RunOf<typeof C.conclude> = async (state, ctx, args) => {
  const first = reach(state, ctx, args);
  if (!first.ok) return first;
  if (first.value.asked.state === "divided") return refuse("question_divided");
  if (isAside(first.value.held)) return refuse("stance_aside");
  if (isConcludedElsewhere(first.value.asked)) return refuse("concluded_elsewhere");
  const falsifier = falsifierOf(args.falsifier, args.falsifierDrafted);
  if (!falsifier.ok) return falsifier;
  const comment = args.comment === null ? null : textOf(args.comment, TEXT_MAX.reason);
  if (args.comment !== null && comment === null) return refuse("text_malformed");
  const { question } = first.value.held.stance;
  const read = versionOf(first.value.reading, question, args.version);
  if (!read.ok) return read;
  const { state: stands, by, claim, legs, withheld } = read.value;
  if (stands !== "accepted" && !(by.by === "member" && by.member === ctx.caller && stands === "considering"))
    return refuse("version_not_accepted");
  if (claim === null) return refuse("claim_missing");
  if (legs === 0 && !withheld) return refuse("version_legless");
  // What stands to be looked at as the project concludes is weighed by concluding, on this version and no other.
  const { held } = first.value;
  const isSameVersion = held.stance.stands?.version === args.version;
  const closes = isSameVersion ? await standingCauses(first.value.reading, held) : [];

  const now = reach(state, ctx, args);
  if (!now.ok) return now;
  // canon:2k0v3e — A check that needs another scope's state reads it before the commit and records what it relied on
  const version = accepted(now.value.reading, question, args.version);
  if (!version.ok) return version;
  const doing: Doing = {
    did: "concluded",
    version: args.version,
    digest: version.value.digest,
    none: falsifier.value === null,
    // canon:9b0gb8 — Every work product cites the manifest in force when it was made
    lens: stampLens(state.given.bias, ctx, now.value.reading.project),
    closes,
  };
  const done = await written(now.value, doing, { falsifier: falsifier.value, comment }, "concluded");
  await workFinished(state.given.bias);
  return done;
};

/** The version as accepted: one the member wrote themselves is accepted by the act that concludes on it. */
// canon:vtsr1n — A member may write a version themselves and conclude on it, marked as theirs
function accepted(
  { state, ctx }: Reading,
  question: QuestionId,
  version: string,
): Judged<
  VersionStanding,
  | "question_unknown"
  | "question_divided"
  | "version_unknown"
  | "version_not_accepted"
  | LegUncitable
  | "not_a_session"
  | "capability_missing"
> {
  const read = versionStanding(state.given.inquiries, ctx, question, version);
  if (!read.ok || read.value.state === "accepted") return read;
  return acceptOwnVersion(state.given.inquiries, null, ctx, question, version);
}

// canon:0cca4v — Withdraw a project's conclusion
export const withdrawRun: RunOf<typeof C.withdrawConclusion> = async (state, ctx, args) => {
  const reached = reach(state, ctx, args);
  if (!reached.ok) return reached;
  if (reached.value.held.stance.state !== "concluded") return refuse("not_concluded_here");
  const why = reasonOf(args.reason, TEXT_MAX.reason);
  if (why === null) return refuse("text_malformed");
  return written(reached.value, { did: "withdrawn" }, { why }, "withdrawn");
};

// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export const lookedRun: RunOf<typeof C.lookedAgain> = async (state, ctx, args) => {
  const first = reach(state, ctx, args);
  if (!first.ok) return first;
  if (first.value.held.stance.state !== "concluded") return refuse("not_concluded_here");
  const text = textOf(args.note, TEXT_MAX.reason);
  if (text === null) return refuse("text_malformed");
  const closes = await standingCauses(first.value.reading, first.value.held);
  const now = reach(state, ctx, args);
  if (!now.ok) return now;
  const { reading, held } = now.value;
  const { question } = held.stance;
  const lens = stampLens(state.given.bias, ctx, reading.project);
  const done = writing(reading, (tx) => {
    const { book } = keepAct(
      reading.shelf,
      tx,
      ctx,
      held.book,
      { did: "looked_again", lens, closes },
      { text },
      { did: "looked_again", question },
    );
    clearFlag(reading, tx, book);
    return accept(true);
  });
  if (!done.ok) return done;
  await workFinished(state.given.bias);
  return accept({ stance: await listed(reading, question) });
};

/** Clears the record's flag on a bundle, where one stands. The record keeps what it is told for good, so a member's
 *  words stand with their act and not there. */
export function clearFlag({ shelf, ctx }: Reading, tx: Transaction, { id, view }: Book): void {
  if (must(flagOn(shelf.record, shelf.whole, id), "the reading of a flag") === null) return;
  must(
    recordReevaluation(shelf.record, tx, ctx, id, view.version, "note_with_the_act"),
    "the record of a re-evaluation",
  );
}

// ---- the project's own lens ----

const LETTERS = "ABCD";

// canon:3ez2qf — A shared question is read under the team's statements; each project applies its own lens to its own reading, and owes that reading's bias debt
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
export const applyRun: RunOf<typeof C.applyInProject> = async (state, ctx, args) => {
  const first = reach(state, ctx, args);
  if (!first.ok) return first;
  const { leg, effect } = args;
  const { question } = first.value.held.stance;
  if (leg === null && first.value.held.stance.state !== "concluded") return refuse("not_concluded_here");
  let isRaise = false;
  if (leg !== null) {
    const letters = await lettersOf(first.value, leg);
    if (letters === null) return refuse("leg_unknown");
    isRaise =
      effect?.did === "lowered" &&
      (effect.axis === "testimony" ? effect.to !== "D" : isAbove(effect.to, letters[effect.axis]));
  }
  const now = reach(state, ctx, args);
  if (!now.ok) return now;
  const { reading, held } = now.value;
  const statement = args.statement as unknown as StatementRef;
  const standing = statementInForce(state.given.bias, ctx, reading.project, statement);
  if (effect !== null) {
    if (standing.inForce !== true) return refuse("statement_not_in_force");
    // canon:cr56x4 — Strictest wins where statements conflict and no named override resolves them
    if (isRaise || !hasEffect(standing.statement, effect)) return refuse("effect_malformed");
  } else if (!isApplied(held, statement, leg)) return refuse("statement_not_in_force");
  const done = await written(
    now.value,
    {
      did: "applied",
      statement,
      leg: leg as LegKey | null,
      effect,
      fingerprint: standing.inForce === true ? standing.fingerprint : null,
    },
    {},
    "statement_applied",
  );
  if (!done.ok) return done;
  const after = reading.again().stance(question) as StanceHeld;
  return accept({ stance: done.value.stance, applied: appliedIn(after.stance) });
};

const isApplied = ({ stance }: StanceHeld, { set, statement }: StatementRef, leg: string | null): boolean =>
  stance.applied.some((one) => one.leg === leg && one.statement.set === set && one.statement.statement === statement);

/** Whether an effect is one a statement of its kind has: scrutiny lowers a letter or sets a leg aside, and an inference
 *  blocked refuses it. */
// canon:rjh0x2 — How the lens meets evaluation
function hasEffect(
  statement: { readonly kind: string; readonly effect?: unknown },
  { did }: AppliedStatement["effect"],
): boolean {
  if (statement.kind === "scrutiny") return did === "lowered" || did === "excluded";
  return statement.kind === "inference" && statement.effect === "blocks" && did === "inference_refused";
}

type Letters = Readonly<Record<"capture" | "connection", string | null>>;
const isAbove = (to: string, letter: string | null): boolean =>
  letter !== null && LETTERS.indexOf(to) < LETTERS.indexOf(letter);

/** The letter a leg of the version stood on has on each axis, `null` for a leg the call may not see there. */
async function lettersOf({ reading, held }: Reached, leg: string): Promise<Letters | null> {
  const { question, stands } = held.stance;
  const { state, ctx } = reading;
  const chain = await chainOf(state.given.inquiries, ctx, {
    question,
    version: stands?.version ?? null,
    stands: standsIn(reading),
    audience: "team",
    credits: [],
  });
  if (!chain.ok) return null;
  const at = chain.value.findings.get(question)?.legs.findIndex((one) => one.leg === leg && one.seen) ?? -1;
  const facts = chain.value.facts.get(question)?.[at];
  if (facts === undefined) return null;
  // The letter a leg has of its own is the weakest of its bounds.
  const weakest = (axis: "capture" | "connection"): string | null =>
    facts.own[axis].reduce<string | null>(
      (worst, { letter }) =>
        letter === null ? worst : worst === null || LETTERS.indexOf(letter) > LETTERS.indexOf(worst) ? letter : worst,
      null,
    );
  return { capture: weakest("capture"), connection: weakest("connection") };
}
