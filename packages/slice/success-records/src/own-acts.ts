// Whether what is given to show something shows it by anything but the team's own acts. A question is judged by what its
// standing answer rests on, down through every question under it, which has to be waited for; what is found is kept in
// memory alone (`ownActsOf`), and `showsOtherwise` judges by it at once, in the act's transaction too, reading again
// whatever may have moved while it was gathered. Where nothing may be waited for, as when a case is told what moved,
// `restsNow` walks the same questions by what is held of them.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { contentNamed, type PieceNamed } from "@civicsmith/slice-content";
import type { Evidence } from "@civicsmith/slice-determinations";
import { type QuestionId, questionOf } from "@civicsmith/slice-inquiry";
import { stancesNow } from "@civicsmith/slice-project-stances";
import {
  type BasisHeld,
  basesHeld,
  type Chain,
  chainOf,
  type LegConditionCode,
} from "@civicsmith/slice-question-reading";
import { gradeFactsOf } from "@civicsmith/substrate-analysis";
import { thingOf } from "./eyes.ts";
import type { State } from "./state.ts";

/** An answer that stands: the version it is, and a mark by which it is that very one, given then and by nobody else. */
export type Answer = { readonly version: string; readonly mark: string };

/** The answer a question has for a project now: the project's own where it has one, else the team's; or `null`. */
export function answerNow(state: State, project: Id<string>, question: Id<string>): Answer | null {
  const { stances, inquiries, whole } = state.given;
  const [stance] = stancesNow(stances, project, [question]);
  if (stance !== undefined && stance.concluded !== null && stance.stands !== null)
    return { version: stance.stands.version, mark: `project:${stance.concluded.act}` };
  const held = questionOf(inquiries, whole(), question);
  const made = held.ok ? held.value.conclusion : null;
  return made === null ? null : { version: made.version, mark: `team:${made.version}@${made.at}` };
}

/** What an answer rests on that isn't a question: the things in the record it is taken from, none for another team's
 *  finding; the piece itself where it is one; and whether those are all of them. */
type Leaf = { readonly things: readonly Id<string>[]; readonly piece: PieceNamed | null; readonly whole: boolean };
type Rests = {
  readonly answer: Answer | null;
  readonly leaves: readonly Leaf[];
  readonly under: readonly { readonly question: Id<string>; readonly published: boolean }[];
  /** Something it rests on could not be read. */
  readonly unread: boolean;
};
/** What each question given rests on, and every question under it, for a project. */
export type Gathered = { readonly project: Id<string>; readonly rests: ReadonlyMap<string, Rests> };

/** What has become of a thing by which a leg on it shows nothing now. A duty is `gone` so, and a connection `underived`, only
 *  where it is to all who may read the finding (`dutyGone`), or to the project itself by its own papers: the whole record is
 *  told of papers too that the project may not see. */
const SHOWS_NOTHING: ReadonlySet<LegConditionCode> = new Set<LegConditionCode>([
  "out_of_use",
  "account_withdrawn",
  "gone",
  "acceptance_ended",
  "obligation_withdrawn",
  "underived",
]);

type Leg = NonNullable<ReturnType<Chain["findings"]["get"]>>["legs"][number];
/** Whether a duty or a connection that a leg names is none any more to the sight of a chain, while it is one still to some
 *  who may read the finding. */
const isGoneToSome = ({ target, conditions, dutyGone }: Leg): boolean =>
  (target.kind === "occurrence" || target.kind === "derived_connection") &&
  !dutyGone &&
  conditions.some(({ what }) => what === "gone" || what === "underived");

