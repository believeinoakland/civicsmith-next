// Readings of datasets and registers: what each look finds, how rows are set against each other, what a removal and a
// redirect are told as, a reading made there and then, and a copy a member gives.
import assert from "node:assert/strict";
import { captureAddress } from "@civicsmith/intake-capture";
import { pauseFetching } from "@civicsmith/slice-operations";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  compareVersions,
  type FollowSubject,
  followLooks,
  followReadings,
  follows,
  giveReading,
  readFollowNow,
  stopFollow,
} from "../../contract.ts";
import { ANSWERED, DOCKET, docket, FILED, ORDERED } from "./pages.ts";
import {
  at,
  DAY,
  FACT,
  following,
  found,
  HOUR,
  looksAt,
  MINUTE,
  NOTHING,
  paged,
  readings,
  SITE,
  TIPS,
  WEEK,
  type World,
  world,
} from "./support.ts";

const DATA = `${SITE}/permits.csv`;
const permits: FollowSubject = { of: "dataset", address: DATA, key: "number" };
const register: FollowSubject = { of: "register", address: DOCKET, about: null };
const csv = (...rows: readonly string[]) => ({ type: "text/csv", body: `number,kind\n${rows.join("\n")}\n` });
const html = (body: string) => ({ type: "text/html", body });

/** Has an address serve so, and lets a day pass. */
const day = async (w: World, address: string, page: Parameters<World["pages"]["set"]>[1]): Promise<void> => {
  w.pages.set(address, page);
  await w.wake();
  await w.pass(DAY);
};
/** Counts from now on the chunks of numbers that comparisons put away, answering how many were, and how many are kept. */
const shelving = (w: World): (() => { readonly put: number; readonly left: number }) => {
  const { sql } = w.state.storage;
  const table = "corpus__slice_following__shelf";
  sql.exec("CREATE TABLE put_away (chunk INTEGER)");
  sql.exec(`CREATE TRIGGER puts AFTER INSERT ON ${table} BEGIN INSERT INTO put_away VALUES (new.chunk); END`);
  const count = (of: string) => Number(sql.exec(`SELECT COUNT(*) AS n FROM ${of}`).toArray()[0]?.n);
  return () => ({ put: count("put_away"), left: count(table) });
};
/** The versions a follow was served, oldest first. */
const served = async (w: World, follow: string) => [
  ...new Set((await looksAt(w, follow)).map(({ document }) => document).filter((one) => one !== null)),
];

