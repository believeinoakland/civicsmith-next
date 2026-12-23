// The jurisdiction as every package is given it, made of the profiles chosen and the zone the team stated.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { ProfileId } from "@civicsmith/found-jurisdictions";
import { jurisdictionOf } from "../src/profiles.ts";

const OAKLAND = "oakland-alameda" as ProfileId;
/** A profile chosen under an earlier release, which this one does not hold. */
const GONE = "gone-profile" as ProfileId;

// canon:zn6py3 — The install offers the jurisdiction profiles held, none preselected, and an update never changes the choice
// canon:a7dtpp — The founder sets the team's time zone at setup, and afterward only an administrator corrects it
test("a chosen profile this release no longer holds takes neither the view nor the zone of the others with it", () => {
  const zoneOf = (chosen: readonly ProfileId[], stated: string | null) => {
    const { zone, view } = jurisdictionOf(
      () => chosen,
      () => stated,
    );
    return [zone(), (view().time_zone as { readonly value?: string } | undefined)?.value];
  };
  assert.deepEqual(zoneOf([OAKLAND], null), ["America/Los_Angeles", "America/Los_Angeles"]);
  assert.deepEqual(zoneOf([GONE, OAKLAND], null), ["America/Los_Angeles", "America/Los_Angeles"]);
  assert.deepEqual(zoneOf([GONE, OAKLAND], "America/Denver"), ["America/Denver", "America/Denver"]);
  assert.equal(zoneOf([GONE], null)[0], null);
});