/** What one finding of a chain rests on: its legs that support it, but for a hunch and one that shows nothing now. `own` is
 *  the same chain by what is open to all the project, where something in it is gone to some alone. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function restsIn(state: State, chain: Chain, own: Chain | null, question: string, answer: Answer): Rests {
  const read = chain.findings.get(question);
  const facts = chain.facts.get(question);
  // An answer given while the chain was read is another than the one it read.
  if (read === undefined || facts === undefined || read.version !== answer.version)
    return { answer, leaves: [], under: [], unread: true };
  const on = new RestsOn(state);
  let unread = false;
  for (const [n, leg] of read.legs.entries()) {
    const fact = facts[n];
    if (fact === undefined || fact.role !== "supports" || fact.hunch) continue;
    const { target, conditions } = leg;
    const isToSome = isGoneToSome(leg);
    const its = isToSome ? own?.findings.get(question)?.legs.find((one) => one.leg === leg.leg) : undefined;
    if (its?.seen && isGoneToSome(its)) continue;
    const told = isToSome ? conditions.filter(({ what }) => what !== "gone" && what !== "underived") : conditions;
    if (told.some(({ what }) => SHOWS_NOTHING.has(what))) continue;
    if (fact.inherits?.from === "unread") unread = true;
    else on.add(target);
  }
  return { answer, leaves: on.leaves, under: on.under, unread };
}
/** What the legs of one answer come to, by what each names. */
class RestsOn {
  readonly #state: State;
  readonly leaves: Leaf[] = [];
  readonly under: { question: Id<string>; published: boolean }[] = [];
  constructor(state: State) {
    this.#state = state;
  }
  #thing(...things: readonly Id<string>[]): void {
    this.leaves.push({ things, piece: null, whole: true });
  }
  /** A calculation shows no more than the documents its inputs were taken from. */
  #calculation(id: Id<string>): void {
    const { analysis, whole } = this.#state.given;
    const held = gradeFactsOf(analysis, whole(), id);
    const inputs = held.ok ? held.value.restsOn() : [];
    const things = [...new Set(inputs.flatMap(({ documents }) => documents))];
    this.leaves.push({ things, piece: null, whole: things.length > 0 && inputs.every((one) => one.whole) });
  }
  add(target: BasisHeld["legs"][number]["target"]): void {
    const { leaves, under } = this;
    if (target.kind === "content")
      leaves.push({
        things: [target.document],
        piece: { document: target.document, address: target.address },
        whole: true,
      });
    else if (target.kind === "inquiry") under.push({ question: target.inquiry, published: false });
    else if (target.kind === "published_case") under.push({ question: target.finding, published: true });
    else if (target.kind === "imported_finding") this.#thing();
    else if (target.kind === "standard") this.#thing(target.norm);
    else if (target.kind === "calculation") this.#calculation(target.calculation);
    else if (target.kind === "occurrence") this.#thing(target.obligation);
    else this.#thing(target.from, target.to);
  }
}

/** What the questions among what is given rest on, and every one under them, as their answers name it, at once. What has
 *  become of what a leg names isn't in it: `movedAfter` hears of that by the feed of questions. */
export function restsNow(state: State, project: Id<string>, given: readonly Evidence[]): Gathered {
  const rests = new Map<string, Rests>();
  const waiting: Id<string>[] = given.flatMap((one) => ("question" in one ? [one.question] : []));
  for (let question = waiting.pop(); question !== undefined; question = waiting.pop()) {
    if (rests.has(question)) continue;
    const answer = answerNow(state, project, question);
    const legs = answer === null ? [] : legsOf(state, question, answer.version);
    const on = new RestsOn(state);
    for (const { target, role, hunch } of legs ?? []) if (role === "supports" && !hunch) on.add(target);
    rests.set(question, { answer, leaves: on.leaves, under: on.under, unread: legs === null });
    waiting.push(...on.under.map(({ question: next }) => next));
  }
  return { project, rests };
}
/** The legs of one version of a question, or `null` where it can't be read. */
function legsOf(state: State, question: Id<string>, version: string): BasisHeld["legs"] | null {
  const { reading, whole } = state.given;
  for (let after: string | null = null; ; ) {
    const page = basesHeld(reading, whole(), question, after, 50);
    if (!page.ok) return null;
    const found = page.value.items.find((one) => one.version === version);
    if (found !== undefined) return found.legs;
    if (page.value.next === null) return null;
    after = page.value.next;
  }
}

/** The record by what is open to all the project. */
export const ownSight = ({ given }: State, project: Id<string>): CallContext =>
  ({
    ...given.whole(),
    sight: { projects: [project], skeleton: [], administers: false },
  }) as unknown as CallContext;

