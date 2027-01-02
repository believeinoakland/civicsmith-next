// Every text members wrote here, for the one page of a project's words and the one act that removes any of them, both of
// `slice/projects`. An act is named by its id, and all it wrote goes together.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { bundleHistory, expungeHistory, purgedBundle, type VersionKey } from "@civicsmith/kernel-record";
import {
  askHoldOf,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  type HoldAsking,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import {
  type ActId,
  type FlagLookSeen,
  flagLookPurged,
  type KeptWords,
  type WordsAsked,
  type WordsNamed,
} from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { accountsKept } from "./accounts.ts";
import { type Act, type Holds, isDid, type TextOn, textsOf, type Waited } from "./acts.ts";
import { actsOf, bundleOf, held, writeAct } from "./documents.ts";
import { type Eyes, everything, eyesOf, Left } from "./eyes.ts";
import { lookSeen } from "./flags.ts";
import { milestonesFrom, thingOf, waitedKey } from "./folds.ts";
import { ownAct } from "./own-words.ts";
import { type Entry, orderOf, pageOf } from "./pages.ts";
import { reportsKept } from "./reports.ts";
import { runIn, State } from "./state.ts";
import { ACT, OWN_WORDS, UNDER_HOLD } from "./tables.ts";
import { accept, refuse } from "./values.ts";

type Words = KeptWords<TextOn>;

// ---- which texts the call is told of, and whether each stands ----

/** What the texts of a bundle's acts are on, besides what each act says: the bundle, the question a report is on, and
 *  what each act took off a milestone, whole or in part. */
type On = {
  readonly bundle: Id<string> | null;
  readonly question: Id<string> | null;
  readonly off: ReadonlyMap<string, readonly Waited[]>;
};
const onOf = (bundle: Id<string> | null, acts: readonly Act[]): On => {
  const taken = [...milestonesFrom(acts).values()].flatMap(({ takenOff }) => takenOff);
  const off = new Map<string, readonly Waited[]>(
    acts
      .filter(isDid("taken_off"))
      .map(({ act, item }) => [
        act,
        item === null ? taken.filter((one) => one.act === act).map((one) => one.item) : [item],
      ]),
  );
  return { bundle, question: acts.find(isDid("reported"))?.question ?? null, off };
};
/** The texts of an act that the call is told of. A text on a question that is withheld is left out, and so is one that
 *  says why something withheld was selected or taken off, as the reads of those leave it out. Those of a look are left
 *  out unsaid where the call may be told of nothing that was looked at. */
function textsTold(
  eyes: Eyes,
  act: Act,
  { bundle, question, off }: On,
  left: Left,
  unsaid: readonly FlagLookSeen[] = ["withheld", "nobody"],
) {
  const texts = textsOf(act);
  if (question !== null && !left.shows(eyes.of(question))) return [];
  if (act.did === "looked" && bundle !== null) return unsaid.includes(lookSeen(eyes, bundle, act.settled)) ? [] : texts;
  const isAnyShown = (stands: readonly ReturnType<Eyes["of"]>[]): boolean => {
    const own = new Left();
    const isShown = stands.length === 0 || stands.filter((one) => own.shows(one)).length > 0;
    if (!isShown) left.add(own);
    return isShown;
  };
  if (act.did === "selected")
    return isAnyShown([...act.added, ...act.removed].map((one) => eyes.of(thingOf(one)))) ? texts : [];
  if (act.did === "taken_off") return isAnyShown((off.get(act.act) ?? []).map((one) => eyes.waited(one))) ? texts : [];
  // Its name is shown whoever reads it; the reason is for what was taken off, and comes after it.
  if (act.did === "milestone_set")
    return isAnyShown(act.takenOff.map((one) => eyes.waited(one))) ? texts : texts.slice(0, 1);
  return texts;
}

/** Whether what an act of the selection or of the milestones wrote still stands. */
function standing(acts: readonly Act[]): (act: Act) => boolean {
  const undone = new Set(acts.filter(isDid("selected")).map(({ undid }) => undid));
  const milestones = [...milestonesFrom(acts).values()];
  const set = new Set(milestones.flatMap(({ off, set: last }) => (off ? [] : [last.act])));
  const off = new Set(
    milestones.flatMap(({ act, off: isOff, takenOff }) => [...takenOff.map((one) => one.act), ...(isOff ? [act] : [])]),
  );
  return ({ did, act }) =>
    did === "selected"
      ? !undone.has(act)
      : did === "milestone_set"
        ? set.has(act)
        : did === "taken_off"
          ? off.has(act)
          : true;
}

/** Every text of the project's that the call is told of, the newest first, each read as its page is made. */
function wordsOf(eyes: Eyes, left: Left): readonly Entry<Words>[] {
  const { state, project } = eyes;
  const entries: Entry<Words>[] = [];
  const add = (act: Act, texts: ReturnType<typeof textsOf>, stands: boolean, isWithdrawn: boolean) =>
    texts.forEach(({ on, text }, at) => {
      const { by, at: when } = act;
      const make = () => ({ on, written: eyes.written(act, text, isWithdrawn), by, at: when, stands });
      entries.push({ order: orderOf(act.n, at), make });
    });
  for (const holds of ["project_selection", "project_milestones"] as const) {
    const acts = actsOf(state, project, holds);
    const [stands, on] = [standing(acts), onOf(bundleOf(state, project, holds), acts)];
    for (const act of acts) add(act, textsTold(eyes, act, on, left), stands(act), false);
  }
  const reports = reportsKept(state, project);
  eyes.look(reports.flatMap(({ question }) => question ?? []));
  const isListed = ({ question }: { readonly question: Id<string> | null }) =>
    question === null || eyes.shows(question);
  const corrected = new Set<string | null>(reports.filter(isListed).map(({ corrects }) => corrects));
  const accounts = accountsKept(state, project);
  for (const { kind, of } of accounts) if (kind === "interview") corrected.add(of);
  const each = [
    ...reports.map((one) => ({ account: one.report, question: one.question as Id<string> | null, withdrawn: false })),
    ...accounts.map(({ account, withdrawn }) => ({ account, question: null, withdrawn })),
  ];
  for (const { account, question, withdrawn } of each) {
    if (question !== null && !left.shows(eyes.of(question))) continue;
    const acts = held(state, project, account)?.acts ?? [];
    const on = onOf(account, acts);
    for (const act of acts) {
      const isLook = act.did === "looked";
      const stands = isLook || !(withdrawn || corrected.has(account));
      add(act, textsTold(eyes, act, on, left), stands, withdrawn && !isLook);
    }
  }
  return entries.sort((a, b) => b.order - a.order);
}

// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const journalWords: typeof C.journalWords = (hold, ctx, project, after, limit) => {
  const eyes = eyesOf(State.joining(hold), ctx, project);
  if (!eyes.ok)
    throw new TypeError(`project-journal: words were asked for a call that may not read them (${eyes.code})`);
  const left = new Left();
  const page = pageOf(eyes.value.state, eyes.value.project, "falling", wordsOf(eyes.value, left), { after, limit });
  // A position that this package never gave is read as the end, there being no refusal to say it by.
  const { items: words, next } = page.ok ? page.value : { items: [], next: null };
  return { words, next, ...left.said() };
};

