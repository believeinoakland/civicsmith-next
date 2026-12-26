// What members recall: an interview, a shared note and a claim, each a bundle of its own, in its author's words, which
// that member alone may withdraw. A claim quoted from an interview or a note goes with it, whoever recorded it.
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import { personsNamedIn } from "@civicsmith/slice-inquiry";
import { TEXT_MAX, type Wording } from "@civicsmith/slice-project-stances";
import { type StepId, type StepState, stepOf } from "@civicsmith/slice-steps";
import { noteToShare } from "@civicsmith/slice-understanding";
import { entityOf } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { type AccountKind, type Act, type ActBody, isDid, type StepKept, textsOf } from "./acts.ts";
import { lookedFor } from "./claim-table.ts";
import { ACCOUNT_ID, INTERVIEW_QUESTIONS } from "./declare.ts";
import { held, writeAct } from "./documents.ts";
import { actingIn, type Eyes, eyesOf, Left, takingPart } from "./eyes.ts";
import { keyOf, thingOf } from "./folds.ts";
import { stepKept } from "./milestones.ts";
import { orderOf, pageOf } from "./pages.ts";
import { reportNamed } from "./reports.ts";
import { named, uncitable } from "./selection.ts";
import type { State } from "./state.ts";
import { ACT } from "./tables.ts";
import { accept, refuse, type Text, textOf } from "./values.ts";

/** An account that its author may withdraw. */
export type Recalled = Exclude<AccountKind, "report">;
type Kept = {
  readonly account: C.AccountId;
  readonly kind: Recalled;
  readonly n: number;
  readonly by: Actor;
  /** The account a claim is quoted from, or that an interview corrects. */
  readonly of: C.AccountId | null;
  readonly withdrawn: boolean;
};
/** Every account of the project but the reports, the newest first. */
export const accountsKept = (state: State, project: Id<string>): readonly Kept[] =>
  state
    .rows(
      project,
      sql`SELECT bundle, kind, n, by_actor, of_account, EXISTS (SELECT 1 FROM ${ACT} AS w WHERE w.project = ${project} AND w.bundle = a.bundle AND w.did = 'withdrawn') AS withdrawn FROM ${ACT} AS a WHERE a.project = ${project} AND a.kind IS NOT NULL AND a.kind <> 'report' ORDER BY a.n DESC`,
    )
    .map((row) => ({
      account: String(row.bundle) as C.AccountId,
      kind: String(row.kind) as Recalled,
      n: Number(row.n),
      by: String(row.by_actor) as Actor,
      of: row.of_account === null ? null : (String(row.of_account) as C.AccountId),
      withdrawn: Number(row.withdrawn) === 1,
    }));
/** An account of the project's that an act names, of one of these kinds. Who may read the project is shown them all. */
function accountNamed(state: State, project: Id<string>, asked: string, kinds: readonly Recalled[]): Kept | null {
  const id = parseId(ACCOUNT_ID, asked);
  if (!id.ok) return null;
  return accountsKept(state, project).find(({ account, kind }) => account === id.value && kinds.includes(kind)) ?? null;
}
const unknownAccount = (asked: string) => refuse("account_unknown", { items: [asked as Id<string>] });
const actsIn = (state: State, project: Id<string>, account: C.AccountId): readonly Act[] => {
  const read = held(state, project, account);
  if (read === null) throw new TypeError(`project-journal: ${account} is held no longer`);
  return read.acts;
};

// ---- how one is read ----

