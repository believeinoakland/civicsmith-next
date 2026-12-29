// A run of the assistant through the whole program, with its real tools: the worker is played here, and what its AI would
// have answered is written out. No AI is asked.
import assert from "node:assert/strict";
import type { Held } from "@civicsmith/fleet-agent";
import { AI_PARTS, PART_NEEDS, PASS_MARKS } from "@civicsmith/found-ai-gate";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { type CasesEnv, casesObject } from "@civicsmith/workers-test/cases";
import { PATHS, type Release } from "../../contract.ts";
import { compose } from "../../src/compose.ts";
import { answer } from "../../src/door.ts";
import { listKey } from "./signing.ts";
import { CLAIM, HOME, PASSWORD, RELEASE, settings, told } from "./support.ts";

const QUESTION = "Who let the pier?";
const PLAN = "cloud-built-in";
const CLOUD = { provider: "cloud", host: "cloud" };
const [PAGE, READ, FROM] = ["https://cloud.example.com/terms", "2026-12-01", "2026-11-01T00:00:00Z"];
const stated = (value: JsonValue) => ({
  ...{ known: true, value, by: "provider", page: PAGE, read: READ, quote: "as the page says" },
});
const each = (names: readonly string[], value: JsonValue) => Object.fromEntries(names.map((name) => [name, value]));
const LISTED = { standing: "listed", from: FROM, because: null };
const UNKNOWN = { known: false };
const PASSES = {
  ...{ verdict: "passes", limits: [], below: [], because: null, matters: {} },
  figures: { restraint: { met: 10, of: 10, low: 0.72, high: 1 } },
  tested: { version: "gate-1", marks: PASS_MARKS.version, day: "2026-11-15" },
};
/** A list of one AI, the hosting platform's own, which needs no key: every name in it is made up. */
const LIST = {
  ...{ format: "civicsmith-ai-list/1", number: 1, issued: "2026-12-20T12:00:00Z", results: [] },
  providers: [{ provider: "cloud", name: { en: "Cloud" }, page: "https://cloud.example.com/" }],
  plans: [
    {
      ...{
        plan: PLAN,
        provider: "cloud",
        name: { en: "Built in" },
        kind: "built_in",
        ways: ["built_in"],
        signIn: null,
      },
      guide: [{ words: { en: "Open the page." }, page: PAGE }],
      ...{
        money: "priced",
        freeEachDay: stated({ amount: "1000", currency: "USD" }),
        trainsOnContent: null,
        terms: [],
      },
      unattended: [
        {
          ...{ ways: ["built_in"], answer: "allowed", condition: null },
          words: [{ text: "Scheduled jobs are welcome.", page: PAGE, read: READ }],
        },
      ],
      standing: LISTED,
    },
  ],
  ais: [
    {
      ...{ ai: "cloud-mini", name: "Mini", ...CLOUD, developer: { name: "Cloud Labs", place: stated("Canada") } },
      ...{ model: "cloud-mini-2026-10-01", moves: UNKNOWN, answersAs: [], endsOn: UNKNOWN, standing: LISTED },
      plans: [
        {
          plan: PLAN,
          asked: [{ ways: ["built_in"], adapter: { name: "workers-ai", atLeast: 1, settings: { search: UNKNOWN } } }],
          prices: stated(
            ["input", "output"].map((metered) => ({
              ...{ metered, units: 1_000_000, price: { amount: "1", currency: "USD" }, aboveInput: null },
            })),
          ),
          checks: each(
            [
              ...["no_training", "no_human_reading", "retention_stated", "place_and_law_stated", "no_onward_passing"],
              ...["limits_and_notice_hold", "developer_origin"],
            ],
            stated({ met: "yes", exceptions: [] }),
          ),
        },
      ],
      forms: [
        {
          adapter: "workers-ai",
          parts: Object.fromEntries(
            AI_PARTS.map((part) => [
              part,
              { ...PASSES, figures: each(Object.keys(PART_NEEDS[part]), PASSES.figures.restraint) },
            ]),
          ),
          typical: each(AI_PARTS, null),
        },
      ],
    },
  ],
};

