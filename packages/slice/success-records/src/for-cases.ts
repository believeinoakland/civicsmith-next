// What a case is given of what the team determined and of what came of it (`DeterminationsForCases`). What has to be
// waited for is gathered first, the case is then answered at once from what the record holds, and where that needs
// something not gathered it is gathered and answered anew.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { consequenceOf, cureOf, outcomeStands } from "@civicsmith/slice-breach-effects";
import type { DeterminationsForCases, StatedInCase } from "@civicsmith/slice-case-checks";
import type { CaseDetermination, CaseOutcome, JudgedRef, MachineDraft } from "@civicsmith/slice-case-document";
import { type DeterminationHeld, determinationOf, determinationsOnFindings } from "@civicsmith/slice-determinations";
import type * as C from "../contract.ts";
import { readsProject, Showing } from "./eyes.ts";
import { movedSince } from "./moved.ts";
import {
  type Carried,
  carriedHeld,
  evidenceOf,
  outcomeRefused,
  outcomeSeen,
  publishedIn,
  waitingFor,
} from "./outcomes.ts";
import { type Gathered, ownActsOf } from "./own-acts.ts";
import { removedBeneath, removedUnder } from "./removed.ts";
import { determinationRests, outcomeRests } from "./rests.ts";
import { State } from "./state.ts";
import {
  causeStated,
  determinationStated,
  type IsStated,
  isReadWhole,
  restsHere,
  type Work,
  workKey,
  workOf,
} from "./stating.ts";
import { must } from "./values.ts";
import { writtenIn } from "./words.ts";

type Read = NonNullable<Awaited<ReturnType<DeterminationsForCases["read"]>>>;
type OfCase = Parameters<DeterminationsForCases["read"]>[2];
type Drafted = { readonly edited: boolean } | null;

/** What was waited for: what shows each success, by its id, and each of another team's findings. */
type Waited = { readonly shown: Map<string, Gathered>; readonly works: Map<string, Work> };

/** Each determination on the case's findings, and what becomes of it: it is live and stated, reads undetermined, waits
 *  for the held finding it rests on, of which nothing is asked, or may not be seen. */
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
function* onFindings(state: State, ctx: CallContext, project: Id<string>, of: OfCase, isStated: IsStated) {
  const { determinations } = state.given;
  for (const { determination, standing } of determinationsOnFindings(determinations, project, of.findings)) {
    if (standing === null) {
      yield { determination, is: "waits" } as const;
      continue;
    }
    const held = determinationOf(determinations, ctx, determination);
    if (!held.ok) yield { determination, is: "unseen" } as const;
    else if (restsHere(state, isStated, of, held.value.rests).length === 0) continue;
    else if (standing.is === "live" || standing.is === "undetermined")
      yield { determination, is: standing.is } as const;
  }
}
/** What becomes of an outcome carried to the case: it is over, waits for a held finding, may not be seen, can't be told,
 *  or goes into the case, as it was seen and in its words. `shown` has what shows each success. */
function carriedAs(state: State, ctx: CallContext, one: Carried, showing: Showing, shown: Waited["shown"]) {
  const { id, kind } = one.of;
  const seen = outcomeSeen(state, showing, one);
  const says = writtenIn(state, one.carried, showing.tells(one.carried))("says");
  const rests = kind === "success" ? null : outcomeStands(state.given.effects, id as Id<"HARM">);
  const isOnHeld = rests !== null && rests.stands === null;
  const isGone = says === null || says.gone === "expunged";
  const refused = isGone || isOnHeld ? null : outcomeRefused(state, ctx, showing.project, one.of, shown);
  // canon:8ghvb1 — Undetermined is a first-class answer
  if (refused?.code === "own_acts_unreadable") return { is: "unread" } as const;
  if (isGone || refused !== null) return { is: "over", isSeen: seen !== null } as const;
  if (seen === null) return { is: "unseen" } as const;
  if (isOnHeld) return { is: "waits" } as const;
  if (showing.withheld || says.words === null) return { is: "unseen" } as const;
  return { is: "goes", seen, words: says.words, drafted: says.drafted } as const;
}