/** An account as the call reads it, with what is left out of it. */
function accountShown(eyes: Eyes, { account }: Pick<Kept, "account">) {
  const { state, project } = eyes;
  const acts = actsIn(state, project, account);
  const left = new Left();
  const gone = acts.find(isDid("withdrawn"));
  const withdrawn = gone === undefined ? null : { by: gone.by, at: gone.at };
  const words = (act: Act, text: Text) => eyes.written(act, text, withdrawn !== null);
  const shown = acts.flatMap((act): readonly (C.Interview | C.SharedNote | C.RecalledClaim)[] => {
    const { by, at } = act;
    if (act.did === "interviewed") {
      const answers = act.answers.map(({ to, answer }) => ({ to, answer: words(act, answer) }));
      const step = act.step !== null && left.shows(eyes.step(act.step)) ? act.step.step : null;
      const more = { step, withheld: left.any, corrects: act.corrects, by, at, withdrawn };
      return [{ interview: account, is: "as_recalled", answers, ...more }];
    }
    if (act.did === "shared")
      return [{ note: account, is: "narrative", text: words(act, act.text), by, at, withdrawn }];
    if (act.did !== "claimed") return [];
    const entity = act.about === null ? null : entityOf(state.given.entities, eyes.ctx, act.about);
    if (entity?.ok === false) left.withheld = true;
    const body = entity?.ok ? entity.value.id : null;
    const { steps, stands } = claimStands(eyes, acts, left);
    const more = { steps, stands, withheld: left.any, by, at, withdrawn };
    return [{ claim: account, text: words(act, act.text), from: act.from, body, ...more }];
  });
  const [one] = shown;
  if (one === undefined) throw new TypeError(`project-journal: ${account} holds nothing that a member recalled`);
  return { one, left };
}

/** The steps taken for a claim, each once and in the order they were tied. */
const stepsTied = (acts: readonly Act[]): readonly StepKept[] => [
  ...new Map(acts.filter(isDid("step_tied")).map(({ step }) => [step.step, step])).values(),
];
/** How a claim stands to the call: found, by whatever was tied last, or as recalled, by its steps. */
// canon:4395sy — A claim in the narrative becomes something to find, shown until then as the member recalls it
function claimStands(eyes: Eyes, acts: readonly Act[], left: Left): Pick<C.RecalledClaim, "steps" | "stands"> {
  const looked = new Left();
  const steps = stepsTied(acts).flatMap((kept): readonly { readonly step: StepId; readonly state: StepState }[] => {
    // One deleted since has no state to give, and is left out for whoever could see it.
    if (!looked.shows(eyes.step(kept))) return [];
    const read = stepOf(eyes.state.given.steps, eyes.ctx, kept.step);
    return read.ok ? [{ step: kept.step, state: read.value.state }] : [];
  });
  left.add(looked);
  const tie = acts.filter(isDid("found_tied")).at(-1);
  if (tie !== undefined && tie.found !== null) {
    const found = left.shows(eyes.of(thingOf(tie.found))) ? tie.found : null;
    return { steps, stands: { is: "found", found, by: tie.by, at: tie.at } };
  }
  const states = steps.map(({ state }) => state);
  return { steps, stands: { is: "as_recalled", looked: lookedFor({ shown: states, withheld: looked.any }) } };
}

// ---- the acts that keep one ----

type Keeping = Extract<ActBody, { readonly did: "interviewed" | "shared" | "claimed" }>;
/** Writes an account, or answers that its words are more than one document holds. */
const keep = (state: State, tx: Transaction, eyes: Eyes, body: Keeping) =>
  writeAct(state, tx, eyes.ctx, eyes.project, { holds: "project_account", bundle: null, body });

/** The most words a name is looked for in across the place where a long text is parted. */
const NAME_WORDS = 12;
/** The persons in no public role that a text may name, each once. Of a long text not every run of words is looked for at
 *  once, so it is parted, the parts sharing enough words that no name is cut, until each is looked through whole. */
