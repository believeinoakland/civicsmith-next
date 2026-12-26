// What a case is given of what the team determined and of what came of it (`DeterminationsForCases`). What has to be
// waited for is gathered first, the case is then answered at once from what the record holds, and where that needs
// something not gathered it is gathered and answered anew.
import { canonicalJson, type Id, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { DeterminationsForCases, StatedInCase } from "@civicsmith/slice-case-checks";
import type { CaseDetermination, CaseOutcome, JudgedRef, MachineDraft } from "@civicsmith/slice-case-document";
import {
  consequenceOf,
  cureOf,
  type DeterminationHeld,
  determinationOf,
  determinationsOnFindings,
  outcomeStands,
} from "@civicsmith/slice-determinations";
import type * as C from "../contract.ts";
import { readsProject, Showing } from "./eyes.ts";
import { type MovedOf, movedSince } from "./moved.ts";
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
import { determinationRests, newestOf, outcomeRests } from "./rests.ts";
import { State } from "./state.ts";
import { causeStated, determinationStated, isOfCase, type Work, workKey, workOf } from "./stating.ts";
import { must } from "./values.ts";
import { writtenIn } from "./words.ts";

type Read = NonNullable<Awaited<ReturnType<DeterminationsForCases["read"]>>>;
type Drafted = { readonly edited: boolean } | null;

/** What was waited for: what shows each success, by its id, and each of another team's findings. */
type Waited = { readonly shown: Map<string, Gathered>; readonly works: Map<string, Work> };

/** One case answered at once. */
class Answering {
  readonly state: State;
  readonly ctx: CallContext;
  readonly project: Id<string>;
  readonly of: MovedOf;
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

  constructor(state: State, ctx: CallContext, project: Id<string>, of: MovedOf, stated: StatedInCase, waited: Waited) {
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
    if (made === "unseen" || (made !== "unread" && !this.#isSo(id, made))) this.unseen = true;
    else if (made === "unread") this.unread = true;
    else {
      if (causeStated(stated, held.value) !== null) this.#began("determinations", held.value.cause?.says.drafted);
      this.#held.push(held.value);
      return this.#determinations.push(made) - 1;
    }
    return null;
  }

  /** Whether the call reads of a determination what the whole record holds of it. Where it doesn't, as where a document
   *  kept from it says which day governs, something is withheld from it; and what it was given could change with nothing
   *  to tell that, since what moved is told by how the whole record reads. */
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  #isSo(id: Id<string>, made: CaseDetermination): boolean {
    const { state, stated, waited } = this;
    const whole = state.given.whole();
    const held = determinationOf(state.given.determinations, whole, id);
    const so = held.ok ? determinationStated(state, whole, stated, held.value, waited.works) : null;
    return canonicalJson(so as unknown as JsonValue) === canonicalJson(made as unknown as JsonValue);
  }

  /** The determinations on the case's findings. One that rests on a held finding waits, and nothing is asked of it. */
  // canon:pqeqn9 — A determination may rest on findings of a held case, and says so
  // canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
  determinations(): void {
    const { state, ctx, stated, project, of } = this;
    for (const { determination, standing } of determinationsOnFindings(
      state.given.determinations,
      project,
      of.findings,
    )) {
      if (standing === null) {
        this.#waiting.push({ determination });
        continue;
      }
      const held = determinationOf(state.given.determinations, ctx, determination);
      if (!held.ok) this.unseen = true;
      else if (!isOfCase(state, stated, of, held.value.rests)) continue;
      else if (standing.is === "live") this.#placeOf(determination);
      else if (standing.is === "undetermined") this.#undetermined.push(determination);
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
    const { determinations } = state.given;
    const { kind, id } = one.of;
    if (kind === "success") return { is: kind, success: id as Id<"GAIN"> } as const;
    if (kind === "addressed") {
      const part = consequenceOf(determinations, ctx, id);
      if (!part.ok) return null;
      const { consequence, determination, norm, portion, addressed } = part.value;
      const breach = this.#judged(determination, norm, portion);
      const how = addressed.find(({ why }) => why.act === one.of.statement)?.how ?? null;
      return breach === null ? null : ({ is: "harm_addressed", consequence, breach, how } as const);
    }
    const cure = cureOf(determinations, ctx, id);
    if (!cure.ok) return null;
    const { norm, portion } = cure.value;
    const breach = this.#judged(cure.value.breach, norm, portion);
    const curedBy = this.#judged(newestOf(state, ctx, cure.value.by), norm, portion);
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
      const showing = new Showing(state, ctx, project, reads);
      const seen = outcomeSeen(state, showing, one);
      const says = writtenIn(state, one.carried, showing.tells(one.carried))("says");
      const rests = kind === "success" ? null : outcomeStands(state.given.determinations, id as Id<"HARM">);
      const isOnHeld = rests !== null && rests.stands === null;
      const isGone = says === null || says.gone === "expunged";
      const refused = isGone || isOnHeld ? null : outcomeRefused(state, ctx, project, one.of, waited.shown);
      // canon:8ghvb1 — Undetermined is a first-class answer
      if (refused?.code === "own_acts_unreadable") {
        this.unread = true;
        continue;
      }
      const isOver = isGone || refused !== null;
      // One that no case could state is left out whoever asks, so only of the others is it said that some are unseen.
      if (isOver) {
        if (seen !== null) this.#ended.push(one.carried);
      } else if (seen === null) this.unseen = true;
      else if (isOnHeld) this.#waiting.push({ carried: one.carried });
      else if (showing.withheld || says.words === null) this.unseen = true;
      else {
        const what = this.#what(one);
        // What left it out was noted where it was found: out of sight, not told, or still to be waited for.
        if (what === null) continue;
        this.#began("outcomes", says.drafted);
        this.#carried.push(one.carried);
        this.#outcomes.push({
          on: seen.on,
          says: says.words,
          shownBy: [...new Map(stated.shownBy(seen.shownBy).map((by) => [JSON.stringify(by), by])).values()],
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

/** Whether the call may be told of a determination, one of the project named or, for `null`, of any, with all that it
 *  rests on. */
const isDeterminationTold = (state: State, ctx: CallContext, project: Id<string> | null, id: string): boolean => {
  const held = determinationOf(state.given.determinations, ctx, id);
  return held.ok && (project === null || held.value.project === project) && !held.value.withheld;
};
/** The same of an outcome, by the act that carried it. */
function isOutcomeTold(state: State, ctx: CallContext, project: Id<string>, carried: string): boolean {
  const one = carriedHeld(state, carried);
  const reads = readsProject(state, ctx, project);
  if (one === null || one.project !== project || reads === null) return false;
  const showing = new Showing(state, ctx, project, reads);
  if (showing.tells(one.carried) || outcomeSeen(state, showing, one) === null || showing.withheld) return false;
  const { determinations } = state.given;
  if (one.of.kind === "success") return true;
  if (one.of.kind === "addressed") {
    const part = consequenceOf(determinations, ctx, one.of.id);
    return part.ok && isDeterminationTold(state, ctx, project, part.value.determination);
  }
  const cure = cureOf(determinations, ctx, one.of.id);
  if (!cure.ok || !isDeterminationTold(state, ctx, project, cure.value.breach)) return false;
  // What cured a breach may have been found in another project.
  return isDeterminationTold(state, ctx, null, newestOf(state, ctx, cure.value.by));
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
    sees: (ctx, project, named) =>
      named.map((one) =>
        "determination" in one
          ? isDeterminationTold(state, ctx, project, one.determination)
          : isOutcomeTold(state, ctx, project, one.carried),
      ),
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
