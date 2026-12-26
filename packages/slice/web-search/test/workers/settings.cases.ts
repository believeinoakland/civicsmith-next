// Which engine serves whom: the team's, by an administrator, and a member's own.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  beginSearchKey,
  chooseSearch,
  enginesReady,
  finishSearchKey,
  removeSearchKey,
  searchServing,
  searchSettings,
  setTeamSearch,
} from "../../contract.ts";
import { givenKey } from "./giving.ts";
import { ANA, actor, BEN, FAY, fakeHosting, found, ITEM, LIMITS, MINUTE, UNSIGNED, value, world } from "./support.ts";

export const Cases = casesObject({
  // canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
  "a member's own engine goes first, then the team's, then the usual one": async (state) => {
    const { hosting } = fakeHosting(found(ITEM));
    const w = world(state, { hosting });
    await givenKey(w);
    const shown = async (who: string) => {
      const settings = await w.ask(who, searchSettings, {});
      assert.ok(typeof settings === "object");
      const { engines, ...chosen } = settings;
      assert.deepEqual(
        engines.map(({ engine, standing }) => [engine, standing]),
        [
          ["exa", "ready"],
          ["brave", "ready"],
        ],
      );
      return chosen;
    };
    const serves = async (who: string | null) => value(await w.searched(who)).engine;
    assert.deepEqual(await shown(ANA), { team: null, own: null, serves: "exa" });
    assert.equal(typeof (await w.ask(FAY, setTeamSearch, { engine: "brave" })), "object");
    assert.deepEqual(await shown(ANA), { team: "brave", own: null, serves: "brave" });
    assert.equal(typeof (await w.ask(ANA, chooseSearch, { engine: "exa" })), "object");
    assert.deepEqual(await shown(ANA), { team: "brave", own: "exa", serves: "exa" });
    // One member's choice is theirs alone, and work of no one member's goes by the team's.
    assert.deepEqual(await shown(BEN), { team: "brave", own: null, serves: "brave" });
    assert.deepEqual([await serves(ANA), await serves(BEN), await serves(null)], ["exa", "brave", "brave"]);
    await w.ask(ANA, chooseSearch, { engine: null });
    assert.deepEqual(await shown(ANA), { team: "brave", own: null, serves: "brave" });
    await w.ask(FAY, setTeamSearch, { engine: null });
    assert.deepEqual(await shown(ANA), { team: null, own: null, serves: "exa" });
  },
  // canon:4bcd76 — The assistant, whichever provider runs it, meets a refusal by offering the next route, never by getting around it
  "which engines stand ready is told with none asked": async (state) => {
    const { hosting, asked } = fakeHosting(found(ITEM));
    const w = world(state, { hosting });
    assert.deepEqual(await enginesReady(w.search), ["exa"]);
    await givenKey(w);
    assert.deepEqual(await enginesReady(w.search), ["exa", "brave"]);
    assert.deepEqual(asked, []);
  },
  // canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
  "when a member last chose is told, though they chose the same again": async (state) => {
    const { hosting } = fakeHosting(found());
    const { ask, search, later } = world(state, { hosting });
    const serving = () => searchServing(search, actor(ANA));
    assert.deepEqual(serving(), { engine: "exa", chosenAt: null });
    await ask(ANA, chooseSearch, { engine: "exa" });
    assert.deepEqual(serving(), { engine: "exa", chosenAt: "2026-12-23T18:00:00.000Z" });
    later(MINUTE);
    await ask(ANA, chooseSearch, { engine: "exa" });
    assert.deepEqual(serving(), { engine: "exa", chosenAt: "2026-12-23T18:01:00.000Z" });
    later(MINUTE);
    await ask(ANA, chooseSearch, { engine: null });
    assert.deepEqual(serving(), { engine: "exa", chosenAt: "2026-12-23T18:02:00.000Z" });
    assert.deepEqual(searchServing(search, null), { engine: "exa", chosenAt: null });
  },
  // canon:y830vm — An administrator's powers beyond membership, and nothing else
  "the team's engine is an administrator's to set, and a member's own is theirs in their own session": async (
    state,
  ) => {
    const { ask } = world(state, { hosting: fakeHosting(found()).hosting });
    assert.equal(await ask(ANA, setTeamSearch, { engine: "exa" }), "not_an_administrator");
    const settings = await ask(ANA, searchSettings, {});
    assert.ok(typeof settings === "object");
    assert.equal(settings.team, null);
  },
  "an engine that is not there or not set up is not chosen": async (state) => {
    const { ask } = world(state, { hosting: fakeHosting(found()).hosting });
    for (const [engine, code] of [
      ["ceramic", "engine_unknown"],
      ["brave", "engine_unready"],
      ["a name\nof nothing", "arguments_malformed"],
    ] as const) {
      assert.equal(await ask(FAY, setTeamSearch, { engine }), code);
      assert.equal(await ask(ANA, chooseSearch, { engine }), code);
    }
  },
  "a choice of an engine that this release has not still serves, and its searches say so": async (state) => {
    const w = world(state, { hosting: fakeHosting(found(ITEM)).hosting });
    await w.ask(FAY, setTeamSearch, { engine: "exa" });
    const [table] = [...state.storage.sql.exec("SELECT name FROM sqlite_master WHERE name LIKE '%team_choice'")];
    state.storage.sql.exec(`UPDATE "${table?.name}" SET engine = 'ceramic'`);
    assert.deepEqual(await w.searched(ANA), {
      ok: false,
      code: "engine_unready",
      engine: "ceramic",
      askAgain: null,
      others: ["exa"],
    });
  },
  "with no session of a member's own nothing is told or set": async (state) => {
    const { ask } = world(state, { hosting: fakeHosting(found()).hosting });
    const codes = [
      await ask(UNSIGNED, searchSettings, {}),
      await ask(UNSIGNED, setTeamSearch, { engine: null }),
      await ask(UNSIGNED, chooseSearch, { engine: null }),
      await ask(UNSIGNED, beginSearchKey, { engine: "brave", limitsTold: LIMITS }),
      await ask(UNSIGNED, finishSearchKey, { connection: "c" as never, receipt: "r" as never }),
      await ask(UNSIGNED, removeSearchKey, { engine: "brave" }),
    ];
    assert.deepEqual(codes, Array(6).fill("not_a_session"));
  },
});