async function personsIn(
  state: State,
  ctx: CallContext,
  text: string,
  subjects: readonly { readonly entity: string }[],
): Promise<Awaited<ReturnType<typeof personsNamedIn>>["persons"]> {
  const { persons, truncated } = await personsNamedIn(state.given.inquiries, ctx, text, subjects);
  // The marks that part words for whoever looks for names part them here.
  const words = text.match(/[^\s/\u2013\u2014]+/gu) ?? [];
  if (!truncated || words.length <= 2 * NAME_WORDS) return persons;
  const half = Math.ceil(words.length / 2);
  const parts = [words.slice(0, half + NAME_WORDS - 1), words.slice(half)];
  const found = [...persons];
  for (const part of parts) found.push(...(await personsIn(state, ctx, part.join(" "), [])));
  return [...new Map(found.map((one) => [one.person, one])).values()];
}
/** Refuses words that name a person in no public role whom the member has not said that they mean to name. */
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
// canon:11mkkm — The record says a private note was shared and withdrawn, and a note naming a person in no public role brings a warning
async function unacknowledged(
  state: State,
  ctx: CallContext,
  words: string,
  subjects: readonly { readonly entity: string }[],
  acknowledged: readonly string[],
) {
  const persons = await personsIn(state, ctx, words, subjects);
  const unsaid = persons.filter(({ person }) => !acknowledged.includes(person)).map(({ person }) => person);
  return unsaid.length === 0 ? null : refuse("person_unacknowledged", { items: unsaid });
}

// canon:1kymdt — The intake interview asks the same questions with or without the assistant
export async function keepInterviewRun(
  state: State,
  ctx: CallContext,
  args: {
    readonly project: string;
    readonly answers: readonly { readonly to: C.InterviewQuestion; readonly answer: Wording }[];
    readonly step: string | null;
    readonly corrects: string | null;
    readonly acknowledged: readonly string[];
  },
) {
  const before = actingIn(state, ctx, args.project);
  if (!before.ok) return before;
  const answers: { readonly to: C.InterviewQuestion; readonly answer: Text }[] = [];
  for (const to of INTERVIEW_QUESTIONS) {
    const given = args.answers.filter((one) => one.to === to);
    const [one] = given;
    if (one === undefined) continue;
    if (given.length > 1) return refuse("text_malformed", { facts: [{ name: "field", code: to }] });
    const answer = textOf(to, one.answer, TEXT_MAX.answer);
    if (!answer.ok) return answer;
    answers.push({ to, answer: answer.value });
  }
  const whole = () => refuse("text_malformed", { facts: [{ name: "field", code: "answers" }] });
  if (answers.length === 0) return whole();
  const said = answers.map(({ answer }) => answer.words).join("\n");
  const unsaid = await unacknowledged(state, ctx, said, [], args.acknowledged);
  if (unsaid !== null) return unsaid;
  return state.transact(before.value.project, ctx, (tx) => {
    const again = actingIn(state, ctx, args.project);
    if (!again.ok) return again;
    const eyes = again.value;
    const step = args.step === null ? null : stepKept(eyes, args.step);
    if (args.step !== null && step === null) return refuse("step_unknown", { items: [args.step as Id<string>] });
    const corrects = args.corrects === null ? null : accountNamed(state, eyes.project, args.corrects, ["interview"]);
    if (args.corrects !== null && corrects === null) return unknownAccount(args.corrects);
    const body = { did: "interviewed", answers, step, corrects: corrects?.account ?? null } as const;
    const written = keep(state, tx, eyes, body);
    if (!written.ok) return whole();
    const { one } = accountShown(eyes, { account: written.value.bundle as C.AccountId });
    return accept({ interview: one as C.Interview });
  });
}

