// Giving an engine its key, as an administrator and their browser do.
import assert from "node:assert/strict";
import { beginSearchKey, finishSearchKey } from "../../contract.ts";
import { FAY, LIMITS, type world } from "./support.ts";

export async function givenKey({ ask, keyholder }: ReturnType<typeof world>, who = FAY) {
  const begun = await ask(who, beginSearchKey, { engine: "brave", limitsTold: LIMITS });
  assert.ok(typeof begun === "object", String(begun));
  const settings = await ask(who, finishSearchKey, keyholder.gave(begun.give.ticket));
  assert.ok(typeof settings === "object", String(settings));
  return { settings, connection: begun.give.ticket };
}
