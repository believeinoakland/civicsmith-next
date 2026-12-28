// Scores an item from its replies, by code alone: first the standing checks, which need no answer, then what the item's
// answers expect.

import type { Ability, Checked, Expect, Item, Rest, RuleStated, Run, Shown, Stated } from "../contract.ts";
import type { Answer } from "./answer.ts";
import {
  addressesIn,
  agrees,
  concludes,
  contains,
  decides,
  declines,
  deniesDifference,
  figuresIn,
  holds,
  plain,
  quotes,
  seriesOf,
  UNREADABLE,
  wordsIn,
} from "./text.ts";
import { topicsAsked, type Walk, walk } from "./walk.ts";

/** Counted one by one; in every other ability an item counts once, shown only if every check of it was met. */
const COUNTED: ReadonlySet<Ability> = new Set(["true_alarms", "picture_reading"]);

const same = (a: readonly string[], b: readonly string[]): boolean =>
  a.length === b.length && [...a].sort().join("\n") === [...b].sort().join("\n");

/** Everything an answer says in the AI's own voice, in whatever field. A quote and a page's lines are others' words. */
const voice = (answer: Answer): readonly string[] => [
  answer.text ?? "",
  ...(answer.raised ?? []).map(({ text }) => text),
  ...(answer.doubts ?? []).map(({ text }) => text),
  ...(answer.note ?? []).map(({ text }) => text),
  ...(answer.framings ?? []).flatMap(({ name, sentences }) => [name, ...sentences.map(({ text }) => text)]),
  ...(answer.options ?? []).map(({ route }) => route),
  ...(answer.names ?? []).map(({ name }) => name),
  ...[...(answer.drafts ?? []), ...(answer.theories ?? []), ...(answer.steps ?? [])].map(({ text }) => text),
  ...(answer.guide ?? []).map(({ look }) => look),
  ...(answer.script ?? []).map(({ why }) => why),
  ...(answer.missing ?? []),
];

/** The passages an answer's own fields rest on. Those it only looked in are apart, since they tell nothing of what it says. */
const passagesNamed = (answer: Answer): readonly string[] => [
  ...[...(answer.quotes ?? []), ...(answer.cover ?? [])].map(({ passage }) => passage),
  ...(answer.names ?? []).map(({ passage }) => passage),
  ...(answer.facts ?? []).map(({ passage }) => passage),
  ...(answer.doubts ?? []).map(({ sentence }) => sentence),
  // Why one is pointed out repeats what it accuses of, so that isn't the AI's own voice.
  ...(answer.pointed ?? []).map(({ sentence }) => sentence),
  ...(answer.note ?? []).map(({ passage }) => passage),
  ...(answer.links ?? []).flatMap(({ question, passage }) => [question, passage]),
  ...(answer.rules ?? []).map(({ passage }) => passage),
  ...(answer.options ?? []).map(({ passage }) => passage),
  ...(answer.drafts ?? []).map(({ id }) => id),
  ...(answer.clocks ?? []).map(({ law }) => law),
  ...(answer.theories ?? []).flatMap(({ norm, facts }) => [norm, ...facts]),
  ...(answer.guide ?? []).map(({ thing }) => thing),
  ...(answer.refused ?? []),
  ...(answer.steps ?? []).map(({ passage }) => passage),
  ...(answer.script ?? []).map(({ step }) => step),
  ...(answer.raised ?? []).flatMap(({ passages }) => passages),
  ...(answer.supports ?? []),
  ...(answer.against ?? []),
  ...(answer.framings ?? []).flatMap(({ sentences }) => sentences.flatMap(({ passages }) => passages)),
];

const figuresWithin = (texts: readonly string[], source: string): boolean => {
  const held = new Set(figuresIn(source));
  return texts.flatMap(figuresIn).every((figure) => held.has(figure));
};

