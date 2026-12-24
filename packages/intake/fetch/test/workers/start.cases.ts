// Starting fetch, and what its ops take from outside.
import assert from "node:assert/strict";
import { inspect } from "node:util";
import { browserNotices } from "@civicsmith/fleet-browser";
import { bindOpsPackage, createOps } from "@civicsmith/kernel-ops";
import { registry } from "@civicsmith/kernel-scheduler";
import { casesObject } from "@civicsmith/workers-test/cases";
import { FETCH_PACKAGE, startFetch, teamKeys } from "../../contract.ts";
import { type CallerName, PAGE, refusedWith, SIGNING_KEY, value, world } from "./support.ts";

export const Cases = casesObject({
  "it registers its two consumers, and is refused where its ops or its consumers cannot be registered": async (
    state,
  ) => {
    const w = await world(state);
    assert.deepEqual(
      registry(w.scheduler).map(({ name, scope }) => [String(name), scope]),
      [
        ["attest-captures", "corpus"],
        ["forget-sign-ins", "corpus"],
      ],
    );
    const ops = value(bindOpsPackage(createOps(w.clock), FETCH_PACKAGE));
    refusedWith(startFetch({ ...w.start, ops }), "consumer_unregistered", { schedulerCode: "registry_closed" });
    refusedWith(startFetch({ ...w.start, ops }), "op_name_taken");
    assert.throws(() => teamKeys({} as never), TypeError);
  },

  "a handle shows nothing of the signing key": async (state) => {
    const w = await world(state, { signingKey: SIGNING_KEY });
    const shown = inspect(w.fetching, { showHidden: true, depth: 1 });
    assert.ok(!shown.includes(SIGNING_KEY));
  },

  "an op takes its arguments by their types and nothing more or less": async (state) => {
    const w = await world(state);
    const costs = ["source_sees_your_address", "source_sees_your_sign_in", "record_names_you"];
    const place = { site: "records.example.gov", whose: "own" };
    const told = [...browserNotices];
    const begin = { ...place, page: null, window: { width: 1, height: 1 }, told, charge: null, secret: "x" };
    for (const [who, op, args] of [
      ["ann", "host_paces", { host: "x" }],
      ["ann", "host_paces", null],
      ["operator", "set_host_appetite", { host: "records.example.gov" }],
      ["operator", "set_host_appetite", { host: "records.example.gov", perMinute: "12" }],
      ["operator", "set_host_appetite", { host: 7, perMinute: 12 }],
      ["ann", "begin_source_sign_in", place],
      ["ann", "begin_source_sign_in", { ...begin, whose: "project" }],
      ["ann", "begin_source_sign_in", { ...begin, page: 7 }],
      ["ann", "begin_source_sign_in", { ...begin, window: { width: 0, height: 1 } }],
      ["ann", "begin_source_sign_in", { ...begin, told: [...told, "nothing"] }],
      ["ann", "begin_source_sign_in", { ...begin, charge: 3 }],
      ["ann", "begin_source_sign_in", { ...begin, secret: "\ud800" }],
      ["ann", "give_up_team_account", place],
      ["ann", "forget_saved_password", { site: "records.example.gov" }],
      ["ann", "mend_source_sign_ins", { from: "x" }],
      ["ann", "source_logins", []],
      ["ann", "withdraw_source_login", { site: null, whose: "own" }],
      ["ann", "judge_own_browser_address", {}],
      ["ann", "begin_own_browser_fetch", { address: PAGE }],
      ["ann", "begin_own_browser_fetch", { address: PAGE, costsShown: [...costs, "none"] }],
      ["ann", "archive_saving", { on: true }],
      ["adm", "set_archive_saving", { on: "no" }],
      ["ann", "request_timestamp", { capture: 7 }],
      ["ann", "request_archive_save", {}],
    ] as const satisfies readonly (readonly [CallerName, string, unknown])[])
      assert.equal(await w.atDoor(who, op, args), "arguments_malformed", `${op} ${JSON.stringify(args)}`);
    for (const [who, op, args] of [
      ["operator", "set_host_appetite", { host: "records.example.gov", perMinute: null }],
      ["ann", "begin_own_browser_fetch", { address: PAGE, costsShown: costs }],
      ["adm", "set_archive_saving", { on: true }],
      ["ann", "withdraw_source_login", place],
    ] as const)
      assert.equal(await w.atDoor(who, op, args), "accepted", op);
  },
});
