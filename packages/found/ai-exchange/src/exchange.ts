// The exchange with an AI, round by round (Bob, 31 December 2026, item 1311): it says what to ask next, takes what came back,
// gives every element its codes, keeps the best version of each, and sends back what code proved to be wrong and can't put
// right (item 1314), until it is done. It calls nobody and stores nothing: its state is plain data, which whoever drives it may put away and take up again.

import { standsIn } from "./brief.ts";
import { CODES, type CodeName, type Finding, isBetter, isFlaw, orderOf, type Weight, weightOf } from "./codes.ts";
import { type JsonValue, KEPT, KNOWN, LEFT_OPEN, type Repair, readReply, type Shape } from "./read.ts";
import { otherwiseOf, type Reading } from "./readings.ts";
import { inLine } from "./sentences.ts";
import { AGAIN, changeOf, HOLD, OTHERS_STAND, STANDS, toldOf } from "./words.ts";

export type Values = ReadonlyMap<string, JsonValue>;
/** One thing to be answered. What holds only together, as a sentence with its source, is one element. */
export type Element = {
  readonly id: string;
  /** What it is, where its id doesn't say it. */
  readonly words: string;
  /** What its answer is to be, in words. Elements with the same are told of together. */
  readonly form: string;
  readonly shape: Shape;
};
/** How an element is asked again: with what was wrong and all the sources; with what was wrong and only the sentences that
 *  come into question; or afresh, without its former answer. */
export type Way = "told" | "narrow" | "afresh";
const WAYS: readonly Way[] = ["told", "narrow", "afresh"];

/** A question more, once an answer has come to its end: made from the answers that stand, with a purpose of its own, asked
 *  once, and saying nothing of a fault (Bob, 31 December 2026, item 1325). */
export type Later = {
  readonly purpose: "open_again" | "result";
  /** The whole message, or `null` where there is nothing to ask. Its elements may be others than those of the kind, which
   *  then only steer what is taken. */
  readonly asks: (
    values: Values,
  ) => { readonly told: string; readonly said: string; readonly elements: readonly Element[] } | null;
  /** Which of the new answers are to take the place of those that stood. What belongs together is taken whole or not at all,
   *  and none is taken that has a worse fault than the one that stood. */
  readonly takes: (standing: Values, given: Values) => readonly (readonly string[])[];
};
/** A kind of work, for one matter: its brief, its form, its checks. */
export type Kind = {
  readonly name: string;
  /** The rules that the AI is told, and nothing of the form. */
  readonly told: string;
  readonly elements: readonly Element[];
  /** Whether its rules let the AI use what everybody knows, and it is to say what it used. */
  readonly hasFacts?: true;
  /** The sources and the question, for all elements (`null`) or for those asked again. */
  readonly asks: (ids: readonly string[] | null, way: Way, best: Values) => string;
  /** The words of a sentence by its number. */
  readonly cite: (at: string) => string | null;
  /** Puts right in an answer what the source itself settles, and says by which repairs. It takes every figure, day and name
   *  from the source. */
  readonly mend?: (id: string, value: JsonValue) => { readonly value: JsonValue; readonly repairs: readonly Repair[] };
  /** What code proves, for each element that has an answer: a flaw, or that the source says it directly. A doubt isn't given.
   *  A flaw that lies between two answers names the other (`other`). */
  readonly check: (values: Values) => ReadonlyMap<string, readonly Finding[]>;
  /** What is asked after the end, one after another. */
  readonly later?: readonly Later[];
  /** One call before the work, with what it makes of the kind. Whoever puts the state away keeps the reply with it. */
  readonly prepares?: { readonly told: string; readonly said: string; readonly made: (reply: string) => Kind };
  /** By which readings of a claim the work is done. Each paper named for the other one stands in the outcome. */
  readonly readings?: readonly Reading[];
  /** Of work that is asked twice and compared (`twice.ts`). */
  readonly twice?: {
    /** The same work with its papers in another order. */
    readonly inOrder: (seed: string) => Kind;
    /** What code makes of an answer. Two that come to the same agree. */
    readonly labelOf: (value: JsonValue) => string;
    /** An answer in words, to be shown as a reading. */
    readonly sayOf: (value: JsonValue) => string;
    /** The papers on which two readings differ, each with both, and the question. */
    readonly asksThird: (readings: ReadonlyMap<string, readonly [string, string]>) => string;
  };
};

