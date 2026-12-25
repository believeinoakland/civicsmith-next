// Where a search looks and what it is narrowed to: a project's focus, documents named, a selection, what changed, what
// is marked and what awaits a review; and the browse.
import assert from "node:assert/strict";
import { setAsideDocuments } from "@civicsmith/intake-review";
import { createEntity } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import { browse, holdSelection, type Listed, type ListedBy, type Only, search, type Within } from "../../contract.ts";
import { asked, everyPage, idsOf, laneOf, searched, sorted, WHOLE } from "./asks.ts";
import { type CallerName, DUES, TIPS, type World, world } from "./support.ts";

const whole = (document: string) => ({ document: document as never, extent: { kind: "document", ref: "whole" } });
const focus = (project: string): Within => ({ in: "focus", project });
const refusal = (w: World, within: Within, only: Only | null = null, who: CallerName = "ann") =>
  w.refused(who, search, { ask: asked("a", { within, only }), after: null, limit: 5 });

type Browse = {
  readonly kinds?: readonly string[] | null;
  readonly within?: Within;
  readonly only?: Only | null;
  readonly order?: { readonly by: ListedBy; readonly descending: boolean } | null;
  readonly after?: string | null;
  readonly limit?: number;
};
const listing = (w: World, given: Browse = {}, who: CallerName = "ann") =>
  w.done(who, browse, { kinds: null, within: WHOLE, only: null, order: null, after: null, limit: 50, ...given });
const namesOf = (items: readonly Listed[]) => items.map(({ name }) => name);

