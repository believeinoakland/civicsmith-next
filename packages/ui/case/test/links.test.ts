// The links from a member's screens to the public pages of a case, held against the address at which the public door
// serves each.
import assert from "node:assert/strict";
import test from "node:test";
import { type PublicTarget, publicPath, readPublicPath } from "@civicsmith/slice-public-read";
import { standsAs } from "../src/case-drafts.ts";
import { entryAt, publicDocketOf } from "../src/docket-seen.ts";
import { ownCase } from "../src/imported-seen.ts";
import { publicCase } from "../src/parts.ts";

const CASE = "CASE-2026-2k7m2p9qa3xtn6bw";
type Of = Extract<PublicTarget, { readonly at: "case" }>["case"];
const of = CASE as Of;

// canon:bas156 — Published case
// canon:t5sg25 — A citation names an edition, and is never silently redirected
test("each link to a case, an edition, its docket and an entry leads to the page that the public door serves", () => {
  const links: readonly (readonly [string, PublicTarget])[] = [
    [publicCase(CASE), { at: "case", case: of, edition: null }],
    [publicCase(CASE, 2), { at: "case", case: of, edition: 2 }],
    [publicDocketOf(CASE), { at: "docket", case: of, after: null }],
    [entryAt(CASE, 7), { at: "entry", case: of, entry: 7 }],
  ];
  for (const [link, target] of links) {
    assert.equal(link, publicPath(target));
    const read = readPublicPath(link);
    assert.deepEqual(read.ok && read.value.target, target);
  }
});

test("the editions in the list of a project's drafts, and a case of the team's own, lead there", () => {
  const address = JSON.stringify(publicPath({ at: "case", case: of, edition: 2 }));
  const stands = { as: "published", case: CASE, edition: 2 };
  const draft = { draft: "DRAFT-1", title: "The lease", stands, aside: false };
  assert.ok(JSON.stringify(standsAs(draft as never)).includes(address));
  assert.ok(JSON.stringify(ownCase(CASE, 2)).includes(address));
});
