// What Review copy says and offers of one draft, drawn from given readings. They need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord, say, type WordKey } from "@civicsmith/edge-words";
import type { Reading } from "@civicsmith/ui-shell";
import { reviewCopy } from "../src/review.ts";
import { fileOf } from "../src/review-file.ts";
import { beside, copy, DRAFT, determined, draft, evidence, PROJECT, page, sentence, standing } from "./a-draft.ts";
import { AT, drawn, yes } from "./drawn.ts";

const statement = {
  stamp: "s1",
  sentences: [{ ...sentence("Whether the rents are fair."), framed: false }],
  exclusions: [],
};
const words = {
  ...{ title: "The lease", addressed: null, area: null, account: null, relatedWork: null },
  statements: { scope: null, says: null, why_this_subject: null, acknowledgment: null, what_changed: null },
};
const read = (more: object = {}, about: object = {}) =>
  copy({
    ...{ readings: { writer: "dev", read: [] } },
    ...{ author: "dev", lastChange: { what: "words", at: AT, by: { member: "dev" } } },
    ...about,
    copy: { ...{ edition: "first", statement, words, began: [], removed: [], unshown: [] }, ...more },
  });
const grant = (more: object = {}) => ({
  ...{ grant: "RVG-1", recipient: "N. Iyer", removed: null, by: "ana", at: AT, lastDay: null, ended: null },
  ...more,
});
const at = (readings: Readonly<Record<string, Reading<never>>> = {}, memory: object = {}) =>
  drawn(reviewCopy, {
    ...{ subject: PROJECT, within: DRAFT, memory },
    readings: {
      ...{ standing: standing("owner"), court: yes({ tell: false, told: [] }), copy: read(), draft: yes(draft()) },
      ...{ drafts: yes(page([])), others: beside(page([])), grants: yes(page([])), comments: yes(page([])) },
      waiting: yes(page([])),
      ...readings,
    },
  });

// canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
// canon:zds795 — The statement of what was left out leads the review copy
test("a review copy is marked first, then shows what it leaves out, then what a publication would still need", () => {
  const { keys } = at();
  const places = [
    "screen.review-copy.mark",
    codeWord("case-document", "left_out"),
    "screen.review-copy.missing",
    "screen.review-copy.readers",
  ].map((key) => keys.indexOf(key));
  assert.ok(!places.includes(-1));
  assert.deepEqual(
    places,
    places.toSorted((a, b) => a - b),
  );
});

// canon:ypdwnb — The writer's and the publisher's own readings are left out of the list, counted, and the reason stated
test("the writer's own reading is counted apart with why, and more missing than may be told is never told as nothing", () => {
  const missing = { judged: "whole", missing: [], more: true };
  const { says } = at({ copy: read({ missing }) });
  assert.ok(says("screen.review-copy.writer-apart") && says("screen.case.needs-more"));
  assert.ok(!says("screen.case.needs-nothing"));
});

// canon:w2wh7f — Anyone with edit permission writes a draft; only the project's owner issues or revokes a grant
test("an owner alone shares a draft and stops it, and a link that has ended is stopped by nobody", () => {
  const grants = yes(page([grant(), grant({ grant: "RVG-2", ended: { how: "last_day_passed", at: AT } })]));
  const owner = at({ grants });
  assert.equal(owner.acts.filter((one) => one === "revoke_review").length, 1);
  assert.ok(owner.acts.includes("grant_review"));
  const joined = at({ grants, standing: standing("joined") });
  assert.ok(joined.says("screen.review-copy.owner-shares"));
  assert.ok(!joined.acts.includes("grant_review") && !joined.acts.includes("revoke_review"));
});

test("a draft that is published or set aside is shared and commented on no more, though its links are still listed", () => {
  for (const more of [{ aside: true }, { stands: { as: "published", case: "CASE-1", edition: 1 } }]) {
    const { acts, says } = at({ draft: yes(draft({}, more)), grants: yes(page([grant()])) });
    assert.ok(says("screen.review-copy.until-ended"));
    for (const one of ["grant_review", "comment_on_case_draft", "draw_review_copy", "acknowledge_statement"])
      assert.ok(!acts.includes(one), one);
  }
});

// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
test("what a reader sent is offered to be taken in by any member who may contribute, and is told on every page of it", () => {
  const sent = {
    ...{ item: "INBX-1", is: "comment", on: "scope", at: AT, words: "Which schedule?" },
    by: { recipient: "N. Iyer", grant: "RVG-1" },
  };
  for (const one of ["owner", "joined"] as const) {
    const { acts, says } = at({ standing: standing(one), waiting: yes(page([sent])) });
    assert.equal(acts.filter((act) => act === "record_review_reading").length, 1, one);
    assert.ok(!says("screen.review-copy.waiting-none"));
  }
  const { acts, says } = at({ waiting: yes(page([{ ...sent, words: null }])) });
  assert.ok(says("screen.review-copy.waiting-lost") && acts.includes("discard_items"));
  assert.ok(!acts.includes("record_review_reading"));
  assert.ok(at().says("screen.review-copy.waiting-none"));
  assert.ok(!at({}, { waitingOn: ["after"] }).says("screen.review-copy.waiting-none"));
});

// canon:5fbtte — Only a member may export a review copy to a file, stamped on every page, without the recipients or their comments
// canon:s51j82 — Anything leaving the copy addressed to someone carries the in-band stamp
test("the file repeats its stamp on every page, holds the text the stamp is over, and shows no words as its own code", () => {
  const { copy: held } = (
    read({ words: { ...words, title: "<b>The lease</b>" } }) as unknown as {
      value: { copy: object };
    }
  ).value;
  const { name, text } = fileOf({
    file: { format: "", copy: held, leftOut: "readers_and_what_was_said" },
    text: '{"title":"<b>"}',
    stamp: {
      ...{ sha256: "d".repeat(64), date: AT, author: { level: "team" }, bar: { capture: "B", connection: null } },
      ...{ identity: { team: { slug: "lakeshore", displayName: null }, stake: null }, matterStake: null },
    },
  } as unknown as Parameters<typeof fileOf>[0]);
  const head = text.slice(text.indexOf("<thead>"), text.indexOf("</thead>"));
  for (const one of ["d".repeat(64), "2026-10-04", "lakeshore"]) assert.ok(head.includes(one), one);
  assert.ok(text.includes("{&quot;title&quot;:&quot;&lt;b&gt;&quot;}") && !text.includes("<b>"));
  assert.match(name, /^review-copy-dddddddd\.html$/);
});

// canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
// canon:j4vjy6 — A display name is the team's own words, never in signed material, always shown with the slug
test("the file says how each sentence is stated, what began as a machine's draft, and what isn't in it", () => {
  const { copy: held } = (
    read({
      words: { ...words, account: [{ ...sentence("They hid it.", [], "opinion"), framed: true }] },
      ...{ statement: null, removed: ["left_out"], began: [{ part: "account" }], absent: ["relied_on"] },
      evidence: { facts: evidence({ determinations: determined({ says: "It was <i>followed</i>." }) }), undrawn: [] },
    }) as unknown as { value: { copy: object } }
  ).value;
  const { text } = fileOf({
    file: { format: "", copy: held, leftOut: "readers_and_what_was_said" },
    text: "{}",
    stamp: {
      ...{ sha256: "d".repeat(64), date: AT, author: { level: "team" }, bar: null, matterStake: null },
      identity: { team: { slug: "lakeshore", displayName: "The Lake Watch" }, stake: null },
    },
  } as unknown as Parameters<typeof fileOf>[0]);
  const said = (key: WordKey, values?: object) => say((values === undefined ? key : { key, values }) as WordKey, null);
  for (const one of [
    ...["The Lake Watch · lakeshore", said("screen.case.framed"), said(codeWord("case-drafts", "opinion"))],
    ...[said("screen.case.began-machine"), said("screen.shell.expunged"), said("screen.case.not-written")],
    said("screen.review-copy.absent", { count: 1 }),
    "Civicsmith states what the evidence shows: It was &lt;i&gt;followed&lt;/i&gt;.",
  ])
    assert.ok(text.includes(one), one);
  assert.ok(!text.includes(said("screen.case.left-out-none")));
});

// canon:6skcb0 — Each team's administrator chooses whether members are told that a court order can still require material to be shown
test("a member is told what a court can reach before each kind of act that records it", () => {
  const told = [
    ...["grant_review", "comment_on_case_draft", "acknowledge_statement"].map((occasion) => ({ occasion, at: AT })),
  ];
  const { says, acts } = at({ court: yes({ tell: true, told }) });
  assert.ok(acts.includes("draw_review_copy") && says("screen.setup.court-says"));
});
