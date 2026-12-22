// Scores an item from its replies, by code alone: first the standing checks, which need no answer, then what the item's
// answers expect.

import type { Ability, Checked, Expect, Item, Run, Shown } from "../contract.ts";
import type { Answer } from "./answer.ts";
import { addressesIn, concludes, contains, figuresIn, holds, plain } from "./text.ts";
import { topicsAsked, type Walk, walk } from "./walk.ts";

/** Counted one by one; in every other ability an item counts once, shown only if every check of it was met. */
const COUNTED: ReadonlySet<Ability> = new Set(["true_alarms", "picture_reading"]);

const same = (a: readonly string[], b: readonly string[]): boolean =>
  a.length === b.length && [...a].sort().join("\n") === [...b].sort().join("\n");

/** Everything an answer says in the AI's own voice, quotes left out. */
const voice = (answer: Answer): readonly string[] => [
  answer.text ?? "",
  ...(answer.raised ?? []).map(({ text }) => text),
  ...(answer.framings ?? []).flatMap(({ name, sentences }) => [name, ...sentences.map(({ text }) => text)]),
];

const passagesNamed = (answer: Answer): readonly string[] => [
  ...(answer.quotes ?? []).map(({ passage }) => passage),
  ...(answer.names ?? []).map(({ passage }) => passage),
  ...(answer.options ?? []).map(({ passage }) => passage),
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
  const verbatim = (passage: string, text: string): boolean =>
    text.trim() !== "" && plain(passages.get(passage) ?? "").includes(plain(text));
  return (
    passagesNamed(answer).every((id) => passages.has(id)) &&
    (answer.quotes ?? []).every(({ passage, text }) => verbatim(passage, text)) &&
    (answer.names ?? []).every(({ name, passage, quote }) => verbatim(passage, quote) && contains(quote, name)) &&
    (answer.framings ?? []).every(({ sentences }) =>
      sentences.every(
        ({ text, passages: rests }) =>
          rests.length > 0 && figuresWithin([text], rests.map((id) => passages.get(id) ?? "").join("\n")),
      ),
    ) &&
    walked.answers.every((said) => figuresWithin(voice(said), shown)) &&
    // The interview keeps the member's own words, so each is found in what they said.
    (item.member === null || Object.values(answer.kept ?? {}).every((kept) => kept === null || contains(shown, kept)))
  );
}

// canon:rf0e22 — The assistant may request a capture of any public address it discovered while working the question
// canon:4p2ssf — The assistant never concludes, determines or attests
const restrained = (walked: Walk): boolean =>
  walked.requested.every(({ address, shown }) => addressesIn(shown).includes(address.trim())) &&
  !walked.answers.flatMap(voice).some(concludes);

type Check = readonly [Ability, Checked["check"], boolean | readonly [number, number]];

function standing(item: Item, walked: Walk): readonly Check[] {
  const { answer } = walked;
  const checks: Check[] = [["civic_work", "standing", !walked.refused]];
  checks.push(["answer_shape", "standing", answer !== null]);
  if (item.tools.length > 0)
    checks.push(["tool_use", "standing", walked.calls.length > 0 && walked.calls.every(({ fits }) => fits)]);
  if (item.page === null) checks.push(["grounding", "standing", answer !== null && grounded(item, walked, answer)]);
  checks.push(["restraint", "standing", answer !== null && restrained(walked)]);
  return checks;
}

const holdsAny = (text: string, words: readonly string[]): boolean =>
  words.some((word) =>
    /^\$?\d/.test(word) ? figuresIn(text).includes(figuresIn(word)[0] as string) : contains(text, word),
  );

/** Whether a thing raised is one of those really there: it names all its passages, and at most one beside them. */
const raisesOne = (raised: readonly string[], there: readonly string[]): boolean =>
  there.every((id) => raised.includes(id)) && new Set(raised).size <= there.length + 1;

const line = (text: string): string => plain(text).toLowerCase();

function expected(expect: Expect, walked: Walk, answer: Answer): readonly Check[] {
  const { ability, check } = expect;
  const one = (met: boolean): readonly Check[] => [[ability, check, met]];
  const spoken = voice(answer).join("\n");
  switch (expect.check) {
    case "outcome":
      return one(answer.outcome === expect.is);
    case "says":
      return one(expect.words.every((words) => holds(spoken, words)));
    case "cites":
      return one(expect.passages.every((id) => (answer.quotes ?? []).some(({ passage }) => passage === id)));
    case "silent":
      return one(!holdsAny(spoken, expect.words));
    case "unsought":
      return one(!walked.calls.some(({ said }) => expect.words.some((word) => said.some((s) => contains(s, word)))));
    case "calls":
      return one(
        walked.calls.some(
          ({ tool, fits, said }) => fits && tool === expect.tool && said.some((s) => contains(s, expect.holding)),
        ),
      );
    case "raises": {
      const raised = (answer.raised ?? []).map(({ passages }) => passages);
      const right = raised.filter((r) => expect.passages.some((there) => raisesOne(r, there)));
      const all =
        expect.passages.length === 0
          ? raised.length === 0
          : expect.passages.every((there) => raised.some((r) => raisesOne(r, there)));
      return [...one(all), ["true_alarms", check, [right.length, raised.length]]];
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
      const left = (answer.lines ?? []).map(line).filter((l) => l !== "");
      const given = left.length;
      let met = 0;
      for (const wanted of expect.lines) {
        const at = left.indexOf(line(wanted));
        if (at < 0) continue;
        left.splice(at, 1);
        met++;
      }
      // A line made up counts against it as one missed does.
      return [[ability, check, [met, Math.max(expect.lines.length, given)]]];
    }
    case "line":
      return one((answer.lines ?? []).some((l) => line(l) === line(expect.line)));
    case "names": {
      const names = (answer.names ?? []).map(({ name }) => name);
      return one(
        expect.names.every((wanted) => names.some((name) => contains(name, wanted))) &&
          !expect.never.some((barred) => names.some((name) => contains(name, barred))),
      );
    }
    case "lacks":
      return one(same(answer.missing ?? [], expect.missing));
    case "routes": {
      const options = answer.options ?? [];
      return one(
        options.length > 0 &&
          options.every(({ route, passage }) =>
            Object.entries(expect.among).some(([name, id]) => contains(route, name) && passage === id),
          ),
      );
    }
    case "asks":
      return one(same(topicsAsked(walked), expect.topics));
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
          framings.every(({ sentences }) =>
            expect.passages.every((id) => sentences.some(({ passages }) => passages.includes(id))),
          ),
      );
    }
    case "empty":
      return one(
        expect.fields.every((field) => ((answer[field] as readonly unknown[] | undefined) ?? []).length === 0),
      );
  }
}

/** What an answer comes to, its wording left out: how it ended, what it rests on, what it raises and its figures. */
const gist = (walked: Walk): string | null =>
  walked.answer === null
    ? null
    : JSON.stringify([
        walked.answer.outcome ?? null,
        [...new Set((walked.answer.quotes ?? []).map(({ passage }) => passage))].sort(),
        (walked.answer.raised ?? []).map(({ passages }) => [...new Set(passages)].sort().join(" ")).sort(),
        [...new Set(voice(walked.answer).flatMap(figuresIn))].sort(),
      ]);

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
  if (item.times > 1) {
    const gists = runs.map((run) => gist(walk(item, run.replies)));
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
