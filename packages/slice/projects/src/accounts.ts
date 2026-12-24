// What members give an account of: status reports, the interview, private notes shared with the project, and claims to
// find. None is evidence, and none is ever published.
import type { Actor } from "@civicsmith/kernel-store";
import type { StepId, StepState } from "@civicsmith/slice-steps";
import type { EntityId } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { type Account, foldAccount } from "./account.ts";
import { type ClosedAccounts, closedAccounts } from "./account-words.ts";
import type { AccountDid, AccountKind, Act, Texts } from "./acts.ts";
import { accountBooks, type Book, bookNamed, keepAct, noteForgotten } from "./books.ts";
import { targetOf } from "./edges.ts";
import { RESTS_MAX, TEXT_MAX } from "./limits.ts";
import { unmeant } from "./objective.ts";
import { accept, type Judged, refuse } from "./outcome.ts";
import { asItems, pageOf } from "./positions.ts";
import type { RunOf } from "./runs.ts";
import { given, selectable } from "./selection.ts";
import { actsAs, joinedAs, type Reading, readAs, whoAndWhen, wholeEyes } from "./sight.ts";
import type { Shelf } from "./state.ts";
import { noteToShare } from "./understood.ts";
import { idOf } from "./values.ts";
import { Said, wordRows } from "./words.ts";
import { textOf, writing } from "./write.ts";

export const INTERVIEW_QUESTIONS: typeof C.INTERVIEW_QUESTIONS = Object.freeze([
  "what_happened",
  "which_body_and_where",
  "since_when",
  "what_was_promised",
  "what_you_have",
  "what_you_want",
]) as unknown as typeof C.INTERVIEW_QUESTIONS;

type Held = { readonly book: Book; readonly account: Account };
const held = (book: Book): Held => ({ book, account: foldAccount(book) });

/** The project's accounts as one call reads them: which are closed to every reader, and the words of the rest. */
class Shown {
  readonly reading: Reading;
  readonly #closed: ClosedAccounts;
  readonly #whole: ReturnType<typeof wholeEyes>;

  constructor(reading: Reading) {
    this.reading = reading;
    this.#closed = closedAccounts(reading.shelf);
    this.#whole = wholeEyes(reading.shelf);
  }