/** One case answered at once. */
class Answering {
  readonly state: State;
  readonly ctx: CallContext;
  readonly project: Id<string>;
  readonly of: OfCase;
  readonly stated: StatedInCase;
  readonly waited: Waited;
  /** What lacks still, each to be waited for. */
  readonly lacks: (() => Promise<unknown>)[] = [];
  /** Something couldn't be told, so that nothing is answered. */
  unread = false;
  unseen = false;
  readonly #held: DeterminationHeld[] = [];
  readonly #determinations: CaseDetermination[] = [];
  /** Each determination asked after, by its place in the case, or `null` where the case can't state it. */
  readonly #places = new Map<string, number | null>();
  readonly #outcomes: CaseOutcome[] = [];
  readonly #carried: string[] = [];
  readonly #ended: string[] = [];
  readonly #undetermined: Id<string>[] = [];
  readonly #waiting: Read["waiting"][number][] = [];
  readonly #drafts: { readonly part: "determinations" | "outcomes"; readonly edited: boolean }[] = [];

  constructor(state: State, ctx: CallContext, project: Id<string>, of: OfCase, stated: StatedInCase, waited: Waited) {
    this.state = state;
    this.ctx = ctx;
    this.project = project;
    this.of = of;
    this.stated = stated;
    this.waited = waited;
  }

