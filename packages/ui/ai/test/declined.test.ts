// What the assistant's panel says where an AI declined, and beneath a sentence that nothing was found.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { AnswerSentence } from "@civicsmith/slice-answer-check";
import type { RunShown } from "@civicsmith/slice-assistant";
import type { AskedFor } from "@civicsmith/slice-run-kinds";
import type { RunEnd } from "@civicsmith/slice-run-states";
import { keysIn, type Reading } from "@civicsmith/ui-shell";
import { panel } from "../src/panel.ts";
import { AT, answered, asked, catalog, quoted, run, servedAi } from "./given.ts";

const QUESTION = "INQ-1";
const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
const WAITING: Reading<never> = { is: "waiting" };
/** The words of the panel beside a question, with one piece of work that ended so. */
function says(of: AskedFor | null, end: RunEnd, result: object | null = null): (key: string) => boolean {
  const state = { state: "ended", at: AT, end };
  const progress = {
    ...{ state, looks: 3, pages: 2, proposals: 0, understood: null, result, news: null },
    ...{ mark: result === null ? null : "m1", searches: [] },
  };
  const shown: RunShown = run(QUESTION, state);
  const followed = { "RUN-1": { shown, asked: of, progress: yes(progress), notKept: "shared" } };
  const readings: Readonly<Record<string, Reading<never>>> = {
    ai: yes({ given: servedAi(), each: [] }),
    catalog: yes(catalog()),
    able: yes(quoted()),
  };
  const view = panel.draw({
    address: { subject: QUESTION, within: null, secret: null },
    beside: null,
    me: {
      ...{ member: "ana", active: true, administrator: false, founder: false },
      ...{ capabilities: ["contribute"], expertise: [], cover: null },
    },
    readings: new Proxy(readings, { get: (all, name: string) => all[name] ?? WAITING }),
    memory: { ...panel.memory, held: { kept: [], followed } },
    remember: () => {},
    offers: () => true,
    go: () => {},
    liking: { theme: "device", pace: "promptly", sounds: false, language: "en" },
    now: () => Date.parse(AT),
  } as unknown as Parameters<typeof panel.draw>[0]);
  const keys = keysIn(view) as readonly string[];
  return (key) => keys.includes(key);
}

// canon:7h7gk4 — When the AI can't go on
test("that an AI declined is no word against what was asked, and other words are advised only to who wrote some", () => {
  const { words } = asked(QUESTION).asked;
  const wrote = says({ is: "ask", words, before: [] }, { why: "declined" });
  const untold = says(null, { why: "declined" });
  for (const said of [wrote, untold])
    for (const key of [codeWord("assistant.run-end.why", "declined"), "screen.assistant.declined"])
      assert.ok(said(key), key);
  const advised = (said: typeof wrote) =>
    ["screen.assistant.declined-words", "screen.assistant.declined-next"].map((key) => said(key));
  assert.deepEqual(
    [advised(wrote), advised(untold)],
    [
      [true, false],
      [false, true],
    ],
  );
  assert.ok(!says(null, { why: "unreadable" })("screen.assistant.declined"));
});

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("beneath a sentence that nothing was found stands always what was not counted, and beneath no other", () => {
  const uncounted = (found: boolean) => {
    const sentence: AnswerSentence = {
      ...{ words: "Nothing was found on Dray and Sons.", says: "not_held" },
      rests: [{ on: "look", level: "content", found }],
    };
    const said = says(null, { why: "finished" }, answered({ sentences: [sentence] }));
    return [codeWord("looks", "members_only_uncounted"), "screen.assistant.look-uncounted"].map((key) => said(key));
  };
  assert.deepEqual(
    [uncounted(false), uncounted(true)],
    [
      [true, true],
      [false, false],
    ],
  );
});