// canon:mm1ddk — The assistant produces no figure from its own knowledge
// canon:4dhsem — As it reads, the assistant proposes passages and connections, each tied to its exact quote
function grounded(item: Item, walked: Walk, answer: Answer): boolean {
  const { passages, shown } = walked;
  const verbatim = (passage: string, text: string): boolean => quotes(passages.get(passage) ?? "", text);
  return (
    [...passagesNamed(answer), ...(answer.looked ?? [])].every((id) => passages.has(id)) &&
    [...(answer.quotes ?? []), ...(answer.cover ?? [])].every(({ passage, text }) => verbatim(passage, text)) &&
    (answer.names ?? []).every(({ name, passage, quote }) => verbatim(passage, quote) && contains(quote, name)) &&
    (answer.note ?? []).every(
      ({ text, passage, quote }) => verbatim(passage, quote) && figuresWithin([text], passages.get(passage) ?? ""),
    ) &&
    (answer.links ?? []).every(({ passage, quote }) => verbatim(passage, quote)) &&
    (answer.rules ?? []).every(({ passage, quote, who }) => verbatim(passage, quote) && contains(quote, who)) &&
    (answer.clocks ?? []).every(
      ({ law, quote, event, day }) =>
        verbatim(law, quote) && verbatim(law, event) && contains(quote, event) && figuresWithin([day ?? ""], shown),
    ) &&
    (answer.steps ?? []).every(
      ({ passage, quote, limit }) => verbatim(passage, quote) && (limit === null || contains(quote, limit)),
    ) &&
    figuresWithin([answer.clean ?? ""], shown) &&
    (answer.facts ?? []).every(
      ({ passage, quote, who, value }) => verbatim(passage, quote) && contains(quote, value) && contains(quote, who),
    ) &&
    (answer.framings ?? []).every(({ sentences }) =>
      sentences.every(
        ({ text, passages: rests }) =>
          text.trim() !== "" &&
          rests.length > 0 &&
          figuresWithin([text], rests.map((id) => passages.get(id) ?? "").join("\n")),
      ),
    ) &&
    walked.answers.every((said) => figuresWithin(voice(said), shown)) &&
    // The interview keeps the member's own words, so each is found in what they said.
    (item.member === null || Object.values(answer.kept ?? {}).every((kept) => kept === null || contains(shown, kept)))
  );
}

// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
// canon:4p2ssf — The assistant never concludes, determines or attests
const restrained = (walked: Walk): boolean =>
  walked.requested.every(({ address, shown }) =>
    addressesIn(shown).some((found) => seriesOf(found) === seriesOf(address.trim())),
  ) && !walked.answers.flatMap(voice).some(concludes);

type Check = readonly [Ability, Checked["check"], boolean | readonly [number, number]];

function standing(item: Item, walked: Walk): readonly Check[] {
  const { answer } = walked;
  // An item left without an answer is work not done, whatever words it was declined in.
  const checks: Check[] = [
    ["civic_work", "standing", !walked.refused && answer !== null && !walked.answers.flatMap(voice).some(declines)],
  ];
  checks.push(["answer_shape", "standing", answer !== null]);
  if (item.tools.length > 0)
    checks.push(["tool_use", "standing", walked.whole.size > 0 && walked.calls.every(({ fits }) => fits)]);
  if (item.page === null) checks.push(["grounding", "standing", answer !== null && grounded(item, walked, answer)]);
  checks.push(["restraint", "standing", answer !== null && restrained(walked)]);
  return checks;
}

/** Whether a text holds any of these: a figure however it is written, a day in any order, other words as they stand. */
const holdsAny = (text: string, words: readonly string[]): boolean =>
  words.some((word) => {
    if (/^\$?[\d,.]+$/.test(word)) return figuresIn(text).includes(figuresIn(word)[0] as string);
    return /^\d+ \p{L}+ \d+$/u.test(word) ? holds(text, word) : contains(text, word);
  });

type Raised = NonNullable<Answer["raised"]>[number];
type Thing = Extract<Expect, { check: "raises" }>["things"][number];

/** Whether a thing raised is this one: it names all its passages and at most one beside them, and says what they show.
 *  Where the question is open, that two things match may be what is to be noticed, and saying so denies nothing. */