/** Reads what the questions among what is given rest on, by the sight of the whole record. */
// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
export async function ownActsOf(state: State, project: Id<string>, given: readonly Evidence[]): Promise<Gathered> {
  const { stances, reading, whole } = state.given;
  const stands = new Map(
    stancesNow(stances, project, null).flatMap(({ question, concluded, stands: on }) =>
      concluded === null || on === null ? [] : [[question as Id<string>, on.version] as const],
    ),
  );
  const rests = new Map<string, Rests>();
  const waiting: Id<string>[] = given.flatMap((one) => ("question" in one ? [one.question] : []));
  for (let question = waiting.pop(); question !== undefined; question = waiting.pop()) {
    if (rests.has(question)) continue;
    const answer = answerNow(state, project, question);
    if (answer === null) {
      rests.set(question, { answer, leaves: [], under: [], unread: false });
      continue;
    }
    const asked = { question, version: answer.version, stands, audience: "team", credits: [] } as const;
    const chain = await chainOf(reading, whole(), asked);
    if (!chain.ok) {
      rests.set(question, { answer, leaves: [], under: [], unread: true });
      continue;
    }
    const isToSome = [...chain.value.findings.values()].some(({ legs }) => legs.some(isGoneToSome));
    const own = isToSome ? await chainOf(reading, ownSight(state, project), asked) : null;
    // One chain tells of all the questions beneath it, each at the version it stands on.
    const beneath: Id<string>[] = [question];
    for (let one = beneath.pop(); one !== undefined; one = beneath.pop()) {
      if (rests.has(one)) continue;
      const its = answerNow(state, project, one);
      const found =
        its === null
          ? { answer: its, leaves: [], under: [], unread: false }
          : restsIn(state, chain.value, own?.ok ? own.value : null, one, its);
      rests.set(one, found);
      for (const { question: next, published } of found.under) (published ? waiting : beneath).push(next);
    }
  }
  return { project, rests };
}

/** Whether something shows what it is given for: `yes`, by something that is no act of the team's own; `no`; or
 *  `untold`, where that can't be told now. */
type Shows = "yes" | "no" | "untold";
/** Judges what is given together: one that shows it is enough. Of a `no` it names each that fell short. */
// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
export function showsOtherwise(
  state: State,
  { project, rests }: Gathered,
  given: readonly Evidence[],
): { readonly shows: Shows; readonly short: readonly Id<string>[] } {
  const { contents, whole } = state.given;
  const pieces = given.flatMap((one) => ("piece" in one ? [one.piece] : []));
  const all = [...rests.values()].flatMap(({ leaves }) => leaves);
  const things = [...new Set([...pieces.map(({ document }) => document), ...all.flatMap((leaf) => leaf.things)])];
  const own = state.ownActs === null ? null : state.ownActs(things);
  // Nothing given shows nothing, whoever's acts can be told; of anything else none can say what it is.
  if (own === null) return { shows: given.length === 0 ? "no" : "untold", short: [] };
  const isOwn = new Map(things.map((thing, n) => [thing as string, own[n]]));

  const leafShows = ({ things: from, piece, whole: isAll }: Leaf): Shows => {
    if (piece !== null) {
      const [held] = contentNamed(contents, whole(), [piece]);
      if (held === null || held === undefined || held.withdrawn) return "no";
    }
    if (from.length === 0 && isAll) return "yes";
    const answers = from.map((thing) => isOwn.get(thing));
    return answers.includes(false) ? "yes" : answers.includes(undefined) || !isAll ? "untold" : "no";
  };
  const together = (answers: readonly Shows[]): Shows =>
    answers.includes("yes") ? "yes" : answers.includes("untold") ? "untold" : "no";
  const walked = new Set<string>();
  const questionShows = (question: string): Shows => {
    // One met again adds nothing: what it shows was counted where it was first met.
    if (walked.has(question)) return "no";
    walked.add(question);
    const its = rests.get(question);
    if (its === undefined || its.answer?.mark !== answerNow(state, project, question as QuestionId)?.mark)
      return "untold";
    if (its.answer === null) return "no";
    const under = its.under.map(({ question: one, published }) => {
      const shows = questionShows(one);
      // A published finding was answered as its case has it, though its question stands open since.
      return published && rests.get(one)?.answer === null ? "untold" : shows;
    });
    return together([...its.leaves.map(leafShows), ...under, ...(its.unread ? (["untold"] as const) : [])]);
  };
  const answers = given.map((one) => {
    if ("piece" in one) return leafShows({ things: [one.piece.document], piece: one.piece, whole: true });
    walked.clear();
    return questionShows(one.question);
  });
  return { shows: together(answers), short: [...new Set(given.filter((_, n) => answers[n] === "no").map(thingOf))] };
}