  #began(part: "determinations" | "outcomes", drafted: Drafted | undefined): void {
    if (drafted !== null && drafted !== undefined) this.#drafts.push({ part, edited: drafted.edited });
  }

  /** The place in the case of a determination that stands, stated there the first time it is asked for. */
  #placeOf(id: Id<string>): number | null {
    const known = this.#places.get(id);
    if (known !== undefined) return known;
    const place = this.#state(id);
    this.#places.set(id, place);
    return place;
  }
  #state(id: Id<string>): number | null {
    const { state, ctx, stated, waited } = this;
    const held = determinationOf(state.given.determinations, ctx, id);
    if (!held.ok) {
      this.unseen = true;
      return null;
    }
    const works = held.value.rests.flatMap((on) => (on.from === "accepted" ? [on.finding] : []));
    const lacking = works.filter((ref) => !waited.works.has(workKey(ref)));
    for (const ref of lacking)
      this.lacks.push(async () => waited.works.set(workKey(ref), await workOf(state, ctx, stated, ref)));
    if (lacking.length > 0) return null;
    const made = determinationStated(state, ctx, stated, held.value, waited.works);
    // What a call was given otherwise than the whole record reads could change with nothing to tell that, since what
    // moved is told by how the whole record reads.
    // canon:4v8k5m — A held check is void as soon as anything it covered changes
    if (made === "unseen" || (made !== "unread" && !isReadWhole(state, ctx, id))) this.unseen = true;
    else if (made === "unread") this.unread = true;
    else {
      if (causeStated(stated, held.value) !== null) this.#began("determinations", held.value.cause?.says.drafted);
      this.#held.push(held.value);
      return this.#determinations.push(made) - 1;
    }
    return null;
  }

  /** The determinations on the case's findings. */
  determinations(): void {
    const { state, ctx, stated, project, of } = this;
    const isStated: IsStated = (question, sha256) => stated.finding(question, sha256) !== null;
    for (const { determination, is } of onFindings(state, ctx, project, of, isStated)) {
      if (is === "waits") this.#waiting.push({ determination });
      else if (is === "unseen") this.unseen = true;
      else if (is === "live") this.#placeOf(determination);
      else this.#undetermined.push(determination);
    }
  }

  /** One norm of a determination the case states, or `null` where it states none such. */
  #judged(determination: Id<string>, norm: string | null, portion: string | null): JudgedRef | null {
    const place = this.#placeOf(determination);
    const norms = place === null ? [] : (this.#held[place]?.norms ?? []);
    const at = norms.findIndex((one) => one.norm === norm && one.portion === portion);
    if (place === null) return null;
    // What an outcome is of is a norm of its determination, so one that lacks there was read at another moment.
    if (at < 0) this.unread = true;
    return at < 0 ? null : { determination: place, norm: at };
  }
  /** What an outcome says beyond its words, `null` where the call may not see all of it. */
  #what(one: Carried) {
    const { state, ctx } = this;
    const { determinations, effects } = state.given;
    const { kind, id } = one.of;
    if (kind === "success") return { is: kind, success: id as Id<"GAIN"> } as const;
    if (kind === "addressed") {
      const part = consequenceOf(effects, ctx, id);
      if (!part.ok) return null;
      const { consequence, determination, norm, portion, addressed } = part.value;
      const breach = this.#judged(determination, norm, portion);
      const how = addressed.find(({ why }) => why.act === one.of.statement)?.how ?? null;
      return breach === null ? null : ({ is: "harm_addressed", consequence, breach, how } as const);
    }
    const cure = cureOf(effects, ctx, id);
    if (!cure.ok) return null;
    const { by, norm, portion } = cure.value;
    // The form of a case has no words for an act undone, so none is carried (`outcomeRefused`).
    if ("undone" in by) return null;
    const breach = this.#judged(cure.value.breach, norm, portion);
    const curedBy = this.#judged(by.followed, norm, portion);
    return breach === null || curedBy === null ? null : ({ is: "cure", breach, curedBy } as const);
  }

  /** The outcomes carried to the case. */
  // canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
  outcomes(reads: Showing["reads"]): void {
    const { state, ctx, project, of, stated, waited } = this;
    for (const one of of.case === null ? [] : waitingFor(state, project, of.case)) {
      const { id, kind } = one.of;
      if (kind === "success" && !waited.shown.has(id)) {
        this.lacks.push(async () => waited.shown.set(id, await ownActsOf(state, project, evidenceOf(state, id))));
        continue;
      }
      const its = carriedAs(state, ctx, one, new Showing(state, ctx, project, reads), waited.shown);
      // One that no case could state is left out whoever asks, so only of the others is it said that some are unseen.
      if (its.is === "over") {
        if (its.isSeen) this.#ended.push(one.carried);
      } else if (its.is === "unread") this.unread = true;
      else if (its.is === "unseen") this.unseen = true;
      else if (its.is === "waits") this.#waiting.push({ carried: one.carried });
      else {
        const what = this.#what(one);
        // What left it out was noted where it was found: out of sight, not told, or still to be waited for.
        if (what === null) continue;
        this.#began("outcomes", its.drafted);
        this.#carried.push(one.carried);
        this.#outcomes.push({
          on: its.seen.on,
          says: its.words,
          shownBy: [...new Map(stated.shownBy(its.seen.shownBy).map((by) => [JSON.stringify(by), by])).values()],
          carriedBy: stated.credit(one.by),
          carriedAt: stated.moment(one.at),
          ...what,
        });
      }
    }
  }

  answer(): Read {
    // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
    const drafted = (["determinations", "outcomes"] as const).flatMap((part): readonly MachineDraft[] => {
      const its = this.#drafts.filter((one) => one.part === part);
      return its.length === 0 ? [] : [{ part, then: its.some(({ edited }) => edited) ? "revised" : "adopted" }];
    });
    return {
      determinations: this.#determinations,
      outcomes: this.#outcomes,
      undetermined: this.#undetermined,
      ended: this.#ended,
      waiting: this.#waiting,
      carried: this.#carried,
      drafted,
      unseen: this.unseen,
    };
  }
}

/** The determinations that an outcome which goes into the case names, each of which the case then states (`#what`). */
function namedBy({ given: { effects } }: State, ctx: CallContext, { kind, id }: Carried["of"]): readonly string[] {
  if (kind === "success") return [];
  if (kind === "addressed") {
    const part = consequenceOf(effects, ctx, id);
    return part.ok ? [part.value.determination] : [];
  }
  const cure = cureOf(effects, ctx, id);
  if (!cure.ok) return [];
  const { breach, by } = cure.value;
  return "undone" in by ? [breach] : [breach, by.followed];
}
/** Whose act each determination of the case is of, chosen as `read` chooses them, before the case can state any. */
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
// canon:1ttscf — A case concerning the tied entity discloses the tie at the attribution level the member chooses
const officesIn =
  (state: State): DeterminationsForCases["offices"] =>
  (ctx, project, of, states) => {
    const reads = readsProject(state, ctx, project);
    if (reads === null) return null;
    const named = new Set<string>();
    const isChosen: IsStated = (question, sha256) => states(question, sha256) === "chosen";
    for (const { determination, is } of onFindings(state, ctx, project, of, isChosen))
      if (is === "live") named.add(determination);
    for (const one of of.case === null ? [] : waitingFor(state, project, of.case)) {
      // A success names none, and what shows it would have to be waited for.
      if (one.of.kind === "success") continue;
      if (carriedAs(state, ctx, one, new Showing(state, ctx, project, reads), new Map()).is === "goes")
        for (const determination of namedBy(state, ctx, one.of)) named.add(determination);
    }
    return [...named].flatMap((id) => {
      const held = determinationOf(state.given.determinations, ctx, id);
      if (!held.ok || !isReadWhole(state, ctx, id)) return [];
      const { determination, act, rests } = held.value;
      const isStated: IsStated = (question, sha256) => states(question, sha256) !== null;
      return [{ determination, office: act.office, findings: [...new Set(restsHere(state, isStated, of, rests))] }];
    });
  };

