// Starting fetch, and what its ops take from outside.
import assert from "node:assert/strict";
import { inspect } from "node:util";
import { bindOpsPackage, createOps } from "@civicsmith/kernel-ops";
import { registry } from "@civicsmith/kernel-scheduler";
import { casesObject } from "@civicsmith/workers-test/cases";
import { FETCH_PACKAGE, startFetch, teamKeys } from "../../contract.ts";
import { type CallerName, PAGE, refusedWith, SIGNING_KEY, value, world } from "./support.ts";

export const Cases = casesObject({
  "it registers its one consumer, and is refused where its ops or its consumer cannot be registered": async (state) => {
    const w = await world(state);
    assert.deepEqual(
      registry(w.scheduler).map(({ name, scope }) => [String(name), scope]),
      [["attest-captures", "corpus"]],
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
    const login = { host: "records.example.gov", whose: "own", charge: null };
    const password = { kind: "password", name: "ann", password: "x" };
    for (const [who, op, args] of [
      ["ann", "host_paces", { host: "x" }],
      ["ann", "host_paces", null],
      ["operator", "set_host_appetite", { host: "records.example.gov" }],
      ["operator", "set_host_appetite", { host: "records.example.gov", perMinute: "12" }],
      ["operator", "set_host_appetite", { host: 7, perMinute: 12 }],
      ["ann", "supply_source_login", { ...login, login: { ...password, header: "x" } }],
      ["ann", "supply_source_login", { ...login, login: { kind: "form", name: "ann", password: "x" } }],
      ["ann", "supply_source_login", { ...login, whose: "project", login: password }],
      ["ann", "supply_source_login", { ...login, charge: 3, login: password }],
      ["ann", "supply_source_login", { ...login, login: { kind: "key", header: "x", key: "\ud800" } }],
      ["ann", "source_logins", []],
      ["ann", "withdraw_source_login", { login: null }],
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
    ] as const)
      assert.equal(await w.atDoor(who, op, args), "accepted", op);
  },
});
