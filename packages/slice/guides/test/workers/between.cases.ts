// Guides between teams: the file a guide is given away as, and another team's file held as a copy.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  adoptGuide,
  GUIDE_LIMITS,
  type GuideBody,
  guideHistory,
  guidesInForce,
  retireGuide,
  reviewGuide,
  shareGuide,
  takeInGuide,
  withdrawGuide,
} from "../../contract.ts";
import {
  act,
  ask,
  COMPLAINT,
  foreseesNothing,
  look,
  namedReading,
  procedure,
  reading,
  refuses,
  route,
  teams,
  type World,
  world,
  write,
} from "./support.ts";

/** A guide's file as another team, whose slug is the one given, would send it. */
async function fileFrom(w: World, body: GuideBody = reading(), team: string | null = "berkeley-team") {
  const ours = w.now.team;
  const { id } = await teams(w, "ann", body);
  w.now.team = team;
  const file = await act(w, "ann", shareGuide, { guide: id, for: "another_team", reason: "They asked." });
  w.now.team = ours;
  await act(w, "ann", withdrawGuide, { guide: id, reason: "Sent." });
  await act(w, "ann", retireGuide, { guide: id, reason: "Sent." });
  return file;
}

export const Cases = casesObject({
  // canon:gaj5pq — Civicsmith ships a library of guides, teams keep their own, and the AI loads the guide for the kind it reads
  "a guide of the team's is given away as its text and the team's name, and nothing of its members": async (state) => {
    const w = await world(state);
    const { id } = await teams(w, "ann");
    await act(w, "bo", reviewGuide, { guide: id, words: "It misses the recusals." });
    const args = { guide: id, for: "another_team", reason: "Berkeley asked for it." } as const;
    await foreseesNothing(w, "bo", shareGuide, args);
    const { file, digest } = await act(w, "bo", shareGuide, args);
    assert.equal(digest, sha256(file));
    assert.deepEqual(JSON.parse(file), { civicsmith_guide: 1, guide: reading(), team: "oakland-team" });
    w.now.team = null;
    const unnamed = await act(w, "bo", shareGuide, { ...args, for: "civicsmith" });
    assert.equal(JSON.parse(unnamed.file).team, null);
    const history = await look(w, "cy", guideHistory, { guide: id, after: null, limit: 9 });
    assert.deepEqual(
      history.items.slice(2).map((one) => (one.did === "shared" ? [one.for, one.reason] : one.did)),
      [
        ["another_team", args.reason],
        ["civicsmith", args.reason],
      ],
    );
  },

  "only the team's guide is shared, and a procedure guide not for Civicsmith's library": async (state) => {
    const w = await world(state);
    const own = await write(w, "ann");
    const reason = "They asked.";
    await refuses(w, "ann", shareGuide, { guide: own.id, for: "another_team", reason }, "guide_not_teams");
    const { id } = await teams(w, "ann", procedure());
    await refuses(w, "ann", shareGuide, { guide: id, for: "civicsmith", reason }, "library_holds_reading");
    await refuses(
      w,
      "ann",
      shareGuide,
      { guide: id, for: "civicsmith", reason: "" },
      "library_holds_reading",
      "text_malformed",
    );
    await act(w, "ann", shareGuide, { guide: id, for: "another_team", reason });
  },

  // canon:t27grc — A member's reading guide is the team's when its author adopts it; another member's review is shown beside it, not an approval
  // canon:bdshj6 — A package from another team proves integrity, not authorship
  "another team's guide is held as a copy, in force for no one until any member adopts it": async (state) => {
    const w = await world(state);
    const { file, digest } = await fileFrom(w);
    await foreseesNothing(w, "bo", takeInGuide, { file });
    const { guide, already } = await act(w, "bo", takeInGuide, { file });
    assert.equal(already, false);
    assert.deepEqual(guide.origin, { from: "another_team", team: "berkeley-team", digest, broughtBy: "bo" });
    assert.deepEqual([guide.standing, guide.body], [{ state: "copy" }, reading()]);
    const documents = [reading().document];
    assert.equal((await look(w, "bo", guidesInForce, { documents, own: true }))[0]?.inForce, null);
    // The member who brought it did not write it, so may review it before and after another adopts it.
    await act(w, "bo", reviewGuide, { guide: guide.id, words: "It reads well." });
    const adopted = await act(w, "cy", adoptGuide, { guide: guide.id });
    assert.equal(adopted.guide.standing.state, "team");
    await act(w, "bo", reviewGuide, { guide: guide.id, words: "It still does." });
    await act(w, "ann", withdrawGuide, { guide: guide.id, reason: "Not ours." });
    await refuses(w, "cy", retireGuide, { guide: guide.id, reason: "Not ours." }, "not_its_author");
    const retired = await act(w, "bo", retireGuide, { guide: guide.id, reason: "Not ours." });
    assert.equal(retired.standing.state, "retired");
    const history = await look(w, "cy", guideHistory, { guide: guide.id, after: null, limit: 9 });
    assert.deepEqual(
      history.items.map((one) => one.did),
      ["taken_in", "adopted", "withdrawn", "retired"],
    );
  },

  "a file already held answers the guide held wherever it stands, and one retired is taken in anew": async (state) => {
    const w = await world(state);
    const { file } = await fileFrom(w, procedure());
    const { guide } = await act(w, "bo", takeInGuide, { file });
    await act(w, "bo", adoptGuide, { guide: guide.id });
    w.now.kinds = [];
    const again = await act(w, "cy", takeInGuide, { file });
    assert.deepEqual([again.already, again.guide.id, again.guide.standing.state], [true, guide.id, "team"]);
    const history = await look(w, "cy", guideHistory, { guide: guide.id, after: null, limit: 9 });
    assert.equal(history.items.length, 2, "nothing was written");
    w.now.kinds = [COMPLAINT];
    await act(w, "bo", withdrawGuide, { guide: guide.id, reason: "Old." });
    await act(w, "bo", retireGuide, { guide: guide.id, reason: "Old." });
    const anew = await act(w, "cy", takeInGuide, { file });
    assert.deepEqual([anew.already, anew.guide.id === guide.id], [false, false]);
  },

  "two members who adopt one copy at once leave one adoption": async (state) => {
    const w = await world(state);
    const { file } = await fileFrom(w);
    const { id } = (await act(w, "ann", takeInGuide, { file })).guide;
    const both = await Promise.all([ask(w, "bo", adoptGuide, { guide: id }), ask(w, "cy", adoptGuide, { guide: id })]);
    assert.deepEqual(
      both.map((one) => (one.ok ? "adopted" : one.code)),
      ["adopted", "guide_is_teams"],
    );
    const history = await look(w, "ann", guideHistory, { guide: id, after: null, limit: 9 });
    assert.deepEqual(
      history.items.map((one) => [one.did, one.by]),
      [
        ["taken_in", "ann"],
        ["adopted", "bo"],
      ],
    );
  },

  "a file that names no team is held as one, and no team named is proved": async (state) => {
    const w = await world(state);
    const { file } = await fileFrom(w, reading(), null);
    const { guide } = await act(w, "bo", takeInGuide, { file });
    assert.ok(guide.origin.from === "another_team" && guide.origin.team === null);
  },

  "anything but a guide's file, byte for byte, is unreadable": async (state) => {
    const w = await world(state);
    const { file } = await fileFrom(w);
    const changed = (change: (value: any) => void) => {
      const value = JSON.parse(file);
      change(value);
      return JSON.stringify(value);
    };
    const bad = [
      "",
      "{",
      "[]",
      "null",
      ` ${file}`,
      JSON.stringify(JSON.parse(file), null, 1),
      file.replace('"civicsmith_guide":1', '"civicsmith_guide":2'),
      changed((value) => delete value.team),
      changed((value) => (value.author = "ann")),
      changed((value) => (value.team = "Not A Slug")),
      changed((value) => (value.guide.verdict = "approved")),
      changed((value) => (value.guide.items[0].grade = "A")),
      changed((value) => (value.guide.items = "none")),
      changed((value) => (value.guide.document = { by: "named" })),
      `${"[".repeat(100_000)}${"]".repeat(100_000)}`,
      `"${"x".repeat(GUIDE_LIMITS.file)}"`,
    ];
    for (const text of bad) await refuses(w, "bo", takeInGuide, { file: text }, "guide_file_unreadable");
    await refuses(w, "dee", takeInGuide, { file: "" }, "capability_missing", "guide_file_unreadable");
  },

  "a file's guide is judged as one written here": async (state) => {
    const w = await world(state);
    const { file } = await fileFrom(w, procedure());
    const other = await fileFrom(w);
    w.now.kinds = [];
    await refuses(w, "bo", takeInGuide, { file }, "action_kind_unknown");
    const unsourced = file.replace("P.E.B.L. § 9(1)", "");
    await refuses(w, "bo", takeInGuide, { file: unsourced }, "action_kind_unknown", "route_unsourced");
    const unknown = other.file.replace("meeting_minutes", "poetry");
    await refuses(w, "bo", takeInGuide, { file: unknown }, "document_kind_unknown");
    const long = other.file.replace("Quorum", "x".repeat(81));
    await refuses(w, "bo", takeInGuide, { file: long }, "guide_malformed");
    w.now.rules = () => [{ item: 0, field: "label" }];
    await refuses(w, "bo", takeInGuide, { file: other.file }, "guide_loosens_rules");
  },

  "the largest guides the limits allow are shared and taken in": async (state) => {
    const w = await world(state);
    // A quotation mark takes two characters of a file, the most any character a guide may hold takes.
    const quotes = (n: number) => '"'.repeat(n);
    const after = Array.from({ length: 20 }, (_, n) => `a${n}`.padEnd(GUIDE_LIMITS.outcome, "a"));
    const whole = route({ route: quotes(500), expect: quotes(500), citation: quotes(200), after });
    const look1 = { label: quotes(80), lookFor: quotes(500), where: quotes(200) };
    for (const body of [
      procedure(COMPLAINT, ...new Array(50).fill(whole)),
      namedReading(quotes(80), ...new Array(50).fill(look1)),
    ]) {
      const { file } = await fileFrom(w, body, "a".repeat(20));
      assert.deepEqual((await act(w, "bo", takeInGuide, { file })).guide.body, body);
    }
  },
});