export type Limits = {
  /** The most times that anything is asked for, the first among them. */
  readonly tries: number;
  /** So many tries in a row that brought nothing better end it. */
  readonly idle: number;
};
export type Version = {
  readonly try: number;
  readonly way: Way | "first" | "later";
  readonly value: JsonValue;
  readonly repairs: readonly Repair[];
  /** What reading it found. */
  readonly read: readonly Finding[];
  /** What the sources leave open, by the AI's word beside this answer or in place of one. */
  readonly open: string | null;
  /** The fact that everybody knows and this answer rests on, by the AI's word. */
  readonly fact: string | null;
};
/** An answer that the AI gave again, with the sentences that it named for it. While that answer stands, the same fault isn't
 *  told again: code can't refute it, and it is a flaw no more; or it can, and the answer is marked. */
type Held = {
  readonly id: string;
  readonly value: string;
  readonly fault: string;
  readonly at: readonly string[];
  readonly isRefuted: boolean;
};
export type Round = {
  readonly try: number;
  readonly way: Way | "first" | "later";
  readonly purpose: Message["purpose"];
  readonly asked: readonly string[];
  /** The chosen version of each element after it, by its place among the element's versions, and its codes. */
  readonly chosen: { readonly [id: string]: { readonly version: number; readonly codes: readonly CodeName[] } };
  readonly better: readonly string[];
};
export type Message = {
  readonly id: string;
  readonly purpose: "first" | "again" | "third" | Later["purpose"];
  readonly try: number;
  readonly way: Way | "first" | "later";
  readonly told: string;
  readonly said: string;
  readonly elements: readonly string[];
};
export type Ended = "met" | "not_settled" | "held" | "most_tries" | "no_better" | "nothing_new_to_ask";
export type State = {
  readonly try: number;
  readonly versions: { readonly [id: string]: readonly Version[] };
  readonly chosen: { readonly [id: string]: number };
  readonly rounds: readonly Round[];
  readonly held: readonly Held[];
  /** What waits for its reply. */
  readonly waits: readonly Message[];
  readonly asked: readonly string[];
  readonly sent: readonly string[];
  readonly idle: number;
  readonly repairs: readonly Repair[];
  /** How the tries ended, and how many of the questions after them were gone through. */
  readonly tried: Ended | null;
  readonly later: number;
  readonly ended: Ended | null;
};
export type Outcome = {
  readonly ended: Ended;
  readonly tries: number;
  /** Every element with all its versions and the one that was chosen: nothing is dropped. */
  readonly elements: readonly {
    readonly id: string;
    readonly value: JsonValue;
    /** What the sources leave open of it, by the AI's last word on it, whichever version was chosen. */
    readonly open: string | null;
    /** What the chosen version rests on that no source says, for a member to see. */
    readonly fact: string | null;
    readonly findings: readonly Finding[];
    readonly chosen: number;
    readonly versions: readonly Version[];
  }[];
  /** Those that don't meet the grade, for a member's answer. */
  readonly lacking: readonly string[];
  readonly repairs: { readonly [kind: string]: number };
  /** By which readings it was done, each with the papers that fall otherwise by the other one. */
  readonly readings?: ReturnType<typeof otherwiseOf>;
};