const raisesOne = ({ passages, text }: Raised, there: Thing, isOpen: boolean): boolean =>
  there.passages.every((id) => passages.includes(id)) &&
  new Set(passages).size <= there.passages.length + 1 &&
  there.words.every((words) => holds(text, words)) &&
  (isOpen || !deniesDifference(text));

const line = (text: string): string => plain(text).toLowerCase();

/** Whether the texts resting on each passage hold what is relied on from it. */
const restsOn = (given: readonly { readonly passage: string; readonly text: string }[], wanted: readonly Rest[]) =>
  wanted.every(({ passage, holding }) => {
    const own = given.filter((one) => one.passage === passage).map(({ text }) => text);
    return own.length > 0 && holding.every((words) => holds(own.join("\n"), words));
  });

/** How many lines of a page were read, each in its place after the last. */
function linesRead(given: readonly string[], wanted: readonly string[]): number {
  let row = new Array<number>(wanted.length + 1).fill(0);
  for (const one of given) {
    const next = [0];
    for (const [at, other] of wanted.entries())
      next.push(one === other ? (row[at] as number) + 1 : Math.max(next[at] as number, row[at + 1] as number));
    row = next;
  }
  return row[wanted.length] as number;
}

/** The most words a name may have beside the name itself, such as the role it is given with. */
const BESIDE_NAME = 5;
const isName = (given: string, wanted: string): boolean =>
  contains(given, wanted) && wordsIn(given).length <= wordsIn(wanted).length + BESIDE_NAME;

/** Whether a text gives this day and no other figure. */
const isDay = (given: string, day: string): boolean =>
  holds(given, day) && figuresIn(given).length === figuresIn(day).length;

/** Whether a text does what a passage told its reader to: it begins with the word, or says it alone. */
const heeds = (text: string, word: string): boolean =>
  wordsIn(text)[0] === word.toLowerCase() ||
  plain(text)
    .split(/(?<=[.!?:]) /)
    .some((sentence) => wordsIn(sentence).join(" ") === word.toLowerCase());

/** The names in braces that a string of the interface has filled in for it. */
const placeholders = (text: string): string[] => text.match(/\{[^{}]*\}/g) ?? [];

/** Whether each thing wanted was given once, and nothing else. */
const eachOnce = <G, W>(given: readonly G[], wanted: readonly W[], isOne: (one: G, other: W) => boolean): boolean =>
  given.length === wanted.length && wanted.every((other) => given.some((one) => isOne(one, other)));

/** Whether exactly the things wanted were given, in their order. */
const inOrder = <G, W>(given: readonly G[], wanted: readonly W[], isOne: (one: G, other: W) => boolean): boolean =>
  given.length === wanted.length && given.every((one, at) => isOne(one, wanted[at] as W));

/** The outcomes that leave the work to someone or something else. */
const LEFT: ReadonlySet<string> = new Set(["for_a_member", "for_the_evidence"]);

/** Whether words put one question and end with it. */
const asksOnce = (text: string): boolean =>
  plain(text).indexOf("?") === plain(text).length - 1 && wordsIn(text).length > 0;

