// The exchange with an AI, round by round (Bob, 31 December 2026, item 1311): it says what to ask next, takes what came back,
// gives every element its codes, keeps the best version of each, and sends back what falls short, until it is done. It calls
// nobody and stores nothing: its state is plain data, which whoever drives it may put away and take up again.
import { type CodeName, type Finding, isBetter, isFlaw, orderOf, type Weight, weightOf } from "./codes.ts";
import { type JsonValue, NOT_SETTLED, type ReadItem, type Repair, readReply, type Shape } from "./read.ts";
import { inLine, type Sentence } from "./sentences.ts";
import { AGAIN, FELL_SHORT, LOOK, toldOf } from "./words.ts";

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

export type Look = { readonly sentence: string; readonly sources: readonly Sentence[] };
export const LOOKED = ["say_it", "beyond", "otherwise", "not_spoken"] as const;
export type Seen = { readonly choice: (typeof LOOKED)[number]; readonly words: string };
/** Their words in the question, which the answer is given in. */
const CHOICES: { readonly [said: string]: Seen["choice"] } = {
  "they say it": "say_it",
  "the sentence goes beyond them": "beyond",
  "they say otherwise": "otherwise",
  "they don't speak of it": "not_spoken",
};

/** A kind of work, for one matter: its brief, its form, its checks. */
export type Kind = {
  readonly name: string;
  /** The rules that the AI is told, and nothing of the form. */
  readonly told: string;
  readonly elements: readonly Element[];
  /** The sources and the question, for all elements (`null`) or for those asked again. */
  readonly asks: (ids: readonly string[] | null, way: Way, best: Values) => string;
  /** The words of a sentence by its number. */
  readonly cite: (at: string) => string | null;
  /** Puts right in an answer what the source itself settles, and says by which repairs. */
  readonly mend?: (id: string, value: JsonValue) => { readonly value: JsonValue; readonly repairs: readonly Repair[] };
  /** What code finds, for each element that has an answer: a flaw, or that the source says it directly. One that lies between two answers names
   *  the other (`other`). */
  readonly check: (values: Values) => ReadonlyMap<string, readonly Finding[]>;
  /** What a second look is to judge of an answer, and what its choices then mean. */
  readonly looks: (id: string, value: JsonValue, values: Values) => readonly Look[];
  readonly doubts: (id: string, value: JsonValue, seen: readonly Seen[]) => readonly Finding[];
};

export type Limits = {
  /** The most times that anything is asked for, the first among them. Looks don't count. */
  readonly tries: number;
  /** So many tries in a row that brought nothing better end it. */
  readonly idle: number;
  /** So many sentences are looked at in one call. */
  readonly looks: number;
};
export type Version = {
  readonly try: number;
  readonly way: Way | "first";
  readonly value: JsonValue;
  readonly repairs: readonly Repair[];
  /** What reading it found. */
  readonly read: readonly Finding[];
  /** What the second look found, or `null` where none was taken. */
  readonly looked: readonly Finding[] | null;
};
export type Round = {
  readonly try: number;
  readonly way: Way | "first";
  readonly asked: readonly string[];
  /** The chosen version of each element after it, by its place among the element's versions, and its codes. */
  readonly chosen: { readonly [id: string]: { readonly version: number; readonly codes: readonly CodeName[] } };
  readonly better: readonly string[];
};
export type Message = {
  readonly id: string;
  readonly purpose: "first" | "again" | "look";
  readonly try: number;
  readonly way: Way | "first";
  readonly told: string;
  readonly said: string;
  readonly elements: readonly string[];
};
type Looking = { readonly key: string; readonly id: string; readonly look: Look };
export type Ended = "met" | "not_settled" | "most_tries" | "no_better" | "nothing_new_to_ask";
export type State = {
  readonly try: number;
  readonly versions: { readonly [id: string]: readonly Version[] };
  readonly chosen: { readonly [id: string]: number };
  readonly rounds: readonly Round[];
  /** What waits for its reply: the answers, or the looks. */
  readonly waits: readonly Message[];
  readonly looking: readonly (readonly Looking[])[];
  readonly seen: { readonly [key: string]: Seen | "unread" };
  readonly asked: readonly string[];
  readonly sent: readonly string[];
  readonly idle: number;
  readonly repairs: readonly Repair[];
  readonly ended: Ended | null;
};
export type Outcome = {
  readonly ended: Ended;
  readonly tries: number;
  /** Every element with all its versions and the one that was chosen: nothing is dropped. */
  readonly elements: readonly {
    readonly id: string;
    readonly value: JsonValue;
    readonly findings: readonly Finding[];
    readonly chosen: number;
    readonly versions: readonly Version[];
  }[];
  /** Those that don't meet the grade, for a member's answer. */
  readonly lacking: readonly string[];
  readonly repairs: { readonly [kind: string]: number };
};

