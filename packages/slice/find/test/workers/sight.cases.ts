// What a call may not see moves nothing it is told, and what it may see it finds at once.
import assert from "node:assert/strict";
import { stateReading } from "@civicsmith/intake-interpretation";
import { setAsideDocuments } from "@civicsmith/intake-review";
import { openToTeam } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import { createEntity, resolve } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  browse,
  countMatches,
  countValues,
  type FoundInThis,
  findInThis,
  findStanding,
  type SearchAnswer,
  search,
  searchStanding,
  stillSeen,
  type Within,
} from "../../contract.ts";
import { gated } from "../../src/gate.ts";
import { FindState } from "../../src/state.ts";
import { asked, everyPage, hitsOf, idsOf, laneOf, searched, sorted, WHOLE } from "./asks.ts";
import { docx } from "./made.ts";
import { type CallerName, DUES, everyRow, id, TIPS, tableOf, value, type World, world } from "./support.ts";

const para = (n: number) => ({ kind: "doc-para", para: n, ref: `paragraph ${n + 1}` });
const whole = (document: string) => ({ document: document as never, extent: { kind: "document", ref: "whole" } });

/** Everything find tells a caller of a word: each read, but for the instant and the opaque positions. */
async function told(w: World, who: CallerName, word: string): Promise<string> {
  const within: Within = { in: "whole", from: null };
  const answers = [
    await w.done(who, search, { ask: asked(`${word} nowhere`), after: null, limit: 1 }),
    await w.done(who, search, { ask: asked(word), after: null, limit: 200 }),
    await w.done(who, search, { ask: asked(`${word} sort:name:asc`), after: null, limit: 200 }),
    await w.done(who, countMatches, { ask: asked(`${word} OR grade:B`) }),
    await w.done(who, countValues, { ask: asked("name:txt OR state:draft"), lane: "team", field: "type" }),
    await w.done(who, browse, { kinds: null, within, only: null, order: null, after: null, limit: 200 }),
  ];
  return JSON.stringify(answers, (key, held: unknown) => (key === "at" || key === "next" ? held !== null : held));
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:m3nb22 — A count is a disclosure
  // canon:6ay3kf — Relevance is computed only over what the viewer can see
  "whatever changes in a hidden project, an outsider's every answer is the same, field by field": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const open = await w.read("The levy, the levy: a short notice.\n", { name: "open.txt" });
    await w.read("A long page that says levy once among many other words of no matter.\n", { name: "other.txt" });
    await w.note({ title: "Levy", body: "The levy is due.", cites: [open] });
    w.tolls.records = [{ record: "TOLL-1", text: "levy", cites: [whole(open)] }];
    await w.settle();
    const before = await told(w, "bo", "levy");

    const hidden: Id<string>[] = [];
    for (let n = 0; n < 40; n += 1)
      hidden.push(
        await w.note({ title: `Levy ${n}`, body: `notice levy ${"rare ".repeat(n)}`, project: DUES, cites: [open] }),
      );
    hidden.push(await w.note({ title: "Levy", body: "levy levy", limitedTo: [DUES] }));
    const secret = await w.bring("cy", "The levy levy levy notice.\n", { name: "secret.txt", limitedTo: [DUES] });
    w.tolls.records.push({ record: "TOLL-2", text: "levy", cites: [whole(open)], seenBy: ["ann", "cy"] });
    assert.equal(await told(w, "bo", "levy"), before, "before the index has taken any of it in");
    await w.settle();
    assert.equal(await told(w, "bo", "levy"), before, "and after");
    const mine = await searched(w, "levy", {}, "cy", null, 200);
    assert.equal(idsOf(mine, "team").filter((one) => hidden.includes(id(one))).length, 41);
    assert.ok(idsOf(mine, "passages").includes(secret));
    assert.ok(!idsOf(await searched(w, "levy", {}, "bo"), "passages").includes(secret));

    // Opened to the team, it is in the next answer, whether or not the index has heard of it; and so is its closing.
    await w.done("cy", openToTeam, { documents: [secret], reason: "it is public now" });
    assert.ok(idsOf(await searched(w, "levy", {}, "bo"), "passages").includes(secret));
    assert.ok(idsOf(await searched(w, "secret.txt", {}, "bo"), "documents").includes(secret));
    await w.settle();
    assert.ok(idsOf(await searched(w, "levy", {}, "bo"), "passages").includes(secret));
    await w.limit("cy", secret, [DUES]);
    const closed = await searched(w, "levy", {}, "bo");
    assert.ok(!idsOf(closed, "passages").includes(secret) && !closed.documents.some((one) => one.document === secret));
    assert.ok(idsOf(await searched(w, "levy", {}, "cy"), "passages").includes(secret));
  },

  // canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
  // canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
  // canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
  // canon:m3nb22 — A count is a disclosure
  "of two states of the same data the later leads, linked, for whoever sees both, and nobody else learns of it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const CITY = "City of Harborview";
    await w.done("ann", createEntity, { kind: "institution", label: CITY, aliases: [] });
    /** A count of one election, with what a member says it holds and how settled its heading says that is. */
    const count = async (name: string, heading: string, is: "preliminary" | "final", counted = "Votes cast") => {
      const lines = [CITY, heading, "Election of November 3, 2026", `${counted}: 151,220`];
      const document = await w.read(`${lines.join("\n")}\n`, { name });
      const at = async (words: string) => {
        const lane = laneOf(await searched(w, `"${words}"`, { lanes: ["passages"] }), "passages");
        const hits = lane.searched && lane.of === "passages" ? lane.hits : [];
        return { place: hits.find((hit) => hit.document === document)?.place as never, quote: words };
      };
      const data = {
        part: null,
        measures: { what: counted.toLowerCase(), of: [{ name: CITY }], ...(await at(counted)) },
        period: { unit: "day", start: "2026-11-03", end: "2026-11-03", ...(await at("November 3, 2026")) },
        standing: { is, ...(await at(heading)) },
      } as const;
      await w.done("ann", stateReading, { document, data: [data], justification: "I read it." });
      return document;
    };
    const certified = await count("a count certified.txt", "Certified results", "final");
    const other = await w.read("Nothing of it.\n", { name: "b count elsewhere.txt" });
    const night = await count("c count of the night.txt", "Unofficial results", "preliminary");
    await w.settle();

    const found = async (who: CallerName, query: string) => {
      const answer = await searched(w, query, { lanes: ["documents"] }, who);
      const { data } = answer.documents.find(({ document }) => document === night) ?? assert.fail("not found");
      const { standing, brought } = data;
      assert.ok(brought !== null);
      const quote = standing !== null && typeof standing === "object" ? [standing.is, standing.quote] : standing;
      return [idsOf(answer, "documents"), quote, brought.why, brought.later];
    };
    const own = ["preliminary", "Unofficial results"];
    const later = [{ document: certified, standing: "final", words: "Certified results" }];
    // With no words the last changed would come first.
    assert.deepEqual(await found("bo", "state:collected"), [[certified, night, other], own, "none_yet", later]);
    assert.deepEqual(await found("bo", "count sort:name:desc"), [[night, other, certified], own, "none_yet", later]);
    // canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
    // Two of which nothing tells the later stand together too, as they stood.
    const one = await count("d tally one.txt", "First results", "preliminary", "Ballots mailed");
    const between = await w.read("Nothing of it either.\n", { name: "e tally elsewhere.txt" });
    const two = await count("f tally two.txt", "More results", "preliminary", "Ballots mailed");
    await w.settle();
    assert.deepEqual(idsOf(await searched(w, "name:tally"), "documents"), [two, one, between]);
    const listed = (order: { by: "changed"; descending: boolean } | null) =>
      w.done("bo", browse, { kinds: ["document"], within: WHOLE, only: null, order, after: null, limit: 10 });
    const { items } = await listed(null);
    assert.deepEqual(
      items.map(({ id: item }) => item),
      [two, one, between, certified, night, other],
    );
    assert.deepEqual(items.find(({ id: item }) => item === night)?.data?.brought?.later, later);
    const chosen = await listed({ by: "changed", descending: true });
    assert.deepEqual(
      chosen.items.map(({ id: item }) => item),
      [two, between, one, night, other, certified],
    );
    for (const each of [one, between, two])
      await w.done("ann", setAsideDocuments, { documents: [each], reason: "done" } as never);
    await w.limit("ann", certified, [DUES]);
    assert.deepEqual(await found("bo", "state:collected set_aside:no"), [[night, other], own, "none_needed", []]);
    assert.deepEqual((await found("cy", "state:collected"))[3], later);
  },

  // canon:88715r — The index is maintained in the same write that changes what it indexes
  "a member finds what they just wrote, changed or removed, before and after the index has taken it in": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const note = await w.note({ title: "Draft", body: "The dredger is late." });
    const team = async (query: string) => idsOf(await searched(w, query, { lanes: ["team"], join: "all" }), "team");
    assert.deepEqual(await team("dredger"), [note]);
    await w.settle();
    assert.deepEqual(await team("dredger"), [note]);
    await w.note({ title: "Draft", body: "The barge is late.", revises: note });
    assert.deepEqual([await team("dredger"), await team("barge")], [[], [note]]);
    await w.settle();
    assert.deepEqual([await team("dredger"), await team("barge")], [[], [note]]);
    assert.equal(everyRow(w).includes("dredger"), false, "no word of an earlier version is left");
    await w.limitNote(note, [DUES]);
    assert.deepEqual(idsOf(await searched(w, "barge", {}, "bo"), "team"), []);
    await w.limitNote(note, null);
    assert.deepEqual(idsOf(await searched(w, "barge", {}, "bo"), "team"), [note]);
    await w.remove(note);
    assert.deepEqual(await team("barge"), []);
    await w.settle();
    assert.deepEqual(await team("barge"), []);
    assert.equal((await searched(w, "barge")).unread, false);
  },

  // canon:m3nb22 — A count is a disclosure
  "a burst of changes the caller may see is said to be unread past its bound; one they may not see is nothing": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    for (let n = 0; n < 1_005; n += 1) await w.note({ title: `Hidden ${n}`, project: DUES });
    const outsider = await searched(w, "hidden", { lanes: ["team"] }, "bo");
    assert.deepEqual([outsider.unread, idsOf(outsider, "team")], [false, []]);
    const insider = await searched(w, "hidden", { lanes: ["team"] }, "cy");
    assert.equal(insider.unread, true);
    await w.settle();
    assert.equal((await searched(w, "hidden", { lanes: ["team"] }, "cy")).unread, false);
    const { ids } = await everyPage(w, "hidden", "team", {}, 200, "cy");
    assert.equal(ids.length, 1_005);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a thing seen that rests on a document that is not is asked as if it did not name it": async (state, env) => {
    const w = await world(state, env);
    const secret = await w.bring("cy", "A secret page.\n", { name: "secret.txt", limitedTo: [DUES], letter: "C" });
    const note = await w.note({ title: "Open note", body: "about a page", cites: [secret] });
    await w.settle();
    const team = async (query: string, who: CallerName) =>
      idsOf(await searched(w, query, { lanes: ["team"], join: "all" }, who), "team");
    assert.deepEqual(await team("page grade:C", "cy"), [note]);
    assert.deepEqual(await team("page grade:C", "bo"), []);
    assert.deepEqual(await team("page -grade:C", "bo"), [note]);
  },

  // canon:86wenk — An AI credential sees no more than the one it acts for
  // canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "the assistant sees what its run may, at most fifty hits at once, nothing as watched, and no text kept inside the team":
    async (state, env) => {
      const w = await world(state, env);
      const tip = await w.note({ title: "Tip", body: "a pier note", project: TIPS });
      const due = await w.note({ title: "Due", body: "a pier note", project: DUES });
      w.slots.watched.set(tip, "ann");
      const answer = await searched(w, "pier", {}, "run", null, 500);
      assert.equal(answer.limit, 50);
      assert.deepEqual(sorted(...idsOf(await searched(w, "pier"), "team")), sorted(tip, due));
      const only = { only: { only: "watched" } } as const;
      assert.deepEqual(idsOf(await searched(w, "pier", only, "run"), "team"), []);
      assert.deepEqual(idsOf(await searched(w, "pier", only), "team"), [tip]);
      const listed = await w.done("run", browse, {
        kinds: ["jot"],
        within: WHOLE,
        only: null,
        order: null,
        after: null,
        limit: 10,
      });
      assert.ok(listed.items.every(({ marks }) => marks?.watched === false));

      const code = await w.read("A berth pays $40 a day.\n\nThis page is of the harbour code.\n", { name: "code.txt" });
      w.keptIn.set(code, (place) => place.kind !== "doc-para" || place.para === 0);
      const berth = async (who: CallerName, query = "berth") => {
        const found = await searched(w, query, { lanes: ["passages"], join: "all" }, who);
        const [counted] = (await w.done(who, countMatches, { ask: asked(query, { lanes: ["passages"], join: "all" }) }))
          .lanes;
        const n = counted?.searched === true ? counted.n : null;
        return [idsOf(found, "passages"), n, found.tally?.membersOnly] as const;
      };
      assert.deepEqual(await berth("run"), [[], 0, 1]);
      assert.deepEqual(await berth("run", "harbour"), [[code], 1, 1]);
      assert.deepEqual(await berth("ann"), [[code], 1, undefined]);
      const amounts = async (who: CallerName) => {
        const within = { in: "documents", documents: [code] } as const;
        const found = await w.done(who, findInThis, {
          ask: { within, kinds: ["money"], term: null },
          after: null,
          limit: 9,
        });
        return [found.matches.map(({ words }) => words), found.kinds[0]?.cameOut, found.notRead] as const;
      };
      const notRead = [{ document: code, kinds: ["money"], why: "part", membersOnly: true }];
      assert.deepEqual(await amounts("run"), [[], "none_so_far", notRead]);
      assert.deepEqual(await amounts("ann"), [["$40"], "found", []]);
    },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a text kept inside the team tells the assistant nobody it names, and each document holding one is alike undetermined":
    async (state, env) => {
      const w = await world(state, env);
      const person = async (label: string) =>
        String((await w.done("ann", createEntity, { kind: "person", label, aliases: [] })).entity);
      const [pat, lee] = [await person("Pat Moss"), await person("Lee Hart")];
      const [naming, silent, open] = [
        await w.read("Pat Moss wrote it.\n\nLee Hart read it.\n", { name: "naming.txt" }),
        await w.read("Somebody wrote it.\n\nLee Hart read it.\n", { name: "silent.txt" }),
        await w.read("Pat Moss sent it.\n\nLee Hart read it.\n", { name: "open.txt" }),
      ];
      const named = (document: string, name: string, at: number) =>
        ({ passage: { document, extent: para(at) }, text: name, key: null, name }) as const;
      for (const document of [naming, open])
        await w.done("ann", resolve, {
          document,
          references: [named(document, "Pat Moss", 0), named(document, "Lee Hart", 1)],
        } as never);
      await w.done("ann", resolve, { document: silent, references: [named(silent, "Lee Hart", 1)] } as never);
      for (const document of [naming, silent])
        w.keptIn.set(document, (place) => place.kind !== "doc-para" || place.para === 0);
      const found = async (query: string, who: CallerName) => {
        const hits = hitsOf(await searched(w, query, { lanes: ["documents"], join: "all" }, who), "documents");
        const those = (isSure: boolean) =>
          sorted(...hits.filter((hit) => (hit.undetermined.length === 0) === isSure).map((hit) => hit.document));
        return [those(true), those(false)];
      };
      assert.deepEqual(await found(`about:${pat}`, "ann"), [sorted(naming, open), []]);
      assert.deepEqual(await found(`about:${pat}`, "run"), [[open], sorted(naming, silent)]);
      assert.deepEqual(await found(`-about:${pat}`, "run"), [[], sorted(naming, silent)]);
      assert.deepEqual(await found(`about:${lee}`, "run"), [sorted(naming, silent, open), []]);
      const values = async (who: CallerName) => {
        const ask = asked("name:txt", { lanes: ["documents"], join: "all" });
        const counted = await w.done(who, countValues, { ask, lane: "documents", field: "about" });
        return [new Map(counted.values.map((one) => [one.value, one.n])), counted.undetermined];
      };
      const byName = (pats: number) =>
        new Map([
          [pat, pats],
          [lee, 3],
        ]);
      assert.deepEqual(await values("ann"), [byName(2), 0]);
      assert.deepEqual(await values("run"), [byName(1), 2]);
    },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "a column's header kept inside the team between two pages is in none that follows": async (state, env) => {
    const w = await world(state, env);
    const table = [
      ["Item", "Secret levy"],
      ["Pier", "$5"],
      ["Quay", "$6"],
    ];
    const document = await w.read(docx(["It cost $9."], table), { name: "levy.docx" });
    const page = async (after: string | null) => {
      const ask = { within: { in: "documents", documents: [document] }, kinds: ["money"], term: null } as const;
      const { matches, next } = await w.done("run", findInThis, { ask, after, limit: 1 });
      return { told: matches.map(({ words, read }) => [words, read.as === "column" && read.header]), next };
    };
    const first = await page(null);
    assert.deepEqual(first.told, [["$9", false]]);
    assert.deepEqual((await page(first.next)).told, [["Secret levy", "Secret levy"]]);
    w.keptIn.set(document, (place) => place.kind === "doc-para" && [1, 2].includes(place.para));
    // The document is gone through again from its start.
    const again = await page(first.next);
    assert.deepEqual([again.told, (await page(again.next)).told], [first.told, [["", null]]]);
  },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "a header below the first row is lost to the assistant only where that header is kept inside the team": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const table = [
      ["", ""],
      ["Item", "Fee ($)"],
      ["Pier", "5"],
      ["Quay", "6"],
    ];
    const document = await w.read(docx(["Kept words."], table), { name: "fees.docx" });
    const columns = async (...kept: number[]) => {
      w.keptIn.set(document, (place) => place.kind !== "doc-para" || kept.includes(place.para));
      const ask = { within: { in: "documents", documents: [document] }, kinds: ["money"], term: null } as const;
      const told = [];
      for (const who of ["ann", "run"] as const) {
        const { matches, kinds } = await w.done(who, findInThis, { ask, after: null, limit: 9 });
        told.push([matches.map(({ words, read }) => [words, read.as === "column" && read.rows]), kinds[0]?.cameOut]);
      }
      return told;
    };
    const whole = [[["Fee ($)", 2]], "found"];
    assert.deepEqual(await columns(0), [whole, whole]);
    // Of the headers, "Item" is the paragraph 3 and "Fee ($)" is 4: a number is an amount by the second alone.
    assert.deepEqual(await columns(3), [whole, whole]);
    assert.deepEqual(await columns(4), [whole, [[], "none_so_far"]]);
  },

  // canon:r36beb — "Find in this", and browse
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "a table of more text than one page reads is told a member by its columns, once, and by its cells where a text is kept":
    async (state, env) => {
      const w = await world(state, env);
      const rows = Array.from({ length: 420 }, (_, n) => ["word", `${n === 9 ? "$" : ""}${n}`]);
      const table = [["Item", "Fee ($)"], ...rows];
      const document = await w.read(docx(["Kept words."], table), { name: "long.docx" });
      const read = async (who: CallerName, characters: number) => {
        FindState.of(w.finding).findChars = characters;
        const ask = { within: { in: "documents", documents: [document] }, kinds: ["money"], term: null } as const;
        const told: unknown[] = [];
        for (let after: string | null = null; ; ) {
          const page: FoundInThis = await w.done(who, findInThis, { ask, after, limit: 9 });
          told.push(...page.matches.map(({ words, read: one }) => [words, one.as === "column" && one.rows]));
          after = page.next;
          if (after === null) return told;
        }
      };
      const column = [["Fee ($)", 420]];
      for (const who of ["ann", "run"] as const) assert.deepEqual(await read(who, 1_000), column);
      w.keptIn.set(document, (place) => place.kind !== "doc-para" || place.para === 0);
      assert.deepEqual(await read("ann", 1_000), column);
      assert.deepEqual(await read("run", 1_000), [["$9", false]]);
      // One a batch longer than a page reads is found so on every page alike, and one a little shorter on none.
      assert.deepEqual([await read("run", 2_500), await read("run", 2_900)], [[["$9", false]], column]);
    },

  // canon:xrdpye — A member's standing question that runs without a member's act only reads
  // canon:1y40v2 — Without the assistant: "Find and count", the team's own templates, and standing questions that still run
  "a standing question is answered for a member who is away as they would be, by keys that stay, and for no other class":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.read("The marina fee is $40.\n");
      await w.note({ title: "Marina", body: "watch it", project: DUES });
      await w.settle();
      const ask = { ask: asked("marina"), after: null, limit: 10 };
      const rows = everyRow(w);
      const away = value(searchStanding(w.finding, await w.as("away"), ask));
      const present = await w.done("ann", search, ask);
      const strip = (answer: SearchAnswer) => ({ ...answer, at: null });
      assert.deepEqual(strip(away), strip(present as SearchAnswer));
      const find = {
        ask: { within: { in: "documents", documents: [document] }, kinds: ["money"], term: null },
        after: null,
        limit: 10,
      } as const;
      const found = value(findStanding(w.finding, await w.as("away"), find));
      const again = await w.done("ann", findInThis, find);
      assert.deepEqual(
        found.matches.map(({ key }) => key),
        again.matches.map(({ key }) => key),
      );
      assert.equal(found.matches.length, 1);
      assert.equal(everyRow(w), rows, "nothing is written by a search");
      for (const who of ["run", "scheduler", "operator"] as const) {
        const ctx = await w.as(who);
        const refusal = { ok: false, code: "not_for_a_member" };
        assert.deepEqual(searchStanding(w.finding, ctx, ask), refusal);
        assert.deepEqual(findStanding(w.finding, ctx, find), refusal);
      }
    },

  // canon:w62e6h — Sight is never stale: removing a participant takes effect on their next call
  "which things a call may still see is told of each, whatever it is, and writes nothing": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read("One page.\n");
    const secret = await w.bring("cy", "Another.\n", { limitedTo: [DUES] });
    const note = await w.note({ title: "a" });
    const jot = await w.note({ title: "b", project: DUES });
    const place = { kind: "doc-para", para: 0, ref: "paragraph 1" } as const;
    const things = [
      { id: id(document) },
      { document: document as never, place },
      { id: secret },
      { id: note },
      { id: jot },
      { id: id("INFO-2026-aaaaaaaaaaaaaaaa") },
      { id: id("nothing") },
    ];
    const seen = async (who: CallerName) => stillSeen(w.finding, await w.as(who), things);
    assert.deepEqual(await seen("cy"), [true, true, true, true, true, false, false]);
    assert.deepEqual(await seen("bo"), [true, true, false, true, false, false, false]);
    await w.remove(note);
    assert.deepEqual((await seen("away"))[3], false);
    await w.settle();
    assert.deepEqual(await seen("away"), [true, true, true, false, true, false, false]);
  },

  // canon:ne30sk — Relevance is published as an order, never as a score
  "a position is good for the caller and the ask it was given for alone": async (state, env) => {
    const w = await world(state, env);
    await w.read("A pier.\n\nA pier.\n\nA pier.\n");
    const lane = laneOf(await searched(w, "pier", { lanes: ["passages"] }, "ann", null, 1), "passages");
    assert.ok(lane.searched && lane.next !== null);
    const { next } = lane;
    const with_ = (who: CallerName, query: string, after: string) =>
      w.refused(who, search, { ask: asked(query, { lanes: ["passages"] }), after, limit: 1 });
    assert.equal(await with_("ann", "pier", next), "accepted");
    assert.equal(await with_("bo", "pier", next), "position_malformed");
    assert.equal(await with_("ann", "piers", next), "position_malformed");
    assert.equal(
      await with_("ann", "pier", `${next.slice(0, -1)}${next.endsWith("0") ? "1" : "0"}`),
      "position_malformed",
    );
    assert.equal(await with_("ann", "pier", "12"), "position_malformed");
    // With a position the answer is of that lane alone, and its level.
    const second = await searched(w, "pier", { lanes: ["passages"] }, "ann", next, 1);
    assert.deepEqual([second.lanes.length, second.levels.map(({ level }) => level)], [1, ["content"]]);
    assert.equal(hitsOf(second, "passages").length, 1);
  },

  // canon:2bgt64 — The store refuses a statement without the gate, and a check asserts no search reaches it another way
  "a statement over the index that carries no sight throws and reads nothing": async (state, env) => {
    const w = await world(state, env);
    const ctx = await w.as("ann");
    const { fragment } = await import("../../src/gate.ts");
    const { DOCUMENT } = await import("../../src/tables.ts");
    const since = { stale: "[]", opened: "[]" };
    const read = (build: Parameters<typeof gated>[3]) => () => gated(FindState.of(w.finding), ctx, since, build);
    assert.throws(
      read(() => fragment`SELECT * FROM ${DOCUMENT} AS d`),
      /carries no sight/,
    );
    // One that asked for its gate and left it out is refused alike.
    assert.throws(
      read((gate) => {
        gate.documents("d");
        return fragment`SELECT * FROM ${DOCUMENT} AS d`;
      }),
      /carries no sight/,
    );
    assert.deepEqual(read((gate) => fragment`SELECT * FROM ${DOCUMENT} AS d WHERE ${gate.documents("d")}`)(), []);
  },

  "a document set aside is found by that, in the next answer": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read("A page.\n", { name: "a.txt" });
    await w.done("ann", setAsideDocuments, { documents: [document], reason: "a duplicate" } as never);
    const found = async () => idsOf(await searched(w, "set_aside:yes"), "documents");
    assert.deepEqual(await found(), [document]);
    await w.settle();
    assert.deepEqual(await found(), [document]);
  },

  // canon:2bgt64 — The store refuses a statement without the gate, and a check asserts no search reaches it another way
  // canon:2s3313 — Every search statement is compiled through one function that returns the gate, the only gate
  "no statement that any search, count, browse or find makes over the index is without the call's sight": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read("The levy rose by $5.\n", { name: "levy.txt" });
    await w.note({ title: "Levy", cites: [document] });
    w.tolls.records = [{ record: "TOLL-1", text: "levy", amount: 9, cites: [whole(document)] }];
    await w.settle();
    await w.note({ title: "Levy again" });
    const tables = ["document", "document_words", "unit", "unit_words", "item", "item_words"].map((one) =>
      tableOf(w, one),
    );
    const { sql } = w.state.storage;
    const run = sql.exec;
    const made: string[] = [];
    Object.defineProperty(sql, "exec", {
      configurable: true,
      value: (text: string, ...bound: readonly unknown[]) => {
        if (tables.some((table) => text.includes(table))) made.push(text);
        return Reflect.apply(run, sql, [text, ...bound]);
      },
    });
    try {
      for (const word of ["levy", "nowhere at all"]) await told(w, "bo", word);
      for (const query of ["levy text_state:whole", "levy tolls.amount:>5", "type:note levy"]) {
        await searched(w, query, {}, "bo");
        await w.done("bo", countMatches, { ask: asked(query) });
      }
      const within: Within = { in: "documents", documents: [document] };
      const ask = { within, kinds: ["money", "term"], term: "levy" };
      await w.done("bo", findInThis, { ask, after: null, limit: 5 });
      stillSeen(w.finding, await w.as("bo"), [{ id: id(document) }]);
    } finally {
      Reflect.deleteProperty(sql, "exec");
    }
    assert.ok(made.length > 10);
    for (const one of made) assert.match(one, /d\.judged = 1 AND|i\.item NOT IN/, one);
  },
});