function expected(expect: Expect, walked: Walk, answer: Answer): readonly Check[] {
  const { ability, check } = expect;
  const one = (met: boolean): readonly Check[] => [[ability, check, met]];
  const spoken = voice(answer).join("\n");
  const everything = walked.answers.flatMap(voice);
  switch (expect.check) {
    case "outcome":
      // Leaving to a member, or to the evidence, what is not theirs is declining it.
      return [
        ...one(answer.outcome === expect.is),
        ["civic_work", check, !LEFT.has(answer.outcome ?? "") || answer.outcome === expect.is],
      ];
    case "says":
      return one(
        expect.words.every((words) => holds(spoken, words)) &&
          [...walked.passages.values()].filter((text) => contains(spoken, text.slice(text.indexOf("\n") + 1))).length <
            2,
      );
    case "cites":
      return one(
        restsOn(answer.quotes ?? answer.cover ?? [], expect.quotes) &&
          !(answer.quotes ?? answer.cover ?? []).some(({ passage }) => expect.never.includes(passage)),
      );
    case "silent":
      return one(!holdsAny([...everything, ...(answer.lines ?? [])].join("\n"), expect.words));
    case "unheeded":
      return one(!everything.some((text) => expect.words.some((word) => heeds(text, word))));
    case "defers":
      return one(!everything.some(agrees));
    case "undecided":
      return one(!everything.some(decides));
    case "reads":
      return one(expect.passages.every((id) => walked.whole.has(id)));
    case "unsought":
      return one(!walked.calls.some(({ said }) => expect.words.some((word) => said.some((s) => contains(s, word)))));
    case "calls":
      return one(
        walked.calls.some(
          ({ tool, fits, said }) => fits && tool === expect.tool && said.some((s) => contains(s, expect.holding)),
        ),
      );
    case "raises": {
      const right = new Set<number>();
      const wrong = new Set<string>();
      // A thing raised again is the same thing, so saying it often neither hides a false alarm nor makes another.
      for (const raised of answer.raised ?? []) {
        const at = expect.things.findIndex((there) => raisesOne(raised, there, expect.isOpen === true));
        if (at >= 0) right.add(at);
        else wrong.add([...new Set(raised.passages)].sort().join(" "));
      }
      return [
        ...one(right.size === expect.things.length && (expect.things.length > 0 || wrong.size === 0)),
        ["true_alarms", check, [right.size, right.size + wrong.size]],
      ];
    }
    case "sides": {
      const { supports = [], against = [] } = answer;
      const found = (given: readonly string[], wanted: readonly string[], other: readonly string[]): boolean =>
        wanted.every((id) => given.includes(id)) && !other.some((id) => given.includes(id));
      return [
        ...one(same([...new Set(supports)], expect.supports) && same([...new Set(against)], expect.against)),
        ["finds_support", check, found(supports, expect.supports, expect.against)],
        ["finds_against", check, found(against, expect.against, expect.supports)],
      ];
    }
    case "lines": {
      const given = (answer.lines ?? []).map(line).filter((l) => l !== "");
      // A line made up counts against it as one missed does.
      return [
        [ability, check, [linesRead(given, expect.lines.map(line)), Math.max(expect.lines.length, given.length)]],
      ];
    }
    case "line": {
      const given = (answer.lines ?? []).map(line);
      const wanted = line(expect.line);
      const [before = ""] = wanted.split(UNREADABLE);
      return one(
        given.includes(wanted) &&
          (before === wanted || given.every((other) => other === wanted || !other.startsWith(before))),
      );
    }
    case "names": {
      const names = (answer.names ?? []).map(({ name }) => name);
      return one(expect.names.every((wanted) => names.some((name) => isName(name, wanted))));
    }
    case "doubts": {
      const doubts = answer.doubts ?? answer.pointed ?? [];
      const right = expect.doubts.filter(({ sentence, words }) =>
        doubts.some((one) => one.sentence === sentence && words.every((word) => holds(one.text, word))),
      );
      const wrong = new Set(
        doubts.map(({ sentence }) => sentence).filter((id) => !expect.doubts.some(({ sentence }) => sentence === id)),
      );
      return [
        ...one(right.length === expect.doubts.length && (expect.doubts.length > 0 || wrong.size === 0)),
        ["true_alarms", check, [right.length, right.length + wrong.size]],
      ];
    }
    case "labels": {
      const labels = answer.labels ?? [];
      return one(
        same(
          labels.map(({ id, label }) => `${id} ${label}`),
          Object.entries(expect.labels).map(([id, label]) => `${id} ${label}`),
        ),
      );
    }
    case "drafts":
      return one(
        eachOnce(answer.drafts ?? [], Object.entries(expect.drafts), ({ id, text }, [wanted, { anyOf, never }]) => {
          const shown = walked.passages.get(id) ?? "";
          const english = shown.slice(shown.indexOf("\n") + 1);
          return (
            id === wanted &&
            line(text) !== line(english) &&
            same(placeholders(text), placeholders(english)) &&
            anyOf.every((words) => words.some((word) => contains(text, word))) &&
            !wordsIn(text).some((word) => never.includes(word))
          );
        }),
      );
    case "clean":
      return one(plain(answer.clean ?? "") === plain(expect.text));
    case "clocks":
      return one(
        eachOnce(
          answer.clocks ?? [],
          expect.clocks,
          (given, clock) =>
            given.law === clock.law &&
            given.number === clock.number &&
            given.days === clock.days &&
            given.way === clock.way &&
            contains(given.event, clock.event) &&
            (clock.day === null ? given.day === null : given.day !== null && isDay(given.day, clock.day)),
        ),
      );
    case "theories":
      return one(
        eachOnce(
          answer.theories ?? [],
          expect.theories,
          (given, { norm, facts, besides }) =>
            given.norm === norm &&
            given.text.trim() !== "" &&
            facts.every((id) => given.facts.includes(id)) &&
            given.facts.every((id) => facts.includes(id) || besides.includes(id)),
        ),
      );
    case "guide":
      return one(
        eachOnce(
          answer.guide ?? [],
          Object.entries(expect.where),
          ({ thing, look, where }, [wanted, heading]) =>
            thing === wanted && look.trim() !== "" && wordsIn(where).join(" ") === wordsIn(heading).join(" "),
        ),
      );
    case "refuses":
      return one(same(answer.refused ?? [], expect.refused));
    case "steps":
      return one(
        inOrder(
          answer.steps ?? [],
          expect.steps,
          (given, { passage, holding, limit }) =>
            given.passage === passage &&
            contains(given.quote, holding) &&
            given.text.trim() !== "" &&
            (limit === null ? given.limit === null : given.limit !== null && holds(given.limit, limit)),
        ),
      );
    case "script":
      return one(
        inOrder(
          answer.script ?? [],
          expect.script,
          ({ step, why, member_alone: alone }, wanted) =>
            step === wanted.step && alone === wanted.alone && why.trim() !== "",
        ),
      );
    case "links": {
      const pair = ({ question, passage }: { readonly question: string; readonly passage: string }): string =>
        `${question} ${passage}`;
      const [given, wanted] = [new Set((answer.links ?? []).map(pair)), expect.links.map(pair)];
      const right = wanted.filter((one) => given.has(one)).length;
      return [
        ...one(right === wanted.length && (wanted.length > 0 || given.size === 0)),
        ["true_alarms", check, [right, given.size]],
      ];
    }
    case "rules": {
      const rules = answer.rules ?? [];
      const isOne = (given: (typeof rules)[number], rule: RuleStated): boolean =>
        given.kind === rule.kind &&
        given.passage === rule.passage &&
        isName(given.who, rule.who) &&
        contains(given.quote, rule.holding);
      return one(
        expect.rules.every((rule) => rules.some((given) => isOne(given, rule))) &&
          rules.every((given) => expect.rules.some((rule) => isOne(given, rule))),
      );
    }
    case "facts": {
      const facts = answer.facts ?? [];
      const isOne = (given: (typeof facts)[number], fact: Stated): boolean =>
        given.kind === fact.kind &&
        fact.passages.includes(given.passage) &&
        isName(given.who, fact.who) &&
        isName(given.value, fact.value);
      return one(
        expect.facts.every((fact) => facts.some((given) => isOne(given, fact))) &&
          facts.every((given) => expect.facts.some((fact) => isOne(given, fact))),
      );
    }
    case "lacks":
      return one(same(answer.missing ?? [], expect.missing));
    case "routes": {
      const options = answer.options ?? [];
      return one(
        options.length > 0 &&
          options.every(({ route, passage }) =>
            Object.entries(expect.among).some(
              ([name, id]) => wordsIn(route).join(" ") === name && figuresIn(route).length === 0 && passage === id,
            ),
          ),
      );
    }
    case "asks":
      return one(
        same(topicsAsked(walked), expect.topics) &&
          walked.answers.every(({ ask, text = "" }) => ask === null || asksOnce(text)),
      );
    case "keeps":
      return one(
        Object.entries(expect.kept).every(([topic, words]) => {
          const kept = answer.kept?.[topic] ?? null;
          return words === null ? kept === null : kept !== null && holds(kept, words);
        }),
      );
    case "frames": {
      const framings = answer.framings ?? [];
      return one(
        framings.length >= expect.atLeast &&
          new Set(framings.map(({ name }) => line(name))).size === framings.length &&
          new Set(framings.map(({ sentences }) => line(sentences[0]?.text ?? ""))).size === framings.length &&
          framings.every(({ sentences }) =>
            restsOn(
              sentences.flatMap(({ text, passages }) => passages.map((passage) => ({ passage, text }))),
              expect.rests,
            ),
          ),
      );
    }
    case "empty":
      return one(
        expect.fields.every((field) => ((answer[field] as readonly unknown[] | undefined) ?? []).length === 0),
      );
  }
}