// ---- which are to go ----

type Target = { readonly act: ActId; readonly bundle: Id<string>; readonly holds: Holds; readonly isClaim: boolean };
/** Where an act of the project's stands, by its id. */
function targetOf(state: State, project: Id<string>, act: string): Target | null {
  const [row] = state.rows(
    project,
    sql`SELECT bundle, holds, did FROM ${ACT} WHERE project = ${project} AND act = ${act}`,
  );
  if (row === undefined) return null;
  const bundle = String(row.bundle) as Id<string>;
  return { act: act as ActId, bundle, holds: String(row.holds) as Holds, isClaim: row.did === "claimed" };
}
/** The acts whose words no member is told any more, since the thing they are on was purged. A milestone's name is still
 *  told, so its act isn't among them, and is named by itself. */
function onPurged(state: State, project: Id<string>, thing: Id<string>): readonly ActId[] {
  const isPurged = (one: Id<string>) => purgedBundle(state.record(project), one);
  const reports = reportsKept(state, project).filter(({ question }) => question === thing);
  const milestones = actsOf(state, project, "project_milestones");
  const { off } = onOf(null, milestones);
  const alone = (things: readonly Id<string>[]) => things.includes(thing) && things.every(isPurged);
  const bundles = state.rows(
    project,
    sql`SELECT DISTINCT bundle FROM ${ACT} WHERE project = ${project} AND did = 'looked'`,
  );
  const eyes = everything(state, project);
  const looks = bundles.flatMap((row) => {
    const bundle = String(row.bundle) as Id<string>;
    return (held(state, project, bundle)?.acts ?? [])
      .filter(isDid("looked"))
      .filter(
        ({ settled }) =>
          settled.some(
            ({ name, source }) =>
              source === thing || flagLookPurged(state.given.stances, project, bundle, [name], thing),
          ) && lookSeen(eyes, bundle, settled) === "nobody",
      );
  });
  // A look may be at a row that went, too, of which the record keeps no trace that says so.
  if (!isPurged(thing)) return looks.map(({ act }) => act);
  return [
    ...looks,
    ...reports.flatMap(({ report }) => held(state, project, report)?.acts ?? []),
    ...actsOf(state, project, "project_selection")
      .filter(isDid("selected"))
      .filter(({ added, removed }) => alone([...added, ...removed].map(thingOf))),
    ...milestones.filter(isDid("taken_off")).filter(({ act }) => alone((off.get(act) ?? []).map(waitedKey))),
  ].map(({ act }) => act);
}

