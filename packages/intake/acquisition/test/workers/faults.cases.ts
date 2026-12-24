// What goes wrong while acquisition works, and what is asked of it meanwhile: a saved state that no longer reads, an end
// that fails each time, a file the storage does not give, one request beside another, and what comes after a part was
// interpreted.
import assert from "node:assert/strict";
import { looksUnder } from "@civicsmith/slice-looks";
import { asserted } from "@civicsmith/substrate-ties";
import { datedFactsFor } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acquisitionRebuild,
  besideText,
  cellsIn,
  compareCaptures,
  contentOf,
  documentsNaming,
  type InterpretKind,
  interpretCited,
  interpretedParts,
  interpretPart,
  kindsTold,
  openPart,
  picturesOf,
  type RereadWhat,
  readAgain,
  readingsAfter,
  readText,
  registerReadingListener,
  registerTextIndex,
  rereadCost,
  STEP_TRIES,
} from "../../contract.ts";
import { docx, pdf, SCAN } from "./made.ts";
import { type CasesEnv, DAY, FOR_TIPS, fakeOcr, from, HOUR, MINUTE, value, type World, world } from "./support.ts";

const page = { after: null, limit: 200 };
const NAMES = ["Ada Marsh", "Ben Ortiz", "Cora Lindqvist", "Dev Patel", "Eve Romano"];
const DIRECTORY = [
  "City Clerk",
  "Staff Directory",
  ...NAMES.map(
    (name, n) => `${name}, Deputy Clerk, ${name.toLowerCase().replace(" ", ".")}@portellery.example, (555) 010-000${n}`,
  ),
];

const AGENDA = [
  "Order Paper",
  "Harbour Commission",
  "Tuesday, October 6, 2026",
  "Attendance Check",
  "Matter: The harbour lease",
  "Proposal: Agree the lease",
];

async function again(w: World, document: string, what: RereadWhat, who: "ann" | "bo" = "ann"): Promise<void> {
  const documents = [{ document, what }];
  const { seen } = await w.done(who, rereadCost, { documents });
  const [asked] = await w.done(who, readAgain, { documents, seen, reason: "it matters" });
  if (asked === undefined || !asked.outcome.ok) assert.fail(JSON.stringify(asked));
}
const texts = async (w: World, document: string) =>
  (await w.done("ann", readText, { document, from: null, limit: 200 })).items.map(({ text }) => text);
/** The name one of acquisition's tables has in the storage object. */
const tableOf = (w: World, name: string): string =>
  w.state.storage.sql
    .exec("SELECT name FROM sqlite_master WHERE type = 'table'")
    .toArray()
    .map((row) => String(row.name))
    .find((held) => held.includes("intake_acquisition") && held.endsWith(`_${name}`)) ?? assert.fail(name);
/** Makes the state each reading under way goes on from one this program does not know, as an earlier form of it is. */
const spoilStates = (w: World): void =>
  void w.state.storage.sql.exec(`UPDATE "${tableOf(w, "ladder")}" SET state = '{"form":0}'`);
/** The bucket, giving a stored file for its bytes only while told so. */
const failing = (env: CasesEnv, fails: () => boolean): CasesEnv => ({
  ...env,
  FILES: new Proxy(env.FILES, {
    get(bucket, name) {
      const held = Reflect.get(bucket, name) as unknown;
      if (typeof held !== "function") return held;
      return (...given: readonly unknown[]) => {
        if (name === "get" && fails()) return Promise.reject(new Error("the storage does not answer"));
        return Reflect.apply(held, bucket, given);
      };
    },
  }),
});
const standing = async (w: World, document: string, kind: InterpretKind) =>
  (await w.done("ann", interpretedParts, { document, ...page })).items.map(
    ({ kinds }) => kinds.find((one) => one.kind === kind)?.state,
  );