/** Whether the call may be told of a determination, one of the project named or, for `null`, of any, with all that it
 *  rests on. */
const isDeterminationTold = (state: State, ctx: CallContext, project: Id<string> | null, id: string): boolean => {
  const held = determinationOf(state.given.determinations, ctx, id);
  return held.ok && (project === null || held.value.project === project) && isReadWhole(state, ctx, id);
};
/** The same of an outcome, by the act that carried it. */
function isOutcomeTold(state: State, ctx: CallContext, project: Id<string>, carried: string): boolean {
  const one = carriedHeld(state, carried);
  const reads = readsProject(state, ctx, project);
  if (one === null || one.project !== project || reads === null) return false;
  const showing = new Showing(state, ctx, project, reads);
  if (showing.tells(one.carried) || outcomeSeen(state, showing, one) === null || showing.withheld) return false;
  const { effects } = state.given;
  if (one.of.kind === "success") return true;
  if (one.of.kind === "addressed") {
    const part = consequenceOf(effects, ctx, one.of.id);
    return part.ok && isDeterminationTold(state, ctx, project, part.value.determination);
  }
  const cure = cureOf(effects, ctx, one.of.id);
  if (!cure.ok || !isDeterminationTold(state, ctx, project, cure.value.breach)) return false;
  const { by } = cure.value;
  // What cured a breach may have been found in another project. A document that shows the act undone was seen above.
  return "undone" in by || isDeterminationTold(state, ctx, null, by.followed);
}

export const determinationsForCases: typeof C.determinationsForCases = (successes) => {
  const state = State.of(successes);
  return {
    async read(ctx, project, of, stated) {
      const waited: Waited = { shown: new Map(), works: new Map() };
      for (;;) {
        const reads = readsProject(state, ctx, project);
        if (reads === null) return null;
        const answering = new Answering(state, ctx, project, of, stated, waited);
        answering.determinations();
        answering.outcomes(reads);
        if (answering.lacks.length === 0) return answering.unread ? null : answering.answer();
        for (const wait of answering.lacks) await wait();
      }
    },
    offices: officesIn(state),
    sees: (ctx, project, named) =>
      named.map((one) =>
        "determination" in one
          ? isDeterminationTold(state, ctx, project, one.determination)
          : isOutcomeTold(state, ctx, project, one.carried),
      ),
    removed: (ctx, project, named) =>
      named.map((one) => {
        if ("determination" in one)
          return isDeterminationTold(state, ctx, project, one.determination)
            ? removedUnder(state, ctx, one.determination)
            : [];
        const carried = isOutcomeTold(state, ctx, project, one.carried) ? carriedHeld(state, one.carried) : null;
        return carried === null ? [] : removedBeneath(state, ctx, carried);
      }),
    restsOn: (project, named) =>
      named.map((one) =>
        "determination" in one
          ? determinationRests(state, project, one.determination)
          : outcomeRests(state, project, carriedHeld(state, one.carried)),
      ),
    published(project, carried, as) {
      // Whoever tells of an edition does so again until this returned, so a refusal may not pass for that.
      must(publishedIn(state, project, carried as readonly C.SuccessActId[], as), "what an edition states");
    },
    movedAfter: (project, of, after) => movedSince(state, project, of, after),
  };
};