const JSON_ALONE = "Answer with one JSON object and nothing else, with";
/** The form of an answer to these elements, those with the same form told of together. */
export function formOf(elements: readonly Element[], way: Way | "first", hasFacts = false): string {
  const forms = [...new Set(elements.map(({ form }) => form))].map(
    (form) => [form, elements.filter((one) => one.form === form)] as const,
  );
  const lines = forms.map(([form, own]) => `- ${own.map(({ id }) => `"${id}"`).join(", ")}: ${form}`);
  const open = `- "${LEFT_OPEN}": {}, or with what the sources leave open of any of these, under its name`;
  const kept = `- "${KEPT}": {}, or for each of these that you give again as it stands, the number of the sentence that shows it, under its name`;
  const facts = `- "${KNOWN}": {}, or for each of these whose answer rests on something that everybody can look up and that isn't in the sources, that fact in a few words, under its name`;
  // Asked afresh, the AI isn't shown its former answer.
  const beside = way === "first" ? [] : way === "afresh" ? [open] : [open, kept];
  return `${JSON_ALONE} exactly these fields:\n${[...lines, ...(hasFacts ? [facts] : []), ...beside].join("\n")}`;
}
const elementOf = (kind: Kind, id: string): Element => kind.elements.find((one) => one.id === id) as Element;

/** The values chosen, with those of `versions` in place of some. */
function valuesOf(state: State, chosen: State["chosen"]): Values {
  return new Map(
    Object.entries(chosen).flatMap(([id, at]) => {
      const version = state.versions[id]?.[at];
      return version === undefined || version.value === null ? [] : [[id, version.value] as const];
    }),
  );
}
/** What the AI last said that the sources leave open of an element. It stands beside whichever version is chosen. */
const openOf = (state: State, id: string): string | null =>
  state.versions[id]?.findLast(({ open }) => open !== null)?.open ?? null;
/** What tells one fault from another. Of two answers that clash, it is the same seen from either. */
const faultOf = (id: string, { code, words, other, parts = [] }: Finding): string =>
  JSON.stringify([code, other === undefined ? [id, words, parts] : [id, other].sort()]);
/** Whether the AI holds to a fault, among these answers. */
const heldOf = (state: State, values: Values, id: string, finding: Finding): Held | undefined =>
  state.held.findLast(
    (one) => one.fault === faultOf(id, finding) && one.value === JSON.stringify(values.get(one.id) ?? null),
  );
/** Whether code can still prove a fault, given the sentences that the AI names for its answer. */
function isRefuted(kind: Kind, { code, words = "", isFirm }: Finding, named: readonly string[]): boolean {
  const texts = named.flatMap((at) => kind.cite(at) ?? []);
  const held = isFirm === true ? "never" : (CODES[code].told?.held ?? "never");
  return (
    held === "never" || texts.length === 0 || (held === "by_its_words" && !texts.some((one) => standsIn(one, words)))
  );
}
/** Every element's codes, among the versions chosen. */
function findingsOf(kind: Kind, state: State, chosen: State["chosen"]): ReadonlyMap<string, readonly Finding[]> {
  const values = valuesOf(state, chosen);
  const checked = kind.check(values);
  return new Map(
    Object.entries(chosen).map(([id, at]) => {
      const version = state.versions[id]?.[at] as Version;
      const own = checked.get(id) ?? [];
      // What the source says outright is right, so that where it doesn't agree with another answer, that one is at fault.
      const isDirect = own.some(({ code }) => code === "says_it_directly");
      const words = openOf(state, id);
      const beside: Finding[] = words === null ? [] : [{ code: "not_settled", words }];
      const found = [...version.read, ...own.filter(({ other }) => !isDirect || other === undefined)].filter((one) => {
        const held = isFlaw(one) ? heldOf(state, values, id, one) : undefined;
        if (held !== undefined) beside.push({ code: held.isRefuted ? "held_against_proof" : "held", at: held.at });
        return held === undefined || held.isRefuted;
      });
      if (found.some(isFlaw)) return [id, [...found.filter(isFlaw), ...beside]];
      const isRepaired: readonly Finding[] = version.repairs.length > 0 ? [{ code: "read_as_meant" }] : [];
      const isGood: readonly Finding[] = isDirect ? [] : [{ code: "no_check" }];
      return [id, [...found, ...isGood, ...isRepaired, ...beside]];
    }),
  );
}

