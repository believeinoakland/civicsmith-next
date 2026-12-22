import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { askChallenge, listActs, listSource, type ServiceReach, sendToService } from "../../contract.ts";
import worker, { AiListObject, type Env } from "../../src/worker.ts";
import { BOB, facts, from, KEEPER, keyFile, NORTH, VERSION, value } from "./support.ts";

/** What reached the storage object, by its address and headers. */
type Reached = { readonly url: string; readonly headers: readonly string[] };

async function deployed(state: DurableObjectState, files: R2Bucket, given: Partial<Env> = {}) {
  const reached: Reached[] = [];
  let object: AiListObject | null = null;
  const stub = {
    fetch: async (url: string, init: RequestInit) => {
      reached.push({ url, headers: [...new Headers(init.headers).keys()] });
      object ??= new AiListObject(state, env);
      return object.fetch(new Request(url, init));
    },
    upkeep: async () => {
      object ??= new AiListObject(state, env);
      await object.upkeep();
    },
  };
  const env = {
    FILES: files,
    SERVICE: { idFromName: (name: string) => name, get: () => stub } as unknown as Env["SERVICE"],
    LIST_KEY: await keyFile(),
    BOB_CREDENTIAL_SHA256: sha256(BOB),
    KEEPER_CREDENTIAL_SHA256: sha256(KEEPER),
    ...given,
  } satisfies Env;
  const reach: ServiceReach = {
    address: "https://list.example.org",
    fetch: async (address, init) => {
      const headers = { ...(init.headers as Record<string, string> | undefined), "x-team": "oak-watch" };
      const request = new Request(address, { ...init, headers });
      return worker.fetch(request as Parameters<typeof worker.fetch>[0], env);
    },
  };
  return { env, reach, reached };
}

export const Cases = casesObject({
  // canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
  // canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
  "the list is served with the storage object out of reach, and the object learns nothing of who sends": async (
    state,
    { FILES },
  ) => {
    const { env, reach, reached } = await deployed(state, FILES);
    assert.equal(await listSource(reach)(), null);
    value(await listActs(reach, KEEPER).setFacts(facts()));
    value(await listActs(reach, BOB).admitAi({ ai: NORTH, model: VERSION }));
    assert.equal(await sendToService(reach)({ what: "test_results", sealed: "sealed-1" }), true);
    assert.deepEqual(reached.at(-1), { url: "https://ai-list/ai/results", headers: [] });
    assert.deepEqual(reached[0]?.headers, ["authorization"]);
    const before = reached.length;
    const list = await listSource(reach)();
    assert.ok(list?.text.includes(VERSION));
    const page = new Request("https://list.example.org/ai/list") as Parameters<typeof worker.fetch>[0];
    const response = await worker.fetch(page, env);
    assert.deepEqual(
      [...response.headers],
      [
        ["cache-control", "public, max-age=300"],
        ["content-type", "application/json"],
      ],
    );
    assert.equal(reached.length, before);
  },

  // canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
  "a list key that is not one stops the signing alone, and the state says so": async (state, { FILES }) => {
    const { reach } = await deployed(state, FILES, { LIST_KEY: "not a key" });
    assert.equal(await sendToService(reach)({ what: "test_results", sealed: "sealed-1" }), true);
    assert.ok((await askChallenge(reach)) !== null);
    value(await listActs(reach, KEEPER).setFacts(facts()));
    value(await listActs(reach, BOB).admitAi({ ai: NORTH, model: VERSION }));
    const held = value(await listActs(reach, KEEPER).state());
    assert.deepEqual([held.waits, held.listKey, held.waiting], ["list_key_malformed", null, 1]);
  },

  // canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
  "Bob is written to of a mark once his address is configured, and it waits until then": async (state, { FILES }) => {
    const sent: { to: unknown; subject: string }[] = [];
    const mail = {
      send: async (message: { to: unknown; subject: string }) => {
        sent.push(message);
        return { messageId: "1" };
      },
    };
    const first = await deployed(state, FILES);
    value(await listActs(first.reach, KEEPER).setFacts(facts()));
    value(await listActs(first.reach, BOB).admitAi({ ai: NORTH, model: VERSION }));
    const entry = { of: "ai", id: NORTH } as const;
    value(await listActs(first.reach, KEEPER).mark({ entry, standing: "watch", because: "answers_changed" }));
    assert.equal(value(await listActs(first.reach, KEEPER).state()).untold, 1);
    const { env } = await deployed(state, FILES, {
      MAIL: mail as unknown as SendEmail,
      BOB_ADDRESS: "bob@example.org",
      FROM_ADDRESS: "list@example.org",
    });
    await worker.scheduled({} as ScheduledController, env);
    assert.deepEqual(
      sent.map(({ to, subject }) => [to, subject.includes(from(NORTH))]),
      [["bob@example.org", true]],
    );
  },
});