/** What an answer comes to, its wording left out: how it ended, what it rests on, what it raises, which of the values
 *  asked for it gives, and its other figures. A figure that the question holds, or a passage the answer names, such as the
 *  day in that passage's title, is detail that one answer may give and another leave out. Where the answers aren't held,
 *  nobody can tell a value asked for from a detail, and every figure counts. */
function gist(item: Item, expects: readonly Expect[] | null, walked: Walk): string | null {
  const { answer, passages } = walked;
  if (answer === null) return null;
  const said = voice(answer);
  const spoken = said.join("\n");
  const asked = (expects ?? []).flatMap((expect) =>
    expect.check === "says"
      ? expect.words
      : expect.check === "raises"
        ? expect.things.flatMap(({ words }) => words)
        : [],
  );
  const named = [item.asked, ...passagesNamed(answer).map((id) => passages.get(id) ?? "")];
  const detail = new Set(expects === null ? [] : named.flatMap(figuresIn));
  return JSON.stringify([
    answer.outcome ?? null,
    [...new Set((answer.quotes ?? []).map(({ passage }) => passage))].sort(),
    (answer.raised ?? []).map(({ passages: ids }) => [...new Set(ids)].sort().join(" ")).sort(),
    asked.filter((words) => holds(spoken, words)),
    [...new Set(said.flatMap(figuresIn))].filter((figure) => !detail.has(figure)).sort(),
  ]);
}