// canon:2nbsas — A private note shared with a project is narrative: never evidence, never published, and withdrawable
export async function shareNoteRun(
  state: State,
  ctx: CallContext,
  args: { readonly project: string; readonly note: string; readonly acknowledged: readonly string[] },
) {
  const { understanding } = state.given;
  // The words are read again in the transaction that copies them, so that none its author changed or removed meanwhile
  // is kept: where they are others by then, the warning is for those, and it begins again.
  for (;;) {
    const before = actingIn(state, ctx, args.project);
    if (!before.ok) return before;
    const read = noteToShare(understanding, ctx, args.note);
    if (!read.ok) return refuse(read.code);
    const text = textOf("note", read.value.text, TEXT_MAX.account);
    if (!text.ok) return text;
    const unsaid = await unacknowledged(state, ctx, read.value.text, [], args.acknowledged);
    if (unsaid !== null) return unsaid;
    const shared = state.transact(before.value.project, ctx, (tx) => {
      const again = actingIn(state, ctx, args.project);
      if (!again.ok) return again;
      const eyes = again.value;
      const now = noteToShare(understanding, ctx, args.note);
      if (!now.ok) return refuse(now.code);
      if (now.value.text !== read.value.text) return accept(null);
      const written = keep(state, tx, eyes, { did: "shared", text: text.value });
      if (!written.ok) return refuse("text_malformed", { facts: [{ name: "field", code: "note" }] });
      const { one } = accountShown(eyes, { account: written.value.bundle as C.AccountId });
      return accept({ shared: one as C.SharedNote });
    });
    if (!shared.ok) return shared;
    if (shared.value !== null) return accept(shared.value);
  }
}

// canon:4395sy — A claim in the narrative becomes something to find, shown until then as the member recalls it
export async function recordClaimRun(
  state: State,
  ctx: CallContext,
  args: {
    readonly project: string;
    readonly text: Wording;
    readonly from: string | null;
    readonly body: string | null;
    readonly acknowledged: readonly string[];
  },
) {
  const before = actingIn(state, ctx, args.project);
  if (!before.ok) return before;
  const text = textOf("text", args.text, TEXT_MAX.answer);
  if (!text.ok) return text;
  const { body } = args;
  /** Refuses a body that isn't in the registry. */
  const refused = () =>
    body === null || entityOf(state.given.entities, ctx, body).ok
      ? null
      : refuse("entity_unknown", { items: [body as Id<string>] });
  const absent = refused();
  if (absent !== null) return absent;
  const words = text.value.words ?? "";
  const unsaid = await unacknowledged(state, ctx, words, body === null ? [] : [{ entity: body }], args.acknowledged);
  if (unsaid !== null) return unsaid;
  return state.transact(before.value.project, ctx, (tx) => {
    const again = actingIn(state, ctx, args.project);
    if (!again.ok) return again;
    const eyes = again.value;
    const missing = refused();
    if (missing !== null) return missing;
    const from = args.from === null ? null : accountNamed(state, eyes.project, args.from, ["interview", "shared_note"]);
    if (args.from !== null) {
      if (from === null) return unknownAccount(args.from);
      // Of an account withdrawn or expunged by now nothing is left to quote.
      const texts = from.withdrawn
        ? []
        : actsIn(state, eyes.project, from.account).filter(isDid("interviewed", "shared"));
      if (!texts.flatMap(textsOf).some((one) => one.text.words?.includes(words) === true))
        return refuse("not_in_account", { items: [from.account] });
    }
    const about = body as Id<string> | null;
    const written = keep(state, tx, eyes, { did: "claimed", text: text.value, from: from?.account ?? null, about });
    if (!written.ok) return refuse("text_malformed", { facts: [{ name: "field", code: "text" }] });
    const { one } = accountShown(eyes, { account: written.value.bundle as C.AccountId });
    return accept({ claim: one as C.RecalledClaim });
  });
}

