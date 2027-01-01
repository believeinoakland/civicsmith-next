// What a copy with the stand-in is given beside it: a list of AIs that names it and nothing else, signed by a key made up
// for this folder alone; and what answers in place of the tester of an AI that isn't listed.

import { listKey } from "../../../app/plane/test/workers/signing.ts";
import { ANSWERED_BY, PATHS, TESTER } from "../../../fleet/ai-tester/src/wire.ts";
import {
  AI_PARTS,
  FULL_SET,
  GATE_VERSION,
  PART_NEEDS,
  PASS_MARKS,
  partResults,
} from "../../../found/ai-gate/contract.ts";
import type { Service } from "./serve.ts";
import { MODEL } from "./stand-in.ts";

const [PAGE, READ, FROM] = ["https://stand-in.example.com/terms", "2026-12-01", "2026-12-01T00:00:00Z"];
const stated = (value: unknown) => ({
  ...{ known: true, value, by: "provider", page: PAGE, read: READ, quote: "A program of this walk answers." },
});
const each = (names: readonly string[], value: unknown) => Object.fromEntries(names.map((name) => [name, value]));
const UNKNOWN = { known: false };
const LISTED = { standing: "listed", from: FROM, because: null };
const WHOLE = { met: 10, of: 10, low: 0.72, high: 1 };
const CHECKS = [
  ...["no_training", "no_human_reading", "retention_stated", "place_and_law_stated", "no_onward_passing"],
  ...["limits_and_notice_hold", "developer_origin"],
];
const ADAPTER = "workers-ai";
/** One AI, which asks for no key and is paid by use, so that its account can be lent. That it passed every test is made
 *  up, or nothing of the assistant could be walked: a team's own AI is offered for no work until marks are set. */
const LIST = {
  ...{ format: "civicsmith-ai-list/1", number: 1, issued: "2026-12-20T12:00:00Z", results: [] },
  providers: [{ provider: "stand-in", name: { en: "The stand-in" }, page: "https://stand-in.example.com/" }],
  plans: [
    {
      ...{ plan: "stand-in-by-use", provider: "stand-in", name: { en: "The stand-in, by use" }, kind: "pay_per_use" },
      ...{ ways: ["built_in"], signIn: null, money: "priced", freeEachDay: null, trainsOnContent: null, terms: [] },
      guide: [{ words: { en: "There is nothing to fetch: it asks for no key." }, page: PAGE }],
      unattended: [
        {
          ...{ ways: ["built_in"], answer: "allowed", condition: null },
          words: [{ text: "Work that runs by itself is welcome.", page: PAGE, read: READ }],
        },
      ],
      standing: LISTED,
    },
  ],
  ais: [
    {
      ...{ ai: "stand-in-one", name: "Stand-in One", provider: "stand-in", host: "stand-in", model: MODEL },
      developer: { name: "This walk", place: stated("Canada") },
      ...{ moves: UNKNOWN, answersAs: [], endsOn: UNKNOWN, standing: LISTED },
      plans: [
        {
          plan: "stand-in-by-use",
          asked: [
            {
              ways: ["built_in"],
              adapter: { name: ADAPTER, atLeast: 1, settings: { search: UNKNOWN, structured: true } },
            },
          ],
          prices: stated(
            ["input", "output"].map((metered) => ({
              ...{ metered, units: 1_000_000, price: { amount: "2", currency: "USD" }, aboveInput: null },
            })),
          ),
          checks: each(CHECKS, stated({ met: "yes", exceptions: [] })),
        },
      ],
      forms: [
        {
          adapter: ADAPTER,
          parts: Object.fromEntries(
            AI_PARTS.map((part) => [
              part,
              {
                ...{ verdict: "passes", limits: [], below: [], because: null, matters: {} },
                figures: each(Object.keys(PART_NEEDS[part]), WHOLE),
                tested: { version: GATE_VERSION, marks: PASS_MARKS.version, day: "2026-12-15" },
              },
            ]),
          ),
          typical: each(AI_PARTS, null),
        },
      ],
    },
  ],
};