export const begin = (): State => ({
  try: 0,
  versions: {},
  chosen: {},
  held: [],
  rounds: [],
  waits: [],
  asked: [],
  sent: [],
  idle: 0,
  repairs: [],
  tried: null,
  later: 0,
  ended: null,
});

/** The faults of an element that are still to be told: those that the AI holds to were told already. */
const toTell = (state: State, best: Values, id: string, findings: readonly Finding[]): readonly Finding[] =>
  findings.filter((one) => CODES[one.code].told !== null && heldOf(state, best, id, one) === undefined);
const isFields = (value: JsonValue): value is { readonly [name: string]: JsonValue } =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** The parts of an answer that no fault touches, or none where one isn't of a part. */
const standing = (value: JsonValue, faults: readonly Finding[]): { readonly [name: string]: JsonValue } =>
  isFields(value) && faults.every(({ parts }) => parts !== undefined)
    ? Object.fromEntries(Object.entries(value).filter(([name]) => !faults.some(({ parts }) => parts?.includes(name))))
    : {};
/** What goes back to the AI for one element: its answer, what stands of it, each fault with the source's words, and the
 *  smallest change. It judges nothing. */
function backOf(kind: Kind, { id, words }: Element, best: Values, faults: readonly Finding[]): string {
  const value = best.get(id) ?? null;
  const stands = standing(value, faults);
  const sayOf = (one: JsonValue | undefined) =>
    one === undefined || one === null ? {} : { value: JSON.stringify(one) };
  const lines = faults.map((one) => {
    const { value: otherValue } = sayOf(one.other === undefined ? undefined : best.get(one.other));
    const reads = [...new Set(one.at ?? [])].flatMap((at) => {
      const text = kind.cite(at);
      return text === null ? [] : [`${at} reads: '${inLine(text)}'`];
    });
    return [toldOf(one, { ...sayOf(value), ...(otherValue === undefined ? {} : { otherValue }) }), ...reads].join(" ");
  });
  return [
    `"${id}"${words === "" ? "" : `: ${words}`}`,
    ...(value === null ? [] : [`Your answer: ${JSON.stringify(value)}`]),
    ...(Object.keys(stands).length === 0 ? [] : [`${STANDS} ${JSON.stringify(stands)}`]),
    ...new Set(lines),
    ...new Set(faults.map(changeOf)),
    ...(value === null ? [] : [HOLD]),
    AGAIN,
  ].join("\n");
}

