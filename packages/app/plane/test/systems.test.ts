// The records systems the chosen profiles name, as a member is offered them.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { ProfileId } from "@civicsmith/found-jurisdictions";
import { jurisdictionOf } from "../src/profiles.ts";

// canon:hwj2wk — A document's origin system: a member's declaration first, else a host that names one origin; never a per-document table a machine applies
test("each records system a profile names is offered once, with a name, and is known by what it is offered as", () => {
  const systems = (chosen: readonly string[]) =>
    jurisdictionOf(
      () => chosen as readonly ProfileId[],
      () => null,
    );
  const { systemsNamed, systemKnown } = systems(["oakland-alameda"]);
  const offered = systemsNamed();
  assert.ok(offered.length > 0);
  assert.equal(new Set(offered.map(({ system }) => system)).size, offered.length);
  assert.ok(offered.every(({ system, name }) => name !== "" && systemKnown(system)));
  assert.equal(systemKnown("no such system"), false);
  assert.deepEqual(systems([]).systemsNamed(), []);
});
