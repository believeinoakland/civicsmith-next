// A team's own AIs as the release before kept them, brought to what this one keeps.
import assert from "node:assert/strict";
import { bindPackage, declareTable, openStore, parseStoreName, run, sql, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { AI_CATALOG_PACKAGE, type AiId, type OwnAi, removeOwnAi } from "../../contract.ts";
import { STATED } from "./stated.ts";
import { actor, value, world } from "./support.ts";

const EARLIER = {
  ...AI_CATALOG_PACKAGE,
  tables: AI_CATALOG_PACKAGE.tables
    .filter((table) => String(table.name) !== "own_ai_at_gateway")
    .map((table) => value(declareTable({ ...table, migrations: table.migrations.slice(0, 1) }))),
};

export const Cases = casesObject({
  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "an AI saved with its name at the gateway keeps it as an administrator's, and one saved with none takes no key":
    async (state) => {
      const clock = { now: () => Date.UTC(2026, 11, 1, 9) };
      const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
      const store = value(openStore(state.storage, value(parseStoreName("oakland-team")), clock, randomness));
      const before = value(bindPackage(store, EARLIER));
      const table = EARLIER.tables.find((one) => String(one.name) === "own_ai");
      assert.ok(table !== undefined);
      const producedBy = { component: AI_CATALOG_PACKAGE.name, version: "0.1.0" };
      value(
        transact(before, { producedBy, actor: actor("fay") }, (tx) => {
          for (const [ai, gateway] of [
            ["own-named", "custom-ours"],
            ["own-unnamed", null],
          ] as const) {
            const { takesKey: _, ...stated } = { ...STATED, gateway };
            value(
              run(
                tx,
                sql`INSERT INTO ${table} (ai, plan, own, recipient, saved_at) VALUES (${ai}, ${`plan of ${ai}`}, ${JSON.stringify(stated)}, ${"{}"}, ${"2026-12-01T09:00:00.000Z"})`,
              ),
            );
          }
          return { ok: true, value: true } as const;
        }),
      );
      const w = await world(state);
      const now = (ai: string) => w.held.now().ai(ai as AiId) as OwnAi;
      assert.deepEqual(now("own-named").atGateway, { state: "typed", gateway: "custom-ours" });
      assert.deepEqual(now("own-unnamed").atGateway, { state: "not_needed" });
      assert.ok(!("gateway" in now("own-named")) && now("own-named").address === STATED.address);
      assert.equal((await w.done(w.fay, removeOwnAi, { ai: "own-named" as AiId })).atGateway, "nothing");
    },
});