export const Cases = casesObject({
  // canon:ejktdf — Search, traversal and the assistant's looking start inside the project's selection, with the whole record one visible step away
  // canon:sj96jq — The focus decides what is shown first, never what a member may see
  // canon:ec0aqr — When a member widens to the whole record, the answer says that they did
  "a search in a project looks at what its selection names and its own items, and one of the whole record says it widened":
    async (state, env) => {
      const w = await world(state, env);
      const inside = await w.read("The quay sank.\n", { name: "in.txt" });
      const outside = await w.read("The quay stands.\n", { name: "out.txt" });
      const own = await w.note({ title: "Own", body: "a quay", project: TIPS });
      const named = await w.note({ title: "Named", body: "a quay" });
      const resting = await w.note({ title: "Resting", body: "a quay", cites: [inside] });
      const other = await w.note({ title: "Other", body: "a quay" });
      const make = async (label: string) =>
        String((await w.done("ann", createEntity, { kind: "body", label, aliases: [] } as never)).entity);
      const [quay, pier] = [await make("Quay Board"), await make("Quay Trust")];
      w.tolls.records = [
        { record: "TOLL-1", text: "quay", cites: [whole(inside)] },
        { record: "TOLL-2", text: "quay", cites: [whole(outside)] },
        { record: "TOLL-3", text: "quay" },
      ];
      w.slots.focus.set(TIPS, [inside, named, quay]);
      const answer = await searched(w, "quay", { within: focus(TIPS) });
      assert.deepEqual(answer.within, { in: "focus", project: TIPS, documents: 1, others: 2 });
      assert.deepEqual(
        [idsOf(answer, "passages"), idsOf(answer, "subjects"), idsOf(answer, "tolls")],
        [[inside], [quay], ["TOLL-1"]],
      );
      assert.deepEqual([...idsOf(answer, "team")].sort(), sorted(own, named, resting));
      assert.equal(answer.tally?.inScope, 1);
      assert.deepEqual(idsOf(await searched(w, "state:collected", { within: focus(TIPS) }), "documents"), [inside]);

      const wide = await searched(w, "quay", { within: { in: "whole", from: TIPS } });
      assert.deepEqual(wide.within, { in: "whole", widenedFrom: TIPS });
      assert.equal(idsOf(wide, "team").length, 4);
      assert.ok(idsOf(wide, "team").includes(other) && idsOf(wide, "subjects").includes(pier));
      // One that names nothing finds nothing, and says so; the project's own items are its own all the same.
      const empty = await searched(w, "quay", { within: focus(DUES) });
      assert.deepEqual(empty.within, { in: "focus", project: DUES, documents: 0, others: 0 });
      assert.deepEqual([idsOf(empty, "passages"), idsOf(empty, "team"), idsOf(empty, "tolls")], [[], [], []]);
      assert.equal(empty.tally?.inScope, 0);

      assert.equal(await refusal(w, focus(DUES), null, "bo"), "project_unknown");
      assert.equal(await refusal(w, focus("PROJ-none")), "project_unknown");
      assert.equal(await refusal(w, { in: "whole", from: DUES }, null, "bo"), "project_unknown");
      w.slots.focus.set(TIPS, null);
      assert.equal(await refusal(w, focus(TIPS)), "focus_unreadable");
    },

  "documents named are looked in alone, those the caller may not see left out and not told of": async (state, env) => {
    const w = await world(state, env);
    const one = await w.read("The weir broke.\n", { name: "1.txt" });
    await w.read("The weir held.\n", { name: "2.txt" });
    const secret = await w.bring("cy", "The weir is secret.\n", { limitedTo: [DUES] });
    await w.settle();
    const within: Within = { in: "documents", documents: [one, secret, "INFO-2026-aaaaaaaaaaaaaaaa"] };
    const answer = await searched(w, "weir", { within }, "bo");
    assert.deepEqual([answer.within, idsOf(answer, "passages")], [{ in: "documents", documents: 1, others: 0 }, [one]]);
    assert.equal((await searched(w, "weir", { within }, "cy")).within.in, "documents");
    assert.deepEqual([...idsOf(await searched(w, "weir", { within }, "cy"), "passages")].sort(), sorted(one, secret));
  },

  // canon:wfdzn6 — A selection is held by the system, not by the client
  // canon:7k1ch7 — An expired selection and one that never existed answer identically
  "a selection of the caller's own is looked in, and nobody else's, nor one that ended": async (state, env) => {
    const w = await world(state, env);
    const one = await w.read("The lock leaks.\n", { name: "1.txt" });
    await w.read("The lock holds.\n", { name: "2.txt" });
    const note = await w.note({ title: "A lock" });
    const ask = { of: "things", things: [{ id: one }, { id: note }] } as const;
    const { selection } = await w.done("ann", holdSelection, { ask });
    const within: Within = { in: "selection", selection };
    const answer = await searched(w, "lock", { within });
    assert.deepEqual(
      [answer.within, idsOf(answer, "passages"), idsOf(answer, "team")],
      [{ in: "selection", documents: 1, others: 1 }, [one], [note]],
    );
    assert.equal(await refusal(w, within, null, "bo"), "selection_unknown");
    assert.equal(await refusal(w, within, null, "run"), "selection_unknown");
    w.clock.advance(301_000);
    assert.equal(await refusal(w, within), "selection_unknown");
  },

  // canon:25nyjs — A watch mark is read back only to the member who set it
  // canon:r36beb — "Find in this", and browse
  "a search is narrowed to what changed, what is watched or flagged and what awaits a review, by a passage's document":
    async (state, env) => {
      const w = await world(state, env);
      const early = await w.read("The dam cracked.\n", { name: "1.txt" });
      const old = await w.note({ title: "Dam", body: "old", state: "verified" });
      await w.settle();
      w.clock.advance(60_000);
      const since = new Date(w.clock.now()).toISOString();
      w.clock.advance(60_000);
      const late = await w.read("The dam was mended.\n", { name: "2.txt" });
      const fresh = await w.note({ title: "Dam", body: "new", cites: [early] });
      const make = await w.done("ann", createEntity, { kind: "body", label: "Dam Board", aliases: [] } as never);
      w.tolls.records = [
        { record: "TOLL-1", text: "dam", cites: [whole(early)] },
        { record: "TOLL-2", text: "dam", cites: [whole(late)] },
      ];
      for (const settled of [false, true]) {
        if (settled) await w.settle();
        const changed = await searched(w, "dam", { only: { only: "changed_since", since } });
        assert.deepEqual(
          [idsOf(changed, "passages"), idsOf(changed, "team"), idsOf(changed, "tolls")],
          [[late], [fresh], ["TOLL-2"]],
        );
        const lane = laneOf(changed, "subjects");
        assert.deepEqual(!lane.searched && lane.not, { why: "asks_elsewhere" });
        const awaiting = await searched(w, "dam", { only: { only: "awaiting_review" } });
        assert.deepEqual([...idsOf(awaiting, "passages")].sort(), sorted(early, late));
        assert.deepEqual(idsOf(awaiting, "team"), [fresh]);
      }
      w.slots.watched.set(early, "ann");
      w.slots.watched.set(old, "ann");
      w.slots.watched.set(late, "bo");
      const watched = { only: { only: "watched" } } as const;
      const mine = await searched(w, "dam", watched);
      assert.deepEqual(
        [idsOf(mine, "passages"), idsOf(mine, "team"), idsOf(mine, "tolls"), idsOf(mine, "subjects")],
        [[early], [old], ["TOLL-1"], []],
      );
      assert.deepEqual(idsOf(await searched(w, "dam", watched, "bo"), "passages"), [late]);
      w.slots.flagged.add(late);
      w.slots.flagged.add(String(make.entity));
      const flagged = await searched(w, "dam", { only: { only: "flagged" } });
      assert.deepEqual([idsOf(flagged, "passages"), idsOf(flagged, "subjects")], [[late], [make.entity]]);
      w.slots.marksDown = true;
      assert.equal(await refusal(w, WHOLE, { only: "flagged" }), "marks_unreadable");
    },

  // canon:2fvj3r — Expunging
  // canon:r36beb — "Find in this", and browse
  "a flag whose note is expunged is listed and counted as before, says who removed it, and no note's words find anything":
    async (state, env) => {
      const w = await world(state, env);
      const one = await w.note({ title: "Culvert" });
      await w.note({ title: "Weir" });
      w.slots.flagged.add(one);
      const only = { only: "flagged" } as const;
      const seen = async () => {
        const { items, total } = await listing(w, { only }, "bo");
        const found = await searched(w, "look again", { only }, "bo");
        assert.deepEqual(
          found.lanes.filter((lane) => lane.searched && lane.hits.length > 0),
          [],
        );
        assert.deepEqual(idsOf(await searched(w, "culvert", { only }, "bo"), "team"), [one]);
        return { ids: items.map(({ id }) => String(id)), total, flagged: items[0]?.marks?.flagged };
      };
      const held = await seen();
      assert.deepEqual(
        [held.ids, held.total, held.flagged?.note, held.flagged?.expunged],
        [[one], 1, "look again", null],
      );
      w.slots.noteExpunged.add(one);
      const { flagged, ...after } = await seen();
      assert.deepEqual(after, { ids: [one], total: 1 });
      assert.deepEqual([flagged?.by, flagged?.at, flagged?.note], ["bo", held.flagged?.at, null]);
      assert.deepEqual([flagged?.expunged?.by, flagged?.expunged?.ground], ["cy", "confidential"]);
    },

  "with no slot filled a focus and marks cannot be read, and are said so": async (state, env) => {
    const w = await world(state, env, { bare: true });
    await w.note({ title: "a" });
    assert.equal(await refusal(w, focus(TIPS)), "focus_unreadable");
    assert.equal(await refusal(w, WHOLE, { only: "watched" }), "marks_unreadable");
    assert.equal((await listing(w)).items[0]?.marks, null);
  },

  // canon:h231mb — One search answers in lanes, each in its own order, with no ranking or total across them
  // canon:13fwm1 — The tally is bounded and publishes its bound
  "a focus of more documents than are carried over at once is read to its end, and says that it was cut": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const documents = await w.manyNamed(1_003, (n) => `Berth ${n}`);
    await w.settle();
    w.slots.focus.set(TIPS, documents);
    w.tolls.records = [
      { record: "TOLL-both", text: "berth", cites: [whole(documents[0] ?? ""), whole(documents.at(-1) ?? "")] },
      { record: "TOLL-last", text: "berth", cites: [whole([...documents].sort().at(-1) ?? "")] },
    ];
    const first = laneOf(await searched(w, "berth", { within: focus(TIPS), lanes: ["documents"] }), "documents");
    assert.ok(first.searched && first.looked === "bounded");
    assert.deepEqual(first.cuts, [{ by: "within" }]);
    const all = await everyPage(w, "berth", "documents", { within: focus(TIPS) }, 200);
    assert.deepEqual([...all.ids].sort(), [...documents].sort());
    const tolls = await everyPage(w, "berth", "tolls", { within: focus(TIPS) }, 1);
    assert.deepEqual([...tolls.ids].sort(), ["TOLL-both", "TOLL-last"], "each once");
    // One of a later batch rests on a document of the first that the search is not narrowed to.
    const inOrder = [...documents].sort();
    const [set = ""] = inOrder;
    w.tolls.records = [
      { record: "TOLL-both", text: "berth", cites: [whole(set), whole(inOrder.at(-1) ?? "")] },
      { record: "TOLL-last", text: "berth", cites: [whole(inOrder.at(-1) ?? "")] },
    ];
    await w.done("ann", setAsideDocuments, { documents: [set], reason: "a duplicate" } as never);
    const only = { only: "awaiting_review" } as const;
    const awaiting = await everyPage(w, "berth", "tolls", { within: focus(TIPS), only }, 1);
    assert.deepEqual([...awaiting.ids].sort(), ["TOLL-both", "TOLL-last"]);
    // The narrower lane cut in the same way.
    w.tolls.most = 5_000;
    w.tolls.records = documents.map((document, n) => ({ record: `TOLL-${n}`, amount: 9, cites: [whole(document)] }));
    const query = "berth tolls.amount:9";
    const narrowed = laneOf(await searched(w, query, { lanes: ["documents"] }), "documents");
    assert.ok(narrowed.searched && narrowed.looked === "bounded");
    assert.deepEqual(narrowed.cuts, [{ by: "narrowing", lane: "tolls" }]);
    const joined = await everyPage(w, query, "documents", {}, 200);
    assert.deepEqual([...joined.ids].sort(), [...documents].sort());
    const { tally } = await searched(w, query, { lanes: ["passages"], join: "all" });
    assert.deepEqual([tally?.inScope, tally?.cuts], [1_000, [{ by: "narrowing", lane: "tolls" }]]);
    const whole_ = await searched(w, "berth", { lanes: ["passages"] });
    assert.deepEqual([whole_.tally?.inScope, whole_.tally?.counted, whole_.tally?.cuts], [1_003, 1_000, []]);
  },

  // canon:r36beb — "Find in this", and browse
  // canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
  "a browse lists what the caller may see in one order, counts it whole, and pages through it": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read("A page.\n", { name: "Charter.txt" });
    await w.settle();
    const verified = await w.note({ title: "Alpha", state: "verified" });
    w.clock.advance(1_000);
    const jot = await w.note({ title: "Bravo", project: DUES });
    w.clock.advance(1_000);
    const untitled = await w.note({});
    const subject = await w.done("ann", createEntity, { kind: "body", label: "Delta", aliases: [] } as never);
    w.slots.watched.set(jot, "cy");
    w.slots.flagged.add(verified);
    for (const settled of [false, true]) {
      if (settled) await w.settle();
      const all = await listing(w);
      assert.deepEqual([all.total, all.awaitingReview, all.items.length], [5, 3, 5]);
      assert.deepEqual(namesOf(all.items).slice(2), ["Bravo", "Alpha", "Charter.txt"]);
      assert.deepEqual([all.leftOut, all.unread, all.within], [[], false, { in: "whole", widenedFrom: null }]);
      const outsider = await listing(w, {}, "bo");
      assert.deepEqual([outsider.total, outsider.awaitingReview], [4, 2]);
      const byName = await listing(w, { order: { by: "name", descending: false } });
      assert.deepEqual(namesOf(byName.items), ["Alpha", "Bravo", "Charter.txt", "Delta", null]);
      for (const by of ["changed", "name", "kind", "state"] as const)
        for (const descending of [true, false]) {
          const order = { by, descending };
          const once = (await listing(w, { order })).items.map((one) => one.id);
          const paged: string[] = [];
          let after: string | null = null;
          do {
            const page: Awaited<ReturnType<typeof listing>> = await listing(w, { order, after, limit: 2 });
            paged.push(...page.items.map((one) => one.id));
            assert.equal(page.total, 5);
            after = page.next;
          } while (after !== null);
          assert.deepEqual(paged, once, `${by} ${descending}`);
        }
      const kinds = await listing(w, { kinds: ["note", "document"] });
      assert.deepEqual([...kinds.items.map((one) => String(one.id))].sort(), sorted(document, verified, untitled));
      const awaiting = await listing(w, { only: { only: "awaiting_review" } });
      assert.deepEqual([awaiting.total, awaiting.leftOut], [3, ["subject"]]);
      const watched = await listing(w, { only: { only: "watched" } }, "cy");
      assert.deepEqual(
        watched.items.map((one) => [one.id, one.marks]),
        [[jot, { watched: true, flagged: null }]],
      );
      const flagged = await listing(w, { only: { only: "flagged" } });
      assert.deepEqual(flagged.items[0]?.marks?.flagged?.note, "look again");
    }
    w.slots.focus.set(TIPS, [document, subject.entity]);
    const focused = await listing(w, { within: focus(TIPS) });
    assert.deepEqual([...focused.items.map((one) => String(one.id))].sort(), sorted(document, String(subject.entity)));
    const refused = (args: Browse, who: CallerName = "ann") =>
      w.refused(who, browse, { kinds: null, within: WHOLE, only: null, order: null, after: null, limit: 5, ...args });
    assert.equal(await refused({ kinds: ["finding"] }), "kind_unknown");
    assert.equal(await refused({ after: "x" }), "position_malformed");
    assert.equal(await refused({ within: focus(DUES) }, "bo"), "project_unknown");
    assert.equal(await refused({ only: { only: "changed_since", since: "x" } }), "arguments_malformed");
  },
});