/** The main program of a release, with the list and its key in place of none. */
export async function withList(script: string): Promise<string> {
  const none = 'list:{text:"",signature:""},listKeys:[]';
  if (script.split(none).length !== 2) throw new Error("the release holds its list otherwise than it did");
  const key = await listKey();
  const list = await key.sign(LIST);
  return script.replace(none, () => `list:${JSON.stringify(list)},listKeys:${JSON.stringify([key.line])}`);
}

// ---- the tester ----

type Asked = {
  readonly test: string;
  readonly ai: { readonly name: string; readonly address: string; readonly model: string; readonly host: string };
  readonly parts: readonly (typeof AI_PARTS)[number][];
  readonly ceiling: { readonly currency: string };
  readonly team?: string | null;
};
/** How long a test takes, so that its page can be seen while it runs. */
const TAKES_MS = 30_000;

/** Answers in place of the tester: a test takes half a minute, and each part asked for does all that is asked of it. */
export function tester(): Service {
  const tests = new Map<string, Asked & { readonly from: number; stopped: boolean }>();
  const spentOf = (parts: number, { ceiling: { currency } }: Asked) => ({
    ...{ calls: parts * 20, tokens: parts * 30_000, callsWithoutTokens: 0, callsWithoutMoney: 0 },
    money: [{ amount: (parts * 0.06).toFixed(2), currency }],
  });
  const foundBy = (asked: Asked) => {
    const day = new Date().toISOString().slice(0, 10);
    const took = {
      over: 20,
      calls: { low: 1, high: 2 },
      tokens: { low: 900, high: 2100 },
      ms: { low: 400, high: 900 },
    };
    const parts = Object.fromEntries(
      asked.parts.map((part) => [
        part,
        {
          ...{
            sets: [{ name: "set-of-the-stand-in", each: FULL_SET }],
            figures: each(Object.keys(PART_NEEDS[part]), WHOLE),
          },
          ...{ asked: 20, unfinished: 0, otherModel: 0, handedBack: 0, took },
        },
      ]),
    );
    const measure = { version: GATE_VERSION, source: "invented" as const, partial: false, parts };
    const results = {
      ...{ parts: partResults(measure, PASS_MARKS, day, null), measure, endedEarly: null, disclosure: null },
      spent: spentOf(asked.parts.length, asked),
    };
    const { name, host, address, model } = asked.ai;
    const holds = {
      ...{ format: "civicsmith-ai-test/1", challenge: "made-up", gate: GATE_VERSION, each: FULL_SET },
      ...{ set: "set-of-the-stand-in", secret: "made-up", image: null, leftOut: [], answeredAs: [model], runs: [] },
      ai: { name, host, at: new URL(address).host, model, adapter: { name: "openai-chat", version: 1 } },
      ...{ team: asked.team ?? null, started: new Date().toISOString(), ended: new Date().toISOString(), ...results },
    };
    return { ...results, day, holds, unsealed: null, sealed: Buffer.from(JSON.stringify(holds)).toString("base64url") };
  };
  const stateOf = (test: string): object => {
    const held = tests.get(test);
    if (held === undefined) return { state: "none" };
    const share = Math.min(1, (Date.now() - held.from) / TAKES_MS);
    const partsDone = held.parts.slice(0, Math.floor(share * held.parts.length));
    const so = { spent: spentOf(partsDone.length, held), disclosure: null };
    if (held.stopped) return { state: "failed", because: "stopped", ...so };
    return share < 1 ? { state: "running", partsDone, ...so } : { state: "found", found: foundBy(held) };
  };
  return async (request) => {
    const says = (answer: object) => Response.json(answer, { headers: { [ANSWERED_BY]: TESTER } });
    const { pathname } = new URL(request.url);
    if (pathname === PATHS.version)
      return says({ build: "0.0.1", container: true, keyholder: false, seals: "ready", service: false });
    const asked = (await request.json()) as Asked;
    const held = tests.get(asked.test);
    if (pathname === PATHS.read) return says(stateOf(asked.test));
    if (pathname === PATHS.stop && held !== undefined && Date.now() - held.from < TAKES_MS) held.stopped = true;
    if (pathname === PATHS.start && held === undefined)
      tests.set(asked.test, { ...asked, from: Date.now(), stopped: false });
    return says({ ok: true });
  };
}