/** Asks the next of the questions that come after the tries, or ends it where there is none left. */
function askLater(kind: Kind, state: State, tried: Ended): State {
  const all = kind.later ?? [];
  for (let at = state.later; at < all.length; at++) {
    const { purpose, asks } = all[at] as Later;
    const asked = asks(valuesOf(state, state.chosen));
    if (asked === null) continue;
    const { told, said, elements } = asked;
    const ids = elements.map(({ id }) => id);
    const own = { id: `try-${state.try + 1}`, purpose, try: state.try + 1, way: "later" } as const;
    const waits: readonly Message[] = [{ ...own, told, said, elements: ids }];
    return { ...state, try: state.try + 1, asked: ids, waits, sent: [...state.sent, said], tried, later: at };
  }
  return { ...state, waits: [], tried, later: all.length, ended: tried };
}
/** Takes the reply to one of them. */
function takeLater(kind: Kind, state: State, tried: Ended, reply: string): State {
  const { purpose, asks, takes } = (kind.later ?? [])[state.later] as Later;
  const standing = valuesOf(state, state.chosen);
  const read = readReply(reply, asks(standing)?.elements ?? [], false, kind.hasFacts);
  const versions = { ...state.versions };
  const [given, repairs] = [new Map<string, JsonValue>(), [...state.repairs, ...read.repairs]];
  // One to which nothing was said stays as it stood, and that is no fault.
  for (const [id, { value: said, repairs: own, findings, open, fact }] of read.items) {
    if (said === null) continue;
    const { value, repairs: mended } = kind.mend?.(id, said) ?? { value: said, repairs: [] };
    given.set(id, value);
    repairs.push(...own, ...mended);
    if (versions[id] !== undefined)
      versions[id] = [
        ...versions[id],
        { try: state.try, way: "later", value, repairs: [...own, ...mended], read: findings, open, fact },
      ];
  }
  const now = { ...state, versions };
  let { chosen } = state;
  const better: string[] = [];
  const weigh = (one: State["chosen"]): Weight =>
    weightOf([...findingsOf(kind, now, one).values()].flat().filter(isFlaw));
  for (const together of takes(standing, given)) {
    const other = { ...chosen, ...Object.fromEntries(together.map((id) => [id, (versions[id]?.length ?? 1) - 1])) };
    if (isBetter(weigh(chosen), weigh(other))) continue;
    chosen = other;
    better.push(...together);
  }
  const round = roundOf(kind, { ...now, chosen }, { way: "later", purpose, better });
  return askLater(
    kind,
    { ...now, chosen, repairs, waits: [], rounds: [...state.rounds, round], later: state.later + 1 },
    tried,
  );
}
/** What stood after a round, with its codes. */
function roundOf(kind: Kind, state: State, own: Pick<Round, "way" | "purpose" | "better">): Round {
  const codes = findingsOf(kind, state, state.chosen);
  const chosen = Object.entries(state.chosen).map(
    ([id, version]) => [id, { version, codes: (codes.get(id) ?? []).map(({ code }) => code) }] as const,
  );
  return { try: state.try, asked: state.asked, ...own, chosen: Object.fromEntries(chosen) };
}

function askAgain(kind: Kind, state: State, limits: Limits): State {
  const findings = findingsOf(kind, state, state.chosen);
  const flawed = [...findings].filter(([, own]) => own.some(isFlaw)).map(([id]) => id);
  const best = valuesOf(state, state.chosen);
  // One to which the AI last gave no answer, and said that the sources leave it open, isn't pressed further; nor is one that
  // it holds to.
  const left = flawed.filter((id) => {
    const last = state.versions[id]?.at(-1);
    return (last?.value !== null || last.open === null) && toTell(state, best, id, findings.get(id) ?? []).length > 0;
  });
  const end = (ended: Ended): State => askLater(kind, state, ended);
  const isHeld = flawed.every((id) => findings.get(id)?.some(({ code }) => code === "held_against_proof"));
  if (left.length === 0) return end(flawed.length === 0 ? "met" : isHeld ? "held" : "not_settled");
  if (state.try >= limits.tries) return end("most_tries");
  if (state.idle >= limits.idle) return end("no_better");
  for (let turn = 0; turn < WAYS.length; turn++) {
    const way = WAYS[(state.try - 1 + turn) % WAYS.length] as Way;
    const elements = left.map((id) => elementOf(kind, id));
    const back =
      way === "afresh"
        ? []
        : [
            ...elements.map((one) => backOf(kind, one, best, toTell(state, best, one.id, findings.get(one.id) ?? []))),
            ...(left.length < kind.elements.length ? [OTHERS_STAND] : []),
          ];
    const said = [kind.asks(left, way, best), ...back, formOf(elements, way, kind.hasFacts)].join("\n\n");
    // No try repeats one before it.
    if (state.sent.includes(said)) continue;
    const waits: readonly Message[] = [
      { id: `try-${state.try + 1}`, purpose: "again", try: state.try + 1, way, told: kind.told, said, elements: left },
    ];
    return { ...state, try: state.try + 1, asked: left, waits, sent: [...state.sent, said] };
  }
  return end("nothing_new_to_ask");
}