/** The program with a worker for the assistant that is played here, an AI of the hosting platform's that nobody asks, and
 *  a member signed in; `again` starts the program anew over what it holds. */
async function begun(state: DurableObjectState, env: CasesEnv) {
  const key = await listKey();
  const release: Release = { ...RELEASE, list: await key.sign(LIST), listKeys: [key.line] };
  const took: Held[] = [];
  const AGENT = {
    fetch: async (_address: unknown, init?: RequestInit) => {
      if (init?.method === "POST") took.push(JSON.parse(String(init.body)) as Held);
      return Response.json({ worker: "agent", ok: true });
    },
  };
  const start = async () => {
    const made = await compose(state.storage, settings(env, { CLAIM, AGENT: AGENT as never }), release);
    made.install();
    await made.admitWhole();
    return made;
  };
  let instance = await start();
  let cookie = "";
  const sends = async (op: string, args: object, more: object = {}) => {
    const request = new Request(`${HOME}${PATHS.ask}`, {
      ...{ method: "POST", headers: { "content-type": "application/json", cookie } },
      body: JSON.stringify({ op, args, ...more }),
    });
    const answered = await answer(instance, release, request, (goingOn) => state.waitUntil(goingOn));
    cookie ||= answered.headers.getSetCookie()[0]?.split(";")[0] ?? "";
    return (await told(answered)) as unknown as { ok: boolean; code: string; value: { written?: unknown } };
  };
  const asks = async (op: string, args: object, more: object = {}) => {
    const said = await sends(op, args, more);
    assert.ok(said.ok, `${op}: ${JSON.stringify(said)}`);
    return (said.value?.written ?? said.value) as never;
  };
  await asks("claim", { oneTime: CLAIM, handle: "fay", password: PASSWORD });
  await asks("sign_in", { handle: "fay", password: PASSWORD });
  await asks("record_team", { team: "cases" });
  await asks("agree_to_ai_recipient", CLOUD);
  await asks("choose_assistant", { reach: "team" });
  const again = async () => {
    instance = await start();
  };
  return { instance, took, asks, sends, again };
}

