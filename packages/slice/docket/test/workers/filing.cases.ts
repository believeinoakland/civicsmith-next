// Filing to the team's record: what a filing states, who may file, restate, take back and decline, and what is seen of it.
import assert from "node:assert/strict";
import { transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { publish } from "@civicsmith/world-docket/cases";
import * as C from "../../contract.ts";
import { ABOVE, DAY, outcome, PAGE, published, reaction, response, TIPS, value, world } from "./support.ts";

const REASON = "It is how it stands.";

export const Cases = casesObject({
  // canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
  // canon:cn9keg — The docket has three shelves
  "any member who may contribute files a response, and every member reads it with how it stands and what was done":
    async (state, env) => {
      const w = await world(state, env);
      const edition = await published(w);
      const document = await w.read("We put the lease to a vote in committee.\n");
      const states = response(edition, { contests: true });
      // dee joined no project.
      const filed = await w.done("dee", C.fileToDocket, { states: states as never, rests: { document } });
      assert.deepEqual(filed.stands, { is: "to_place" });
      const read = await w.shown(filed.filing, "cy");
      const { at, seen, history, ...said } = read;
      assert.deepEqual(said, {
        filing: filed.filing,
        kind: "response",
        states,
        removed: null,
        document,
        item: null,
        grade: "B",
        archived: null,
        found: "member",
        by: "dee",
        stands: { is: "to_place" },
        bars: [],
        owed: true,
        pressure: null,
        project: TIPS,
      });
      assert.ok(seen.length > 0);
      assert.deepEqual(history, [{ did: "filed", by: "dee", at, reason: states.reason }]);
      const listed = await w.done("run", C.filings, { case: edition.case, stands: "to_place", ...PAGE });
      assert.deepEqual(
        listed.items.map((one) => one.filing),
        [filed.filing],
      );
      assert.deepEqual((await w.done("dee", C.filings, { case: null, stands: "declined", ...PAGE })).items, []);
      const again = await w.ask("ann", C.fileToDocket, { states: states as never, rests: { document } });
      assert.deepEqual(again.ok ? null : [again.code, again.items], ["filed_already", [filed.filing]]);
    },

  // canon:y34vs4 — Only an authenticated member's act writes record state
  "nobody files but a member in their own session who may contribute": async (state, env) => {
    const w = await world(state, env);
    const edition = await published(w);
    const document = await w.read("We put the lease to a vote in committee.\n");
    const args = { states: response(edition) as never, rests: { document } };
    assert.equal(await w.refused("unsigned", C.fileToDocket, args), "not_a_session");
    w.here.idle.add("dee");
    assert.equal(await w.refused("dee", C.fileToDocket, args), "capability_missing");
    for (const who of ["run", "scheduler", "stranger"] as const)
      assert.notEqual(await w.refused(who, C.fileToDocket, args), "accepted");
    assert.deepEqual((await w.done("ann", C.filings, { case: null, stands: null, ...PAGE })).items, []);
  },

  // canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  "what is stated is held to its form alone, each fault by its own code, and nothing is written": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const edition = await published(w);
    const document = await w.read("We put the lease to a vote in committee.\n");
    const code = (states: C.FilingStated, rests: C.FilingRests = { document }) =>
      w.refused("dee", C.fileToDocket, { states: states as never, rests });
    const other = { who: "other", name: "A columnist" } as const;
    const bad: readonly (readonly [string, C.FilingStated, C.FilingRests?])[] = [
      ["case_unknown", response({ ...edition, case: "CASE-2026-0a1b2c3d4e5f6a7b" as never })],
      ["edition_unknown", response({ ...edition, edition: 2 })],
      ["document_missing", response(edition), null],
      ["document_unknown", response(edition), { document: "INFO-2026-0a1b2c3d4e5f6a7b" }],
      ["not_named_in_case", response(edition, { from: { who: "subject", name: "The Harbor Commission" } })],
      ["not_named_in_case", response(edition, { from: { who: "subject", name: "The Port of Oak" } })],
      ["no_standing", response(edition, { from: { who: "holder", name: "Bo Chen", grant: 1 } })],
      ["must_be_listed", response(edition, { where: { on: "record_only" } })],
      ["nothing_replaced", response(edition, { inPlaceOf: "DFIL-2026-0a1b2c3d4e5f6a7b" as never })],
      ["day_malformed", response(edition, { received: "2026-02-30" })],
      ["day_malformed", response(edition, { received: "2026-12-23" })],
      ["day_malformed", response(edition, { received: "2026-12-20" })],
      ["day_malformed", outcome(edition, { on: "2027-01-01" }), null],
      ["text_malformed", response(edition, { reason: "   " })],
      ["text_malformed", response(edition, { reason: "x".repeat(2001) })],
      ["text_malformed", response(edition, { from: { ...other, name: "Two\nlines" } })],
      ["text_malformed", response(edition, { from: other, where: { on: "both", note: "" } })],
      ["text_malformed", reaction(edition, { summary: { words: "x".repeat(601), drafted: null } })],
      ["text_malformed", outcome(edition, { says: "Call (510) 555-0143 to hear of it." }), null],
      ["text_malformed", response(edition, { origin: "a letter from 12 Harbor Street" })],
    ];
    for (const [expected, states, rests] of bad)
      assert.equal(await code(states, rests === undefined ? { document } : rests), expected, JSON.stringify(states));
    assert.equal(
      await w.atDoor("dee", "file_to_docket", { states: { ...response(edition), kind: "rumor" }, rests: { document } }),
      "arguments_malformed",
    );
    assert.deepEqual((await w.done("ann", C.filings, { case: null, stands: null, ...PAGE })).items, []);
    assert.equal(await code(response(edition, { reason: "x".repeat(2000) })), "accepted");
    assert.equal(await code(response(edition, { from: { who: "subject", name: "Dana Whitfield" } })), "accepted");
  },

  // canon:343836 — A write over a stale base is never silently applied
  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  "what the docket owes is restated as what it doesn't, or taken back, by an owner alone, and never over a stale reading":
    async (state, env) => {
      const w = await world(state, env);
      const edition = await published(w);
      const document = await w.read("We put the lease to a vote in committee.\n");
      const filing = await w.filed(response(edition), { document });
      const seen = await w.seen(filing);
      const as = (over: Parameters<typeof response>[1]) => response(edition, over) as never;
      const columnist = { from: { who: "other", name: "A columnist" }, where: { on: "record_only" } } as const;
      const why = "It is not from the Port.";
      const stated = { filing, seen, states: as(columnist), why };
      assert.equal(await w.refused("dee", C.restateFiling, stated), "owner_decides");
      assert.equal(await w.refused("dee", C.takeBackFiling, { filing, seen, reason: why }), "owner_decides");
      assert.equal(await w.refused("cy", C.takeBackFiling, { filing, seen, reason: why }), "not_the_filer");
      const kind = { ...stated, states: outcome(edition) as never };
      assert.equal(await w.refused("bo", C.restateFiling, kind), "kind_fixed");
      assert.equal(await w.refused("bo", C.restateFiling, { ...stated, why: "" }), "text_malformed");
      assert.equal(await w.refused("bo", C.restateFiling, { ...stated, filing: "DFIL-x" }), "filing_unknown");

      // Any member corrects what leaves it owed.
      await w.done("dee", C.restateFiling, { ...stated, states: as({ contests: true }) });
      assert.equal(await w.refused("bo", C.restateFiling, stated), "filing_moved");
      const now = { ...stated, seen: await w.seen(filing) };
      const { stands } = await w.done("bo", C.restateFiling, now);
      assert.deepEqual(stands, { is: "record_only" });
      const { owed, history, states } = await w.shown(filing);
      assert.equal(owed, false);
      assert.deepEqual(states, response(edition, columnist));
      assert.deepEqual(
        history.map(({ did, by, reason }) => [did, by, reason]),
        [
          ["filed", "dee", "It answers the case."],
          ["restated", "dee", why],
          ["restated", "bo", why],
        ],
      );
      // Now that nothing is owed, whoever filed it takes it back.
      const back = { filing, seen: await w.seen(filing), reason: "Filed on the wrong case." };
      const taken = await w.done("dee", C.takeBackFiling, back);
      assert.ok(taken.stands.is === "taken_back" && taken.stands.by === "dee");
      assert.equal(await w.refused("bo", C.restateFiling, { ...now, seen: await w.seen(filing) }), "filing_settled");
      // It is filed again from its document.
      assert.notEqual(await w.filed(response(edition), { document }), filing);
    },

  // canon:yq4kcs — Only the submitter redacts its own material
  // canon:cdnz03 — Anyone without standing may submit; listing it publicly is the team's decision
  "an owner declines what the team need not list, and of what it owes only what came with parts taken out": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const edition = await published(w);
    const [one, two, three] = [
      await w.read("We put the lease to a vote in committee.\n"),
      await w.read("The Gazette's column on the lease.\n"),
      await w.read("The judge's order on the case.\n"),
    ];
    const owed = await w.filed(response(edition), { document: one });
    const chosen = await w.filed(response(edition, { from: { who: "other", name: "Lee" } }), { document: two });
    const order = await w.filed(
      { kind: "court_order", ...REASONED(edition), received: "2026-12-22", origin: null },
      { document: three },
    );
    const disclosed = await w.filed(
      { kind: "disclosure", ...REASONED(edition), says: "We knew more.", drafted: null, origin: null },
      null,
    );
    const decline = async (filing: string, because: C.DeclinedFor, who: "bo" | "ann" = "bo") =>
      w.refused(who, C.declineFiling, { filing, seen: await w.seen(filing), because, reason: REASON });
    // An administrator does nothing in an owner's place.
    assert.equal(await decline(chosen, "not_listed", "ann"), "not_an_owner");
    for (const because of ["not_listed", "nothing_to_disclose", "expunged"] as const)
      assert.equal(await decline(owed, because), "must_be_listed", because);
    for (const because of ["redacted", "not_listed"] as const)
      assert.equal(await decline(order, because), "must_be_listed");
    assert.equal(await decline(chosen, "nothing_to_disclose"), "arguments_malformed");
    assert.equal(await decline(owed, "redacted"), "accepted");
    assert.equal(await decline(chosen, "not_listed"), "accepted");
    assert.equal(await decline(disclosed, "nothing_to_disclose"), "accepted");
    assert.equal(await decline(chosen, "not_listed"), "filing_settled");
    const { stands, owed: still } = await w.shown(owed);
    assert.ok(stands.is === "declined" && stands.because === "redacted" && stands.reason === REASON && !still);
    // What a member kept to the record stays so until somebody restates it.
    const kept = await w.filed(
      response(edition, { from: { who: "other", name: "Kim" }, where: { on: "record_only" } }),
      { document: two },
    );
    assert.equal(await decline(kept, "not_listed"), "filing_settled");
  },

  // canon:2ch1t7 — Pressure is evidence
  // canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
  "pressure is marked and unmarked by any member, whatever became of the filing, and both are told in the feed": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const edition = await published(w);
    const document = await w.read("Withdraw this or we will sue.\n");
    const filing = await w.filed(response(edition, { contests: true }), { document });
    const marked = await w.done("dee", C.markPressure, { filing, pressure: "legal", note: "A letter from counsel." });
    assert.ok(marked.pressure?.kind === "legal" && marked.pressure.by === "dee");
    const taken = { filing, seen: await w.seen(filing), reason: "Filed wrongly." };
    await w.done("bo", C.takeBackFiling, taken);
    await w.done("cy", C.markPressure, { filing, pressure: "other", note: "Not counsel after all." });
    assert.equal((await w.shown(filing)).pressure?.note, "Not counsel after all.");
    await w.done("cy", C.markPressure, { filing, pressure: null, note: "It is no threat." });
    const unmarked = await w.shown(filing);
    assert.deepEqual([unmarked.pressure, unmarked.history.at(-1)?.did], [null, "unmarked_pressure"]);
    assert.equal(await w.refused("dee", C.markPressure, { filing, pressure: "legal", note: "" }), "text_malformed");
    assert.equal(
      await w.refused("dee", C.markPressure, { filing: "DFIL-2026-0a1b2c3d4e5f6a7b", pressure: null, note: "x" }),
      "filing_unknown",
    );

    const { moved, next } = C.docketMovedAfter(w.docket, null, 3);
    assert.deepEqual(
      [...moved, ...C.docketMovedAfter(w.docket, next, 10).moved].map((one) =>
        one.happened === "contests" ? [one.happened, one.stands] : [one.happened, one.kind],
      ),
      [
        ["contests", true],
        ["pressure", "legal"],
        ["contests", false],
        ["pressure", "other"],
        ["pressure", null],
      ],
    );
    assert.ok(moved.every((one) => one.case === edition.case && one.edition === 1 && one.project === TIPS));
    const last = C.docketMovedAfter(w.docket, null, 50).next;
    assert.deepEqual(C.docketMovedAfter(w.docket, last, 50), { moved: [], next: last });
  },

  // canon:3r4djs — How responses are found and placed after publication
  "a filing that comes to contest another edition is told of both": async (state, env) => {
    const w = await world(state, env);
    const first = await published(w);
    w.clock.advance(DAY);
    await publish(w, { project: TIPS, findings: [{ ...first.finding, office: "The Port of Oakland" }] }, first.case);
    const document = await w.read("We put the lease to a vote in committee.\n");
    const filing = await w.filed(response(first, { contests: true, received: "2026-12-23" }), { document });
    const second = response({ ...first, edition: 2 }, { contests: true, received: "2026-12-23" });
    const args = { filing, seen: await w.seen(filing), states: second as never, why: "It answers the second." };
    await w.done("dee", C.restateFiling, args);
    assert.deepEqual(
      C.docketMovedAfter(w.docket, null, 10).moved.map((one) => [one.edition, "stands" in one && one.stands]),
      [
        [1, true],
        [1, false],
        [2, true],
      ],
    );
  },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a filing on a document limited to projects is, to everybody else, one that does not exist": async (state, env) => {
    const w = await world(state, env);
    const edition = await published(w);
    const document = await w.read("We put the lease to a vote in committee.\n");
    const filing = await w.filed(response(edition), { document });
    await w.limit(document, [TIPS]);
    const read = await w.shown(filing, "bo");
    assert.deepEqual(read.bars, ["document_limited"]);
    for (const who of ["dee", "cy"] as const) {
      const [unseen, absent] = [
        await w.ask(who, C.readFiling, { filing }),
        await w.ask(who, C.readFiling, { filing: "DFIL-2026-0a1b2c3d4e5f6a7b" }),
      ];
      assert.deepEqual(unseen, absent);
      assert.deepEqual(await w.done(who, C.filings, { case: null, stands: null, ...PAGE }), { items: [], next: null });
      for (const after of [filing, "DFIL-2026-0a1b2c3d4e5f6a7b"])
        assert.equal(
          await w.refused(who, C.filings, { case: null, stands: null, after, limit: 5 }),
          "position_malformed",
        );
      const args = { filing, seen: read.seen, reason: REASON };
      assert.equal(await w.refused(who, C.takeBackFiling, args), "filing_unknown");
      assert.equal(await w.refused(who, C.markPressure, { filing, pressure: null, note: "x" }), "filing_unknown");
      const again = { states: response(edition) as never, rests: { document } };
      assert.equal(await w.refused(who, C.fileToDocket, again), "document_unknown");
    }
  },

  "a page of filings goes on where the one before ended, and a position of no list is refused": async (state, env) => {
    const w = await world(state, env);
    const edition = await published(w);
    const all: string[] = [];
    for (const says of ["One.", "Two.", "Three."]) all.unshift(await w.filed(outcome(edition, { says }), null));
    const first = await w.done("dee", C.filings, { case: edition.case, stands: null, after: null, limit: 2 });
    const second = await w.done("dee", C.filings, { case: edition.case, stands: null, after: first.next, limit: 0 });
    assert.deepEqual(
      [...first.items, ...second.items].map((one) => one.filing),
      all,
    );
    assert.equal(second.next, null);
    const page = { case: null, stands: null, limit: 5 };
    assert.equal(await w.refused("dee", C.filings, { ...page, after: "nowhere" }), "position_malformed");
    assert.equal(await w.refused("dee", C.filings, { ...page, case: "CASE-x", after: null }), "case_unknown");
  },

  // canon:5x14zt — The case changes only through evidence, and a member's act puts a relevant reply on the docket at once
  "a package above files in the commit that records its own act, and is undone with it": async (state, env) => {
    const w = await world(state, env);
    const edition = await published(w);
    const by = { producedBy: { component: ABOVE.name, version: "1.0.0" }, actor: "dee" as never };
    const ctx = await w.as("dee");
    const states = outcome(edition) as never;
    const undone = transact(w.aboveStore, by, (tx) => {
      value(C.fileFor(w.docket, tx, ctx, states, null));
      return { ok: false, code: "changed_its_mind" } as const;
    });
    assert.equal(undone.ok, false);
    assert.deepEqual((await w.done("ann", C.filings, { case: null, stands: null, ...PAGE })).items, []);
    const filed = value(transact(w.aboveStore, by, (tx) => C.fileFor(w.docket, tx, ctx, states, null)));
    assert.deepEqual((await w.shown(filed.filing)).stands, { is: "to_place" });
    const stranger = await w.as("run");
    const refused = transact(w.aboveStore, by, (tx) => C.fileFor(w.docket, tx, stranger, states, null));
    assert.ok(!refused.ok && refused.code === "not_a_session");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "a filing that stands is told of before its document is limited": async (state, env) => {
    const w = await world(state, env);
    const edition = await published(w);
    const document = await w.read("We put the lease to a vote in committee.\n");
    const filing = await w.filed(response(edition), { document });
    const resting = C.restingReader(w.docket);
    assert.deepEqual(resting([document], [], []), [filing]);
    await w.done("bo", C.takeBackFiling, { filing, seen: await w.seen(filing), reason: REASON });
    assert.deepEqual(resting([document], [], []), []);
  },
});
const REASONED = ({ case: of, edition }: Edition) => ({ case: of, edition, reason: "A member brought it." }) as const;
type Edition = Awaited<ReturnType<typeof published>>;