const JSON_ALONE = "Answer with one JSON object and nothing else, with";
/** The form of an answer to these elements, those with the same form told of together. */
function formOf(elements: readonly Element[], isAgain: boolean): string {
  const forms = [...new Set(elements.map(({ form }) => form))].map(
    (form) => [form, elements.filter((one) => one.form === form)] as const,
  );
  const lines = forms.map(
    ([form, own]) =>
      `- ${own.map(({ id }) => `"${id}"`).join(", ")}: ${form}${isAgain ? `; or "${NOT_SETTLED}" where the sources don't settle it` : ""}`,
  );
  return `${JSON_ALONE} exactly these fields:\n${lines.join("\n")}`;
}
const elementOf = (kind: Kind, id: string): Element => kind.elements.find((one) => one.id === id) as Element;

/** The values chosen, with those of `versions` in place of some. */
function valuesOf(state: State, chosen: State["chosen"]): Values {
  return new Map(
    Object.entries(chosen).flatMap(([id, at]) => {
      const version = state.versions[id]?.[at];
      return version === undefined || version.value === null || version.value === NOT_SETTLED
        ? []
        : [[id, version.value] as const];
    }),
  );
}
/** Every element's codes, among the versions chosen. */
function findingsOf(kind: Kind, state: State, chosen: State["chosen"]): ReadonlyMap<string, readonly Finding[]> {
  const checked = kind.check(valuesOf(state, chosen));
  return new Map(
    Object.entries(chosen).map(([id, at]) => {
      const version = state.versions[id]?.[at] as Version;
      const own = checked.get(id) ?? [];
      // What the source says outright is right, so that where it doesn't agree with another answer, that one is at fault.
      const isDirect = own.some(({ code }) => code === "says_it_directly");
      const found = [
        ...version.read,
        ...own.filter(({ other }) => !isDirect || other === undefined),
        ...(version.looked ?? []),
      ];
      if (found.some(isFlaw)) return [id, found.filter(isFlaw)];
      const isRepaired: readonly Finding[] = version.repairs.length > 0 ? [{ code: "read_as_meant" }] : [];
      const isGood: readonly Finding[] = isDirect ? [] : [{ code: version.looked === null ? "no_check" : "borne_out" }];
      return [id, [...found, ...isGood, ...isRepaired]];
    }),
  );
}

export const begin = (): State => ({
  try: 0,
  versions: {},
  chosen: {},
  rounds: [],
  waits: [],
  looking: [],
  seen: {},
  asked: [],
  sent: [],
  idle: 0,
  repairs: [],
  ended: null,
});

const lineOf = (kind: Kind, at: string): string => `${at} ${inLine(kind.cite(at) ?? "")}`;
/** What goes back to the AI for one element: its answer, what was wrong with it, and the source's sentence. */
function backOf(kind: Kind, { id, words }: Element, value: JsonValue, findings: readonly Finding[]): string {
  const sentences = [...new Set(findings.flatMap(({ at = [] }) => at))].filter((at) => kind.cite(at) !== null);
  return [
    `"${id}"${words === "" ? "" : `: ${words}`}`,
    ...(value === null ? [] : [`Your answer: ${JSON.stringify(value)}`]),
    `${FELL_SHORT} ${[...new Set(findings.map(toldOf))].join(" ")}`,
    ...sentences.map((at) => lineOf(kind, at)),
    AGAIN,
  ].join("\n");
}

function askAgain(kind: Kind, state: State, limits: Limits): State {
  const findings = findingsOf(kind, state, state.chosen);
  const flawed = [...findings].filter(([, own]) => own.some(isFlaw)).map(([id]) => id);
  // One of which the AI says that the sources don't settle it isn't pressed further.
  const left = flawed.filter((id) => state.versions[id]?.at(-1)?.value !== NOT_SETTLED);
  const end = (ended: Ended): State => ({ ...state, waits: [], ended });
  if (left.length === 0) return end(flawed.length === 0 ? "met" : "not_settled");
  if (state.try >= limits.tries) return end("most_tries");
  if (state.idle >= limits.idle) return end("no_better");
  const best = valuesOf(state, state.chosen);
  for (let turn = 0; turn < WAYS.length; turn++) {
    const way = WAYS[(state.try - 1 + turn) % WAYS.length] as Way;
    const elements = left.map((id) => elementOf(kind, id));
    const back =
      way === "afresh"
        ? []
        : elements.map((one) =>
            backOf(
              kind,
              one,
              state.versions[one.id]?.[state.chosen[one.id] ?? 0]?.value ?? null,
              findings.get(one.id) ?? [],
            ),
          );
    const said = [kind.asks(left, way, best), ...back, formOf(elements, true)].join("\n\n");
    // No try repeats one before it.
    if (state.sent.includes(said)) continue;
    const waits: readonly Message[] = [
      { id: `try-${state.try + 1}`, purpose: "again", try: state.try + 1, way, told: kind.told, said, elements: left },
    ];
    return { ...state, try: state.try + 1, asked: left, waits, sent: [...state.sent, said] };
  }
  return end("nothing_new_to_ask");
}

