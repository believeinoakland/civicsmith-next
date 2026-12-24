// How a page stands, walked through its table (`src/page-states.ts`): whoever reads it, in whatever reading, and wherever
// that is stopped, every answer that tells of it tells what of it has landed.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { HOUR, MINUTE, value } from "@civicsmith/world";
import type * as C from "../../contract.ts";
import {
  ACQUISITION_PACKAGE,
  besideText,
  passageParts,
  readAgain,
  readingsOf,
  registerTranscriber,
  rereadCost,
  textOf,
  transcribePages,
  transcriptionCost,
  unreadOf,
} from "../../contract.ts";
import { State } from "../../src/state.ts";
import { accept } from "../../src/values.ts";
import { type Page, pdf } from "./reading-ladder.files.ts";
import { documentsIn, forgets, long, loses, type Ocr, reads, rebuilt, stopsLanding, tableOf } from "./stops.ts";
import { came, UNREACHABLE, world } from "./world.ts";

const PDF = "application/pdf";
const first = { after: null, limit: 50 } as const;
/** A page of its own text that takes two transactions. */
const LONG: Page = {
  packed: true,
  lines: Array.from({ length: 35 }, (_, i) => `${i} ${"a line of a long page ".repeat(1_600)}`),
};
const SCAN: Page = { scan: true };
const SHORT: Page = { lines: ["The Board met on Monday and approved the budget."] };
/** Pages for two ranges: the first hundred, and then a page of text and two scans. */
const [LAST, SEEN, UNSEEN] = [100, 101, 102] as const;
const MANY: readonly Page[] = [...Array.from({ length: LAST }, () => SHORT), { lines: ["Adjourned."] }, SCAN, SCAN];

/** How a page is told: why it is listed as unread, with whether it is owed; how much of its place was read; and how many
 *  pieces of text stand there. */
type Told = readonly [listed: string, read: C.PassageText["read"], parts: number];