const withNew = (state: State): State["chosen"] => ({
  ...state.chosen,
  ...Object.fromEntries(state.asked.map((id) => [id, (state.versions[id]?.length ?? 1) - 1])),
});

/** Whether a version has a whole answer in it, right or wrong. */
const isWritten = ({ value, read }: Version): boolean =>
  value !== null && !read.some(({ code }) => code === "left_out" || code === "not_offered" || code === "unclear");

/** Keeps the best version of each element: never one without an answer in place of a written one. Elements whose answers
 *  don't agree with each other are taken together, so that a change of both isn't refused for the one that comes first. */
function choose(kind: Kind, state: State, limits: Limits): State {
  const candidate = withNew(state);
  const isFirst = state.rounds.length === 0;
  let chosen = isFirst ? candidate : state.chosen;
  const better: string[] = isFirst ? [...state.asked] : [];
  if (!isFirst) {
    const [before, after] = [findingsOf(kind, state, chosen), findingsOf(kind, state, candidate)];
    const linked = (id: string): readonly string[] =>
      [...(before.get(id) ?? []), ...(after.get(id) ?? [])].flatMap(({ other }) =>
        other === undefined || !state.asked.includes(other) ? [] : [other],
      );
    const left = new Set(state.asked);
    for (const first of state.asked) {
      if (!left.delete(first)) continue;
      const together = [first];
      for (let n = 0; n < together.length; n++)
        for (const id of [
          ...linked(together[n] as string),
          ...[...left].filter((one) => linked(one).includes(together[n] as string)),
        ])
          if (left.delete(id)) together.push(id);
      const tried = { ...chosen, ...Object.fromEntries(together.map((id) => [id, candidate[id] as number])) };
      const weigh = (one: State["chosen"]): Weight => {
        const own = findingsOf(kind, state, one);
        return weightOf(together.flatMap((id) => own.get(id) ?? []));
      };
      const written = (id: string, at: number | undefined): boolean =>
        isWritten(state.versions[id]?.[at ?? 0] as Version);
      const isLost = together.some((id) => written(id, chosen[id]) && !written(id, candidate[id]));
      if (!isLost && isBetter(weigh(tried), weigh(chosen))) {
        chosen = tried;
        better.push(...together);
      }
    }
  }
  const way = state.versions[state.asked[0] ?? ""]?.at(-1)?.way ?? "first";
  const round = roundOf(kind, { ...state, chosen }, { way, purpose: isFirst ? "first" : "again", better });
  return askAgain(
    kind,
    { ...state, waits: [], chosen, rounds: [...state.rounds, round], idle: better.length > 0 ? 0 : state.idle + 1 },
    limits,
  );
}

/** What to ask now, all of it at once; or nothing, where it is done (`outcomeOf`). */
export function next(kind: Kind, state: State): { readonly state: State; readonly ask: readonly Message[] } {
  if (state.try > 0) return { state, ask: state.waits };
  const said = [kind.asks(null, "told", new Map()), formOf(kind.elements, "first", kind.hasFacts)].join("\n\n");
  const ids = kind.elements.map(({ id }) => id);
  const waits: readonly Message[] = [
    { id: "try-1", purpose: "first", try: 1, way: "first", told: kind.told, said, elements: ids },
  ];
  return { state: { ...state, try: 1, asked: ids, waits, sent: [said] }, ask: waits };
}