export const Cases = casesObject({
  // canon:e7asd4 — How a follow's reads are taken and handed on
  // canon:sygewt — Every look is recorded, including one that found nothing
  // canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
  "a dataset is read each day: a first copy, a confirmation, rows only added, a row changed, and bytes no row tells":
    async (state, env) => {
      const w = await world(state, env);
      w.pages.set(DATA, csv("1,roof", "2,porch"));
      const { follow } = await following(w, "ann", permits);
      await w.wake();
      await w.pass(HOUR);
      await day(w, DATA, csv("1,roof", "2,porch"));
      await day(w, DATA, csv("1,roof", "2,porch", "3,fence"));
      await day(w, DATA, csv("1,roof", "2,deck", "3,fence"));
      await day(w, DATA, csv("3,fence", "2,deck", "1,roof"));
      assert.deepEqual(await found(w, follow), [
        "first",
        "unchanged",
        "changed routine",
        "changed changed",
        "changed routine",
      ]);
      assert.deepEqual(
        (await looksAt(w, follow)).map(({ wrote }) => wrote),
        [null, "unchanged", null, "modified", null],
      );
      assert.deepEqual(
        (await readings(w, follow)).map(({ rows }) => rows),
        [
          null,
          null,
          { added: 1, removed: 0, changed: 0, undetermined: 0 },
          { added: 0, removed: 0, changed: 1, undetermined: 0 },
          { added: 0, removed: 0, changed: 0, undetermined: 0 },
        ],
      );
      const versions = await served(w, follow);
      assert.equal(versions.length, 4);
      const [first = "", , third = ""] = versions;
      const asked = { follow, before: first, after: third, position: null, limit: 1 };
      const page = await w.done("ann", compareVersions, asked);
      const rest = await w.done("ann", compareVersions, { ...asked, position: page.next, limit: 9 });
      assert.deepEqual(page.counts, { added: 1, removed: 0, changed: 1, undetermined: 0 });
      assert.deepEqual([...page.items, ...rest.items].map(({ key, became, fields }) => [key, became, fields]).sort(), [
        ["2", "changed", [{ field: "kind", was: "porch", now: "deck" }]],
        [
          "3",
          "added",
          [
            { field: "number", was: null, now: "3" },
            { field: "kind", was: null, now: "fence" },
          ],
        ],
      ]);
      assert.equal(rest.next, null);
      assert.equal(await w.refused("ann", compareVersions, { ...asked, position: "x" }), "position_malformed");
      assert.equal(await w.refused("ann", compareVersions, { ...asked, before: "INFO-none" }), "versions_unknown");
      assert.equal(await w.refused("cy", compareVersions, { ...asked, follow: "FOLLOW-none" }), "follow_unknown");
      const page2 = await w.done("ann", followReadings, { followed: follow, after: null, limit: 2 });
      const next = await w.done("ann", followReadings, { followed: follow, after: page2.next, limit: 9 });
      assert.deepEqual([page2.items.length, next.items.length, next.next], [2, 3, null]);
      const [last] = page2.items;
      const own = await w.done("ann", followLooks, { followed: follow, reading: last?.reading ?? "", ...paged });
      assert.equal(own.items.length, 1);
      for (const [op, args, code] of [
        [followReadings, { followed: "FOLLOW-none", ...paged }, "follow_unknown"],
        [followReadings, { followed: follow, after: "x", limit: 1 }, "position_malformed"],
        [followLooks, { followed: "FOLLOW-none", reading: null, ...paged }, "follow_unknown"],
        [followLooks, { followed: follow, reading: "none", ...paged }, "reading_unknown"],
        [followLooks, { followed: follow, reading: null, after: "x", limit: 1 }, "position_malformed"],
      ] as const)
        assert.equal(await w.refused("ann", op as never, args as never), code);
    },

  // canon:v4vvtc — What is followed, and how each is read
  // canon:4xs9y5 — Every ceiling is one the platform or the tools set, or one a person chose
  "a dataset past every bound of memory is compared row by row, and one that is no table by its lines": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    // Enough rows that their numbers are put away in storage while the versions are compared.
    const rows = (changed: number) =>
      Array.from({ length: 200_000 }, (_, n) => `${n},${n === changed ? "deck" : "porch"} ${"x".repeat(12)}`).join(
        "\n",
      );
    const shelved = shelving(w);
    w.pages.set(DATA, csv(rows(-1)));
    const { follow } = await following(w, "ann", permits);
    const notes = `${SITE}/notes.txt`;
    w.pages.set(notes, { type: "text/plain", body: "The pier is open.\nThe crane is not.\n" });
    const lines = (await following(w, "ann", { of: "dataset", address: notes, key: "line" })).follow;
    await w.wake();
    await w.pass(HOUR);
    w.pages.set(notes, { type: "text/plain", body: "The pier is open.\nThe crane is mended.\n" });
    await day(w, DATA, csv(rows(199_999), "200000,shed"));
    assert.deepEqual((await readings(w, follow)).at(-1)?.rows, { added: 1, removed: 0, changed: 1, undetermined: 0 });
    assert.deepEqual((await readings(w, lines)).at(-1)?.rows, { added: 1, removed: 1, changed: 0, undetermined: 0 });
    const { put, left } = shelved();
    assert.ok(put > 0 && left === 0, `the numbers are put away, and none is kept: ${put}, ${left}`);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
  "an outage served in the place of a dataset tells of no row, whatever it is written as, and rows are found by their key":
    async (state, env) => {
      const w = await world(state, env);
      const LIST = `${SITE}/list.json`;
      const PARTS = `${SITE}/parts.json`;
      const json = (body: unknown) => ({ type: "application/json", body: JSON.stringify(body) });
      const answer = (state: string) =>
        json({
          fields: [{ name: "number" }, { name: "state" }, { name: "date" }],
          features: [{ attributes: { number: 1, state: "open" } }, { attributes: { number: 2, state } }],
        });
      w.pages.set(DATA, csv("1,roof", "2,porch", "3,fence"));
      w.pages.set(LIST, json([{ number: 1 }, { number: 2 }]));
      w.pages.set(PARTS, answer("open"));
      const table = (await following(w, "ann", permits)).follow;
      const list = (await following(w, "ann", { ...permits, address: LIST })).follow;
      const parts = (await following(w, "ann", { ...permits, address: PARTS })).follow;
      await w.wake();
      await w.pass(HOUR);
      w.pages.set(LIST, json([]));
      w.pages.set(PARTS, answer("shut"));
      await day(w, DATA, { type: "text/csv", body: "Service temporarily unavailable." });
      for (const follow of [table, list]) {
        assert.deepEqual(await found(w, follow), ["first", "changed undetermined"]);
        assert.deepEqual((await readings(w, follow)).at(-1)?.rows, { why: "no_rows" });
      }
      const [before = "", after = ""] = await served(w, table);
      const asked = { follow: table, before, after, position: null, limit: 9 };
      assert.equal(await w.refused("ann", compareVersions, asked), "no_rows");
      assert.deepEqual(await found(w, parts), ["first", "changed changed"]);
      assert.deepEqual((await readings(w, parts)).at(-1)?.rows, { added: 0, removed: 0, changed: 1, undetermined: 0 });
      assert.equal((await looksAt(w, parts)).at(-1)?.wrote, "modified");
    },

  // canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
  // canon:xpkmpa — Register, of a proceeding
  "a court's register is read into its rows, one read in part is set against nothing, and a page of none by its bytes":
    async (state, env) => {
      const w = await world(state, env);
      w.pages.set(DOCKET, html(docket([FILED, ANSWERED])));
      const { follow } = await following(w, "ann", register);
      await w.wake();
      await w.pass(HOUR);
      await day(w, DOCKET, html(docket([FILED, ANSWERED, ORDERED])));
      await day(w, DOCKET, html(docket([FILED, [2, "Apr 12, 2024", "ANSWER to Complaint by Port."], ORDERED])));
      await day(w, DOCKET, html(docket([FILED], [1, 2])));
      await day(
        w,
        DOCKET,
        html("<html><body><main><p>The court's site is being moved to another address.</p></main></body></html>"),
      );
      assert.deepEqual(await found(w, follow), [
        "first",
        "changed routine",
        "changed changed",
        "changed undetermined",
        // A page of no register, where there was one, is as likely an outage's: it is set against nothing.
        "changed undetermined",
      ]);
      assert.deepEqual(
        (await readings(w, follow)).slice(1).map(({ rows }) => rows),
        [
          { added: 1, removed: 0, changed: 0, undetermined: 0 },
          { added: 0, removed: 0, changed: 1, undetermined: 0 },
          { why: "not_the_same_list" },
          { why: "no_rows" },
        ],
      );
      const [first = "", second = "", third = "", part = ""] = await served(w, follow);
      const compared = await w.done("ann", compareVersions, {
        follow,
        before: first,
        after: third,
        position: null,
        limit: 9,
      });
      assert.deepEqual(
        compared.items.map(({ key, became }) => [key, became]),
        [
          ["entry:2", "changed"],
          ["entry:3", "added"],
        ],
      );
      assert.equal(
        await w.refused("ann", compareVersions, { follow, before: second, after: part, position: null, limit: 9 }),
        "not_the_same_list",
      );
    },

  // canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
  // canon:d42v49 — An unreachable source and a governed look are different facts, and a governed look takes no definite state
  "a source gone is told by a second look a day later, one that leads elsewhere is not followed there, and one down fails":
    async (state, env) => {
      const w = await world(state, env);
      w.pages.set(DATA, csv("1,roof"));
      const { follow } = await following(w, "ann", permits);
      await w.wake();
      await w.pass(HOUR);
      await day(w, DATA, { status: 404 });
      const isConfirmed = async () => {
        const last = (await looksAt(w, follow)).at(-1);
        return [last?.found.found === "removed" ? last.found.confirmed : last?.found.found, last?.wrote];
      };
      assert.deepEqual(await isConfirmed(), [false, null]);
      await day(w, DATA, { status: 404 });
      assert.deepEqual(await isConfirmed(), [true, "removed"]);
      await day(w, DATA, csv("1,roof"));
      assert.deepEqual((await found(w, follow)).at(-1), "unchanged");
      await day(w, DATA, { to: "https://elsewhere.example.org/permits.csv" });
      const last = (await looksAt(w, follow)).at(-1);
      assert.equal(last?.found.found, "not_followed", JSON.stringify(last));
      await day(w, DATA, "down");
      await day(w, DATA, "down");
      const [held] = (await w.done("ann", follows, { which: "all", of: null, project: null, about: null, ...paged }))
        .items;
      // A source that is down is asked again within one reading, which counts once.
      assert.deepEqual([held?.failing?.times, held?.failing?.heldBack], [2, 0]);
      assert.ok(held?.lastReached !== null);
      w.pages.set(`${SITE}/permits-now.csv`, csv("1,roof", "2,porch"));
      await day(w, DATA, { to: `${SITE}/permits-now.csv` });
      await w.pass(2 * HOUR);
      const moved = (await looksAt(w, follow)).at(-1);
      assert.deepEqual([moved?.found.found, moved?.movedTo], ["changed", `${SITE}/permits-now.csv`]);
    },

  // canon:rrsk3k — A member's named address, or the assistant's request for an address it discovered, directs a fetch; nothing else does
  // canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
  "a member reads a follow there and then, as themselves, stopped or while fetching is paused": async (state, env) => {
    const w = await world(state, env);
    w.pages.set(DATA, csv("1,roof"));
    const { follow } = await following(w, "ann", permits, { project: TIPS });
    await w.done("ada", pauseFetching, { reason: "the city asked us to wait" });
    await w.wake();
    await w.pass(DAY);
    assert.deepEqual(await readings(w, follow), []);
    const { reading, paused } = await w.done("bo", readFollowNow, { followed: follow });
    assert.deepEqual([reading.as, reading.because, reading.settled], ["bo", "member_asked", null]);
    assert.notEqual(paused, null);
    await w.settle();
    await w.pass(HOUR);
    const [settled] = await readings(w, follow);
    assert.deepEqual([settled?.settled !== null, settled?.whole, settled?.brought], [true, true, 1]);
    await w.done("ann", stopFollow, { follow, reason: null });
    const again = await w.done("ann", readFollowNow, { followed: follow });
    assert.deepEqual([again.reading.whole, again.reading.brought], [true, 0]);
    assert.equal(await w.refused("cy", readFollowNow, { followed: follow }), "follow_unknown");
    assert.equal(await w.refused("away", readFollowNow, { followed: follow }), "session_required");
    w.here.idle.add("bo");
    assert.equal(await w.refused("bo", readFollowNow, { followed: follow }), "capability_missing");
    const over = (await following(w, "ann", permits, { until: "2026-12-24" })).follow;
    await w.pass(3 * DAY);
    assert.equal(await w.refused("ann", readFollowNow, { followed: over }), "act_ended");
  },

  // canon:r449qm — A register behind a member's account or a fee is read only at that member's act
  // canon:x05tda — A fee-bearing or account-gated legal source is read only by a member's own act, with their own or the team's credential, the price shown first
  "what stands behind a fee is never fetched, and a copy a member brought in and gives is a reading of it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.pages.set(DATA, csv("1,roof"));
    const { follow } = await following(w, "ann", permits, { settings: { access: "fee" } });
    await w.wake();
    await w.pass(3 * DAY);
    assert.deepEqual([await readings(w, follow), w.asked.includes(DATA)], [[], false]);
    assert.equal(await w.refused("ann", readFollowNow, { followed: follow }), "act_required");
    const capture = async (who: "ann" | "bo", address = DATA, limitedTo: readonly string[] | null = null) => {
      const done = await w.done(who, captureAddress, {
        address,
        page: "as_served",
        weighing: FACT,
        purpose: NOTHING,
        archiveSave: "declined",
        signIn: null,
      });
      assert.ok(done.outcome === "captured" || done.outcome === "already_held", JSON.stringify(done));
      if (limitedTo !== null) await w.limit(who, done.document, limitedTo as never);
      return done.document;
    };
    const first = await capture("ann");
    await w.settle();
    const given = { followed: follow, document: first, taken: null };
    assert.equal(await w.refused("bo", giveReading, given), "not_a_reading", "bo never brought it in");
    const read = await w.done("ann", giveReading, given);
    assert.deepEqual(
      [read.because, read.whole, read.asked, read.brought, read.settled !== null],
      ["member_gave", true, 1, 1, true],
    );
    assert.equal(await w.refused("ann", giveReading, given), "not_later");
    await w.pass(HOUR);
    w.pages.set(DATA, csv("1,roof", "2,porch"));
    const second = await capture("ann");
    await w.settle();
    const later = { followed: follow, document: second };
    assert.equal(
      await w.refused("ann", giveReading, { ...later, taken: at(w.clock.now() + HOUR) }),
      "arguments_malformed",
    );
    for (const taken of ["yesterday", "1", "2026-12-22"])
      assert.equal(await w.refused("ann", giveReading, { ...later, taken }), "arguments_malformed");
    assert.equal(await w.refused("ann", giveReading, { ...later, taken: at(w.clock.now() - 2 * HOUR) }), "not_later");
    const next = await w.done("ann", giveReading, { ...later, taken: at(w.clock.now() - MINUTE) });
    assert.deepEqual(next.rows, { added: 1, removed: 0, changed: 0, undetermined: 0 });
    const elsewhere = `${SITE}/other.csv`;
    w.pages.set(elsewhere, csv("9,pier"));
    const other = await capture("ann", elsewhere);
    assert.equal(
      await w.refused("ann", giveReading, { followed: follow, document: other, taken: null }),
      "not_a_reading",
    );
    assert.equal(
      await w.refused("ann", giveReading, { followed: follow, document: "INFO-none", taken: null }),
      "document_unknown",
    );
    await w.pass(HOUR);
    w.pages.set(DATA, csv("1,roof", "2,porch", "3,shed"));
    const narrow = await capture("ann", DATA, [TIPS]);
    assert.equal(
      await w.refused("ann", giveReading, { followed: follow, document: narrow, taken: null }),
      "document_limited",
    );
    const portal = await following(w, "ann", {
      of: "policy_portal",
      listings: [`${SITE}/list`],
      under: [`${SITE}/p/`],
    });
    assert.equal(
      await w.refused("ann", giveReading, { followed: portal.follow, document: first, taken: null }),
      "not_one_document",
    );
    const project = await following(w, "ann", permits, { project: TIPS, settings: { access: "account" } });
    assert.equal(await w.refused("ada", giveReading, { ...given, followed: project.follow }), "not_joined");
    assert.equal(await w.refused("cy", giveReading, { ...given, followed: project.follow }), "follow_unknown");
    const ending = await following(
      w,
      "ann",
      { ...permits, address: elsewhere },
      { until: "2026-12-26", settings: { access: "fee" } },
    );
    await w.pass(WEEK);
    assert.equal(
      await w.refused("ann", giveReading, { followed: ending.follow, document: other, taken: null }),
      "act_ended",
    );
  },
});