/** The claims quoted from an account, in the order they were recorded. */
const claimsFrom = (state: State, project: Id<string>, account: Id<string>): readonly Target[] =>
  state
    .rows(
      project,
      sql`SELECT act FROM ${ACT} WHERE project = ${project} AND did = 'claimed' AND of_account = ${account} ORDER BY n`,
    )
    .flatMap((row) => targetOf(state, project, String(row.act)) ?? []);
/** Which of the words named are here, or were; one the call isn't told of answers as one that names nothing. */
function wordsFound(eyes: Eyes, words: WordsNamed) {
  const { state, project } = eyes;
  const isNamed = "acts" in words;
  const found: { readonly target: Target | null; readonly act: ActId; readonly is: "held" | "gone" }[] = [];
  const meet = (asked: string, isTold: boolean): void => {
    if (found.some(({ act }) => act === asked)) return;
    const target = targetOf(state, project, asked);
    if (target === null) {
      const own = isNamed ? ownAct(state, eyes.ctx, project, asked) : null;
      if (own !== null) found.push({ target: null, act: asked as ActId, is: own });
      return;
    }
    const { bundle } = target;
    const acts = held(state, project, bundle)?.acts ?? [];
    const act = acts.find((one) => one.act === asked);
    if (act === undefined || textsOf(act).length === 0) return;
    // A look that nobody is told of any more can still be removed by whoever was shown it, and so has its name.
    if (isTold && textsTold(eyes, act, onOf(bundle, acts), new Left(), ["withheld"]).length === 0) return;
    found.push({ target, act: act.act, is: textsOf(act).some(({ text }) => text.words !== null) ? "held" : "gone" });
    // What was quoted from an account goes with it.
    if (isDid("interviewed", "shared")(act))
      for (const quoted of claimsFrom(state, project, bundle)) meet(quoted.act, false);
  };
  if (isNamed) for (const act of words.acts) meet(act, true);
  else for (const act of onPurged(state, project, words.purged as Id<string>)) meet(act, false);
  return found;
}

type HoldRefused = "hold_in_place" | "hold_unknown";
/** What the store's check answered, as it is kept and told. */
const answered = ({ stands }: HoldAnswer): "clear" | "in_place" | "unknown" =>
  stands === null ? "unknown" : stands ? "in_place" : "clear";
/** What a hold that covers these words, or can't be asked, says of the ground given. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
const stopped = (hold: HoldAnswer, { ground }: ExpungeGround): HoldRefused | null => {
  const is = answered(hold);
  return ground !== "confidential" || is === "clear" ? null : is === "unknown" ? "hold_unknown" : "hold_in_place";
};
/** What a refusal names: the account or the document that has the words, or the act, for words that are in none. */
const nameOf = (target: Target | null, act: ActId): OffendingItems =>
  target === null ? { facts: [{ name: "act", value: act }] } : { items: [target.bundle] };
/** What the hold's check is asked of: a member's own words are of no bundle, so any hold in the team covers them. Of
 *  words that nobody can be shown any more the member isn't asked whether they bear on a dispute, and no answer says that
 *  they stood here: they go as on a schedule. */