export const Cases = casesObject({
  // canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "a run looks through the ops its part is given, and what it proposes is held for its own project whatever its AI wrote":
    async (state, env) => {
      const { instance, took, asks } = await begun(state, env);
      const { project }: { project: string } = await asks("create_project", { name: "The pier", sight: null });
      const { project: other }: { project: string } = await asks("create_project", { name: "The fence", sight: null });
      await asks("open_question", {
        ...{ question: QUESTION, project, about: [], requirement: null, acknowledged: [], drafted: null },
      });
      const asked = {
        ...{ over: { kind: "project", item: project }, bounds: null, remakes: null, agreed: [] },
        asked: { is: "ask", words: "What is there to do next?", before: [] },
      };
      const { shown }: { shown: unknown } = await asks("quote_run", asked);
      const { run }: { run: string } = await asks("start_run", { ...asked, shown });
      const held = took.find((one) => one.run === run) ?? assert.fail("the worker was given no run");

      const next = async (did: { step: string; answer: JsonValue } | null) => {
        const order = await instance.desk.next(held, did === null ? null : { ...did, cut: false });
        return "halt" in order ? null : order;
      };
      const plan = (await next(null)) ?? assert.fail("the run began with nothing");
      const answered = { understood: "", looks: ["the project's own questions"] };
      const look = (await next({ step: plan.step, answer: answered })) ?? assert.fail("the run looked for nothing");
      const names = look.tools.map(({ name }) => name);
      assert.deepEqual(
        ["questions", "search", "search_web", "cells_in", "propose_step"].filter((name) => names.includes(name)),
        ["questions", "search", "search_web"],
        "what this part needs, and nothing that proposes",
      );
      const takes = { states: null, about: null, project: { project, how: "asked_in" }, after: null, limit: 10 };
      const used = await instance.desk.use(held, look.step, { id: "one", tool: "questions", takes });
      assert.ok("said" in used && used.said.includes(QUESTION));
      const composes =
        (await next({ step: look.step, answer: { notes: "One is open." } })) ?? assert.fail("no writing");
      const proposal = { propose: "step", place: { on: "project", project: other }, why: QUESTION, work: QUESTION };
      const written = {
        ...{ sentences: [], asksBack: null, offers: [], determinations: [], suggests: [] },
        proposals: [{ tool: "propose_step", takes: { request: null, proposal } }],
      };
      // It is judged, sent to its owner through the door, and the run is over.
      assert.equal(await next({ step: composes.step, answer: written }), null);

      const open = { request: null, question: null, after: null, limit: 10 };
      const [made]: { machine: boolean; proposal: object }[] = await asks("open_step_proposals", open);
      assert.deepEqual([made?.machine, made?.proposal], [true, { ...proposal, place: { on: "project", project } }]);
    },

  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  "a member gives what they asked for to the assistant after a restart: it is one run, which begins nothing before their yes":
    async (state, env) => {
      const { took, asks, sends, again } = await begun(state, env);
      const { project }: { project: string } = await asks("create_project", { name: "The pier", sight: null });
      const { question }: { question: string } = await asks("open_question", {
        ...{ question: QUESTION, project, about: [], requirement: null, acknowledged: [], drafted: null },
      });
      type Told = {
        id: string;
        kind: string;
        subject: { id: string };
        detail: { code: string };
        options: { op: { name: string } }[];
      };
      const queue = async () => {
        const { items }: { items: Told[] } = await asks("read_feed", {
          order: "usual",
          class: "to_do",
          after: null,
          limit: 100,
        });
        // The assistant raises its own item of a run that waits: the request's says it, and one is enough.
        assert.deepEqual(new Set(items.map(({ kind }) => kind)), new Set(["work_asked"]));
        return items;
      };
      const stands = async (id: string) => {
        const one = (await queue()).find((each) => each.id === id);
        return one === undefined ? null : [one.detail.code, one.options.map(({ op }) => op.name)];
      };
      await asks("ask_for_hypotheses", { question });
      const { script, version }: { script: string; version: number } = await asks("record_wizard_script", {
        ...{ script: null, name: "Bring in a record", steps: [{ screen: "home", act: null }] },
      });
      // It names a script, which another package shows; and the assistant doesn't write one.
      await asks("ask_for_wizard_script", { wish: "Shorter", from: { script, version } });
      const [item = assert.fail("nothing is in the queue")] = (await queue()).filter(
        (one) => one.subject.id === question,
      );
      const [wizard = assert.fail("nothing is in the queue")] = (await queue()).filter((one) => one.id !== item.id);
      assert.deepEqual(await stands(item.id), ["hypotheses", ["start_assistant_on", "take_asked", "forward_asked"]]);
      assert.deepEqual(await stands(wizard.id), ["script", []]);
      assert.equal((await sends("start_assistant_on", { item: wizard.id })).code, "not_for_assistant");

      // The assistant isn't offered where its route would refuse. What members do themselves stays: the request is still
      // shared with the project.
      const kept = { what: { kind: "project", project }, reason: "It names a source." };
      await asks("keep_from_ai", { ...kept, on: true });
      assert.deepEqual(await stands(item.id), ["hypotheses", ["take_asked", "forward_asked"]]);
      await asks("keep_from_ai", { ...kept, on: false });

      await again();
      await asks("start_assistant_on", { item: item.id });
      await asks("start_assistant_on", { item: item.id });
      const mine = { over: null, open: false, after: null, limit: 10 };
      const { items: runs }: { items: { run: string }[] } = await asks("runs", mine);
      assert.deepEqual([runs.length, took.length], [1, 0]);
      assert.deepEqual(await stands(item.id), ["run_estimate", []]);

      await asks("stop_run", { run: runs[0]?.run });
      assert.deepEqual(await stands(item.id), ["run_stopped", ["start_assistant_on", "forward_asked", "let_go_asked"]]);
      await asks("start_assistant_on", { item: item.id });
      const { items: both }: { items: object[] } = await asks("runs", mine);
      assert.equal(both.length, 2);
      assert.deepEqual(await stands(item.id), ["run_estimate", []]);
    },
});