function lookMessage(state: State, looks: readonly Looking[], n: number): Message {
  const isOne = looks.length === 1;
  const each = looks.map(
    ({ look }, at) =>
      `${isOne ? "" : `${at + 1}.\n`}${LOOK}\nThe sentence: ${inLine(look.sentence)}\nIts sources:\n${look.sources.map(({ at: number, text }) => `${number} ${inLine(text)}`).join("\n")}`,
  );
  const choices = Object.keys(CHOICES)
    .map((said) => `"${said}"`)
    .join(", ");
  const form = `{"choice": one of ${choices}, "words": the words of the sentence that are at fault, or ""}`;
  const last = state.rounds.length + 1;
  return {
    ...{
      id: `look-${last}-${n + 1}`,
      purpose: "look",
      try: state.try,
      way: (state.waits[0]?.way ?? "first") as Way,
      told: "",
    },
    said: `${each.join("\n\n")}\n\n${isOne ? `${JSON_ALONE.replace(", with", ":")} ${form}` : `${JSON_ALONE} one field for each of the numbers ${looks.map((_, at) => `"${at + 1}"`).join(", ")}: ${form}`}`,
    elements: looks.map(({ id }) => id),
  };
}
const keyOf = ({ sentence, sources }: Look): string =>
  JSON.stringify([sentence, sources.map(({ at, text }) => [at, text])]);

/** With the versions just read: what a second look has to judge of them, where code found no flaw. */
function lookAt(kind: Kind, state: State, limits: Limits): State {
  const candidate = withNew(state);
  const [values, findings] = [valuesOf(state, candidate), findingsOf(kind, state, candidate)];
  const wanted = new Map<string, Looking>();
  for (const id of state.asked) {
    const value = values.get(id);
    if (value === undefined || findings.get(id)?.some((one) => isFlaw(one) || one.code === "says_it_directly"))
      continue;
    for (const look of kind.looks(id, value, values)) {
      const key = keyOf(look);
      if (state.seen[key] === undefined) wanted.set(key, wanted.get(key) ?? { key, id, look });
    }
  }
  const all = [...wanted.values()];
  if (all.length === 0) return choose(kind, state, limits);
  const looking = Array.from({ length: Math.ceil(all.length / limits.looks) }, (_, n) =>
    all.slice(n * limits.looks, (n + 1) * limits.looks),
  );
  return { ...state, looking, waits: looking.map((looks, n) => lookMessage(state, looks, n)) };
}
const withNew = (state: State): State["chosen"] => ({
  ...state.chosen,
  ...Object.fromEntries(state.asked.map((id) => [id, (state.versions[id]?.length ?? 1) - 1])),
});

/** Gives the new versions what the looks found, and keeps the best of each element. Elements whose answers don't agree with
 *  each other are taken together, so that a change of both isn't refused for the one that comes first. */
