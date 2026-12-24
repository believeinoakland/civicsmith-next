// Words that may not be held, removed wherever they stand; what a project's publisher opened to the team; and what a
// search is told.
import assert from "node:assert/strict";
import { bundleHistory, readBundle } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { by, type CasesEnv, CONFIDENTIAL, DUES, LISTING, TIPS, UNLAWFUL, value, type World, world } from "./support.ts";

const SECRET = "The clerk was ill that week.";
const REASON = "It tells of somebody's health.";

/** A determination whose cause and whose comparison hold the same words that may not be held. */
async function told(w: World) {
  const scene = await w.scene();
  const { stated, shown, norm, requires, event, office } = scene;
  const row = { requires, did: { piece: shown }, reading: "diverges", note: by(`${SECRET}\n`) } as const;
  const comparison = { project: TIPS, event, office, norms: [{ norm, portion: null, rows: [row] }], unanswered: [] };
  const sent = await w.ask("run", C.proposeComparison as never, { request: null, proposal: comparison } as never);
  assert.ok(sent.ok);
  const { proposal } = sent.value as { readonly proposal: string };
  const cause = { says: by(SECRET), shownBy: [{ piece: shown }] };
  const determination = await w.determines({ ...stated, cause });
  const act = (await w.shownOf(determination)).cause?.says.act ?? assert.fail("no cause is stated");
  const expunge = (over: object = {}, who: "bo" | "cy" = "bo") =>
    w.ask(who, C.expungeFromDeterminations, {
      what: [{ act }],
      ground: UNLAWFUL,
      reason: REASON,
      ...over,
    } as never);
  return { ...scene, determination, act, proposal, expunge };
}

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "words expunged go from the record, every earlier version of it and the comparison that holds them, and the outcome stays":
    async (state, env: CasesEnv) => {
      const w = await world(state, env);
      const { determination, act, expunge } = await told(w);
      const { seen } = await w.shownOf(determination);
      await w.done("bo", C.reevaluate, { determination, seen, findings: null, reason: by("As it stands.") });
      assert.deepEqual(w.keeps(SECRET).toSorted(), ["comparison_words", "words"]);
      const listing = await w.ask("cy", C.expungeFromDeterminations, {
        what: [{ act }],
        ground: UNLAWFUL,
        reason: REASON,
      });
      assert.deepEqual(listing, { ok: false, code: "nothing_there", items: [act] });
      const demand = { ground: "lawful_demand", demandKind: "subpoena", demand: "No. 7" };
      for (const [over, code] of [
        [{ what: [{ act }, { act: "act-none" }] }, "nothing_there"],
        [{ ground: demand }, "demand_kind_unlisted"],
        [{ ground: { ground: "court_order", order: " " } }, "ground_incomplete"],
        [{ reason: " " }, "text_malformed"],
      ] as const) {
        const refused = await expunge(over);
        assert.equal(!refused.ok && refused.code, code);
      }
      assert.ok((await expunge()).ok);
      assert.deepEqual(w.keeps(SECRET), []);
      const read = await w.shownOf(determination);
      assert.deepEqual(
        [read.cause?.says, read.norms[0]?.outcome],
        [{ act, words: null, drafted: null }, "noncompliant"],
      );
      assert.deepEqual(await w.done("bo", C.openComparisons, { request: null, after: null, limit: 9 }), []);
      const ctx = await w.as("bo");
      const { record } = w.start;
      assert.ok(!JSON.stringify(value(readBundle(record, ctx, determination))).includes(SECRET));
      const { revisions } = value(bundleHistory(record, ctx, determination, 0, 50));
      assert.equal(revisions.length, 1, "no earlier version is kept");
      assert.equal(w.fed().at(-1)?.[1], "expunged");
      const again = await expunge();
      assert.equal(!again.ok && again.code, "nothing_there");
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a comparison expunged takes its words from a determination and from why another comparison was set aside": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { determination, proposal, event, office, norm, expunge } = await told(w);
    const plain = { project: TIPS, event, office, norms: [{ norm, portion: null, rows: [] }], unanswered: [] };
    const sent = await w.ask("bo", C.proposeComparison as never, { request: null, proposal: plain } as never);
    assert.ok(sent.ok);
    await w.done("bo", C.setComparisonAside, { ...(sent.value as object), reason: SECRET } as never);
    assert.ok((await expunge({ what: [{ comparison: proposal }] })).ok);
    assert.deepEqual([w.keeps(SECRET), (await w.shownOf(determination)).cause?.says.words], [[], null]);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a hold on the record stops an expunging for confidentiality alone, and one that goes on is told of to who keeps the holds":
    async (state, env: CasesEnv) => {
      const w = await world(state, env);
      const { determination, expunge } = await told(w);
      w.here.hold = determination;
      const code = async (over: object) => {
        const answer = await expunge(over);
        return answer.ok ? "accepted" : answer.code;
      };
      assert.equal(await code({ ground: CONFIDENTIAL }), "hold_in_place");
      w.here.hold = null;
      assert.equal(await code({ ground: CONFIDENTIAL }), "hold_unknown");
      const under = () => C.determinationsExpungedUnderHold(w.determinations, null, 10);
      assert.deepEqual([under().expunged, w.keeps(SECRET).length], [[], 2]);
      w.here.hold = determination;
      assert.equal(await code({}), "accepted");
      const { expunged, next } = under();
      assert.deepEqual(
        expunged.map((one) => [one.project, one.ground, one.by, one.hold]),
        [[TIPS, "unlawful_to_hold", "bo", "in_place"]],
      );
      assert.deepEqual(C.determinationsExpungedUnderHold(w.determinations, next, 10).expunged, []);
    },

  // canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  "once a project's publisher opens its thinking to the team any member reads its records and acts on none, and what tells of a source is withheld":
    async (state, env: CasesEnv) => {
      const w = await world(state, env);
      const { determination, act, shown, norm, stated, event } = await told(w);
      let to: "closed" | "team" = "closed";
      const tells = new Set<string>();
      const reader = (project: string) =>
        project === TIPS ? { to, tellsOfSource: (what: string) => tells.has(what) } : null;
      value(C.registerOpened(w.determinations, reader as never));
      const read = { determination };
      assert.equal(await w.refused("dee", C.readDetermination, read), "determination_unknown");
      to = "team";
      const opened = await w.shownOf(determination, "dee");
      assert.deepEqual([opened.withheld, opened.cause?.says.words], [false, SECRET]);
      assert.equal((await w.done("cy", C.determinations, LISTING)).items.length, 1);
      const link = { breach: determination, norm, portion: null, by: determination, why: null };
      assert.equal(await w.refused("dee", C.linkCure, link), "project_absent");
      assert.equal(await w.refused("dee", C.determine, { ...stated, project: DUES }), "project_absent");
      tells.add(act).add(shown.document);
      const outside = await w.shownOf(determination, "dee");
      assert.deepEqual(
        [outside.withheld, outside.cause, outside.act.shownBy, outside.norms[0]?.rows],
        [true, { says: { act, words: null, drafted: null }, shownBy: [] }, [], []],
      );
      tells.add(event).add(norm);
      const covered = await w.shownOf(determination, "dee");
      assert.deepEqual([covered.act.event, covered.act.actors, covered.norms], [null, [], []]);
      for (const by_ of [{ event }, { norm }])
        assert.deepEqual((await w.done("dee", C.determinations, { ...LISTING, ...by_ })).items, []);
      assert.equal((await w.shownOf(determination)).cause?.says.words, SECRET, "a participant reads it whole");
    },

  // canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
  "a search finds a determination's cause and notes by the words they have, with whether a machine wrote them": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { stated, norm, requires, shown } = await w.scene();
    const draft = `draft-${"0".repeat(32)}`;
    const note = { words: "It took thirty days.", drafted: { draft, edited: false } } as unknown as C.Wording;
    const rows = [{ requires, did: null, reading: "diverges" as const, note }];
    const determination = await w.determines({
      ...stated,
      norms: [{ norm, portion: null, outcome: "noncompliant", rows, questions: [] }],
      cause: { says: by("Nobody was told."), shownBy: [{ piece: shown }] },
    });
    const item = value(readBundle(w.start.record, await w.as("bo"), determination));
    const [text] = C.DETERMINATIONS_TEAM_TEXTS.filter(({ type }) => type === item.type);
    assert.deepEqual(
      text?.read(item)?.parts.toSorted((a, b) => (a.part < b.part ? -1 : 1)),
      [
        { part: "cause", text: "Nobody was told.", machineWritten: false },
        { part: "note", text: "It took thirty days.", machineWritten: true },
      ],
    );
  },
});