export const Cases = casesObject({
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:t4242x — Extracted text is indexed as one unit per addressable part, whose address is an extent
  "a reading whose saved state no longer reads begins again, and holds each thing once": async (state, env) => {
    const ocr = fakeOcr();
    ocr.state.down = true;
    const bytes = pdf([
      { text: ["Minutes"], links: [{ rect: [40, 755, 200, 770], to: "https://port-ellery.example/a" }] },
      SCAN,
    ]);
    const w = await world(state, env, { ocr });
    const document = await w.read(bytes);
    assert.equal((await w.stands(document)).text, "reading");
    spoilStates(w);
    ocr.state.down = false;
    ocr.say("page 1", ["Item two"]);
    await w.pass(HOUR);
    assert.deepEqual(await texts(w, document), ["Minutes", "Item two"]);
    assert.deepEqual(w.index.texts(document), ["Minutes", "Item two"]);
    assert.equal((await w.done("ann", besideText, { document, what: "link", ...page })).items.length, 1);
  },
  "a text cut short in the middle, its state unreadable, is read once and whole": async (state, env) => {
    const w = await world(state, env, { unfollowed: true });
    let taken = 0;
    value(
      registerTextIndex(w.acquiring, {
        ...w.index.index,
        take: (...given) => {
          taken += given[3].length;
          // The program ends in the middle of the second piece.
          if (taken > 5000 && taken < 7000) {
            taken = 7000;
            throw new Error("the program ends");
          }
          w.index.index.take(...given);
        },
      }),
    );
    value(registerReadingListener(w.acquiring, () => undefined));
    const document = await w.bring("ann", Array.from({ length: 9000 }, (_, n) => `Line ${n}.`).join("\n\n"));
    let threw = 0;
    for (let n = 0; n < 5; n += 1) threw += (await w.fire()).threw.length;
    assert.equal(threw, 1);
    assert.equal((await w.stands(document)).text, "reading");
    spoilStates(w);
    await w.pass(HOUR);
    const stands = await w.stands(document);
    assert.equal(stands.text === "read" && stands.complete, "whole");
    assert.deepEqual([w.index.texts(document).length, new Set(w.index.texts(document)).size], [9000, 9000]);
  },
  "pages asked for again whose state no longer reads go on in the reading that holds them": async (state, env) => {
    const without = await world(state, env);
    const document = await without.read(pdf([{ text: ["Minutes"] }, SCAN, SCAN]));
    const ocr = fakeOcr();
    ocr.say("page 1", ["Item two"]);
    ocr.say("page 2", { code: "file-unreadable" });
    const w = await world(state, env, { ocr });
    await again(w, document, { again: "unread" });
    await w.settle();
    const { reading, again: goes } = await w.shown(document);
    assert.equal(goes?.stalled?.code, "file-unreadable");
    spoilStates(w);
    ocr.say("page 2", ["Item three"]);
    await w.pass(HOUR);
    const after = await w.shown(document);
    assert.deepEqual([after.again, after.reading?.reading], [null, reading?.reading]);
    assert.deepEqual(await texts(w, document), ["Minutes", "Item two", "Item three"]);
  },

  // canon:dr9exe — From capture to reading
  // canon:syd3dk — A reading, its state and its first batch land together, and until the last batch its state says how far it has got
  "a scan read only once a member asked is known for its kind, and names whom it names": async (state, env) => {
    const without = await world(state, env);
    const document = await without.read(pdf([SCAN]));
    assert.equal((await without.done("ann", contentOf, { document, ...page })).why, "no_text");
    const ocr = fakeOcr();
    ocr.say("page 0", DIRECTORY);
    const w = await world(state, env, { ocr });
    await again(w, document, { again: "unread" });
    await w.settle();
    const content = await w.done("ann", contentOf, { document, ...page });
    assert.deepEqual([content.type, content.why, content.factsMachineRead], ["staff_directory", null, true]);
    assert.ok(content.items.length > 0 && content.items.every(({ machineRead }) => machineRead));
    const [told] = kindsTold(w.acquiring, await w.as("ann"), [document]);
    assert.deepEqual(told !== null && typeof told === "object" && [told.kind.type, told.entries], [
      "staff_directory",
      "read",
    ]);
    const found = await w.done("ann", documentsNaming, { names: { label: "marsh" }, ...page });
    assert.deepEqual(
      found.items.map((one) => [one.document, one.named.machineRead]),
      [[document, true]],
    );
  },

  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  "an end that fails three times is written without the reader of its kind": async (state, env) => {
    const w = await world(state, env, { unfollowed: true });
    let fails = 0;
    value(registerTextIndex(w.acquiring, w.index.index));
    value(
      registerReadingListener(w.acquiring, () => {
        fails += 1;
        if (fails <= STEP_TRIES) throw new Error("the end fails");
      }),
    );
    const document = await w.bring("ann", DIRECTORY.join("\n\n"));
    for (let n = 0; n < 8; n += 1) {
      await w.fire();
      w.clock.advance(16 * MINUTE);
    }
    assert.equal(fails, STEP_TRIES + 1);
    assert.equal((await w.stands(document)).text, "read");
    const content = await w.done("ann", contentOf, { document, ...page });
    assert.deepEqual([content.type, content.why, content.items], ["staff_directory", "reader_failed", []]);
    assert.equal((await texts(w, document)).length, DIRECTORY.length);
  },
  "an end that nothing can write is tried once a day, and says that it stands still": async (state, env) => {
    const w = await world(state, env, { unfollowed: true });
    let fails = 0;
    value(registerTextIndex(w.acquiring, w.index.index));
    value(
      registerReadingListener(w.acquiring, () => {
        fails += 1;
        throw new Error("the end fails");
      }),
    );
    const document = await w.bring("ann", "Words.\n");
    for (let n = 0; n < 40; n += 1) {
      await w.fire();
      w.clock.advance(16 * MINUTE);
    }
    assert.equal(fails, STEP_TRIES + 1);
    const stands = await w.stands(document);
    assert.equal(stands.text === "reading" && stands.stalled?.code, "reader-ended");
    w.clock.advance(DAY);
    await w.fire();
    assert.equal(fails, STEP_TRIES + 2);
  },

  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  "a web page's file that is not to be had as it is read for its kind is tried again, and then said to have failed":
    async (state, env) => {
      let fails = false;
      const w = await world(
        state,
        failing(env, () => fails),
        { unfollowed: true },
      );
      // The page is read, and then its file is gone as the reader of its kind asks for it.
      value(
        registerTextIndex(w.acquiring, {
          ...w.index.index,
          take: (...given) => {
            w.index.index.take(...given);
            fails = true;
          },
        }),
      );
      value(registerReadingListener(w.acquiring, () => undefined));
      const html = (words: string) =>
        `<!doctype html><html><head><title>A page</title></head><body><p>${words}</p></body></html>`;
      const given = { mediaType: "text/html", ...from("https://records.port-ellery.example/page") };
      const first = await w.read(html("The council met."), given);
      const waits = await w.stands(first);
      assert.equal(waits.text === "reading" && waits.stalled?.code, "files_unavailable");
      fails = false;
      await w.pass(HOUR);
      assert.equal((await w.done("ann", contentOf, { document: first, ...page })).why, "no_reader");
      const second = await w.bring("ann", html("The council met again."), given);
      fails = false;
      await w.settle();
      await w.pass(HOUR);
      assert.equal((await w.stands(second)).text, "read");
      assert.equal((await w.done("ann", contentOf, { document: second, ...page })).why, "reader_failed");
      fails = true;
      assert.equal(await w.refused("ann", compareCaptures, { before: first, after: second }), "files_unavailable");
    },

  // canon:hdw49z — The wait for a scan has no promised length, and the document says that it is waiting and since when
  "one member's pictures are read in turn with another's": async (state, env) => {
    const ocr = fakeOcr();
    const w = await world(state, env, { ocr });
    const report = await w.read(
      pdf([
        {
          text: ["The report"],
          pictures: [
            [10, 10, 60, 60],
            [10, 110, 60, 160],
            [10, 210, 60, 260],
          ],
        },
      ]),
    );
    const other = await w.read(pdf([{ text: ["The other"], pictures: [[300, 10, 390, 60]] }]));
    await again(w, report, { again: "pictures", pictures: "unread" });
    await again(w, other, { again: "pictures", pictures: "unread" }, "bo");
    await w.settle();
    assert.equal(ocr.asked.length, 4);
    assert.equal(ocr.asked[1], "rect 300,10,390,60", `bo's comes second among ${ocr.asked}`);
  },

  // canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  "a finding that cites a part while its dates are drawn has them drawn for it too": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(pdf([{ text: AGENDA }]));
    const part = { kind: "pdf-page", ref: "page 1", page: 0 } as const;
    const [one, two] = [await w.finding(document), await w.finding(document)];
    const ann = await w.as("ann");
    const { view } = w.start;
    value(await interpretCited(w.acquiring, ann, { document, part, finding: one }));
    let during: ReturnType<typeof interpretCited> | null = null;
    // The words of the view are asked for just before the dates are given to the package that holds them.
    Object.assign(w.start, {
      view: () => {
        during ??= Promise.resolve().then(() => interpretCited(w.acquiring, ann, { document, part, finding: two }));
        return view();
      },
    });
    await w.settle();
    assert.ok(during !== null);
    value(await (during as ReturnType<typeof interpretCited>));
    await w.settle();
    assert.deepEqual(await standing(w, document, "dates"), [{ stands: "done", found: 1, resolved: null }]);
    const [day] = await w.done("ann", datedFactsFor, { document });
    assert.equal(day?.drawnFor.length, 2);
  },

  // canon:ypddrk — An agenda item's membership in a file derived from positional text is labeled machine work and graded as inferred
  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "an agenda's file that comes into the record later is placed under its item then": async (state, env) => {
    const w = await world(state, env);
    const at = "https://minutes.port-ellery.example";
    await w.read("The lease.\n", from(`${at}/entry/12`));
    const document = await w.read(
      pdf([
        {
          text: AGENDA,
          links: [
            { rect: [40, 650, 200, 670], to: `${at}/entry/12` },
            { rect: [40, 600, 200, 620], to: `${at}/papers/lease.pdf` },
          ],
        },
      ]),
    );
    await w.done("ann", openPart, { document, part: { kind: "pdf-page", ref: "page 1", page: 0 } });
    await w.settle();
    assert.deepEqual(await standing(w, document, "agenda_files"), [{ stands: "done", found: 0, resolved: null }]);
    const paper = await w.read(pdf([{ text: ["The lease as signed"] }]), from(`${at}/papers/lease.pdf`));
    await w.settle();
    assert.deepEqual(await standing(w, document, "agenda_files"), [{ stands: "done", found: 1, resolved: null }]);
    assert.equal((await w.done("ann", asserted, { document: paper, limit: 9 })).containment.length, 1);
  },
  // canon:ypddrk — An agenda item's membership in a file derived from positional text is labeled machine work and graded as inferred
  // canon:8ghvb1 — Undetermined is a first-class answer
  "an agenda that is no PDF, whose links have no place on a page, says that nothing looks for its files": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read(docx(AGENDA));
    await w.done("ann", openPart, { document, part: { kind: "document", ref: "document" } });
    await w.settle();
    assert.deepEqual(await standing(w, document, "agenda_files"), [{ stands: "not_done", why: "no_reader" }]);
  },
  "a part whose place the document has no longer says so": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read("One.\n\nTwo.\n");
    await w.done("ann", interpretPart, { document, part: { kind: "doc-para", ref: "¶2", para: 1 }, for: FOR_TIPS });
    await w.settle();
    // As a reader that finds fewer paragraphs leaves it.
    w.state.storage.sql.exec(`UPDATE "${tableOf(w, "part")}" SET place = replace(place, '"para":1', '"para":9')`);
    await again(w, document, { again: "whole" });
    await w.settle();
    assert.deepEqual(await standing(w, document, "names"), [{ stands: "not_done", why: "place_gone" }]);
  },

  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  "a copy put back reads from its start what was not read to its end": async (state, env) => {
    const ocr = fakeOcr();
    ocr.state.down = true;
    const w = await world(state, env, { ocr });
    const whole = await w.read("Other words.\n");
    const document = await w.read(pdf([{ text: ["Minutes"] }, SCAN]));
    const { reading } = await w.shown(document);
    assert.equal((await w.stands(document)).text, "reading");
    // What waits and the state of a reading never leave a copy.
    for (const table of ["work", "ladder"]) w.state.storage.sql.exec(`DELETE FROM "${tableOf(w, table)}"`);
    const rebuild = acquisitionRebuild(w.acquiring);
    let after: string | null = null;
    do after = rebuild.rebuild(after);
    while (after !== null);
    assert.equal((await w.stands(document)).text, "waiting");
    assert.deepEqual(w.index.all(document), []);
    ocr.state.down = false;
    ocr.say("page 1", ["Item two"]);
    // Whatever is brought in next wakes the alarm.
    await w.bring("ann", "Yet other words.\n");
    await w.settle();
    assert.deepEqual(await texts(w, document), ["Minutes", "Item two"]);
    assert.notEqual((await w.shown(document)).reading?.reading, reading?.reading);
    assert.equal(readingsAfter(w.acquiring, null, 9).readings.filter((one) => one.document === whole).length, 1);
  },

  // canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
  // canon:pwc60v — A Worker has a 128 MB memory ceiling
  "a sheet too long for its reader is said to be given in part, and one too large gives no cells": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const boundOf = async (document: string) =>
      value(looksUnder(w.looks, await w.as("ann"), { kind: "extraction", document } as never, null, 50))
        .items.filter(({ level }) => level === "meaning")
        .map(({ bound }) => bound?.bound);
    const csv = { name: "a.csv", mediaType: "text/csv" };
    const cells = "1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20\n";
    const long = await w.read(cells.repeat(10_500), csv);
    assert.equal((await w.done("ann", contentOf, { document: long, ...page })).ofPart, true);
    assert.deepEqual(await boundOf(long), ["text_given_in_part"]);
    const large = await w.read(`${"word ".repeat(6000)},b\n`.repeat(720), csv);
    assert.deepEqual(await boundOf(large), ["text_given_in_part"]);
    const [unit] = (await w.done("ann", readText, { document: large, from: null, limit: 1 })).items;
    await w.done("ann", openPart, { document: large, part: unit?.place as never });
    const ask = { document: large, part: unit?.place as never, fromRow: null };
    assert.equal(await w.refused("ann", cellsIn, ask), "cells_unreadable");
    await w.settle();
    assert.deepEqual(await standing(w, large, "cells"), [{ stands: "not_done", why: "limit.table.bytes" }]);
  },

  "a picture of a kind no engine is given is refused for that": async (state, env) => {
    const w = await world(state, env, { ocr: fakeOcr() });
    const gif = new TextEncoder().encode("GIF89a, a picture");
    const document = await w.read(docx(["The clerk's office."], [], gif, "gif"));
    const [picture] = (await w.done("ann", picturesOf, { document, ...page })).items;
    assert.equal(picture?.askable, "picture_not_readable");
    const documents = [{ document, what: { again: "pictures", pictures: [picture?.picture as never] } as const }];
    const { each } = await w.done("ann", rereadCost, { documents });
    assert.deepEqual(
      each.map(({ outcome }) => !outcome.ok && outcome.code),
      ["picture_not_readable"],
    );
  },
});
