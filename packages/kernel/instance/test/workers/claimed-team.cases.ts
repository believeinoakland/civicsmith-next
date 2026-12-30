// The team recorded in another package's transaction, as the founder's claim does it.
import assert from "node:assert/strict";
import { type Outcome, parseTeamSlug } from "@civicsmith/kernel-grammar";
import { bindOpsPackage, createOps } from "@civicsmith/kernel-ops";
import {
  bindPackage,
  openStore,
  parseActor,
  parsePackageName,
  parseStoreName,
  read,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { INSTANCE_PACKAGE, recordTeamAtClaim, startInstance, teamReader } from "../../contract.ts";
import { TEAM_TABLE } from "../../src/declaration.ts";

function value<T, C extends string, D extends object>(outcome: Outcome<T, C, D>): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code}`);
  return outcome.value;
}

const CLOCK = { now: () => Date.UTC(2026, 11, 30, 9, 30) };
const slug = (text: string) => value(parseTeamSlug(text));
const actor = (name: string) => value(parseActor(name));

export const Cases = casesObject({
  // canon:xvg0vd — The store's recorded producing team governs
  // canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
  "the team is recorded with the transaction it is given or not at all, and one recorded stays": (state) => {
    const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
    const store = value(openStore(state.storage, value(parseStoreName("river-town")), CLOCK, randomness));
    const own = value(bindPackage(store, INSTANCE_PACKAGE));
    const name = value(parsePackageName("@civicsmith/claiming"));
    const claiming = value(bindPackage(store, { name, scope: "head", tables: [], idKinds: [], dependsOn: [] }));
    const ops = value(bindOpsPackage(createOps<never, never>(CLOCK), INSTANCE_PACKAGE));
    const root = value(startInstance(own, ops, async () => [], CLOCK));
    const team = teamReader(root);
    const claims = (work: (tx: Transaction) => Outcome<true, "refused">) =>
      transact(claiming, { producedBy: { component: name, version: "test" }, actor: actor("ann") }, work);

    const refused = claims((tx) => {
      recordTeamAtClaim(root, tx, slug("river-town"), actor("ann"));
      return { ok: false, code: "refused" };
    });
    assert.deepEqual(refused, { ok: false, code: "refused" });
    assert.equal(team(), null, "nothing of a claim that was refused stays");

    for (const [each, by] of [
      ["river-town", "ann"],
      ["late-town", "bob"],
    ] as const)
      value(
        claims((tx) => {
          recordTeamAtClaim(root, tx, slug(each), actor(by));
          return { ok: true, value: true };
        }),
      );
    assert.equal(team(), "river-town", "a second name changes nothing");
    assert.deepEqual(value(read(own, sql`SELECT team, by FROM ${TEAM_TABLE}`)), [{ team: "river-town", by: "ann" }]);
  },
});