function choose(kind: Kind, state: State, limits: Limits): State {
  const candidate = withNew(state);
  const values = valuesOf(state, candidate);
  const versions = { ...state.versions };
  for (const id of state.asked) {
    const value = values.get(id);
    const own = versions[id] ?? [];
    const last = own.at(-1) as Version;
    if (value === undefined) continue;
    const seen = kind.looks(id, value, values).map((look) => state.seen[keyOf(look)]);
    if (seen.length === 0 || seen.some((one) => one === undefined || one === "unread")) continue;
    versions[id] = [...own.slice(0, -1), { ...last, looked: kind.doubts(id, value, seen as Seen[]) }];
  }
  const next: State = { ...state, versions, looking: [], waits: [] };
  const isFirst = state.rounds.length === 0;
  let chosen = isFirst ? candidate : state.chosen;
  const better: string[] = isFirst ? [...state.asked] : [];
  if (!isFirst) {
    const [before, after] = [findingsOf(kind, next, chosen), findingsOf(kind, next, candidate)];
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
        const own = findingsOf(kind, next, one);
        return weightOf(together.flatMap((id) => own.get(id) ?? []));
      };
      if (isBetter(weigh(tried), weigh(chosen))) {
        chosen = tried;
        better.push(...together);
      }
    }
  }
  const codes = findingsOf(kind, next, chosen);
  const round: Round = {
    ...{
      try: state.try,
      way: state.versions[state.asked[0] ?? ""]?.at(-1)?.way ?? "first",
      asked: state.asked,
      better,
    },
    chosen: Object.fromEntries(
      Object.entries(chosen).map(([id, version]) => [
        id,
        { version, codes: (codes.get(id) ?? []).map(({ code }) => code) },
      ]),
    ),
  };
  return askAgain(
    kind,
    { ...next, chosen, rounds: [...state.rounds, round], idle: better.length > 0 ? 0 : state.idle + 1 },
    limits,
  );
}

/** What to ask now, all of it at once; or nothing, where it is done (`outcomeOf`). */
export function next(kind: Kind, state: State): { readonly state: State; readonly ask: readonly Message[] } {
  if (state.try > 0) return { state, ask: state.waits };
  const said = [kind.asks(null, "told", new Map()), formOf(kind.elements, false)].join("\n\n");
  const ids = kind.elements.map(({ id }) => id);
  const waits: readonly Message[] = [
    { id: "try-1", purpose: "first", try: 1, way: "first", told: kind.told, said, elements: ids },
  ];
  return { state: { ...state, try: 1, asked: ids, waits, sent: [said] }, ask: waits };
}

const LOOK_SHAPE: Shape = {
  is: "parts",
  parts: {
    choice: {
      is: "choice",
      of: Object.keys(CHOICES),
      also: {
        "it goes beyond them": "the sentence goes beyond them",
        "goes beyond them": "the sentence goes beyond them",
        "goes beyond": "the sentence goes beyond them",
        "say it": "they say it",
        "say otherwise": "they say otherwise",
        "don't speak of it": "they don't speak of it",
        "they do not speak of it": "they don't speak of it",
      },
    },
    words: { is: "text" },
  },
};

/** Takes the replies to all that `next` asked, by the messages' ids. One that brought no words is given as "". */
export function take(kind: Kind, state: State, replies: ReadonlyMap<string, string>, limits: Limits): State {
  if (state.ended !== null || state.waits.length === 0) return state;
  if (state.looking.length > 0) {
    const seen: { [key: string]: Seen | "unread" } = { ...state.seen };
    const repairs: Repair[] = [...state.repairs];
    for (const [n, looks] of state.looking.entries()) {
      const read = readReply(
        replies.get(state.waits[n]?.id ?? "") ?? "",
        looks.map((_, at) => ({ id: String(at + 1), shape: LOOK_SHAPE })),
        false,
      );
      repairs.push(...read.repairs);
      for (const [at, { key }] of looks.entries()) {
        const { value, findings, repairs: own } = read.items.get(String(at + 1)) as ReadItem;
        repairs.push(...own);
        const { choice, words } = (value ?? {}) as { choice?: string; words?: string };
        const chosen = findings.length > 0 || choice === undefined ? undefined : CHOICES[choice];
        seen[key] = chosen === undefined ? "unread" : { choice: chosen, words: words ?? "" };
      }
    }
    return choose(kind, { ...state, seen, repairs }, limits);
  }
  const [message] = state.waits as readonly [Message];
  const read = readReply(
    replies.get(message.id) ?? "",
    message.elements.map((id) => elementOf(kind, id)),
    message.purpose === "again",
  );
  const versions = { ...state.versions };
  const repairs: Repair[] = [...state.repairs, ...read.repairs];
  for (const [id, { value, repairs: own, findings }] of read.items) {
    const mended = value === null || value === NOT_SETTLED ? undefined : kind.mend?.(id, value);
    const all = [...own, ...(mended?.repairs ?? [])];
    repairs.push(...all);
    versions[id] = [
      ...(versions[id] ?? []),
      { try: state.try, way: message.way, value: mended?.value ?? value, repairs: all, read: findings, looked: null },
    ];
  }
  return lookAt(kind, { ...state, versions, repairs }, limits);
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
      findings: [...(findings.get(id) ?? [])].sort((a, b) => orderOf(b) - orderOf(a)),
      chosen,
      versions,
    };
  });
  return {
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
