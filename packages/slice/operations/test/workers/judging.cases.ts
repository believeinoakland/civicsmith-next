// What a look says of its source where that is easily said wrongly: a source that goes back and changes again, an
// archive's older copy, an address the version did not come from, a removal with an answer between, and a browser of the
// team's own that stops.
import assert from "node:assert/strict";
import { CAPTURE_LIMITS } from "@civicsmith/intake-capture";
import { heldDocument } from "@civicsmith/intake-review";
import { flagOn } from "@civicsmith/kernel-record";
import {
  bindPackage,
  declareTable,
  openStore,
  parseActor,
  parseStoreName,
  run,
  sql,
  transact,
} from "@civicsmith/kernel-store";
import { stopAct } from "@civicsmith/slice-standing-acts";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  checkNow,
  type Look,
  looksFor,
  newsAfter,
  OPERATIONS_PACKAGE,
  resumeRequest,
  takeVersion,
} from "../../contract.ts";
import { looks, plant, watchOf } from "./acts.ts";
import { halfScanned } from "./scans.ts";
import {
  type CallerName,
  DAY,
  HOUR,
  HUSH,
  MINUTE,
  SHELL,
  SITE,
  START,
  TIPS,
  value,
  WEEK,
  type World,
  world,
} from "./support.ts";

const MINUTES = `${SITE}/minutes.txt`;
const MIRROR = "https://mirror.example.net/minutes.txt";
const text = (fee: number) => `The council met on 4 May.\n\nThe fee is ${fee} dollars.\n`;
/** A page of which only the script's nonce is machinery. */
const notice = (hour: string, nonce: string) =>
  `<html><head><meta name="generator" content="WordPress 6.5" /><title>Notice</title></head><body><nav>Home</nav><article><h1>Notice</h1><p>The council will meet on 4 May at ${hour} in the evening, in the great hall.</p></article><script nonce="${nonce}"></script></body></html>`;
const serve = (w: World, body: string, address = MINUTES) => void w.pages.set(address, { type: "text/plain", body });
const source = async (w: World, document: unknown, who: CallerName = "ann") =>
  (await w.done(who, heldDocument, { document: String(document) })).source;
const status = async (w: World, document: unknown) => (await source(w, document))?.status ?? null;
/** Has a member look, and answers the last look once what it brought was checked and read. */
const look = async (w: World, act: string, who: CallerName = "ann"): Promise<Look> => {
  await w.pass(MINUTE);
  await w.done(who, checkNow, { act });
  await w.settle();
  return (await looks(w, who, act))[0] ?? assert.fail("no look was written");
};
/** Whether a web archive was asked for a copy at the address. */
const isArchiveAsked = (w: World): boolean =>
  w.asked.some((one) => one.includes("web.archive.org") && decodeURIComponent(one).includes(MINUTES.slice(8)));
const moved = async (w: World) => (await w.items("ann")).filter(({ kind }) => String(kind.name) === "source_moved");
/** How many changes and removals flagged what cites a document. */
const eventsOn = async (w: World, finding: Awaited<ReturnType<World["finding"]>>): Promise<number> => {
  const flag = value(flagOn(w.aboveRecord, await w.as("ann"), finding));
  return flag === null ? 0 : 1 + flag.later.length;
};
const news = (w: World) => newsAfter(w.operating, null, 100).news.map((one) => one.news);
/** Has the source change, then go on to what `served` has it serve, and an archive show a copy of the first version that
 *  was taken between the two: the document stays changed. */
async function olderThanServed(
  w: World,
  served: (changed: Look["document"], watch: string) => Promise<void>,
): Promise<void> {
  const document = await w.fetched("ann", MINUTES, text(40));
  const { watch } = await watchOf(w, "ann", document);
  await w.settle();
  serve(w, text(55));
  const { document: changed } = await look(w, watch);
  await w.pass(HOUR);
  const between = w.clock.now();
  await w.pass(HOUR);
  await served(changed, watch);
  w.pages.set(MINUTES, { status: 403 });
  w.archive(MINUTES, text(40), between);
  for (let n = 0; n < 3; n += 1) await look(w, watch);
  await w.pass(HOUR);
  const [copy] = await looks(w, "ann", watch);
  assert.deepEqual([copy?.route, copy?.found.found], ["archive", "unchanged"]);
  assert.equal(await status(w, document), "modified");
}