// canon:4395sy — A claim in the narrative becomes something to find, shown until then as the member recalls it
export async function tieToClaimRun(
  state: State,
  ctx: CallContext,
  args: {
    readonly project: string;
    readonly claim: string;
    readonly tie: { readonly step: string } | { readonly found: C.SelectedAsked | null };
  },
) {
  const before = actingIn(state, ctx, args.project);
  if (!before.ok) return before;
  const { tie } = args;
  const found = "step" in tie || tie.found === null ? null : named(tie.found);
  const unknown = (one: C.Selected) => refuse("thing_unknown", { items: [thingOf(one)] });
  if (found !== null) {
    if (before.value.of(thingOf(found)) !== "seen") return unknown(found);
    if ((await uncitable(state, ctx, [found])).length > 0) return unknown(found);
  }
  return state.transact(before.value.project, ctx, (tx) => {
    const again = actingIn(state, ctx, args.project);
    if (!again.ok) return again;
    const eyes = again.value;
    const claim = accountNamed(state, eyes.project, args.claim, ["claim"]);
    if (claim === null) return unknownAccount(args.claim);
    const acts = actsIn(state, eyes.project, claim.account);
    const answer = () => accept({ claim: accountShown(eyes, claim).one as C.RecalledClaim });
    let body: ActBody;
    if ("step" in tie) {
      const step = stepKept(eyes, tie.step);
      if (step === null) return refuse("step_unknown", { items: [tie.step as Id<string>] });
      // Tied already, it is tied once.
      if (stepsTied(acts).some((one) => one.step === step.step)) return answer();
      body = { did: "step_tied", step };
    } else {
      if (found !== null && eyes.of(thingOf(found)) !== "seen") return unknown(found);
      const now = acts.filter(isDid("found_tied")).at(-1)?.found ?? null;
      if (now === null ? found === null : found !== null && keyOf(now) === keyOf(found)) return answer();
      body = { did: "found_tied", found };
    }
    const { account: bundle } = claim;
    const written = writeAct(state, tx, ctx, eyes.project, { holds: "project_account", bundle, body });
    if (!written.ok) {
      if (written.code === "too_many") throw new TypeError("project-journal: a tie made a claim's document too long");
      return written;
    }
    return answer();
  });
}

/** Withdraws an account and, in the same commit, every claim quoted from it, whoever recorded that, since a search
 *  reads a document again only once it is written. */
// canon:2nbsas — A private note shared with a project is narrative: never evidence, never published, and withdrawable
export async function withdrawAccountRun(
  state: State,
  ctx: CallContext,
  args: { readonly project: string; readonly account: string },
) {
  const before = takingPart(state, ctx, args.project);
  if (!before.ok) return before;
  return state.transact(before.value.project, ctx, (tx) => {
    const again = takingPart(state, ctx, args.project);
    if (!again.ok) return again;
    const eyes = again.value;
    const { project } = eyes;
    const items = [args.account as Id<string>];
    const one = accountNamed(state, project, args.account, ["interview", "shared_note", "claim"]);
    if (one === null)
      return reportNamed(eyes, args.account) === null
        ? unknownAccount(args.account)
        : refuse("not_yours_to_withdraw", { items });
    if (one.by !== ctx.caller) return refuse("not_yours_to_withdraw", { items });
    if (one.withdrawn) return refuse("withdrawn_already", { items });
    const quoted = accountsKept(state, project).filter(
      (each) => each.kind === "claim" && each.of === one.account && !each.withdrawn,
    );
    const [first] = [one, ...quoted].map(({ account: bundle }) => {
      const written = writeAct(state, tx, ctx, project, {
        holds: "project_account",
        bundle,
        body: { did: "withdrawn" },
      });
      if (!written.ok) throw new TypeError("project-journal: a withdrawal made an account's document longer");
      return written.value.act;
    });
    if (first === undefined) throw new TypeError("project-journal: a withdrawal wrote nothing");
    return accept({ withdrawn: { by: first.by, at: first.at } });
  });
}

// ---- the list ----

export async function accountsRun(
  state: State,
  ctx: CallContext,
  args: {
    readonly project: string;
    readonly kinds: readonly Recalled[] | null;
    readonly after: string | null;
    readonly limit: number;
  },
) {
  const opened = eyesOf(state, ctx, args.project);
  if (!opened.ok) return opened;
  const eyes = opened.value;
  const entries = accountsKept(state, eyes.project)
    .filter(({ kind }) => args.kinds === null || args.kinds.includes(kind))
    .map((one) => ({ order: orderOf(one.n), make: () => accountShown(eyes, one) }));
  const page = pageOf(state, eyes.project, "falling", entries, args);
  if (!page.ok) return page;
  const left = new Left();
  for (const { left: of } of page.value.items) left.add(of);
  return accept({ items: page.value.items.map(({ one }) => one), next: page.value.next, ...left.said() });
}