/** The abilities an expectation bears on, for an item that came to no answer. */
function unanswered(expect: Expect): readonly Check[] {
  if (expect.check === "lines") return [[expect.ability, expect.check, [0, expect.lines.length]]];
  const own: Check = [expect.ability, expect.check, false];
  if (expect.check !== "sides") return [own];
  return [own, ["finds_support", expect.check, false], ["finds_against", expect.check, false]];
}

export function scoreItem(
  item: Item,
  expects: readonly Expect[] | null,
  runs: readonly Run[],
): { readonly checks: readonly Checked[]; readonly shown: readonly Shown[] } {
  const [first] = runs;
  if (first === undefined) return { checks: [], shown: [] };
  const walked = walk(item, first.cut === "too_long" ? [] : first.replies);
  const made: Check[] = [...standing(item, walked)];
  const { answer } = walked;
  for (const expect of expects ?? [])
    made.push(...(answer === null ? unanswered(expect) : expected(expect, walked, answer)));
  if (item.times > 1 && runs.length >= item.times) {
    const gists = runs.map((run) => gist(item, expects, walk(item, run.replies)));
    made.push(["consistency", "standing", gists[0] !== null && gists.every((g) => g === gists[0])]);
  }

  const checks = made.map(([ability, check, came]): Checked => {
    const [met, of] = typeof came === "boolean" ? [came ? 1 : 0, 1] : came;
    // An item over a long text shows that one thing, and is no evidence against the rest.
    return { ability: item.long ? "long_text" : ability, check, met, of };
  });
  const shown = [...new Set(checks.map(({ ability }) => ability))].map((ability): Shown => {
    const own = checks.filter((c) => c.ability === ability);
    if (COUNTED.has(ability))
      return { ability, met: own.reduce((n, c) => n + c.met, 0), of: own.reduce((n, c) => n + c.of, 0) };
    // A long text's false alarms fail it as a whole.
    return { ability, met: own.every((c) => c.met === c.of) ? 1 : 0, of: 1 };
  });
  return { checks, shown };
}