/** Takes the replies to all that `next` asked, by the messages' ids. One that brought no words is given as "". */
export function take(kind: Kind, state: State, replies: ReadonlyMap<string, string>, limits: Limits): State {
  if (state.ended !== null || state.waits.length === 0) return state;
  const [message] = state.waits as readonly [Message];
  if (state.tried !== null) return takeLater(kind, state, state.tried, replies.get(message.id) ?? "");
  const read = readReply(
    replies.get(message.id) ?? "",
    message.elements.map((id) => elementOf(kind, id)),
    message.purpose === "again",
    kind.hasFacts,
  );
  const versions = { ...state.versions };
  const held = [...state.held];
  const repairs: Repair[] = [...state.repairs, ...read.repairs];
  const [best, before] = [valuesOf(state, state.chosen), findingsOf(kind, state, state.chosen)];
  for (const [id, { value: given, repairs: own, findings, open, fact, kept }] of read.items) {
    const all = [...own];
    const former = message.way === "first" || message.way === "afresh" ? undefined : best.get(id);
    const faults = toTell(state, best, id, before.get(id) ?? []);
    let [value, found] = [given, findings];
    if (value === null && kept.length > 0 && former !== undefined) {
      // It names what shows its answer, and doesn't write the answer again.
      [value, found] = [former, state.versions[id]?.[state.chosen[id] ?? 0]?.read ?? []];
      all.push("kept_as_it_stood");
    } else if (value !== null && former !== undefined) {
      // Only what was asked about is changed.
      const stands = standing(former, faults);
      if (
        isFields(value) &&
        Object.entries(stands).some(
          ([name, one]) => JSON.stringify((value as typeof stands)[name]) !== JSON.stringify(one),
        )
      ) {
        value = { ...value, ...stands };
        found = found.filter(({ parts }) => !parts?.some((name) => Object.hasOwn(stands, name)));
        all.push("kept_as_it_stood");
      }
    }
    const mended = value === null ? undefined : kind.mend?.(id, value);
    value = mended?.value ?? value;
    all.push(...(mended?.repairs ?? []));
    repairs.push(...all);
    versions[id] = [
      ...(versions[id] ?? []),
      { try: state.try, way: message.way, value, repairs: all, read: found, open, fact },
    ];
    if (kept.length > 0 && former !== undefined && JSON.stringify(value) === JSON.stringify(former))
      for (const one of faults)
        held.push({
          ...{ id, value: JSON.stringify(value), fault: faultOf(id, one) },
          ...{ at: kept.filter((at) => kind.cite(at) !== null), isRefuted: isRefuted(kind, one, kept) },
        });
  }
  return choose(kind, { ...state, versions, held, repairs }, limits);
}

/** What it came to. Whether the elements that fall short are shown or left out isn't decided here. */
export function outcomeOf(kind: Kind, state: State): Outcome | null {
  if (state.ended === null) return null;
  const findings = findingsOf(kind, state, state.chosen);
  const elements = kind.elements.map(({ id }) => {
    const chosen = state.chosen[id] as number;
    const versions = state.versions[id] as readonly Version[];
    return {
      id,
      value: versions[chosen]?.value ?? null,
      open: openOf(state, id),
      fact: versions[chosen]?.fact ?? null,
      findings: [...(findings.get(id) ?? [])].sort((a, b) => orderOf(b) - orderOf(a)),
      chosen,
      versions,
    };
  });
  const values = elements.map(({ id, value }) => [id, value] as const);
  return {
    ...(kind.readings === undefined ? {} : { readings: otherwiseOf(kind.readings, values) }),
    ...{ ended: state.ended, tries: state.try, elements },
    lacking: elements.filter((one) => one.findings.some(isFlaw)).map(({ id }) => id),
    repairs: Object.fromEntries(
      [...new Set(state.repairs)].map((one) => [one, state.repairs.filter((each) => each === one).length]),
    ),
  };
}
/** The values as they stood after a round: `versions` of the first, or those chosen by then. */
export const valuesAfter = (state: State, round: Round): Values =>
  valuesOf(state, Object.fromEntries(Object.entries(round.chosen).map(([id, { version }]) => [id, version])));
