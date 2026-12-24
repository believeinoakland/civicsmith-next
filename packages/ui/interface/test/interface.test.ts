import assert from "node:assert/strict";
import { test } from "node:test";
import { teamZone } from "@civicsmith/kernel-instance";
import { publicPath, readTeamPage } from "@civicsmith/slice-public-read";
import { misnamed } from "@civicsmith/ui-shell";
import { OPS } from "../src/ops.ts";
import { teamShown } from "../src/parts.ts";

// canon:rzqj80 — Every use of another package names an item of its contract
test("every op the frame asks is named as its owner names it", () => {
  assert.deepEqual(misnamed(OPS, { readTeamPage, teamZone }), []);
});

// canon:4za2hj — The team's display name leads where people read, its short name where an address or a signature is shown
// canon:nasjdn — A team may add its own logo; it is optional, and the team's name is always in words too
test("the frame names the team by its display name alone, with its logo at the address the public door has for it", () => {
  const none = { domain: null, logo: null, stake: null };
  const slug = "harbor-watch" as never;
  assert.deepEqual(teamShown({ identity: { ...none, team: { slug, displayName: null } } }), { name: null, logo: null });
  assert.deepEqual(teamShown({ identity: { ...none, team: "team_untold" } }), { name: null, logo: null });
  const logo = { sha256: "0".repeat(64) as never, media: "image/png" } as const;
  assert.deepEqual(teamShown({ identity: { ...none, logo, team: { slug, displayName: "Harbor Watch" } } }), {
    name: "Harbor Watch",
    logo: publicPath({ at: "logo" }),
  });
});