  /** A text of an account, with none of it given once its author took it back, or what it came from was. */
  // canon:2nbsas — A private note shared with a project is narrative: never evidence, never published, and withdrawable
  #written({ book, account }: Held): (part: keyof Act["texts"]) => C.Written {
    const gone = this.#closed.gone(book.id);
    const said = new Said(wordRows(this.reading.shelf, book.id), new Set(), (act) => this.reading.tellsOfSource(act));
    return (part) => {
      const written = said.must(account.kept, part);
      return gone === null || written.words === null ? written : { ...written, words: null, gone };
    };
  }
  #withdrawn({ account }: Held): { readonly by: Actor; readonly at: Act["at"] } | null {
    return account.withdrawn === null ? null : whoAndWhen(account.withdrawn);
  }

  // canon:e2q1k0 — Status report
  report(one: Held, corrected: ReadonlyMap<string, readonly C.AccountId[]>): C.StatusReport {
    const { kept } = one.account;
    const { eyes } = this.reading;
    const rests = kept.rests.map((record) => ({ record, gone: !this.#whole.thing(record) && this.#isGone(record) }));
    const seen = rests.filter(({ record, gone }) => gone || eyes.thing(record) || eyes.step(record) !== null);
    return {
      report: one.book.id as C.AccountId,
      question: kept.question,
      text: this.#written(one)("text"),
      rests: seen,
      withheld: seen.length < rests.length,
      corrects: kept.corrects,
      correctedBy: corrected.get(one.book.id) ?? [],
      ...whoAndWhen(kept),
    };
  }
  #isGone(record: string): boolean {
    return this.#whole.step(record) === null;
  }

  // canon:t21bmk — What a member recalls of what others said or did is narrative, kept in the member's words and never evidence
  interview(one: Held): C.Interview {
    const { kept } = one.account;
    const written = this.#written(one);
    return {
      interview: one.book.id as C.AccountId,
      is: "as_recalled",
      answers: INTERVIEW_QUESTIONS.filter((to) => Object.hasOwn(kept.texts, to)).map((to) => ({
        to,
        answer: written(to),
      })),
      step: kept.step !== null && this.reading.eyes.step(kept.step) !== null ? (kept.step as StepId) : null,
      corrects: kept.corrects,
      ...whoAndWhen(kept),
      withdrawn: this.#withdrawn(one),
    };
  }
  note(one: Held): C.SharedNote {
    const { kept } = one.account;
    return {
      note: one.book.id as C.AccountId,
      is: "narrative",
      text: this.#written(one)("text"),
      ...whoAndWhen(kept),
      withdrawn: this.#withdrawn(one),
    };
  }

  // canon:4395sy — A claim in the narrative becomes something to find, shown until then as the member recalls it
  // canon:2gckj4 — In an answer, each baseline names what it rests on, and whether anyone has looked
  claim(one: Held): C.RecalledClaim {
    const { kept, steps, found } = one.account;
    const { eyes } = this.reading;
    const taken = steps.flatMap((id): { readonly step: StepId; readonly state: StepState }[] => {
      const step = eyes.step(id);
      return step === null ? [] : [{ step: step.step, state: step.state }];
    });
    const looked = taken.some(({ state }) => state === "under_way")
      ? "looking"
      : taken.some(({ state }) => state === "ended")
        ? "looked_not_found"
        : "not_yet";
    return {
      claim: one.book.id as C.AccountId,
      text: this.#written(one)("text"),
      from: kept.from,
      body: kept.body,
      steps: taken,
      stands:
        found === null
          ? { is: "as_recalled", looked }
          : {
              is: "found",
              found:
                found.found !== null && eyes.selected(found.found) && !this.reading.tellsOfSource(targetOf(found.found))
                  ? found.found
                  : null,
              ...whoAndWhen(found),
            },
      ...whoAndWhen(kept),
      withdrawn: this.#withdrawn(one),
    };
  }
  any(one: Held): C.Interview | C.SharedNote | C.RecalledClaim {
    const { is } = one.account.kept;
    return is === "interview" ? this.interview(one) : is === "claim" ? this.claim(one) : this.note(one);
  }
}

/** Which reports correct each. */
function correctedIn(all: readonly Held[]): ReadonlyMap<string, readonly C.AccountId[]> {
  const by = new Map<string, readonly C.AccountId[]>();
  for (const { book, account } of all) {
    const { corrects } = account.kept;
    if (corrects !== null) by.set(corrects, [...(by.get(corrects) ?? []), book.id as C.AccountId]);
  }
  return by;
}

type Kept = Extract<AccountDid, { readonly did: "kept" }>;
const NOTHING_NAMED: Omit<Kept, "is" | "did"> = {
  question: null,
  rests: [],
  corrects: null,
  step: null,
  from: null,
  body: null,
};
/** Keeps an account, answering its bundle. */
function keep(
  reading: Reading,
  is: AccountKind,
  named: Partial<Omit<Kept, "is" | "did">>,
  texts: Texts,
): Judged<Book, never> {
  const question = named.question ?? null;
  return writing(reading, (tx) =>
    accept(
      keepAct(
        reading.shelf,
        tx,
        reading.ctx,
        { kind: "account", is, question },
        { did: "kept", is, ...NOTHING_NAMED, ...named },
        texts,
        { did: "account_kept", question },
      ).book,
    ),
  );
}
/** An account of the kinds named that the call may see, or `null`. */
function accountOf({ shelf, eyes }: Reading, id: string, kinds: readonly AccountKind[]): Held | null {
  const book = bookNamed(shelf, "account", id);
  const one = book === null ? null : held(book);
  if (one === null || !kinds.includes(one.account.kept.is)) return null;
  const { question } = one.account.kept;
  return question === null || eyes.question(question) !== null ? one : null;
}

// ---- status reports ----

// canon:8c4vng — A status report is never published, carries no figures about individual members, and is never required on a schedule
export const reportRun: RunOf<typeof C.keepReport> = async (state, ctx, args) => {
  const acting = actsAs(state, ctx, args.project);
  if (!acting.ok) return acting;
  const reading = acting.value;
  const { eyes } = reading;
  const text = textOf(args.text, TEXT_MAX.account);
  if (text === null) return refuse("text_malformed");
  const on = drawnQuestion(reading, args.question);
  if (!on.ok) return on;
  if (args.corrects !== null && accountOf(reading, args.corrects, ["report"]) === null)
    return refuse("account_unknown");
  if (args.rests.length > RESTS_MAX || new Set(args.rests).size < args.rests.length) return refuse("too_many");
  const absent = args.rests.filter((id) => !eyes.thing(id) && eyes.step(id) === null);
  if (absent.length > 0) return refuse("thing_unknown", { items: asItems(absent) });
  const rests = args.rests.map(idOf);
  const done = keep(
    reading,
    "report",
    { question: on.value, rests, corrects: args.corrects as C.AccountId | null },
    { text },
  );
  if (!done.ok) return done;
  return accept({ report: new Shown(reading.again()).report(held(done.value), new Map()) });
};

/** A question named, `null` for none: one the call sees and the project draws on or drew on. */
export function drawnQuestion(
  reading: Reading,
  asked: string | null,
): Judged<Kept["question"], "question_unknown" | C.NotDrawnOn> {
  if (asked === null) return accept(null);
  const question = reading.eyes.question(asked);
  if (question === null) return refuse("question_unknown");
  return reading.stance(question.id) === null ? refuse("not_drawn_on") : accept(question.id);
}

export const reportsRun: RunOf<typeof C.reports> = async (state, ctx, args) => {
  const read = readAs(state, ctx, args.project);
  if (!read.ok) return read;
  const reading = read.value;
  if (args.question !== null && reading.eyes.question(args.question) === null) return refuse("question_unknown");
  const every = accountBooks(reading.shelf, ["report"]).map(held);
  const all = every
    .filter(({ account }) => args.question === null || account.kept.question === args.question)
    .reverse();
  const isSeen = ({ account: { kept } }: Held): boolean =>
    kept.question === null || reading.eyes.question(kept.question) !== null;
  const { items, ...rest } = given(reading, all, isSeen, ({ account }) => account.kept.act);
  const page = pageOf(
    ["reports", args.project, args.question ?? ""],
    items,
    ({ book }) => book.id,
    args.after,
    args.limit,
  );
  if (!page.ok) return page;
  const shown = new Shown(reading);
  const corrected = correctedIn(every);
  return accept({ ...rest, next: page.value.next, items: page.value.items.map((one) => shown.report(one, corrected)) });
};

// ---- what members recall ----

// canon:1kymdt — The intake interview asks the same questions with or without the assistant
export const interviewRun: RunOf<typeof C.keepInterview> = async (state, ctx, args) => {
  const first = actsAs(state, ctx, args.project);
  if (!first.ok) return first;
  const { eyes } = first.value;
  const texts: { -readonly [Part in keyof Texts]: Texts[Part] } = {};
  for (const { to, answer } of args.answers) {
    const text = textOf(answer, TEXT_MAX.answer);
    if (text === null || Object.hasOwn(texts, to)) return refuse("text_malformed");
    texts[to] = text;
  }
  if (args.answers.length === 0) return refuse("text_malformed");
  if (args.step !== null && eyes.step(args.step) === null) return refuse("step_unknown");
  if (args.corrects !== null && accountOf(first.value, args.corrects, ["interview"]) === null)
    return refuse("account_unknown");
  const words = args.answers.map(({ answer }) => answer.words).join("\n");
  const persons = await unmeant({ state, ctx }, words, [], args.acknowledged);
  if (persons.length > 0) return refuse("person_unacknowledged", { items: persons });
  const now = actsAs(state, ctx, args.project);
  if (!now.ok) return now;
  const step = args.step === null ? null : idOf(args.step);
  const done = keep(now.value, "interview", { step, corrects: args.corrects as C.AccountId | null }, texts);
  return done.ok ? accept({ interview: new Shown(now.value.again()).interview(held(done.value)) }) : done;
};

// canon:2nbsas — A private note shared with a project is narrative: never evidence, never published, and withdrawable
// canon:11mkkm — The record says a private note was shared and withdrawn, and a note naming a person in no public role brings a warning
export const shareRun: RunOf<typeof C.shareNote> = async (state, ctx, args) => {
  const first = actsAs(state, ctx, args.project);
  if (!first.ok) return first;
  const note = noteToShare(state.given.understanding, ctx, args.note);
  if (!note.ok) return refuse("note_unknown");
  const text = textOf({ words: note.value.text, drafted: null }, TEXT_MAX.account);
  if (text === null) return refuse("text_malformed");
  const persons = await unmeant({ state, ctx }, text.words, [], args.acknowledged);
  if (persons.length > 0) return refuse("person_unacknowledged", { items: persons });
  const now = actsAs(state, ctx, args.project);
  if (!now.ok) return now;
  const done = keep(now.value, "shared_note", {}, { text });
  return done.ok ? accept({ shared: new Shown(now.value.again()).note(held(done.value)) }) : done;
};

const QUOTED: readonly AccountKind[] = ["interview", "shared_note"];
// canon:4395sy — A claim in the narrative becomes something to find, shown until then as the member recalls it
export const claimRun: RunOf<typeof C.recordClaim> = async (state, ctx, args) => {
  const first = actsAs(state, ctx, args.project);
  if (!first.ok) return first;
  const text = textOf(args.text, TEXT_MAX.answer);
  if (text === null) return refuse("text_malformed");
  if (args.body !== null && first.value.eyes.entity(args.body) === null) return refuse("entity_unknown");
  const about = args.body === null ? [] : [args.body];
  const persons = await unmeant({ state, ctx }, text.words, about, args.acknowledged);
  if (persons.length > 0) return refuse("person_unacknowledged", { items: persons });
  const now = actsAs(state, ctx, args.project);
  if (!now.ok) return now;
  const { shelf } = now.value;
  if (args.from !== null) {
    const source = accountOf(now.value, args.from, QUOTED);
    if (source === null) return refuse("account_unknown");
    const isClosed = closedAccounts(shelf).gone(source.book.id) !== null;
    const isThere = wordRows(shelf, source.book.id).some(({ words }) => String(words).includes(text.words));
    if (isClosed || !isThere) return refuse("not_in_account");
  }
  const named = { from: args.from as C.AccountId | null, body: args.body as EntityId | null };
  const done = keep(now.value, "claim", named, { text });
  return done.ok ? accept({ claim: new Shown(now.value.again()).claim(held(done.value)) }) : done;
};

export const tieRun: RunOf<typeof C.tieToClaim> = async (state, ctx, args) => {
  const first = actsAs(state, ctx, args.project);
  if (!first.ok) return first;
  const { tie } = args;
  let doing: AccountDid;
  if ("step" in tie) {
    const step = first.value.eyes.step(tie.step);
    if (step === null) return refuse("step_unknown");
    doing = { did: "tied_step", step: step.step };
  } else {
    const found = tie.found === null ? null : await selectable(first.value, tie.found);
    if (tie.found !== null && found === null) return refuse("thing_unknown");
    doing = { did: "tied_found", found };
  }
  const now = actsAs(state, ctx, args.project);
  if (!now.ok) return now;
  const claim = accountOf(now.value, args.claim, ["claim"]);
  if (claim === null || claim.account.withdrawn !== null) return refuse("account_unknown");
  const done = writing(now.value, (tx) =>
    accept(keepAct(now.value.shelf, tx, ctx, claim.book, doing, {}, { did: "account_kept" }).book),
  );
  return done.ok ? accept({ claim: new Shown(now.value.again()).claim(held(done.value)) }) : done;
};

/** Takes back an account, by its author alone, while they are still in the project. */
export const withdrawRun: RunOf<typeof C.withdrawAccount> = async (state, ctx, args) => {
  const joined = joinedAs(state, ctx, args.project);
  if (!joined.ok) return joined;
  const reading = joined.value;
  const one = accountOf(reading, args.account, ["report", "interview", "shared_note", "claim"]);
  if (one === null) return refuse("account_unknown");
  const { kept, withdrawn } = one.account;
  if (kept.is === "report" || kept.by !== ctx.caller) return refuse("not_yours_to_withdraw");
  if (withdrawn !== null) return refuse("withdrawn_already");
  const done = writing(reading, (tx) => {
    const { book } = keepAct(reading.shelf, tx, ctx, one.book, { did: "withdrawn" }, {}, { did: "account_withdrawn" });
    // Whoever keeps an index of a claim quoted from it reads that claim again.
    for (const claim of quotedFrom(reading.shelf, one.book.id))
      noteForgotten(reading.shelf, tx, ctx, claim, { writer: "authored" });
    return accept(book);
  });
  if (!done.ok) return done;
  const act = foldAccount(done.value).withdrawn as Act;
  return accept({ withdrawn: whoAndWhen(act) });
};
const quotedFrom = (shelf: Shelf, account: string): readonly Book[] =>
  accountBooks(shelf, ["claim"]).filter((book) => foldAccount(book).kept.from === account);

const RECALLED: readonly AccountKind[] = ["interview", "shared_note", "claim"];
export const accountsRun: RunOf<typeof C.accounts> = async (state, ctx, args) => {
  const read = readAs(state, ctx, args.project);
  if (!read.ok) return read;
  const reading = read.value;
  const kinds = RECALLED.filter((one) => args.kinds === null || args.kinds.some((kind) => kind === one));
  const all = accountBooks(reading.shelf, kinds).map(held).reverse();
  const { items, ...rest } = given(
    reading,
    all,
    () => true,
    ({ account }) => account.kept.act,
  );
  const page = pageOf(["accounts", args.project, ...kinds], items, ({ book }) => book.id, args.after, args.limit);
  if (!page.ok) return page;
  const shown = new Shown(reading);
  return accept({ ...rest, next: page.value.next, items: page.value.items.map((one) => shown.any(one)) });
};

/** How many accounts of a member's still stand that they alone could withdraw. */
export const standingAccounts = (shelf: Shelf, member: Actor): number =>
  accountBooks(shelf, RECALLED)
    .map(foldAccount)
    .filter(({ kept, withdrawn }) => withdrawn === null && kept.by === member).length;
