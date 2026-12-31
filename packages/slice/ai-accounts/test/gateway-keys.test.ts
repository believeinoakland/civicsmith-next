import assert from "node:assert/strict";
import { test } from "node:test";
import { type GatewayProvider, type Keyholder, keyDoors, type StorePlace } from "@civicsmith/fleet-keyholder";
import { gatewayKeys, type KeyPlace } from "../contract.ts";
import { KEYS, plan } from "./workers/lists.ts";

const PLACE = `key-${"0a".repeat(16)}` as KeyPlace;
const GIVE = { action: "https://keyholder.example/give-key", ticket: "t", ticketField: "ticket", givenField: "given" };
const no = { ok: false, code: "key_store_unavailable" };
const named = () => "the-provider" as GatewayProvider;
type Parts = Pick<Keyholder, "beginKey" | "keyHeld" | "dropKey">;

// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
test("a place's form, whether it holds a key and its emptying are the keyholder's, under the plan's provider there", async () => {
  const asked: unknown[] = [];
  const keys = gatewayKeys(
    {
      beginKey: async (request) => {
        asked.push(request);
        return { ok: true, lapsesAt: "2026-12-22T10:15:00.000Z", give: GIVE };
      },
      keyHeld: async (place) => ({ ok: true, held: place === (PLACE as unknown as StorePlace) }),
      dropKey: async (place) => {
        asked.push(place);
        return { ok: true };
      },
    },
    named,
  );
  const form = await keys.form?.(PLACE, plan({ plan: KEYS }));
  assert.deepEqual(form, { ok: true, value: { form: GIVE, lapses: "2026-12-22T10:15:00.000Z" } });
  assert.equal(await keys.held(PLACE), true);
  assert.deepEqual(await keys.remove(PLACE), { ok: true, value: true });
  assert.deepEqual(asked, [{ place: PLACE, provider: "the-provider" }, PLACE]);
});

test("a keyholder that refuses or does not answer is a store that can't be told of, and never an empty one", async () => {
  const down: Parts = {
    beginKey: async () => ({ ok: false, code: "keyholder-unreachable", status: null }),
    keyHeld: async () => ({ ok: false, code: "store-unavailable" }),
    dropKey: async () => ({ ok: false, code: "keyholder-unreachable", status: null }),
  };
  const keys = gatewayKeys(down, named);
  assert.deepEqual(await keys.form?.(PLACE, plan({ plan: KEYS })), no);
  assert.equal(await keys.held(PLACE), null);
  assert.deepEqual(await keys.remove(PLACE), no);
  // A provider the gateway is not set up for has no form, and the keyholder is not asked.
  const unasked = { ...down, beginKey: () => Promise.reject(new Error("asked")) };
  assert.deepEqual(await gatewayKeys(unasked, () => null).form?.(PLACE, plan({ plan: KEYS })), no);
});

// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
test("with nothing else to name a plan's provider, its door does, and a plan with none has no form", async () => {
  const asked: unknown[] = [];
  const keys = gatewayKeys({
    beginKey: async ({ provider }) => {
      asked.push(provider);
      return { ok: true, lapsesAt: "2026-12-22T10:15:00.000Z", give: GIVE };
    },
    keyHeld: async () => ({ ok: true, held: false }),
    dropKey: async () => ({ ok: true }),
  });
  for (const { id } of keyDoors) assert.ok((await keys.form?.(PLACE, plan({ plan: KEYS, keyDoor: id })))?.ok);
  assert.deepEqual(
    asked,
    keyDoors.map(({ gateway }) => gateway),
  );
  // The door of a team's own AI is the gateway's own name for its provider.
  const gateway = "custom-ours" as GatewayProvider;
  assert.ok((await keys.form?.(PLACE, plan({ plan: KEYS, keyDoor: { gateway } })))?.ok);
  assert.equal(asked.at(-1), gateway);
  assert.deepEqual(await keys.form?.(PLACE, plan({ plan: KEYS })), no);
});
