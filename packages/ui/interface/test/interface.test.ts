import assert from "node:assert/strict";
import { test } from "node:test";
import { teamZone } from "@civicsmith/kernel-instance";
import { publicPath, readTeamPage } from "@civicsmith/slice-public-read";
import { openItems } from "@civicsmith/ui-feed";
import { misnamed, refuseClashes } from "@civicsmith/ui-shell";
import { interfaceParts } from "../contract.ts";
import { teamShown } from "../src/frame.ts";
import { OPS } from "../src/ops.ts";

// canon:rzqj80 — Every use of another package names an item of its contract
test("every op the frame asks is named as its owner names it", () => {
  assert.deepEqual(misnamed(OPS, { readTeamPage, teamZone, openItems }), []);
});

test("no two of the screens joined stand in each other's way", async () => {
  const { screens } = await interfaceParts();
  assert.doesNotThrow(() => refuseClashes(screens));
});

// canon:4za2hj — The team's display name leads where people read, its short name where an address or a signature is shown
// canon:nasjdn — A team may add its own logo; it is optional, and the team's name is always in words too
test("the frame is told the team's display name and its short name apart, and its logo at the public door's address for it", () => {
  const none = { domain: null, logo: null, stake: null };
  const slug = "harbor-watch" as never;
  assert.deepEqual(teamShown({ identity: { ...none, team: { slug, displayName: null } } }), {
    name: null,
    shortName: slug,
    logo: null,
  });
  assert.deepEqual(teamShown({ identity: { ...none, team: "team_untold" } }), {
    name: null,
    shortName: null,
    logo: null,
  });
  const logo = { sha256: "0".repeat(64) as never, media: "image/png" } as const;
  assert.deepEqual(teamShown({ identity: { ...none, logo, team: { slug, displayName: "Harbor Watch" } } }), {
    name: "Harbor Watch",
    shortName: slug,
    logo: publicPath({ at: "logo" }),
  });
});