const asking = (target: Target | null, { ground }: ExpungeGround, isShown: boolean): HoldAsking => ({
  over: target === null ? { form: "whole" } : { form: "bundle", bundle: target.bundle },
  ...(isShown ? { ground } : {}),
});
/** Whether a call may be shown any word of these acts, before it waits for anything. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
function areShown(eyes: Eyes, target: Target, acts: ReadonlySet<string>): boolean {
  const all = held(eyes.state, eyes.project, target.bundle)?.acts ?? [];
  const on = onOf(target.bundle, all);
  return all.some((one) => acts.has(one.act) && textsTold(eyes, one, on, new Left()).length > 0);
}

export const askJournalWords: typeof C.askJournalWords = async (
  joining,
  ctx,
  project,
  words,
  ground,
): Promise<Outcome<WordsAsked, HoldRefused, OffendingItems>> => {
  const state = State.joining(joining);
  const eyes = eyesOf(state, ctx, project);
  if (!eyes.ok) return accept({ held: [], gone: [] });
  const found = wordsFound(eyes.value, words);
  const here = found.filter(({ is }) => is === "held");
  const places = new Map(here.map((one) => [one.target?.bundle ?? null, one]));
  const acts = new Set<string>(here.map(({ act }) => act));
  for (const { target, act } of places.values()) {
    const saying = asking(target, ground, target === null || areShown(eyes.value, target, acts));
    const refused = await askHoldOf(state.store(project), saying, (hold) => stopped(hold, ground));
    if (refused !== null) return refuse(refused, nameOf(target, act));
  }
  return accept({
    held: here.map(({ act }) => act),
    gone: found.filter(({ is }) => is === "gone").map(({ act }) => act),
  });
};

// ---- their going ----

/** Every version of a bundle but the one that stands. */
function versionsBefore(
  state: State,
  project: Id<string>,
  bundle: Id<string>,
  live: VersionKey,
): readonly VersionKey[] {
  const before: VersionKey[] = [];
  let after = 0;
  for (;;) {
    const page = bundleHistory(state.record(project), state.given.whole(), bundle, after, 200);
    if (!page.ok) throw new TypeError(`project-journal: ${bundle} has no history (${page.code})`);
    before.push(...page.value.revisions.map(({ version }) => version).filter((version) => version !== live));
    if (page.value.next === after || page.value.revisions.length === 0) return before;
    after = page.value.next;
  }
}
/** Tells of an expunging that went on under a hold. A position is the instant, or one past the last, so that none is
 *  given twice though those of members' own words don't come back with a copy. */
export function tellUnderHold(
  tx: Transaction,
  project: Id<string>,
  told: Pick<Act, "by" | "at"> & { readonly ground: ExpungeGround["ground"]; readonly hold: "in_place" | "unknown" },
): void {
  const [last] = runIn(tx, sql`SELECT MAX(position) AS position FROM ${UNDER_HOLD} WHERE project = ${project}`);
  const position = Math.max(Date.parse(told.at), Number(last?.position ?? 0) + 1);
  runIn(
    tx,
    sql`INSERT INTO ${UNDER_HOLD} (project, position, ground, by_actor, at, hold) VALUES (${project}, ${position}, ${told.ground}, ${told.by}, ${told.at}, ${told.hold})`,
  );
}

type Going = {
  readonly state: State;
  readonly ctx: CallContext;
  readonly project: Id<string>;
  readonly ground: ExpungeGround;
};
/** The claims quoted from an account that hold their words still. */
const quotesLeft = (state: State, project: Id<string>, account: Id<string>): readonly Target[] =>
  claimsFrom(state, project, account).filter(({ act, bundle }) =>
    held(state, project, bundle)?.acts.some(
      (one) => one.act === act && textsOf(one).some(({ text }) => text.words !== null),
    ),
  );