export const Cases = casesObject({
  // canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
  "a version too large to be checked at once waits for its check, and is not said to be removed": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, text(40));
    const { watch } = await watchOf(w, "ann", document);
    await w.settle();
    serve(w, `${text(55)}${"The council heard the clerk read the minutes.\n".repeat(200_000)}`);
    await w.done("ann", checkNow, { act: watch });
    await w.pass(6 * HOUR);
    const [last] = await looks(w, "ann", watch);
    assert.equal(last?.found.found, "changed", JSON.stringify(last?.found));
  },

  // canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
  // canon:vxyv0j — Detecting change is mechanical, what a change means is not, and a change raises a flag for a member
  "a source that goes back and changes again is flagged again, as another item, and its document reads as changed":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.fetched("ann", MINUTES, text(40));
      const { watch } = await watchOf(w, "ann", document, TIPS);
      await w.settle();
      serve(w, text(55));
      const first = await look(w, watch);
      assert.deepEqual([first.found.found, first.flagged], ["changed", true]);
      const [before, ...none] = await moved(w);
      assert.deepEqual(none, []);
      serve(w, text(40));
      assert.deepEqual([(await look(w, watch)).found.found, await status(w, document)], ["unchanged", "unchanged"]);
      serve(w, text(55));
      const again = await look(w, watch);
      assert.deepEqual([again.found.found, again.flagged, again.document], ["changed", true, first.document]);
      assert.equal(await status(w, document), "modified");
      const [after, ...more] = await moved(w);
      assert.deepEqual(more, [], "once for each version");
      assert.notDeepEqual(after?.raised, before?.raised);
      assert.deepEqual(news(w), ["changed"], "a version served again is no news");
      assert.equal((await look(w, watch)).flagged, false);

      // Between two versions neither of which was taken, neither is told twice.
      serve(w, text(70));
      assert.equal((await look(w, watch)).flagged, true);
      serve(w, text(55));
      assert.deepEqual([(await look(w, watch)).flagged, await status(w, document)], [false, "modified"]);
    },
  // canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
  "a change that the watches of two projects both find flags what cites the document once, and the next change again":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.fetched("ann", MINUTES, text(40));
      const [tips, hush] = [await watchOf(w, "ann", document, TIPS), await watchOf(w, "sam", document, HUSH)];
      await w.settle();
      const finding = await w.finding(document);
      const events = () => eventsOn(w, finding);
      for (const [fee, told] of [
        [55, 1],
        [70, 2],
      ] as const) {
        serve(w, text(fee));
        assert.equal((await look(w, tips.watch)).flagged, true);
        assert.equal(await events(), told);
        assert.equal((await look(w, hush.watch, "sam")).flagged, true, "each act's own");
        assert.equal(await events(), told);
      }

      // A page that shows only a shell in between never served the document again.
      w.pages.set(MINUTES, { type: "text/html", body: SHELL });
      await look(w, tips.watch);
      await w.pass(DAY + 3 * HOUR);
      assert.equal(await status(w, document), "unwatchable");
      serve(w, text(70));
      await look(w, tips.watch);
      assert.deepEqual([await events(), await status(w, document)], [2, "modified"]);
    },
  // canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
  "a second change to a version told before is told, and is so since then, though the look between settled after it":
    async (state, env) => {
      const w = await world(state, env);
      const address = `${SITE}/notice/`;
      const serveAt = (hour: string, nonce: string) =>
        w.pages.set(address, { type: "text/html", body: notice(hour, nonce) });
      const document = await w.fetched("ann", address, notice("six", "a81"), "text/html");
      const [tips, hush] = [await watchOf(w, "ann", document, TIPS), await watchOf(w, "sam", document, HUSH)];
      await w.settle();
      const finding = await w.finding(document);
      serveAt("nine", "a81");
      assert.equal((await look(w, tips.watch)).flagged, true);
      const first = (await source(w, document))?.since ?? "";
      await w.pass(HOUR);
      w.here.scanning = false;
      serveAt("six", "b92");
      assert.equal((await look(w, hush.watch, "sam")).found.found, "waiting");
      await w.pass(HOUR);
      serveAt("nine", "a81");
      await look(w, tips.watch);
      w.here.scanning = true;
      await w.pass(8 * HOUR);
      await w.pass(8 * HOUR);
      assert.equal((await looks(w, "sam", hush.watch)).at(-1)?.found.found, "unchanged");
      assert.equal(await eventsOn(w, finding), 1);
      assert.equal((await look(w, hush.watch, "sam")).flagged, true);
      assert.equal(await eventsOn(w, finding), 2);
      assert.ok(((await source(w, document))?.since ?? "") > first);
    },
  // canon:e395cv — An information item's source status
  // canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
  "a second change is anew though the first was told only after its source had served the document again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const address = `${SITE}/notice/`;
    const serveAt = (hour: string, nonce: string) =>
      w.pages.set(address, { type: "text/html", body: notice(hour, nonce) });
    const document = await w.fetched("ann", address, notice("six", "a81"), "text/html");
    const [tips, hush] = [await watchOf(w, "ann", document, TIPS), await watchOf(w, "sam", document, HUSH)];
    await w.settle();
    const finding = await w.finding(document);
    const pending = async (watch: string, who: CallerName) => (await looks(w, who, watch))[0]?.found.found;
    w.here.scanning = false;
    serveAt("nine", "a81");
    await look(w, tips.watch);
    w.here.scanning = true;
    w.here.unscanned = w.sha256(notice("six", "b92"));
    serveAt("six", "b92");
    await look(w, hush.watch, "sam");
    for (let tries = 0; tries < 12 && (await pending(tips.watch, "ann")) === "waiting"; tries++)
      await w.pass(10 * MINUTE);
    assert.deepEqual([await pending(tips.watch, "ann"), await pending(hush.watch, "sam")], ["changed", "waiting"]);
    const first = (await source(w, document))?.since ?? "";
    serveAt("nine", "a81");
    await look(w, tips.watch);
    w.here.unscanned = null;
    await w.pass(8 * HOUR);
    await w.pass(8 * HOUR);
    assert.equal(await eventsOn(w, finding), 1);
    await look(w, hush.watch, "sam");
    assert.equal(await eventsOn(w, finding), 2);
    assert.ok(((await source(w, document))?.since ?? "") > first);
  },

  // canon:e395cv — An information item's source status
  // canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
  "a change whose look waited until its source was gone is told, the document stays removed, and that is told once":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.fetched("ann", MINUTES, text(40));
      const [tips, hush] = [await watchOf(w, "ann", document, TIPS), await watchOf(w, "sam", document, HUSH)];
      await w.settle();
      const finding = await w.finding(document);
      w.here.scanning = false;
      serve(w, text(55));
      assert.equal((await look(w, hush.watch, "sam")).found.found, "waiting");
      w.pages.set(MINUTES, { status: 404 });
      const gone = async (watch: string, who: CallerName) => {
        await look(w, watch, who);
        await w.pass(DAY);
        return (await look(w, watch, who)).flagged;
      };
      assert.equal(await gone(tips.watch, "ann"), true);
      assert.deepEqual([await eventsOn(w, finding), await status(w, document)], [1, "removed"]);
      w.here.scanning = true;
      await w.pass(8 * HOUR);
      await w.pass(8 * HOUR);
      const late = (await looks(w, "sam", hush.watch)).find(({ found }) => found.found === "changed");
      assert.equal(late?.flagged, true);
      assert.deepEqual([await eventsOn(w, finding), await status(w, document)], [2, "removed"]);
      assert.equal(await gone(hush.watch, "sam"), true, "each act's own");
      assert.deepEqual([await eventsOn(w, finding), await status(w, document)], [2, "removed"]);
    },
  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "a look that flagged a change before looks kept what they told is known to have told it": async (state, env) => {
    const early = value(
      openStore(
        state.storage,
        value(parseStoreName("oakland-team")),
        { now: () => 0 },
        { fill: (bytes) => void crypto.getRandomValues(bytes) },
      ),
    );
    const { migrations, ...held } =
      OPERATIONS_PACKAGE.tables.find(({ name }) => name === "look") ?? assert.fail("there is no table of looks");
    const table = value(
      declareTable({ ...held, migrations: migrations.slice(0, 1) } as Parameters<typeof declareTable>[0]),
    );
    const tables = OPERATIONS_PACKAGE.tables.map((one) => (one.name === "look" ? table : one));
    const store = value(bindPackage(early, { ...OPERATIONS_PACKAGE, tables }));
    const by = {
      producedBy: { component: OPERATIONS_PACKAGE.name, version: "0.1.0" },
      actor: value(parseActor("ann")),
    };
    const rows = [
      [1, "second", 1],
      [2, "third", 1],
      [3, "third", 0],
    ] as const;
    value(
      transact(store, by, (tx) => {
        for (const [look, document, flagged] of rows)
          value(
            run(
              tx,
              sql`INSERT INTO ${table} (look, act, standing, at, at_ms, as_member, because, address, address_key, word, found, against, document, flagged, settled) VALUES (${look}, 'an act', 1, 'then', ${look}, 'ann', 'due', ${MINUTES}, ${MINUTES}, 'changed', '{}', 'first', ${document}, ${flagged}, 1)`,
            ),
          );
        return { ok: true as const, value: true };
      }),
    );
    await world(state, env);
    const kept = state.storage.sql.exec("SELECT look, told, told_before FROM corpus__slice_operations__look").toArray();
    assert.deepEqual(kept, [
      { look: 1, told: 1, told_before: null },
      { look: 2, told: 1, told_before: "second" },
      { look: 3, told: 0, told_before: null },
    ]);
  },
  // canon:6c70ab — When the stack was only likely, the answer is "undetermined"
  // canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
  "a copy that can't be told from the version held, part of both being unread, confirms nothing and is flagged once":
    async (state, env) => {
      const w = await world(state, env);
      const scan = (words: string, salt: string) => {
        const body = halfScanned(words, salt);
        w.pages.set(MINUTES, { type: "application/pdf", body });
        return body;
      };
      const document = await w.fetched("ann", MINUTES, scan("The fee is 40 dollars.", "a"), "application/pdf");
      const { watch } = await watchOf(w, "ann", document, TIPS);
      await w.settle();
      const told = async () => {
        const { found, flagged } = await look(w, watch);
        return [found.found, found.found === "changed" ? found.judged : null, flagged];
      };
      scan("The fee is 40 dollars.", "b");
      assert.deepEqual(await told(), ["changed", "undetermined", true]);
      assert.equal(await status(w, document), "modified");
      assert.deepEqual(await told(), ["changed", "undetermined", false], "the same copy, met again");
      scan("The fee is 40 dollars.", "c");
      assert.deepEqual(await told(), ["changed", "undetermined", false], "another that can't be told");
      assert.equal((await moved(w)).length, 1);
      scan("The fee is 55 dollars.", "d");
      assert.deepEqual(await told(), ["changed", "changed", true]);
      scan("The fee is 40 dollars.", "a");
      assert.deepEqual(await told(), ["unchanged", null, false]);
      scan("The fee is 40 dollars.", "b");
      assert.deepEqual(await told(), ["changed", "undetermined", true]);
      w.pages.set(MINUTES, { status: 404 });
      await told();
      await w.pass(DAY);
      await told();
      assert.equal(await status(w, document), "removed");
      scan("The fee is 40 dollars.", "c");
      assert.deepEqual([await told(), await status(w, document)], [["changed", "undetermined", true], "modified"]);
    },
  // canon:qahm3n — Be told a source was modified or removed
  "a source that goes back to an earlier version raises another item than the one it raised by it before": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, text(40));
    const { watch } = await watchOf(w, "ann", document, TIPS);
    await w.settle();
    const raised: string[] = [];
    for (const fee of [55, 70, 55]) {
      serve(w, text(fee));
      const { document: met, flagged } = await look(w, watch);
      assert.equal(flagged, true);
      const [item, ...more] = await moved(w);
      assert.deepEqual(more, []);
      raised.push(JSON.stringify(item?.raised));
      await w.done("ann", takeVersion, { act: watch, document: String(met) });
    }
    assert.equal(new Set(raised).size, 3);
    assert.deepEqual(await moved(w), []);
  },
  // canon:0904w6 — A fetch from an alternative source counts as a re-fetch for monitoring
  // canon:vv9nz7 — When uncertain, monitoring is noisy
  "an archive's copy made before the source last served the version held is no change of it, and one made since is":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.fetched("ann", MINUTES, text(40));
      const { watch } = await watchOf(w, "ann", document);
      w.pages.set(MINUTES, { status: 403 });
      w.archive(MINUTES, text(10));
      for (let n = 0; n < 3; n += 1) await look(w, watch);
      await w.pass(HOUR);
      const [older] = await looks(w, "ann", watch);
      assert.deepEqual([older?.route, older?.found.found, older?.flagged], ["archive", "changed", false]);
      assert.equal(await status(w, document), null);
      assert.deepEqual([news(w), await moved(w)], [[], []]);

      w.archive(MINUTES, text(55), START + 2 * MINUTE);
      const newer = await look(w, watch);
      assert.deepEqual([newer.route, newer.found.found, newer.flagged], ["archive", "changed", true]);
      assert.equal(await status(w, document), "modified");
      assert.deepEqual(news(w), ["changed"]);

      // The source itself then serves what the archive's older copy held, which is told as any change.
      await w.pass(3 * DAY);
      serve(w, text(10));
      const served = await look(w, watch);
      assert.deepEqual([served.route, served.flagged, served.document], ["publisher", true, older?.document]);
    },
  // canon:0904w6 — A fetch from an alternative source counts as a re-fetch for monitoring
  // canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
  "a source that went back is told where an archive alone shows it, and only that copy is said to be the archive's":
    async (state, env) => {
      const w = await world(state, env);
      const first = await w.fetched("ann", MINUTES, text(40));
      const second = await w.fetched("ann", MINUTES, text(55));
      const { watch } = await watchOf(w, "ann", second);
      w.pages.set(MINUTES, { status: 403 });
      for (let n = 0; n < 2; n += 1) await look(w, watch);
      // The team's browser is down as the archive is asked, so the capture goes on by itself and ends later.
      w.here.isArchiveReached = false;
      const taken = w.clock.now();
      w.archive(MINUTES, text(40), taken);
      await look(w, watch);
      await look(w, watch);
      w.here.isArchiveReached = true;
      await w.pass(2 * HOUR);
      const back = (await looks(w, "ann", watch)).find((one) => one.document === first);
      assert.deepEqual(
        [back?.route, back?.found.found, back?.flagged, back?.isNew],
        ["archive", "changed", true, false],
      );
      assert.deepEqual(await Promise.all([first, second].map((one) => status(w, one))), [null, "modified"]);
      assert.deepEqual(news(w), ["changed"]);
    },
  // canon:0904w6 — A fetch from an alternative source counts as a re-fetch for monitoring
  "a source that changes again is told again where an archive alone showed that it had gone back": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, text(40));
    const { watch } = await watchOf(w, "ann", document);
    await w.settle();
    serve(w, text(55));
    assert.equal((await look(w, watch)).flagged, true);
    await w.pass(HOUR);
    const between = w.clock.now();
    // Before that change was met, the archive's copy says nothing of it.
    w.pages.set(MINUTES, { status: 403 });
    w.archive(MINUTES, text(40), START + 1);
    for (let n = 0; n < 3; n += 1) await look(w, watch);
    await w.pass(HOUR);
    const [older] = await looks(w, "ann", watch);
    assert.deepEqual([older?.route, older?.found.found], ["archive", "unchanged"]);
    assert.equal(await status(w, document), "modified");
    serve(w, text(55));
    assert.equal((await look(w, watch)).flagged, false);

    // Nor does one taken before the source last served the change.
    w.pages.set(MINUTES, { status: 403 });
    w.archive(MINUTES, text(40), between);
    for (let n = 0; n < 3; n += 1) await look(w, watch);
    await w.pass(HOUR);
    const [earlier] = await looks(w, "ann", watch);
    assert.deepEqual([earlier?.route, earlier?.found.found], ["archive", "unchanged"]);
    assert.equal(await status(w, document), "modified");
    serve(w, text(55));
    assert.equal((await look(w, watch)).flagged, false);

    await w.pass(MINUTE);
    const back = w.clock.now();
    w.pages.set(MINUTES, { status: 403 });
    w.archive(MINUTES, text(40), back);
    for (let n = 0; n < 3; n += 1) await look(w, watch);
    await w.pass(3 * DAY);
    const met = (await looks(w, "ann", watch)).find((one) => one.route === "archive");
    assert.deepEqual([met?.found.found, met?.at !== earlier?.at], ["unchanged", true]);
    assert.equal(await status(w, document), "unchanged");
    serve(w, text(55));
    assert.equal((await look(w, watch)).flagged, true);
    assert.equal(await status(w, document), "modified");
  },
  // canon:0904w6 — A fetch from an alternative source counts as a re-fetch for monitoring
  "an archive's copy older than what another's look met leaves the document changed": async (state, env) => {
    const w = await world(state, env);
    await olderThanServed(w, async (changed) => {
      const { watch: hidden } = await watchOf(w, "sam", String(changed), HUSH);
      serve(w, text(70));
      assert.equal((await look(w, hidden, "sam")).found.found, "changed");
    });
  },
  // canon:0904w6 — A fetch from an alternative source counts as a re-fetch for monitoring
  // canon:hdw49z — The wait for a scan has no promised length, and the document says that it is waiting and since when
  "an archive's copy older than a version that waits for its check leaves the document changed": async (state, env) => {
    const w = await world(state, env);
    await olderThanServed(w, async (_changed, watch) => {
      w.here.scanning = false;
      serve(w, text(70));
      assert.equal((await look(w, watch)).found.found, "waiting");
    });
  },
  // canon:0904w6 — A fetch from an alternative source counts as a re-fetch for monitoring
  "an archive's copy taken after a look began, but before the source served it a change, shows no going back": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, text(40));
    const { watch } = await watchOf(w, "ann", document);
    await w.settle();
    w.pages.set(MINUTES, "browser absent");
    await look(w, watch);
    await w.pass(5 * MINUTE);
    const between = w.clock.now();
    serve(w, text(55));
    await w.pass(3 * HOUR);
    const [slow] = await looks(w, "ann", watch);
    assert.deepEqual([slow?.found.found, slow?.flagged], ["changed", true]);
    w.pages.set(MINUTES, { status: 403 });
    w.archive(MINUTES, text(40), between);
    for (let n = 0; n < 3; n += 1) await look(w, watch);
    await w.pass(HOUR);
    const [copy] = await looks(w, "ann", watch);
    assert.deepEqual([copy?.route, copy?.found.found], ["archive", "unchanged"]);
    serve(w, text(55));
    assert.equal((await look(w, watch)).flagged, false);
  },
  // canon:0904w6 — A fetch from an alternative source counts as a re-fetch for monitoring
  // canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
  "a removed document that an archive alone shows to be back is so written, and its next removal is told anew": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, text(40));
    const { watch } = await watchOf(w, "ann", document);
    await w.settle();
    const gone = async () => {
      w.pages.set(MINUTES, { status: 404 });
      const { found, flagged } = await look(w, watch);
      return [found.found === "removed" && found.confirmed, flagged];
    };
    const archived = async (taken: number) => {
      w.pages.set(MINUTES, { status: 403 });
      w.archive(MINUTES, text(40), taken);
      for (let n = 0; n < 3; n += 1) await look(w, watch);
      await w.pass(HOUR);
      const [copy] = await looks(w, "ann", watch);
      assert.deepEqual([copy?.route, copy?.found.found], ["archive", "unchanged"]);
    };
    assert.deepEqual(await gone(), [false, false]);
    await w.pass(DAY);
    assert.deepEqual(await gone(), [true, true]);
    await w.pass(HOUR);
    const between = w.clock.now();
    await w.pass(HOUR);
    assert.deepEqual(await gone(), [true, false]);
    await archived(between);
    assert.equal(await status(w, document), "removed", "the source answered since that there is nothing there");
    await archived(w.clock.now());
    assert.equal(await status(w, document), "unchanged");
    // The archive holds its copy still, which hides nothing of what the source answers.
    assert.deepEqual(await gone(), [false, false]);
    await w.pass(DAY);
    assert.deepEqual([await gone(), await status(w, document)], [[true, true], "removed"]);
  },
  // canon:m3nb22 — A count is a disclosure
  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  // canon:4wqggq — A captured page that is only an application shell is "looked, indeterminate", never present
  "what an address the version did not come from answers is written nowhere on it": async (state, env) => {
    const w = await world(state, env);
    w.pages.set(MINUTES, { type: "text/html", body: SHELL });
    serve(w, text(40), MIRROR);
    const { request } = await plant(w, "sam", { addresses: [MINUTES, MIRROR] }, HUSH);
    for (let n = 0; n < 4; n += 1) {
      await w.pass(DAY);
      const all = await looks(w, "sam", request);
      const document = all.find((one) => one.document !== null)?.document;
      if (document !== undefined) assert.equal(await source(w, document), null, `after ${n + 1} days`);
    }
    const all = await looks(w, "sam", request);
    const shells = all.filter(({ found }) => found.found === "indeterminate");
    assert.ok(shells.length >= 2 && shells.every(({ address }) => address === MINUTES), JSON.stringify(all));
    assert.ok(shells.every(({ found }) => found.found === "indeterminate" && found.why === "not_rendered"));
    assert.ok(all.some(({ address, found }) => address === MIRROR && found.found === "unchanged"));
  },
  // canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
  "a removal stays written though a mirror still serves the document": async (state, env) => {
    const w = await world(state, env);
    serve(w, text(40));
    serve(w, text(40), MIRROR);
    const { request } = await plant(w, "ann", { addresses: [MINUTES, MIRROR] });
    await w.settle();
    const document = (await looks(w, "ann", request))[0]?.document;
    w.pages.set(MINUTES, { status: 404 });
    await w.pass(3 * DAY);
    assert.equal((await looks(w, "ann", request))[0]?.address, MIRROR);
    assert.equal(await status(w, document), "removed");
  },
  // canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
  "an answer that was not taken in ends the wait of a removal as one that was does": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, text(40));
    const { watch } = await watchOf(w, "ann", document);
    const over = { type: "text/plain", body: "x", states: CAPTURE_LIMITS.archive + 1 } as const;
    for (const [answer, found] of [
      [over, "not_taken"],
      [{ type: "text/html", body: SHELL } as const, "indeterminate"],
    ] as const) {
      w.pages.set(MINUTES, { status: 404 });
      const first = await look(w, watch);
      assert.ok(first.found.found === "removed" && !first.found.confirmed, JSON.stringify(first));
      w.pages.set(MINUTES, answer);
      await w.pass(HOUR);
      await w.done("ann", checkNow, { act: watch });
      // The team's browser is asked for a shell three times, the last a day after the second.
      await w.pass(DAY + 3 * HOUR);
      assert.equal((await looks(w, "ann", watch))[0]?.found.found, found);
      w.pages.set(MINUTES, { status: 404 });
      await w.pass(2 * DAY);
      const then = await look(w, watch);
      assert.ok(then.found.found === "removed" && !then.found.confirmed, JSON.stringify(then));
      assert.deepEqual([then.flagged, then.found.first], [false, then.at]);
      serve(w, text(40));
      await look(w, watch);
    }
  },
  // canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
  "a watch set going against another version waits a day anew for its removal, and flags that one too": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, text(40));
    const { watch } = await watchOf(w, "ann", document);
    const gone = async () => {
      w.pages.set(MINUTES, { status: 404 });
      return await look(w, watch);
    };
    const onto = async (fee: number) => {
      await w.done("ann", stopAct, { act: watch, reason: null });
      await w.pass(3 * WEEK);
      const other = await w.fetched("ann", MINUTES, text(fee));
      w.pages.set(MINUTES, { status: 404 });
      assert.equal((await watchOf(w, "ann", other)).watch, watch);
      return other;
    };
    await gone();
    const second = await onto(55);
    const anew = await look(w, watch);
    assert.ok(anew.found.found === "removed" && !anew.found.confirmed && !anew.flagged, JSON.stringify(anew));
    assert.equal(await status(w, second), null);
    await w.pass(DAY);
    assert.equal((await look(w, watch)).found.found, "removed");
    assert.equal(await status(w, second), "removed");
    const third = await onto(70);
    await look(w, watch);
    await w.pass(DAY + HOUR);
    await look(w, watch);
    const flagged = (await looks(w, "ann", watch)).filter((one) => one.flagged).map(({ against }) => against);
    assert.deepEqual([flagged, await status(w, third)], [[third, second], "removed"]);
  },
  "a request set going again over the same document goes on with the removal it was waiting for": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    serve(w, text(40));
    const { request } = await plant(w, "ann", { addresses: [MINUTES] });
    await w.settle();
    w.pages.set(MINUTES, { status: 404 });
    const first = await look(w, request);
    await w.done("ann", stopAct, { act: request, reason: null });
    await w.pass(2 * DAY);
    await w.done("ann", resumeRequest, { request });
    const then = await look(w, request);
    assert.ok(then.found.found === "removed" && then.found.confirmed && then.found.first === first.at);
  },
  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  "a copy of the team's that stops at an address each time is no failure of its source": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, text(40));
    const { watch } = await watchOf(w, "ann", document);
    await w.settle();
    w.pages.set(MINUTES, { status: 403 });
    await look(w, watch);
    w.pages.set(MINUTES, "never ends");
    await w.done("ann", checkNow, { act: watch });
    await w.pass(3 * DAY);
    const [stopped] = await looks(w, "ann", watch);
    assert.deepEqual([stopped?.found, stopped?.flagged], [{ found: "indeterminate", why: "capture_stopped" }, false]);
    w.pages.set(MINUTES, { status: 403 });
    await look(w, watch);
    assert.ok(!isArchiveAsked(w), "two failures so far");
    await w.pass(HOUR);
    await look(w, watch);
    await w.settle();
    assert.ok(isArchiveAsked(w), "and now three");
  },
  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  "a browser of the team's that stops at an address each time says nothing of its source": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, text(40));
    const { watch } = await watchOf(w, "ann", document);
    await w.settle();
    w.pages.set(MINUTES, { status: 403 });
    await look(w, watch);
    w.pages.set(MINUTES, "browser stops");
    await w.done("ann", checkNow, { act: watch });
    await w.pass(3 * DAY);
    const [stopped] = await looks(w, "ann", watch);
    assert.deepEqual(stopped?.found, { found: "indeterminate", why: "browser_stopped" });
    assert.equal(stopped?.flagged, false);
    assert.equal(await status(w, document), "unchanged", "as the first look had it");
    w.pages.set(MINUTES, { status: 403 });
    await look(w, watch);
    assert.ok(!isArchiveAsked(w), "two failures so far");
    await w.pass(HOUR);
    await look(w, watch);
    await w.settle();
    assert.ok(isArchiveAsked(w), "and now three");
  },
  // canon:k02as2 — A shell's match never reads "unchanged"
  "a page that only a browser shows marks the document unwatchable where it is its own source": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, text(40));
    const { watch } = await watchOf(w, "ann", document);
    w.pages.set(MINUTES, { type: "text/html", body: SHELL });
    await w.pass(2 * DAY);
    assert.deepEqual((await looks(w, "ann", watch))[0]?.found, { found: "indeterminate", why: "not_rendered" });
    assert.equal(await status(w, document), "unwatchable");
  },
  // canon:jdn93k — A refusal by a source is recorded as a refusal
  // canon:2x3pt2 — When only machinery moved the answer is "unchanged", when only furniture moved "restyled", and both are confirmations
  "each other word of what a look found": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, text(40));
    const { watch } = await watchOf(w, "ann", document);
    w.pages.set(MINUTES, { to: "https://team.example.org/minutes.txt" });
    assert.deepEqual((await look(w, watch)).found, { found: "not_followed", why: "own_host" });
    // Each redirect counts towards the host's allowance.
    await w.pass(HOUR);
    w.pages.set(MINUTES, { to: `${SITE}/other.txt` });
    w.pages.set(`${SITE}/other.txt`, { to: MINUTES });
    assert.deepEqual((await look(w, watch)).found, { found: "not_followed", why: "too_many" });

    const page = (nonce: string) =>
      `<html><head><meta name="generator" content="WordPress 6.5" /><title>Notice</title></head><body><nav>Home</nav><article><h1>Notice</h1><p>The council will meet on 4 May at six in the evening, in the great hall.</p></article><script nonce="${nonce}"></script></body></html>`;
    const address = `${SITE}/2026/05/notice/`;
    const notice = await w.fetched("ann", address, page("a81"), "text/html");
    const { watch: other } = await watchOf(w, "ann", notice);
    w.pages.set(address, { type: "text/html", body: page("b92") });
    const same = await look(w, other);
    assert.ok(same.document !== notice);
    assert.deepEqual([same.found, same.flagged], [{ found: "unchanged", by: "only_machinery" }, false]);
  },
  "a version removed while its look waited leaves the look unable to tell": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, text(40));
    const { watch } = await watchOf(w, "ann", document);
    await w.settle();
    w.here.scanning = false;
    serve(w, text(55));
    await w.done("ann", checkNow, { act: watch });
    const [waits] = (await w.done("ann", looksFor, { act: watch, after: null, limit: 1 })).items;
    assert.equal(waits?.found.found, "waiting");
    await w.expunge(String(waits?.document));
    const [gone] = await looks(w, "ann", watch);
    assert.deepEqual([gone?.found, gone?.document], [{ found: "indeterminate", why: "version_removed" }, null]);
  },
  // canon:fyjjkw — The governor records capacity signals only, and its refusal is never counted as the source failing
  "a look over the team's own allowance for a host says so": async (state, env) => {
    const w = await world(state, env, { appetite: 1 });
    const document = await w.fetched("ann", MINUTES, text(40));
    const { watch } = await watchOf(w, "ann", document);
    const found: Look["found"][] = [];
    for (let n = 0; n < 4; n += 1)
      found.push(...(await w.done("ann", checkNow, { act: watch })).looks.map((one) => one.found));
    assert.ok(
      found.some((one) => one.found === "held_back" && one.why === "allowance_spent"),
      JSON.stringify(found),
    );
  },
});
