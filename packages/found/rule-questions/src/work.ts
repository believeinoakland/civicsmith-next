// The whole, from what was laid to what is stated; and the sentences and the comparison made from it.
import type {
  AnswerGiven,
  AnswersMalformed,
  Asked,
  Beside,
  Day,
  Laid,
  MethodUnknown,
  Needed,
  NotReadCode,
  OutcomeMethod,
  ReadBy,
  RuleList,
  RuleOverridden,
  Saying,
  Shown,
  ValueRead,
  Worked,
} from "../contract.ts";
import { ownOf } from "./known.ts";
import { stated } from "./outcome.ts";
import { deedWords, readOne } from "./passages.ts";
import { termStands } from "./phrases.ts";
import { readAll, unlike } from "./questions.ts";
import { readerOf } from "./reader.ts";
import { keptSays, ownKept } from "./silence.ts";

export const METHODS: readonly OutcomeMethod[] = Object.freeze(["civicsmith-outcome/1"] as const);
export const METHOD: OutcomeMethod = "civicsmith-outcome/1";

export function workOut(
  asked: Asked,
  method: string = METHOD,
):
  | { readonly ok: true; readonly worked: Worked }
  | { readonly ok: false; readonly code: MethodUnknown | AnswersMalformed | RuleOverridden } {
  const by = METHODS.find((m) => m === method);
  if (!by) return { ok: false, code: "outcome_method_unknown" };
  const { list } = asked;
  const answers = new Map<string, AnswerGiven>();
  const ids = new Set<string>();
  for (const a of asked.answers) {
    const laid = [...a.laid.map((l) => l.laid), ...a.keeper.map((k) => k.laid), ...a.looks.map((l) => l.looked)];
    if (
      answers.has(a.question) ||
      !list.questions.some((q) => q.question === a.question) ||
      laid.some((id) => ids.has(id))
    )
      return { ok: false, code: "answers_malformed" };
    if (new Set(laid).size < laid.length) return { ok: false, code: "answers_malformed" };
    for (const id of laid) ids.add(id);
    answers.set(a.question, a);
  }
  const reads = readAll(list, answers, asked.by, readerOf(asked.by.place));
  const out = stated(asked, reads);
  if (out === "rule_overridden") return { ok: false, code: out };
  return { ok: true, worked: { method: by, list: list.list, version: list.version, ...out, reads } };
}

export function readLaid(
  list: RuleList,
  question: string,
  laid: Laid,
  by: ReadBy,
):
  | { readonly ok: true; readonly value: ValueRead; readonly day: Day | null }
  | { readonly ok: false; readonly why: NotReadCode } {
  const q = list.questions.find((x) => x.question === question);
  if (!q) return { ok: false, why: "not_that_document" };
  const reader = readerOf(by.place);
  const keeper = "absence" in q.takes ? (q.takes.absence?.keeper ?? null) : null;
  // Of the kind that the record's keeper writes, and no other that answers the question: as the silence of a record has it.
  if (keeper?.by.document === laid.of.as && !q.settledBy.some((one) => one.document === laid.of.as)) {
    const words = deedWords(q.takes as Parameters<typeof deedWords>[0]);
    const { why } = keptSays(laid, keeper, { own: ownKept(ownOf(q), keeper), words }, reader);
    const says = keeper.words.find((one) => termStands(laid.shows.words, one));
    if (why || says === undefined) return { ok: false, why: why ?? "says_nothing" };
    return { ok: true, value: { words: says }, day: laid.of.dated };
  }
  const read = readOne(q, laid, reader);
  if (read.why) return { ok: false, why: read.why };
  if (read.deed) return { ok: true, value: read.deed.value, day: read.deed.day };
  const [name] = read.names;
  if (name)
    return read.names.some((n) => n.yes !== name.yes)
      ? { ok: false, why: "says_both" }
      : { ok: true, value: { words: name.words }, day: null };
  if (read.figures.length + read.days.length > 1) return { ok: false, why: "says_several" };
  const [figure] = read.figures;
  if (figure) return { ok: true, value: { figure }, day: null };
  const [day] = read.days;
  return day ? { ok: true, value: { day }, day } : { ok: false, why: "says_nothing" };
}

