// A determination as a call reads it. Whatever the call may not see is left out through `Showing`, which says so.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import { canonicalJson, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, type LookNature, type Op, onceInCall } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { acceptedWork, workNamed } from "@civicsmith/slice-import";
import { questionOf } from "@civicsmith/slice-inquiry";
import { type NormRead, wasTold } from "@civicsmith/slice-norm-answers";
import { officesReadFor } from "@civicsmith/substrate-organisations";
import { eventDateHeld, eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { aboveOf, upwardMark } from "./above.ts";
import { heldFor, isBroken, pairOf, partOf, readWhole, spokenOf, untold } from "./answers.ts";
import { turnedSince, unsteadyBodies } from "./bodies.ts";
import { normChanges } from "./changed.ts";
import { foundToLay } from "./comparisons.ts";
import { look } from "./declare.ts";
import { determinationSeen, eyesOn, judgedEyes, type Showing, wholeEyes } from "./eyes.ts";
import { fallsShown } from "./falls.ts";
import { calculationGone, calculationRead, calculationUnread } from "./figures.ts";
import { findingNow } from "./findings.ts";
import { changesSince, ownKey } from "./forces.ts";
import type { HeldShown, WholeShown } from "./forms.ts";
import { isNews } from "./gone.ts";
import { holdersOf } from "./grounds.ts";
import {
  type DeterminationKept,
  determinationKept,
  latestLook,
  looksAt,
  type NormKept,
  type RowKept,
  restsAt,
  stoodOf,
} from "./kept.ts";
import { carried, datesOfEvents, editionOf, lastOf, OUTSIDE_ALL, since, undone, workThing } from "./moves.ts";
import { actDay, boundBy } from "./norms.ts";
import { causesRead } from "./questions.ts";
import { answerTo, eventGone, unnoted } from "./removed.ts";
import { saysOf } from "./saying.ts";
import { eventTold, isOffice, normKey, officeNow } from "./spelling.ts";
import {
  actToCall,
  actUntil,
  isActLost,
  isActOfAll,
  isActSeen,
  isActTold,
  isOfWithdrawn,
  type NormPin,
  pinIn,
  pinOf,
  readTold,
  standingShown,
  standingTold,
} from "./standing.ts";
import { State } from "./state.ts";
import { questionsSeen, seenOf, stirredShown, underPins } from "./stirred.ts";
import { ACT, COMPARISON_USED, WORDS } from "./tables.ts";
import { accept, parser, refuse, text } from "./values.ts";
import { actKept, noteSlot, reasonedBy, writtenIn, writtenThere } from "./words.ts";

// ---- the act ----

/** What an event's participant did, of those who decided, signed or carried it out. */
const ACTORS: ReadonlySet<string> = new Set(["actor", "decider", "voted", "signatory", "implementer"]);
// canon:7qve85 — The determination judges the office's duty, and the people who acted are recorded as its actors
function actShown(showing: Showing, kept: DeterminationKept): C.ActShown {
  const { state, ctx } = showing.eyes;
  const isTold = isActTold(showing.eyes, kept) && isActSeen(showing.eyes, kept);
  const event = isTold ? showing.thing(eventTold(showing.eyes, kept.event)) : showing.leaveOut();
  const read = event === null ? null : eventOf(state.given.time, ctx, event);
  const took = read?.ok ? read.value.participants : [];
  const actors = took.filter(
    ({ entity, role }) => ACTORS.has(role) && officeNow(state, entity) !== officeNow(state, kept.office),
  );
  return {
    event,
    office: officeNow(state, kept.office),
    shownBy: showing.pieces(kept.shownBy),
    actors: actors.filter(({ entity }) => showing.entity(entity) !== null) as unknown as C.ActShown["actors"],
    removed: event === null ? [] : eventGone(showing.eyes, event),
    ...(isOfWithdrawn(showing.eyes, kept) && { withdrawn: true as const }),
  };
}

// ---- what it rests on ----

/** Each finding it rests on now, as it stands, but for one the call may not see. */
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
// canon:t1ys5v — A determination resting on held findings moves to the edition when the case is published
// canon:baeeyv — Accepted findings are read-only, marked as another team's, and never stronger than their edition
const restsShown = (showing: Showing, kept: DeterminationKept): readonly C.RestsOnHeld[] => {
  const { state } = showing.eyes;
  return restsAt(state, latestLook(state, kept.determination).act).flatMap(({ pin }) => {
    const { rests } = findingNow(state, pin);
    const named = rests.from === "accepted" ? rests.finding.imported : rests.finding;
    return showing.thing<string>(named) === null ? [] : [rests];
  });
};

// ---- its norms ----

/** One row as a call reads it, or `null` for one that names a thing it may not see. */
// canon:rq3rct — Measuring conduct against a norm
export function rowShown(
  showing: Showing,
  { requires, did }: Pick<RowKept, "requires" | "did">,
): Omit<C.Row, "note"> | null {
  const { eyes } = showing;
  if (showing.piece(requires) === null) return null;
  const read = { requires, reading: "open" as const, removed: [] };
  if (did === null) return { ...read, did };
  if ("piece" in did) return showing.piece(did.piece) === null ? null : { ...read, did };
  const { calculation } = did;
  const found = calculationRead(eyes.state, eyes.ctx, calculation);
  if (eyes.tellsOfSource(calculation) || (!found.ok && found.code === "calculation_unknown")) return showing.leaveOut();
  const { grade: _, ...its } = found.ok ? found.value : calculationUnread();
  const removed = calculationGone(eyes, calculation);
  return { ...read, did: { calculation, ...its }, removed };
}
/** Each norm of a determination as the evidence shows it to the call; none of one whose event it doesn't see, whose day a
 *  reading would tell. Whatever of it is withheld is said by the determination too. */
function answersShown(showing: Showing, kept: DeterminationKept): readonly NormRead[] {
  if (!isActSeen(showing.eyes, kept)) showing.leaveOut();
  const read = readTold(showing.eyes, kept, kept.norms);
  return kept.norms.map((one, at) => read[at] ?? untold(one));
}
// canon:c4nwjv — A determination names one act and one or more norms, with one of five outcomes for each norm
// canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
function normShown(
  showing: Showing,
  kept: DeterminationKept,
  one: NormKept,
  read: NormRead,
  isUndetermined: boolean,
  isChanged: boolean,
): readonly C.NormShown[] {
  if (showing.thing(one.norm) === null) return [];
  if (read.withheld) showing.leaveOut();
  const rows = one.rows.flatMap((row, at) => {
    const shown = rowShown(showing, row);
    // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
    const isKept = row.noted && showing.eyes.isNoteKept(row);
    const note = isKept ? showing.leaveOut() : writtenIn(showing.eyes, kept.act, noteSlot(one.place, at));
    return shown === null ? [] : [{ ...shown, note }];
  });
  return [
    {
      ...read,
      inForce: answerTo(showing.eyes, read.inForce),
      binds: answerTo(showing.eyes, read.binds),
      norm: one.norm,
      portion: one.portion,
      ...spokenOf(read.reads, isUndetermined),
      rows,
      changed: isChanged,
      says: saysOf(showing.eyes, kept, read),
      questions: [...new Set(read.asked.map(({ question }) => question))],
    },
  ];
}
/** Its norms as they are listed. */
export const normsListed = (showing: Showing, kept: DeterminationKept): C.DeterminationListed["norms"] => {
  const isUndetermined = standingTold(showing.eyes, kept).is === "undetermined";
  const reads = answersShown(showing, kept);
  return kept.norms.flatMap(({ norm, portion }, at) =>
    showing.thing(norm) === null
      ? []
      : [{ norm, portion, part: partOf(reads[at]), ...spokenOf(reads[at]?.reads ?? null, isUndetermined) }],
  );
};

// ---- the whole ----

/** The comparison it drew on, and whose work that was. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function comparisonShown(
  showing: Showing,
  kept: DeterminationKept,
  reads: readonly NormRead[],
  standing: C.Standing,
): C.DeterminationHeld["comparison"] {
  const { state } = showing.eyes;
  const { comparison } = kept;
  if (comparison === null) return null;
  const row = state.row(sql`SELECT machine FROM ${COMPARISON_USED} WHERE proposal = ${comparison}`);
  if (row === null) throw new TypeError("determinations: a comparison drawn on is kept nowhere");
  const found = standing.is === "superseded" ? [] : foundToLay(showing.eyes, kept, reads);
  return { proposal: comparison, machine: row.machine === 1, found };
}
/** Why the act fell short, told only while a norm of it reads to the call that it wasn't followed: what is said of a
 *  breach would else tell that there was one. Where one may read so that is withheld, that something is, is said. */
// canon:nh6ewp — The published form of an obligation-against-act finding
function causeShown(
  showing: Showing,
  kept: DeterminationKept,
  reads: readonly NormRead[],
  standing: C.Standing,
): C.DeterminationHeld["cause"] {
  const { cause } = kept;
  if (cause === null || standing.is === "undetermined") return null;
  const seen = reads.filter((_, at) => showing.eyes.sees(kept.norms[at]?.norm ?? ""));
  if (!seen.some((one) => isBroken(one.reads)))
    return seen.length < reads.length || seen.some(({ shows }) => "none" in shows && shows.none === "withheld")
      ? showing.leaveOut()
      : null;
  return { says: writtenThere(showing.eyes, cause.act, "cause"), shownBy: showing.evidence(cause.shownBy) };
}
/** Whether something of a determination's norms or of their answers is withheld from this call, and not from the whole
 *  record. Of an act whose papers are gone that the call knew it by, as after a purge, it is asked of the norms alone: how
 *  they read is in no answer then, whether or not a paper that it may not see attests the act still. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function keepsAnswers({ eyes }: Showing, kept: DeterminationKept): boolean {
  const { state, ctx, gate } = eyes;
  const whole = wholeEyes(state, kept.project);
  const became = actToCall(eyes, kept);
  if (gate.reads === "opened" || became === "unknown" || typeof became === "object") return true;
  if (kept.norms.some(({ norm }) => !eyes.sees(norm) && whole.sees(norm))) return true;
  if (became === "gone") return false;
  const reads = readTold(eyes, kept, kept.norms);
  const wholes = readWhole(state, ctx, kept, kept.norms);
  // Since when something went is counted from each caller's own look, and withholds nothing.
  const said = (read: NormRead | null | undefined) =>
    canonicalJson((read ? { ...read, removedSince: null } : null) as unknown as JsonValue);
  return kept.norms.some((_, at) => reads[at]?.withheld !== false && said(reads[at]) !== said(wholes[at]));
}
/** Whether the call may have been told that a norm wasn't followed, of an act whose papers went: by when they did, since
 *  nothing is said of how it reads from then on. Where the record doesn't tell when, as after a purge, it may have been:
 *  nobody would else be told of the words that a member said of it, and so nobody could remove them. That is so whether or not a
 *  paper that the call can't see attests the act still. */
function mayHaveTold({ eyes }: Showing, kept: DeterminationKept): boolean {
  if (actToCall(eyes, kept) !== "gone") return true;
  const went = actUntil(eyes, kept);
  if (went === null) return true;
  const { state, ctx } = eyes.act;
  return kept.norms.some(
    (one) => eyes.sees(one.norm) && wasTold(state.given.answers, ctx, pairOf(kept, one), "not_followed", went),
  );
}
/** Each act by which a cause was said or taken back, now or before, and whose words are held still, so that they can be
 *  removed for good though no page gives them. That one was said tells that a norm wasn't followed then, so it is told
 *  where nothing of any norm's answers is withheld from the call, and where they are gone to who was told so before. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
const causesSaid = (showing: Showing, kept: DeterminationKept): readonly C.DeterminationActId[] =>
  keepsAnswers(showing, kept) || !mayHaveTold(showing, kept)
    ? []
    : showing.eyes.state
        .rows(
          sql`SELECT DISTINCT a.n, a.act FROM ${WORDS} w JOIN ${ACT} a ON a.act = w.act WHERE w.on_bundle = ${kept.determination} AND (w.slot = 'cause' OR a.did = 'cause') ORDER BY a.n`,
        )
        .map(({ act }) => String(act) as C.DeterminationActId);
/** When one took its place, as the call is told it, by which a fall of it is over. */
const endedBy = (state: State, standing: C.Standing): C.DeterminationHeld["at"] | null => {
  const later = standing.is === "superseded" ? determinationKept(state, standing.by) : null;
  return later === null ? null : (actKept(state, later.act)?.at ?? null);
};
/** All of it but its cures, which are records of their own: whether one stands may ask how a prepared case does. */
type Apart = Omit<C.DeterminationHeld, "curedBy" | "cures">;
const apart = (showing: Showing, kept: DeterminationKept): Apart => {
  const { eyes } = showing;
  const { state } = eyes;
  const made = actKept(state, kept.act);
  if (made === null) throw new TypeError("determinations: a determination no act made");
  const standing = standingShown(showing, kept);
  const changes = normChanges(eyes, kept);
  const reads = answersShown(showing, kept);
  const { act, norms, rests, cause } = {
    act: actShown(showing, kept),
    norms: kept.norms.flatMap((one, at) =>
      normShown(
        ...[showing, kept, one, reads[at] ?? untold(one)],
        ...([standing.is === "undetermined", changes.has(one.place)] as const),
      ),
    ),
    rests: restsShown(showing, kept),
    cause: causeShown(showing, kept, reads, standing),
  };
  return {
    determination: kept.determination,
    project: kept.project,
    act,
    rests,
    norms,
    standing,
    cause,
    causesSaid: causesSaid(showing, kept),
    comparison: comparisonShown(showing, kept, reads, standing),
    supersedes:
      kept.supersedes === null || !isActTold(eyes, kept)
        ? null
        : { determination: kept.supersedes, why: writtenThere(eyes, kept.act, "reason") },
    lookedAgain: looksAt(state, kept.determination)
      .filter(({ did }) => did === "reevaluate")
      .map((again) => reasonedBy(eyes, again.act)),
    fell: fallsShown(eyes, kept.determination, endedBy(state, standing)),
    withheld: showing.withheld,
    by: made.by,
    at: made.at,
  };
};
/** The same by the whole record, once for the call it is read for: its mark and its page ask it alike. */
const apartWhole = (state: State, kept: DeterminationKept): Apart =>
  onceInCall(state.given.ops, state.within, `held whole of ${kept.determination}`, () =>
    apart(wholeEyes(state, kept.project).showing(), kept),
  );
const shownBy = (showing: Showing, kept: DeterminationKept): C.DeterminationHeld => ({
  ...(showing.eyes.ctx === showing.eyes.state.given.whole()
    ? apartWhole(showing.eyes.state, kept)
    : apart(showing, kept)),
  ...(showing.eyes.state.effects?.cures(showing.eyes.ctx, kept.determination) ?? { curedBy: [], cures: [] }),
});
export const heldShown: HeldShown = (eyes, kept) => shownBy(eyes.showing(), kept);
/** What has to be waited for is asked first, and all the rest is then read as it stands at one moment. */
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
export const wholeShown: WholeShown = async (eyes, kept) => {
  const { state, ctx } = eyes;
  const work = new Map<string, Extract<C.RestsOn, { readonly from: "accepted" }>["work"]>();
  for (const { pin } of restsAt(state, latestLook(state, kept.determination).act)) {
    const { rests } = findingNow(state, pin);
    if (rests.from !== "accepted" || !eyes.sees(rests.finding.imported)) continue;
    const read = await acceptedWork(state.given.importing, ctx, rests.finding);
    if (read.ok) work.set(JSON.stringify(rests.finding), read.value as never);
  }
  const causes = await causesRead(state, ctx, questionsSeen(eyes, kept));
  // Sight is asked anew: the call may see less than when it began to wait.
  const now = eyesOn(state, ctx, kept.project, kept.norms);
  if (now === null) return null;
  const under = underPins(now, kept, causes);
  const showing = now.showing();
  const { rests, ...held } = shownBy(showing, kept);
  return {
    ...held,
    rests: rests.map((one) =>
      one.from === "accepted" ? { ...one, work: work.get(JSON.stringify(one.finding)) ?? null } : one,
    ),
    stirred: stirredShown(now, kept, under),
    seen: seenOf(now, kept, under),
  };
};

// ---- as a mark ----

/** Whom a norm binds, put back since the last look: the places at which something it turns on moved. One move by itself
 *  can't have been put back, and one that only records an adoption, an imposition, a benchmark or an incorporation puts
 *  nothing back, since each has a name of its own that an answer resting on it gives. */
function boundSince(state: State, kept: DeterminationKept, one: NormKept, stood: NormPin): readonly unknown[] {
  const day = actDay(state, kept.event);
  const now = boundBy(state, one, kept, day);
  const both = [stood.bound, now];
  const leads = both.flatMap(({ by }) => by);
  const bound = new Set<string>(leads.map(({ norm }) => norm));
  const upTo = new Set(stood.grounds.upward.lines.map(({ to }) => to));
  const isOurs = isOffice(state, kept.office);
  const above = new Set<string>([...aboveOf(state, state.given.whole(), kept.office).map(({ body }) => body), ...upTo]);
  const isAbove = (body: string): boolean => above.has(officeNow(state, body)) && !isOurs(body);
  const upward = upwardMark(state, kept.office);
  const acted = since(state, "dates", stood.mark).of(datesOfEvents([kept.event])).length > 0;
  const changed = changesSince(state, stood.mark, day, acted);
  const moved = new Set([
    ...both
      .flatMap(({ owns }) => owns)
      .flatMap((its) =>
        changed(
          stood.bound.owns.find((one) => ownKey(one) === ownKey(its)),
          its,
        ),
      ),
    ...(["dates", "reversals"] as const).flatMap((feed) =>
      since(state, feed, stood.mark)
        .of(datesOfEvents(leads.flatMap(({ events }) => events)))
        .map((at) => `${feed} ${at}`),
    ),
  ]);
  const factsTold = (feed: "bindings" | "benchmarks" | "unbound"): readonly number[] => {
    const told = since(state, feed, stood.mark);
    // What was recorded of a body above bears here too, and so may whatever one of them, or the office, is outside of.
    const further = [
      ...told.entries(new Set([...bound].map(carried)), isAbove),
      ...told.entries(new Set([...bound].map(editionOf)), (body) => isOurs(body) || isAbove(body)),
      ...told.within(OUTSIDE_ALL).filter(({ thing }) => isOurs(lastOf(thing)) || isAbove(lastOf(thing))),
    ].map(({ position }) => position);
    return [...new Set([...told.of(bound, isOurs), ...further])]
      .sort((one, other) => one - other)
      .filter(isNews(told, stood.gone));
  };
  const ofFacts = [...factsTold("bindings"), ...factsTold("benchmarks")];
  const incorporations = since(state, "incorporations", stood.mark);
  // Every office read in the place of this one is told of beside this (`markOf`).
  const eyes = { state, ctx: state.given.whole() };
  const holders = () => holdersOf(state, eyes.ctx, one.norm);
  const corrected = new Set(
    [
      ...unsteadyBodies(state, kept.office, one.norm, stood.offices),
      ...turnedSince(eyes, kept.office, upTo, holders, stood.offices.act),
    ].flatMap(({ acts }) => acts),
  );
  const count = moved.size + ofFacts.length + incorporations.of(bound).length + corrected.size;
  const told = [[...moved], factsTold("unbound"), incorporations.of(new Set([...bound].map(undone))), [...corrected]];
  const lines = upward === stood.upward ? [] : [upward];
  return [...(count > 1 && told.some((places) => places.length > 0) ? told : []), ...lines];
}
/** Where, since the last look, things moved by which a determination that stands read otherwise for a while, though they
 *  were put back: the words of its questions; whom its norms bind; and what is said of another team's work it rests on.
 *  A participant corrected twice is another than the first. */
function putBackSince(state: State, kept: DeterminationKept, asked: readonly string[]): readonly unknown[] {
  const pins = stoodOf(state, kept.determination)?.pins ?? [];
  const stood = kept.norms.flatMap((one) => {
    const pin = pinOf(pins, "norm", normKey(one.norm, one.portion));
    return pin === null ? [] : [{ one, pin: pinIn<NormPin>(pin) }];
  });
  const [first] = stood;
  if (first === undefined) return [];
  const { mark } = first.pin;
  const works = worksOf(state, kept).flatMap(({ imported, finding }) => [imported, workThing(imported, finding)]);
  return [
    since(state, "words", mark).of(new Set<string>(asked)),
    since(state, "work", mark).of(new Set<string>(works)),
    stood.map(({ one, pin }) => boundSince(state, kept, one, pin)),
  ];
}
/** Each finding of another team's that it rests on. */
const worksOf = (state: State, kept: DeterminationKept) =>
  restsAt(state, latestLook(state, kept.determination).act).flatMap(({ pin }) => {
    const { rests } = findingNow(state, pin);
    return rests.from === "accepted" ? [rests.finding] : [];
  });
/** The mark of how determinations read, together. Each is read as a call is shown it, so that nothing told is lacking
 *  here, with what it names by an id alone and tells no more of: the day and the kind of its event, and the words of
 *  the questions it leaves open; with the stake that another team whose work it rests on declared, and what it took from
 *  that; and with every office read in its office's place. A person and a norm keep their names. It asks nothing of a
 *  prepared case only where none of them rests on a held finding, which whoever asks makes sure of.
 *
 *  What the reads tell went with a letter's old file (`removed`) is left out: a note changes nothing that a case says,
 *  and what went shows in the answer itself where it moved that. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
export function markOf(
  state: State,
  all: readonly DeterminationKept[],
  within: CallContext | null = state.within,
): C.DeterminationMark {
  const { time, inquiries, importing, whole } = state.given;
  const reads = all.map((kept) => {
    const event = eventOf(time, whole(), kept.event);
    const { act, norms, fell: _fell, causesSaid: _said, comparison, ...rest } = apartWhole(state, kept);
    const words = norms.flatMap(({ questions }) =>
      questions.map((one) => {
        const question = questionOf(inquiries, whole(), one);
        return question.ok ? question.value.words : null;
      }),
    );
    // That a norm was changed since the last look is told beside it, and changes nothing that a case says of it.
    // By its name and not by its place, since a norm that was purged is none of those shown.
    const held = heldFor(state, kept, kept.norms, within);
    const marks = new Map(kept.norms.map((one, at) => [normKey(one.norm, one.portion), held[at]?.mark ?? null]));
    const judged = norms.map(({ norm, portion, reads, questions, inForce, binds, rows }) => ({
      ...{ norm, portion, reads, questions },
      by: marks.get(normKey(norm, portion)) ?? null,
      rows: rows.map(unnoted),
      inForce: inForce === null ? null : unnoted(inForce),
      binds: binds === null ? null : unnoted(binds),
    }));
    return [
      {
        ...rest,
        comparison: comparison === null ? null : { proposal: comparison.proposal, machine: comparison.machine },
        act: unnoted(act),
        norms: judged,
      },
      event.ok ? event.value.kind : null,
      eventDateHeld(time, kept.event),
      words,
      officesReadFor(state.given.organisations, kept.office),
      // When it was read is left out: read anew with the same words, it changes nothing.
      worksOf(state, kept).map((ref) => {
        const work = workNamed(importing, ref);
        return work === null ? null : [work.says?.matterStake ?? null, work.taken];
      }),
      putBackSince(
        state,
        kept,
        norms.flatMap(({ questions }) => questions),
      ),
    ];
  });
  return state.sealed("mark", canonicalJson(reads as unknown as JsonValue)) as C.DeterminationMark;
}
/** The mark of how its norms read by what counts in its project, `null` where not everybody there may be told how each
 *  does, or of which act it is. Where the other mark moved and this one didn't, what moved may be what only another project holds. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function toldMarkOf(state: State, kept: DeterminationKept): C.DeterminationMark | null {
  const held = heldFor(state, kept, kept.norms, state.within);
  if (!held.every((one) => one?.toldToAll === true) || !isActOfAll(state, kept)) return null;
  return state.sealed("told", JSON.stringify(held.map((one) => one?.mark))) as C.DeterminationMark;
}

// ---- for a call ----

export const determinationOf: typeof C.determinationOf = (handle, ctx, id, within) => {
  const seen = determinationSeen(State.of(handle).during(within), ctx, id);
  return seen === null ? refuse("determination_unknown") : accept(heldShown(seen.eyes, seen.kept));
};
/** One whose act is lost to the call is worked out anew, with no cure or harm that hangs on it; any other reads as it is. */
export const determinationJudged: typeof C.determinationJudged = (handle, ctx, id, within) => {
  const state = State.of(handle).during(within);
  const whole = determinationSeen(state, state.given.whole(), id);
  if (whole === null) return null;
  const { kept } = whole;
  const eyes = judgedEyes(state, ctx, kept);
  return isActLost(eyes, kept)
    ? { ...apart(eyes.showing(), kept), curedBy: [], cures: [] }
    : heldShown(whole.eyes, kept);
};
export const determinationWhole: typeof C.determinationWhole = async (handle, ctx, id) => {
  const state = State.of(handle);
  const seen = determinationSeen(state, ctx, id);
  if (seen === null) return refuse("determination_unknown");
  const shown = await wholeShown(seen.eyes, seen.kept);
  return shown === null ? refuse("determination_unknown") : accept(shown);
};

type Reading = { readonly determination: string };
type Read = { readonly determination: C.DeterminationShown };
export const PARSE_READING = parser<Reading>({ determination: text });
export const readDetermination: Op<Reading, Read, ArgumentsMalformed | C.DeterminationUnknown, LookNature> = look(
  "read_determination",
  PARSE_READING,
  {
    purpose:
      "Reads one determination: a government act set beside the norms that a member named, and what the evidence shows of each. `says` is Civicsmith's own statement of it, by the norm's published list of questions: give it as it is, as Civicsmith's, with the part of the norm it names and what wasn't looked at, and never say more; while the determination reads undetermined it is only what the documents show, and nothing is stated by it. No member and no assistant decides an outcome. In `curedBy` and `cures`, `by` says what put a breach right: `followed`, a later act that followed the norm, or `undone`, the act itself undone by the office; never tell the one as the other. It says on what findings it rests, how it stands now, and what moved since. `removed` names a document from which something that bore on the act's day, or on whether a norm was in force or binds the office, was removed, and the day: say so, and that the answer is what is left.",
    args: {
      type: "object",
      description: "Which determination.",
      properties: { determination: { type: "string", description: "The determination's id." } },
      required: ["determination"],
      additionalProperties: false,
    },
  },
);
export async function runReadDetermination(
  state: State,
  ctx: CallContext,
  { determination }: Reading,
): Promise<Outcome<Read, C.DeterminationUnknown>> {
  const read = await determinationWhole(state as unknown as C.Determinations, ctx, determination);
  return read.ok ? accept({ determination: read.value }) : read;
}
