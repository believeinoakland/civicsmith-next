import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { scorerActs } from "../../contract.ts";
import worker, { AiScorerObject, type Env } from "../../src/worker.ts";
import { CREDENTIAL, halves, KEEPER, results, runAsked, seal, service, value } from "./support.ts";

function deployed(state: DurableObjectState, given: Partial<Env> = {}) {
  let object: AiScorerObject | null = null;
  const env: Env = {
    SCORER: {
      idFromName: (name: string) => name,
      get: () => {
        object ??= new AiScorerObject(state, env);
        return object;
      },
    } as unknown as Env["SCORER"],
    CREDENTIAL_SHA256: sha256(CREDENTIAL),
    ...given,
  };
  const reach = {
    address: "https://scorer.example",
    fetch: async (address: string, init: RequestInit) =>
      worker.fetch(new Request(address, init) as Parameters<typeof worker.fetch>[0], env),
  };
  return { env, acts: scorerActs(reach, CREDENTIAL) };
}

export const Cases = casesObject({
  "deployed with its credential alone, it says what it lacks and does nothing": async (state) => {
    const { env, acts } = deployed(state);
    assert.deepEqual(value(await acts.state()), {
      ...{ key: "results_key_absent", publicHalf: null, waiting: { ok: false, service: "service_unreachable" } },
      ...{ tester: null, build: null, held: [], judged: [] },
    });
    assert.deepEqual(await acts.scoreWaiting(), { ok: false, code: "results_key_absent" });
    await worker.scheduled({} as ScheduledController, env);
  },

  // canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
  "with its key and the service bound, its schedule scores what waits": async (state) => {
    const { d, x } = await halves();
    const { world, fetch } = service(() => Date.now());
    const list = { LIST: { fetch } as unknown as Fetcher, KEEPER_CREDENTIAL: KEEPER };
    const wrong = deployed(state, { ...list, RESULTS_KEY_PRIVATE: `${d}A` });
    assert.equal(value(await wrong.acts.state()).key, "results_key_malformed");
    const { env, acts } = deployed(state, { ...list, RESULTS_KEY_PRIVATE: `${d}\n` });
    const held = value(await acts.state());
    assert.deepEqual([held.key, held.publicHalf, held.waiting], ["ready", x, { ok: true, value: 0 }]);
    const holds = { ...results(), started: "2026-01-01T23:00:00.000Z", ended: "2026-01-02T00:00:00.000Z" };
    const receipt = world.receive(await seal(JSON.stringify(holds), x));
    await worker.scheduled({} as ScheduledController, env);
    assert.deepEqual([world.held.get(receipt)?.state, world.recorded[0]?.day], ["recorded", "2026-01-02"]);
    assert.deepEqual(await acts.startRun(runAsked()), { ok: false, code: "tester_unavailable" });
  },
});