const questionsOf = (all: readonly Needed[]): readonly string[] =>
  all.flatMap((n) => (typeof n === "object" && "question" in n ? [n.question] : []));

/** The questions whose sentences say why: those the outcome rests on, what it misses, and what is set beside a
 *  judgment. */
function whyBy(list: RuleList, { states }: Worked): ReadonlySet<string> {
  const keys = new Set(questionsOf(states.restsOn));
  if (states.is === "undetermined") for (const k of questionsOf(states.missing.map((m) => m.needs))) keys.add(k);
  if (states.is === "no_measure") for (const j of states.judgments) keys.add(j.question);
  for (const { question, takes } of list.questions)
    if (keys.has(question) && takes.kind === "judgment")
      for (const k of [...takes.beside, ...(takes.span ? [takes.span.from, takes.span.to] : [])]) keys.add(k);
  return keys;
}

/** The codes of a question that the evidence shows two ways and that nothing else keeps from being known. */
const TWO_WAYS: ReadonlySet<NotReadCode> = new Set([
  "shown_both_ways",
  "last_untold",
  "against_unknown",
  "act_undated",
] as const);

export function sayings(list: RuleList, worked: Worked): readonly Saying[] {
  const keys = whyBy(list, worked);
  return list.questions.flatMap((q): readonly Saying[] => {
    const read = worked.reads.find((r) => r.question === q.question);
    if (!read || !keys.has(q.question)) return [];
    const record = "absence" in q.takes ? (q.takes.absence?.calls ?? null) : null;
    if (read.reads !== "not_known" || (unlike(read.shown) && read.why.every((c) => TWO_WAYS.has(c))))
      return read.shown.map((s: Shown) => ({
        question: q.question,
        says: s.reads === "no" ? q.says.no : q.says.yes,
        blanks: {
          value: s.value,
          limit: s.against && "limit" in s.against ? s.against.limit : null,
          day: s.day,
          than: s.against && "day" in s.against ? s.against.day : null,
          record: "laid" in s.by ? null : record,
          missing: [],
        },
      }));
    const limits = q.takes.kind === "figure" ? q.takes.limits : [];
    const limit = limits.length === 1 ? (limits[0]?.limit ?? null) : null;
    const blanks = { value: null, limit, day: null, than: null, record, missing: read.missing };
    return [{ question: q.question, says: q.says.notKnown, blanks }];
  });
}

// canon:bcw5xd — Where another team's case judges the same act by the same norm, the two sets of answers stand side by side
export function setBeside(first: Worked, second: Worked): Beside {
  if (first.list !== second.list || first.version !== second.version || first.method !== second.method)
    return { is: "not_alike" };
  const side = (w: Worked) => [
    ...w.stood.map((s) => ({ needs: s.needs as Needed, reads: s.reads, shown: [] as readonly Shown[] })),
    ...w.reads.map((r) => ({ needs: { question: r.question }, reads: r.reads, shown: r.shown })),
  ];
  const others = new Map(side(second).map((b) => [JSON.stringify(b.needs), b]));
  const more = { first: [] as Needed[], second: [] as Needed[] };
  const on: Extract<Beside, { is: "differ" }>["on"][number][] = [];
  for (const a of side(first)) {
    const b = others.get(JSON.stringify(a.needs));
    // Two workings of one version of one list have the same things in them.
    if (!b) return { is: "not_alike" };
    if (a.reads === "not_known" || b.reads === "not_known") {
      if (a.reads !== b.reads) more[a.reads === "not_known" ? "second" : "first"].push(a.needs);
    } else if (a.reads !== b.reads || (a.reads === "day_only" && a.shown[0]?.day !== b.shown[0]?.day))
      on.push({
        needs: a.needs,
        first: { reads: a.reads, shown: a.shown },
        second: { reads: b.reads, shown: b.shown },
      });
  }
  if (on.length > 0) return { is: "differ", on };
  return more.first.length + more.second.length > 0 ? { is: "one_knows_more", ...more } : { is: "same" };
}