export const Cases = casesObject({
  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a page is told as what of it has landed, by whomever it is read and wherever that stops, and no word that stood goes":
    async (it, env) => {
      const files = { isDown: false };
      const FILES = new Proxy(env.FILES, {
        get: (bucket, name) => {
          const is = Reflect.get(bucket, name) as unknown;
          if (typeof is !== "function") return is;
          return (...given: unknown[]) => {
            if (name === "get" && files.isDown) throw new Error("the storage does not answer");
            return is.apply(bucket, given);
          };
        },
      });
      const w = world(it, { ...env, FILES }, { ocr: () => UNREACHABLE });
      let asked = 0;
      const transcribe: C.Transcriber["transcribe"] = async (_ctx, { pages }) => {
        asked += 1;
        const text = Array.from({ length: 30 }, (_, i) => `${i}`.padEnd(60_000, " abcde")).join("\n");
        return accept({ model: "claude", version: "5", pages: pages.map((page) => ({ page, text })) });
      };
      value(registerTranscriber(w.acquiring, { quote: async () => accept(null), transcribe }));

      const pass = (milliseconds: number) => w.pass(milliseconds).catch(() => undefined);
      let made = 0;
      /** Brings a file in, no two of the same bytes. */
      const brought = async (pages: readonly Page[], change = (file: string) => file): Promise<Id<string>> => {
        const file = new TextDecoder().decode(pdf(pages, { made: `no. ${(made += 1)}` }));
        const { length } = documentsIn(it);
        // A landing that is stopped throws, once the document is taken up.
        await came(w, change(file), PDF).catch(() => undefined);
        return documentsIn(it)[length] ?? assert.fail("it was never taken up");
      };
      const listed = async (document: string) => (await w.done("ann", unreadOf, { document, ...first })).items;
      const at = async (document: Id<string>, page: number) => {
        const place = { kind: "pdf-page", ref: "there", page } as const;
        const parts = value(passageParts(w.acquiring, await w.as("ann"), document, place));
        return { read: parts.read, texts: [...parts].map(({ text }) => text) };
      };
      const told = async (document: Id<string>, page: number): Promise<Told> => {
        const items = await listed(document);
        const item = items.find((one) => one.of === "page" && one.page === page);
        const { read, texts } = await at(document, page);
        const says =
          item?.of === "page" ? `${item.why}${item.owed ? ", owed" : ""}` : read === "not_read" ? "" : "read";
        return [says, read, texts.length];
      };
      const textAt = async (document: Id<string>, page: number) => (await at(document, page)).texts.join("");
      const stateOf = async (document: string) => {
        const { state } = await w.done("ann", textOf, { document });
        return state.text === "read" ? state.complete : state.text;
      };
      const hasRest = async (document: string) => (await listed(document)).some((one) => one.of === "rest");
      /** Lets a reading fail as often as it may. */
      const givesUp = async () => {
        for (let tries = 0; tries < 3; tries += 1) await pass(HOUR);
      };
      const again = async (document: Id<string>, what: C.RereadWhat): Promise<C.RereadCost> => {
        const { seen, all } = await w.done("bo", rereadCost, { documents: [{ document, what }] });
        const reason = "It reads badly.";
        await w.done("bo", readAgain, { documents: [{ document, what }], seen, reason });
        await w.settle().catch(() => undefined);
        return all;
      };
      const part = (parts: number): Told => ["reader-ended, owed", "in_part", parts];
      const whole = (parts: number): Told => ["read", "whole", parts];

      // ---- the file's own text ----

      let mends = stopsLanding(w, 1, 1);
      const text = await brought([SHORT, LONG, SHORT]);
      const [, , some] = await told(text, 1);
      assert.ok(some > 0);
      assert.deepEqual([await told(text, 1), await stateOf(text)], [part(some), "reading"]);
      await givesUp();
      assert.deepEqual([await told(text, 1), await told(text, 2)], [part(some), ["", "not_read", 0]]);
      assert.deepEqual([await stateOf(text), await hasRest(text)], ["partial", true]);
      forgets(it);
      rebuilt(w);
      assert.deepEqual(await told(text, 1), part(some));
      assert.deepEqual((await w.done("ann", textOf, { document: text })).better, ["pages_now_readable"]);
      mends();
      // No engine is asked for a page that is no picture: the document is read whole.
      const { ocrPages } = await again(text, { again: "unread" });
      const all = (await told(text, 1))[2];
      assert.ok(all > some);
      assert.deepEqual([ocrPages, await told(text, 1), await stateOf(text)], [0, whole(all), "whole"]);

      // Another build may lay a piece out otherwise, so it begins again.
      mends = stopsLanding(w, 1, 1);
      const built = await brought([SHORT, LONG, SHORT]);
      const begun = await w.done("ann", textOf, { document: built });
      mends();
      const state = State.of(w.acquiring);
      Object.assign(state, { given: { ...state.given, build: "build-2" } });
      await w.pass(HOUR);
      assert.notEqual((await w.done("ann", textOf, { document: built })).reading?.reading, begun.reading?.reading);
      assert.deepEqual([await told(built, 1), await stateOf(built)], [whole(all), "whole"]);

      // ---- an engine ----

      w.fleet.ocr = long(10);
      mends = stopsLanding(w, 1, 1);
      const scan = await brought([SHORT, SCAN, SCAN]);
      const lines = (await told(scan, 1))[2];
      assert.deepEqual([await told(scan, 1), await stateOf(scan)], [part(lines), "reading"]);
      mends();
      // Begun again, an engine that gives nothing takes nothing away.
      loses(it, scan);
      w.fleet.ocr = () => UNREACHABLE;
      await w.pass(HOUR);
      assert.deepEqual(
        [await told(scan, 1), await told(scan, 2)],
        [part(lines), ["worker-failed, owed", "not_read", 0]],
      );
      w.fleet.ocr = long(10);
      assert.equal((await again(scan, { again: "unread" })).ocrPages, 2);
      await w.pass(HOUR);
      const engines = whole(5);
      assert.deepEqual([await told(scan, 1), await told(scan, 2)], [engines, engines]);
      for (const what of [{ again: "unread" }, { again: "whole" }] as const) {
        // Read again alone, its old words went with the first of the new.
        mends = stopsLanding(w, 1, 1);
        await again(scan, { again: "pages", pages: [1] });
        mends();
        assert.deepEqual(await told(scan, 1), part(lines));
        forgets(it);
        rebuilt(w);
        await w.settle();
        assert.deepEqual(await told(scan, 1), part(lines));
        w.fleet.ocr = () => UNREACHABLE;
        await again(scan, what);
        await w.pass(HOUR);
        assert.deepEqual(await told(scan, 1), part(lines));
        w.fleet.ocr = long(10);
        await again(scan, what);
        await w.pass(HOUR);
        assert.deepEqual([await told(scan, 1), await stateOf(scan)], [engines, "whole"]);
      }
      // Its request goes on until the last of it, though the saved state is lost.
      mends = stopsLanding(w, 1, 1);
      await again(scan, { again: "pages", pages: [1] });
      mends();
      loses(it, scan);
      await w.pass(HOUR);
      assert.deepEqual(await told(scan, 1), engines);
      w.fleet.ocr = () => UNREACHABLE;
      await again(scan, { again: "pages", pages: [1] });
      await w.pass(HOUR);
      assert.deepEqual([await told(scan, 1), await stateOf(scan)], [engines, "whole"]);

      // ---- a model ----

      // Its picture's samples stand as they are: no decoder of pictures takes them in hexadecimal.
      const filter = "/Filter /ASCIIHexDecode";
      const drawn = await brought([SHORT, SCAN], (file) => file.replace(filter, " ".repeat(filter.length)));
      await w.pass(HOUR);
      const act = async () => {
        const ask = { document: drawn, pages: [1], project: null, account: "ours" };
        const { seen } = await w.done("bo", transcriptionCost, ask);
        await w.done("bo", transcribePages, { ...ask, seen, reason: "Nobody can read it." });
        await w.settle().catch(() => undefined);
      };
      mends = stopsLanding(w, 1, 1);
      await act();
      mends();
      const words = (await told(drawn, 1))[2];
      assert.deepEqual(await told(drawn, 1), part(words));
      // What it answered may have been paid for, so it is not asked again by itself; a member may ask.
      loses(it, drawn);
      await w.pass(HOUR);
      assert.deepEqual([asked, await told(drawn, 1)], [1, part(words)]);
      const items = (await w.items("bo", ACQUISITION_PACKAGE)).map(({ detail }) => detail.code);
      assert.ok(items.includes("stopped_short"));
      await act();
      await w.pass(HOUR);
      assert.deepEqual([asked, (await told(drawn, 1))[0], await stateOf(drawn)], [2, "read", "whole"]);

      // ---- a body that another is to take the place of ----

      const seen: Ocr = (request) => (request.page === SEEN ? reads("Scanned")(request) : UNREACHABLE);
      /** A first reading that had read one scan, and was begun again and stopped after its first range of pages. */
      const begunAgain = async (): Promise<Id<string>> => {
        w.fleet.ocr = seen;
        const document = await brought(MANY);
        await w.pass(6 * MINUTE);
        assert.equal(await textAt(document, SEEN), `Scanned ${SEEN}`);
        loses(it, document);
        mends = stopsLanding(w, LAST, 0);
        await pass(26 * MINUTE);
        assert.deepEqual(await told(document, SEEN), ["", "not_read", 0]);
        return document;
      };
      const asks = (page: number) => w.fleet.ocrAsked.filter((one) => one.page === page).length;
      const reached = async (document: Id<string>) => [
        ...(await Promise.all([LAST, SEEN, UNSEEN].map((page) => textAt(document, page)))),
        await hasRest(document),
      ];
      // What an engine read is kept however often a reading is begun again, in a copy put back too.
      for (const isPutBack of [false, true]) {
        const before = asks(SEEN);
        const document = await begunAgain();
        mends();
        if (isPutBack) {
          forgets(it);
          rebuilt(w);
        } else loses(it, document);
        w.fleet.ocr = reads("Anew");
        await w.pass(HOUR);
        assert.deepEqual(await reached(document), ["Adjourned.", `Scanned ${SEEN}`, `Anew ${UNSEEN}`, false]);
        assert.deepEqual([asks(SEEN) - before, await stateOf(document)], [1, "whole"]);
        const bodies = it.storage.sql.exec(
          `SELECT DISTINCT body FROM "${tableOf(it, "unit")}" WHERE document = ?`,
          document,
        );
        assert.equal(bodies.toArray().length, 1, "what it was read from goes");
      }
      // Where the new one is given up, the text that had come further stands, each page saying why it is unread.
      const stopped = await begunAgain();
      await givesUp();
      mends();
      assert.deepEqual(await reached(stopped), ["Adjourned.", `Scanned ${SEEN}`, "", false]);
      assert.deepEqual(await told(stopped, UNSEEN), ["not-reached, owed", "not_read", 0]);

      // A whole reading that the storage fails takes no word that stands.
      w.fleet.ocr = reads("Scanned");
      const kept = await brought(MANY);
      await w.pass(HOUR);
      const stood = [...["Adjourned.", `Scanned ${SEEN}`, `Scanned ${UNSEEN}`], false];
      assert.deepEqual(await reached(kept), stood);
      mends = stopsLanding(w, LAST, 0);
      await again(kept, { again: "whole" });
      mends();
      files.isDown = true;
      await w.pass(2 * HOUR);
      files.isDown = false;
      assert.deepEqual([await reached(kept), await stateOf(kept)], [stood, "whole"]);
      const [failed] = (await w.done("ann", readingsOf, { document: kept, ...first })).items;
      assert.deepEqual([failed?.current, failed?.why], [false, { why: "reader-failed", code: "files_unavailable" }]);

      // A first one that it fails has nothing to lose: its pages are at no fault, and are owed.
      mends = stopsLanding(w, LAST, 0);
      const lost = await brought(MANY);
      mends();
      files.isDown = true;
      await w.pass(2 * HOUR);
      files.isDown = false;
      assert.deepEqual(await told(lost, LAST), ["file-unavailable, owed", "not_read", 0]);
      await again(lost, { again: "unread" });
      await w.pass(HOUR);
      assert.deepEqual([await reached(lost), await stateOf(lost)], [stood, "whole"]);

      // One given up once every page was come to leaves no rest, and what stands beside its text was looked for.
      mends = stopsLanding(w, SEEN, 0);
      const ended = await brought(MANY);
      await givesUp();
      mends();
      assert.deepEqual([await told(ended, SEEN), await hasRest(ended)], [["not-reached, owed", "not_read", 0], false]);
      const links = await w.done("ann", besideText, { document: ended, what: "link", ...first });
      assert.equal(links.lookedFor, true);
      await again(ended, { again: "unread" });
      await w.pass(HOUR);
      assert.deepEqual([await reached(ended), await stateOf(ended)], [stood, "whole"]);
    },
});