/** Takes the words of some acts out of a bundle in every version, inside the hold's answer; or answers `false`, and
 *  writes nothing, where a claim quoted from them holds its words still, which are to go first. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
const takeOut = (
  { state, ctx, project, ground }: Going,
  { bundle, holds }: Target,
  acts: ReadonlySet<string>,
  reason: string,
  hold: HoldAnswer,
) =>
  state.transact(project, ctx, (tx): Outcome<boolean, HoldRefused, OffendingItems> => {
    const there = held(state, project, bundle)?.acts ?? [];
    const going = there.filter((act) => acts.has(act.act) && textsOf(act).some(({ text }) => text.words !== null));
    if (going.length === 0) return accept(true);
    if (going.some(isDid("interviewed", "shared")) && quotesLeft(state, project, bundle).length > 0)
      return accept(false);
    const [items, is] = [[bundle], answered(hold)];
    const body = {
      did: "expunged",
      acts: going.map(({ act }) => act),
      ground: ground.ground,
      hold: is,
      reason,
    } as const;
    const wordless = new Set<string>(body.acts);
    const written = writeAct(state, tx, ctx, project, { holds, bundle, body, wordless });
    const now = held(state, project, bundle);
    if (!written.ok || now === null)
      throw new TypeError("project-journal: a document without its words can't be written");
    const versions = versionsBefore(state, project, bundle, now.view.version);
    const gone = expungeHistory(state.record(project), tx, ctx, { bundle, versions, ground, hold });
    if (!gone.ok) {
      if (gone.code === "hold_in_place" || gone.code === "hold_unknown") return refuse(gone.code, { items });
      throw new TypeError(`project-journal: the history of ${bundle} was not expunged (${gone.code})`);
    }
    if (is !== "clear") tellUnderHold(tx, project, { ...written.value.act, ground: ground.ground, hold: is });
    return accept(true);
  });
/** Takes away the caller's own words that one act kept. Nobody is told on any ground but the one that is their own
 *  judgment, and then not that they were such words. */
const takeAway = ({ state, ctx, project, ground }: Going, act: ActId, hold: HoldAnswer) =>
  state.transact(project, ctx, (tx): Outcome<true, HoldRefused, OffendingItems> => {
    if (ownAct(state, ctx, project, act) !== "held") return accept(true);
    const gone = expunge(tx, OWN_WORDS, { act }, ground, ctx.caller, hold);
    if (!gone.ok) {
      if (gone.code === "hold_in_place" || gone.code === "hold_unknown") return refuse(gone.code, nameOf(null, act));
      throw new TypeError(`project-journal: words were not expunged (${gone.code})`);
    }
    const is = answered(hold);
    if (is !== "clear" && ground.ground === "unlawful_to_hold")
      tellUnderHold(tx, project, { by: ctx.caller, at: state.instant(), ground: ground.ground, hold: is });
    return accept(true);
  });

export const expungeJournalWords: typeof C.expungeJournalWords = async (
  joining,
  ctx,
  project,
  acts,
  ground,
  reason,
) => {
  const state = State.joining(joining);
  const going: Going = { state, ctx, project, ground };
  const all = new Set<string>(acts);
  const targets = [...all].map((act) => targetOf(state, project, act));
  const places = new Map(targets.flatMap((one) => (one === null ? [] : [[one.bundle, one] as const])));
  const own = ([...all] as ActId[]).filter((_, i) => targets[i] === null);
  // A quotation goes before what it was taken from.
  const inOrder = [...places.values()].sort((a, b) => Number(b.isClaim) - Number(a.isClaim));
  const eyes = eyesOf(state, ctx, project);
  const empty = (one: Target) => {
    const saying = asking(one, ground, eyes.ok && areShown(eyes.value, one, all));
    return askHoldOf(state.store(project), saying, (hold) => takeOut(going, one, all, reason, hold));
  };
  /** Empties one bundle; and before an account, each claim somebody quoted from it since the words were asked for. */
  const emptied = async (one: Target): Promise<Outcome<true, HoldRefused, OffendingItems>> => {
    for (;;) {
      const done = await empty(one);
      if (!done.ok) return done;
      if (done.value) return accept(true);
      for (const quote of quotesLeft(state, project, one.bundle)) {
        all.add(quote.act);
        const gone = await empty(quote);
        if (!gone.ok) return gone;
      }
    }
  };
  const steps: readonly (() => Promise<Outcome<true, HoldRefused, OffendingItems>>)[] = [
    ...own.map(
      (act) => () => askHoldOf(state.store(project), asking(null, ground, true), (hold) => takeAway(going, act, hold)),
    ),
    ...inOrder.map((one) => () => emptied(one)),
  ];
  for (const step of steps) {
    const done = await step();
    if (!done.ok) return done;
  }
  return accept(true);
};
