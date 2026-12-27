// The text as it is read, unit by unit, line by line, and with what stands beside it.
import assert from "node:assert/strict";
import { madeFrom } from "@civicsmith/intake-capture";
import { registerSentLetters, removePassage } from "@civicsmith/intake-withholding";
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type BesideItem,
  beginBody,
  besideOf,
  besideText,
  endBody,
  keptFrom,
  landPiece,
  linesOf,
  passageText,
  readText,
  TEXT_PACKAGE,
  textsHeld,
  tiesKept,
  type UnitShown,
  unitsNamed,
} from "../../contract.ts";
import { pdfOf, readFile, workbookOf, zipOf } from "./files.ts";
import { cell, cells, landed, madeOf, para, part, slide, unit, unread } from "./office.ts";
import { FILE, one, readOf, runs } from "./one.ts";
import { OTHER, PLACE, painted, pictures, read } from "./pictures.ts";
import { MAIN, OCR, PROFILE, reading } from "./pieces.ts";
import { codeOf, HOUR, value, world } from "./world.ts";

const json = (place: object): JsonValue => ({ ...place, ref: "a place" }) as unknown as JsonValue;
const texts = (items: readonly Pick<UnitShown, "text">[]) => items.map(({ text }) => text);
const line = (text: string, rect: readonly number[], space = "user") =>
  ({ text, confidence: 0.9, source: { kind: "pdf-page", page: 0, rect, space } }) as never;

/** A world of two projects, with what reads a document to its end, two pages with a word on each, and what a caller is
 *  then given of it. */
async function copies(...given: Parameters<typeof one>) {
  const [project, other] = ["a", "b"].map((letter) => `PROJ-2026-${letter.repeat(16)}`) as [Id<"PROJ">, Id<"PROJ">];
  // What every caller but the program's own sees: a case that takes one out has them see no more of it.
  const seen = [project, other];
  const w = await world(...given, { projects: seen });
  const scheduler = await w.as("scheduler");
  const readWhole = (document: Id<string>, words = FILE) => {
    const begun = { reads: "first", capture: w.digestOf(words), build: "b1", asked: null, again: null } as const;
    const id = value(w.inTx((tx) => beginBody(w.landing, tx, scheduler, document, begun)));
    const ladder = reading(2);
    const piece = ladder.piece({ 0: { words: ["zero"] }, 1: { words: ["one"] } });
    value(w.inTx((tx) => landPiece(w.landing, tx, scheduler, document, id, piece)));
    value(w.inTx((tx) => endBody(w.landing, tx, scheduler, document, id, ladder.finished(), null)));
  };
  const readBy = async (who: "ann" | "assistant", document: Id<string>) => {
    const answer = await w.ask(who, readText, { document, from: null, limit: 9 });
    return answer.ok ? [...texts(answer.value.items), answer.value.membersOnly ?? false] : answer.code;
  };
  return { w, project, other, seen, readWhole, readBy };
}

/** The tables as a team's copy put back has them: those that never leave have no row there. */
const putBack = (state: DurableObjectState): void => {
  for (const { name, exportClass } of TEXT_PACKAGE.tables)
    if (exportClass === "never") state.storage.sql.exec(`DELETE FROM corpus__intake_text__${name}`);
};

export const Cases = casesObject({
  // canon:9ckwj8 — Read a document's extracted text and ask for a re-read
  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  "a text is read in order from the start, after a position or at a place, each unit with who read it": async (
    state,
    env,
  ) => {
    const r = await readOf(state, env, [
      { words: ["zero"], pictures: [PLACE] },
      { words: ["one"], by: OCR },
      { unread: "nothing-read" },
      { words: ["three a ", "three b"] },
    ]);
    const { w, document, first } = r;
    value(pictures(r).land(first, painted(0, PLACE), "ask", read("a chart")));
    const all = { document, from: null, limit: 200 };
    const { items, next, stillReading, releases } = await w.done("ann", readText, all);
    assert.deepEqual([next, stillReading, releases], [null, false, []]);
    assert.deepEqual(
      items.map(({ kind, says, text, producers, machineRead, anchor }) => [
        kind,
        says,
        text,
        producers,
        machineRead,
        (anchor as { page?: number } | null)?.page,
      ]),
      [
        ["body", "document", "zero", [MAIN], false, undefined],
        ["picture-words", "document", "a chart", [OCR], true, 0],
        ["body", "document", "one", [OCR], true, undefined],
        ["body", "document", "three a ", [MAIN], false, undefined],
        ["body", "document", "three b", [MAIN], false, undefined],
      ],
    );

    const walked: string[] = [];
    let after: string | null = null;
    do {
      const from: { after: string } | null = after === null ? null : { after };
      const page: { items: readonly UnitShown[]; next: string | null } = await w.done("ann", readText, {
        ...all,
        from,
        limit: 1,
      });
      walked.push(...texts(page.items));
      after = page.next;
    } while (after !== null);
    assert.deepEqual(walked, texts(items));

    const at = async (place: object) =>
      texts((await w.done("ann", readText, { ...all, from: { place: json(place) } })).items);
    const page = (number: number, more = {}) => ({ kind: "pdf-page", ref: "x", page: number, ...more });
    assert.deepEqual(await at(page(1)), ["one", "three a ", "three b"]);
    // A page of no text begins what follows it.
    assert.deepEqual(await at(page(2)), ["three a ", "three b"]);
    assert.deepEqual(await at(page(3, { run: 1 })), ["three b"]);
    assert.deepEqual(await at(painted(0, PLACE)), texts(items).slice(1));
    const refused = async (place: object) => await w.ask("ann", readText, { ...all, from: { place: json(place) } });
    assert.deepEqual(await refused(page(9)), {
      ok: false,
      code: "place_outside",
      outside: { code: "extent_outside", field: "page", value: 9, figure: 4 },
    });
    assert.equal(codeOf(await refused({ kind: "page", ref: "x" })), "place_malformed");
    assert.equal(codeOf(await w.ask("ann", readText, { ...all, from: { after: "7" } })), "position_malformed");
    const both = { after: "7", place: null } as never;
    assert.equal(codeOf(await w.ask("ann", readText, { ...all, from: both })), "arguments_malformed");
  },

  // canon:9ckwj8 — Read a document's extracted text and ask for a re-read
  "a text read from a place without words begins with the picture it shows, or with what follows it": async (
    state,
    env,
  ) => {
    const r = await one(state, env);
    const { w, document } = r;
    const from = async (place: object) =>
      texts((await w.done("ann", readText, { document, from: { place: json(place) }, limit: 200 })).items);
    const seal = { kind: "image", ref: "image", part: w.digestOf("seal"), mime: "image/png", name: "seal.png" };
    landed(r, "pptx", {
      units: [
        unit(0, slide(1), "First"),
        unit(1, part("notes 1", "ppt/notes1.xml"), "said", { kind: "speaker-note" as never, anchor: slide(1) }),
        unit(2, slide(4), "Last"),
      ],
      lists: { images: [seal], unread: [unread({ code: "picture-unread", at: slide(3) })] },
      facts: { container: "presentation", slides: 5 },
    });
    const picture = { kind: "image", part: w.digestOf("seal") };
    assert.deepEqual(await from(picture), ["Last"]);
    const [held] = textsHeld(w.text, r.ctx, [document]);
    assert.ok(typeof held === "object" && held !== null);
    value(pictures(r).land(held.reading.reading, picture as never, "ask", read("SEAL")));
    assert.deepEqual(await from(slide(3)), ["SEAL", "said", "Last"]);
    assert.deepEqual(await from(slide(2)), ["SEAL", "said", "Last"]);
    assert.deepEqual([await from(slide(4)), await from(slide(5))], [["Last"], []]);

    const id = value(r.begin("whole"));
    const rows = (...lineRows: number[]) => ({ kind: "sheet-rows", lineRows }) as const;
    const { piece, finished } = madeOf("xlsx", {
      units: [
        unit(0, cells("A1:B2"), "fees", rows(1)),
        unit(1, cells("A1:B3", "Notes"), "top", rows(1)),
        unit(2, cells("A8:B9", "Notes"), "low", rows(8)),
        unit(3, cells("A1:A1", "More"), "more", rows(1)),
      ],
    });
    r.whole(id, piece);
    value(r.end(id, finished));
    assert.deepEqual(await from(cell("C5", "Notes")), ["low", "more"]);
    assert.deepEqual(await from(cell("C12", "Notes")), ["more"]);
  },

  // canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "the assistant is given a few pages at once, none of a text kept inside the team, and no answer more text than it may carry":
    async (state, env) => {
      const r = await readOf(
        state,
        env,
        Array.from({ length: 12 }, (_, page) => (page === 0 ? { words: runs(0, 60) } : `page ${page}`)),
      );
      const { w, document, begin, whole, end } = r;
      const all = { document, from: null, limit: 200 };
      assert.equal((await w.done("ann", readText, all)).items.length, 71);
      const few = await w.done("assistant", readText, all);
      assert.deepEqual([few.items.length, few.items.at(-1)?.text], [64, "page 4"]);
      const more = await w.done("assistant", readText, { ...all, from: { after: String(few.next) } });
      assert.deepEqual([more.items[0]?.text, more.items.length], ["page 5", 5]);

      // Page 1 holds a text kept inside the team.
      w.here.kept.set(document, (place) => place.kind !== "pdf-page" || place.page === 1);
      const { items, membersOnly } = await w.done("assistant", readText, { ...all, limit: 62 });
      assert.deepEqual([membersOnly, texts(items).slice(-2)], [true, ["page 2", "page 3"]]);
      const later = await w.done("assistant", readText, { ...all, from: { after: String(few.next) } });
      assert.deepEqual([later.membersOnly, later.items.length], [undefined, 5]);
      const held = await w.done("ann", readText, all);
      assert.deepEqual([held.membersOnly, held.items.length], [undefined, 71]);
      const second = { kind: "pdf-page", ref: "p. 2", page: 1 } as const;
      const there = async (who: "away" | "assistant") => {
        const read = passageText(w.text, await w.as(who), document as Id<string>, second);
        return read.ok ? read.value.parts.map(({ text }) => text) : read.code;
      };
      assert.deepEqual([await there("away"), await there("assistant")], [["page 1"], "not_a_session"]);
      assert.equal(
        codeOf(await w.ask("assistant", linesOf, { document, of: { page: 1 }, after: null, limit: 5 })),
        "not_a_session",
      );
      // A part of a page is given the whole page's words, so a text kept somewhere on that page keeps them too.
      const beside = { ...second, rect: [0, 0, 9, 9] } as const;
      w.here.kept.set(document, (place) => place.kind !== "pdf-page" || place.rect === undefined);
      const wider = passageText(w.text, await w.as("assistant"), document as Id<string>, beside);
      assert.equal(wider.ok || wider.code, "not_a_session");
      w.here.kept.set(document, () => true);
      assert.equal(codeOf(await w.ask("assistant", readText, all)), "not_a_session");
      w.here.kept.clear();

      const id = value(begin("whole"));
      const ladder = reading(12);
      const long = "é".repeat(300_000);
      whole(id, ladder.piece(Object.fromEntries(Array.from({ length: 12 }, (_, page) => [page, { words: [long] }]))));
      value(end(id, ladder.finished()));
      // Two bytes a character: the second page would take the answer past a mebibyte.
      assert.equal((await w.done("ann", readText, all)).items.length, 1);
      assert.equal((await w.done("assistant", readText, all)).items.length, 1);
    },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  // canon:aj7pvs — A correction opens the place that was named by mistake, and a later edition or copy opens nothing
  "a text kept inside the team is kept in every copy of its file once its own document is expunged": async (
    state,
    env,
  ) => {
    const { w, project, readWhole, readBy } = await copies(state, env);
    // A copy limited to a project and one open to the team are two documents; the other way round they would be one.
    const second = await w.brought(FILE, "ann", [project]);
    const declared = await w.brought(FILE);
    assert.notEqual(second, declared);
    readWhole(declared);
    readWhole(second);
    w.here.kept.set(declared, (place) => place.kind !== "pdf-page" || place.page === 0);
    await w.expunged(declared);
    assert.deepEqual(
      [await readBy("assistant", second), await readBy("ann", second)],
      [
        ["one", true],
        ["zero", "one", false],
      ],
    );
    const later = await w.brought(FILE);
    assert.notEqual(later, second);
    readWhole(later);
    assert.deepEqual(await readBy("assistant", later), ["one", true]);

    // The entry is corrected, and keeps nothing of the document any more.
    w.here.kept.delete(declared);
    for (const copy of [second, later]) assert.deepEqual(await readBy("assistant", copy), ["zero", "one", false]);

    // What names a passage of a document since expunged knows no place in it.
    w.here.kept.set(declared, () => true);
    await w.expunged(second);
    assert.deepEqual(
      [await readBy("assistant", later), await readBy("ann", later)],
      ["not_a_session", ["zero", "one", false]],
    );
    // So it is in a team's copy put back, and a correction opens it there too.
    putBack(state);
    assert.equal(await readBy("assistant", later), "not_a_session");
    w.here.kept.clear();
    assert.deepEqual(await readBy("assistant", later), ["zero", "one", false]);
  },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "a text stays kept in the other copies of a file though those expunged were never read, and in nothing else of an archive":
    async (state, env) => {
      const { w, project, other, readWhole, readBy } = await copies(state, env);
      const read = await w.brought(FILE, "ann", [project]);
      const unread = await w.brought(FILE, "ann", [other]);
      const declared = await w.brought(FILE);
      readWhole(read);
      w.here.kept.set(declared, () => true);
      await w.expunged(declared);
      assert.equal(await readBy("assistant", read), "not_a_session");
      // The one copy left that is known to hold the text was never read either.
      await w.expunged(read);
      const later = await w.brought(FILE);
      assert.notEqual(later, unread);
      readWhole(later);
      await w.expunged(unread);
      assert.equal(await readBy("assistant", later), "not_a_session");

      const [paid, open] = ["the standard's own words", "the minutes of a meeting"];
      const [standard, minutes] = [await w.brought(paid), await w.brought(open)];
      await w.brought(zipOf({ "a.txt": paid, "b.txt": open }));
      await w.pass(60 * 60 * 1000);
      readWhole(standard, paid);
      readWhole(minutes, open);
      w.here.kept.set(standard, () => true);
      await w.expunged(standard);
      assert.deepEqual(await readBy("assistant", minutes), ["zero", "one", false]);
    },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "a text is kept whole in what its document was made from and in what was made from it, by each way, and in nothing beside":
    async (state, env) => {
      const { w, project } = await copies(state, env);
      const page = (n: number) => ({ kind: "pdf-page", ref: `p. ${n + 1}`, page: n }) as const;
      const others = await w.brought("another document");
      /** Declares a text from the first page of a document, and tells how much of each document is kept. */
      const declared = async (from: Id<string>, ...asked: readonly Id<string>[]) => {
        w.here.kept.set(from, (place) => place.kind !== "pdf-page" || place.page === 0);
        const told = keptFrom(w.text, await w.as("assistant"));
        const all = [...asked, others].map((one) => {
          const test = told(one);
          return test === null ? "open" : test(page(1)) ? "whole" : "by place";
        });
        w.here.kept.delete(from);
        assert.equal(all.pop(), from === others ? "by place" : "open");
        return all;
      };

      // A redacted copy, another of the same document, and a copy of a copy; each way along the line.
      const original = await w.brought("a standard and a name");
      const copy = await w.redacted(original, "a standard and [removed]");
      const second = await w.redacted(original, "a [removed] and a name");
      const further = await w.redacted(copy, "a [removed] and [removed]");
      const line = [original, copy, second, further];
      assert.deepEqual(await declared(original, ...line), ["by place", "whole", "whole", "whole"]);
      assert.deepEqual(await declared(copy, ...line), ["whole", "by place", "whole", "whole"]);
      assert.deepEqual(await declared(further, ...line), ["whole", "whole", "whole", "by place"]);

      // A copy that was held already, as it came in by itself.
      const before = await w.brought("another standard and [removed]");
      const whole = await w.brought("another standard and a name");
      assert.equal(await w.redacted(whole, "another standard and [removed]"), before);
      assert.deepEqual(await declared(before, whole, before), ["whole", "by place"]);
      assert.deepEqual(await declared(whole, whole, before), ["by place", "whole"]);

      const register = await w.brought("name,amount\nx,1\ny,2");
      const part = await w.partOfRegister(register, "name,amount\ny,2");
      assert.deepEqual(await declared(register, register, part), ["by place", "whole"]);
      const beside = await w.partOfRegister(register, "name,amount\nx,1");
      assert.deepEqual(await declared(part, register, part, beside), ["whole", "by place", "open"]);

      const markup = "<!doctype html><title>t</title><p>a page";
      const served = await w.fetched(markup);
      const parts = [
        await w.partOfPage(served, markup, "one part"),
        await w.partOfPage(served, markup, "another part"),
      ];
      assert.deepEqual(await declared(served, ...parts), ["whole", "whole"]);
      assert.deepEqual(await declared(parts[0] as Id<string>, served, ...parts), ["whole", "by place", "open"]);

      const files = { "a.txt": "a file with a name", "b.txt": "a file beside it" };
      const archive = await w.brought(zipOf(files));
      await w.pass(HOUR);
      const [a, b] = [await w.brought(files["a.txt"]), await w.brought(files["b.txt"])];
      assert.deepEqual(await declared(archive, a, b), ["whole", "whole"]);
      assert.deepEqual(await declared(a, archive, a, b), ["whole", "by place", "open"]);
      // Of an archive's redacted copy, the file that differs may be any of those that differ in the original.
      const covered = { ...files, "a.txt": "a file with [removed]" };
      await w.redacted(archive, zipOf(covered));
      await w.pass(HOUR);
      const other = await w.brought(covered["a.txt"]);
      assert.deepEqual(await declared(a, other, b), ["whole", "open"]);
      assert.deepEqual(await declared(other, a, b), ["whole", "open"]);
      assert.deepEqual(await declared(b, a, other), ["open", "open"]);
      // Asked by itself and what it came out of, a document is kept by nothing that came out of it.
      const above = async (from: Id<string>, ...asked: readonly Id<string>[]) => {
        w.here.kept.set(from, () => true);
        const told = keptFrom(w.text, await w.as("assistant"));
        const all = asked.map((one) => told(one, "above") !== null);
        w.here.kept.delete(from);
        return all;
      };
      assert.deepEqual(await above(a, archive, a, b), [false, true, false]);
      assert.deepEqual(await above(archive, archive, a, b), [true, true, true]);
      assert.deepEqual(await above(part, register, part, beside), [false, true, false]);
      assert.deepEqual(await above(other, a, b), [true, false]);

      // One between goes, and one of the same bytes that a project alone sees was all that joined the two.
      const limited = await w.brought("the first words", "ann", [project]);
      const open = await w.brought("the first words");
      const made = await w.redacted(open, "the first [removed]");
      const last = await w.redacted(made, "the [removed] [removed]");
      await w.expunged(made);
      assert.deepEqual(await declared(open, limited, last), ["by place", "whole"]);
      w.here.kept.set(limited, () => true);
      await w.expunged(open);
      w.here.kept.delete(limited);
      assert.deepEqual(await declared(limited, limited, last), ["by place", "whole"]);
      assert.deepEqual(await declared(last, limited), ["whole"]);
      // Whoever reads a team's copy finds no id there of what was removed, and once it is put back all is kept as it was.
      const sealed = JSON.stringify([...state.storage.sql.exec("SELECT * FROM corpus__intake_text__gone_line")]);
      assert.ok(sealed.length > 2 && ![made, open, limited, last].some((one) => sealed.includes(one)));
      putBack(state);
      assert.deepEqual(await declared(limited, limited, last), ["by place", "whole"]);
      assert.deepEqual(await declared(others, last), ["open"]);

      // It goes with the last document of its line, but where a text is declared from one still, and then once none is.
      const left = () => state.storage.sql.exec("SELECT * FROM corpus__intake_text__gone_line").toArray().length;
      assert.ok(left() > 0);
      await w.expunged(last);
      assert.ok(left() > 0);
      w.here.kept.set(open, () => true);
      const waiting = left();
      await w.expunged(limited);
      assert.ok(left() >= waiting);
      const looked = () =>
        value(
          w.inTx((tx) => {
            tiesKept(w.text)?.look(tx);
            return { ok: true, value: true };
          }),
        );
      looked();
      assert.ok(left() >= waiting);
      assert.ok(Date.parse(tiesKept(w.text)?.next ?? "") > Date.parse(w.now()));
      w.here.kept.delete(open);
      looked();
      assert.ok(left() < waiting);
      // A purge, which tells nothing here, takes the last one of a line.
      const [one, purged] = [
        await w.brought("words of its own", "ann", [project]),
        await w.brought("words of its own"),
      ];
      const then = left();
      await w.expunged(one);
      looked();
      assert.ok(left() > then);
      state.storage.sql.exec("DELETE FROM corpus__intake_capture__document WHERE document = ?", purged);
      looked();
      assert.equal(left(), then);
      // Rows whose key was left behind may be of any document.
      await w.expunged(further);
      state.storage.sql.exec("DELETE FROM corpus__intake_text__line_key");
      w.here.kept.set(others, () => true);
      assert.equal(keptFrom(w.text, await w.as("assistant"))(b)?.(page(1)), true);
    },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "a text declared from a letter stays kept in another document of the bytes the letter had, once its file gave way, declared before that or after":
    async (state, env) => {
      const { w, project, seen } = await copies(state, env);
      const same = await w.brought("a standard, a name", "ann", [project]);
      const letter = await w.brought("a standard, a name");
      const limited = await w.brought("a rule, a name", "ann", [project]);
      const [named, others] = [await w.brought("a name"), await w.brought("another document")];
      value(registerSentLetters(w.withholding, (document) => document === letter || document === limited));
      const isKept = async (...asked: readonly Id<string>[]) => {
        const told = keptFrom(w.text, await w.as("assistant"));
        return asked.map((one) => told(one) !== null);
      };
      w.here.kept.set(letter, () => true);
      assert.deepEqual(await isKept(same, others), [true, false]);
      w.here.kept.clear();
      await w.expunged(named);
      for (const document of [letter, limited] as never[]) {
        const words = ["the text without ", { of: named }];
        value(await removePassage(w.withholding, await w.as("scheduler"), { document, words }));
      }
      assert.deepEqual(await isKept(same), [false]);
      w.here.kept.set(letter, () => true);
      assert.deepEqual(await isKept(same, others), [true, false]);
      // The bytes come in openly only once the letter that had them, limited to a project, holds others, and by who can't
      // see it: whoever can is refused.
      const unseen = seen.splice(0);
      const later = await w.brought("a rule, a name");
      seen.push(...unseen);
      const archive = await w.brought(zipOf({ "a.txt": "a rule, a name" }));
      assert.notEqual(later, limited);
      assert.deepEqual(await isKept(later, archive), [false, false]);
      w.here.kept.set(limited, () => true);
      assert.deepEqual(await isKept(later, archive), [true, true]);
    },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "a text stays kept along the line of a document that is expunged, by the way each came, however many came of it":
    async (state, env) => {
      const { w, project } = await copies(state, env);
      const page = (n: number) => ({ kind: "pdf-page", ref: `p. ${n + 1}`, page: n }) as const;
      const declare = (from: Id<string>) => {
        w.here.kept.clear();
        w.here.kept.set(from, (place) => place.kind !== "pdf-page" || place.page === 0);
      };
      const extents = async (...asked: readonly Id<string>[]) => {
        const told = keptFrom(w.text, await w.as("assistant"));
        return asked.map((one) => {
          const test = told(one);
          return test === null ? "open" : test(page(1)) ? "whole" : "by place";
        });
      };

      // Two that go, one after the other: the second has not the first one's bytes, but was made of them.
      const limited = await w.brought("words of one kind", "ann", [project]);
      const original = await w.brought("words of one kind");
      const sent = await w.brought("words of [removed]", "ann", [project]);
      const copy = await w.redacted(original, "words of [removed]");
      declare(limited);
      await w.expunged(original);
      await w.expunged(copy);
      assert.deepEqual(await extents(limited, sent), ["by place", "whole"]);

      // An archive that a project alone saw, which no arrival of what the team held already tells of.
      const [first, second] = [await w.brought("the first file"), await w.brought("the second file")];
      const closed = await w.brought(zipOf({ "a.txt": "the first file", "b.txt": "the second file" }), "ann", [
        project,
      ]);
      await w.pass(HOUR);
      declare(first);
      assert.deepEqual(await extents(closed, second), ["whole", "open"]);
      await w.expunged(closed);
      assert.deepEqual(await extents(first, second), ["by place", "open"]);

      // An archive in an archive: what stands in the redacted copy as it was is no other file covered.
      const inner = (name: string) => zipOf({ "a.txt": name, "b.txt": "a file as it was" });
      const outer = await w.brought(zipOf({ "i.zip": inner("a name in a file") }));
      await w.pass(HOUR);
      await w.redacted(outer, zipOf({ "i.zip": inner("a [removed] in a file") }));
      await w.pass(HOUR);
      const [named, hidden, asItWas] = [
        await w.brought("a name in a file"),
        await w.brought("a [removed] in a file"),
        await w.brought("a file as it was"),
      ];
      declare(asItWas);
      assert.deepEqual(await extents(named, hidden), ["open", "open"]);
      declare(named);
      assert.deepEqual(await extents(hidden, asItWas), ["whole", "open"]);

      // A document that a page names as its part, and that came in by itself; its redacted copy, once it is gone.
      const served = await w.fetched("<!doctype html><title>t</title><p>a page with a part");
      const part = await w.brought("a part with a name");
      await w.namedAsPart(served, "a part with a name");
      const covered = await w.redacted(part, "a part with [removed]");
      declare(served);
      assert.deepEqual(await extents(part, covered), ["whole", "whole"]);
      await w.expunged(part);
      assert.deepEqual(await extents(covered), ["whole"]);
      declare(covered);
      assert.deepEqual(await extents(served), ["whole"]);
      declare(served);
      const beside = await w.brought("another part");
      await w.namedAsPart(served, "another part");
      await w.expunged(served);
      assert.deepEqual(await extents(beside, covered), ["whole", "whole"]);

      // A part of a page goes: the page is kept by it, and its other part is not, in a team's copy put back as before.
      const markup = "<!doctype html><title>t</title><p>a page with two parts";
      const paged = await w.fetched(markup);
      const [gone, other] = [
        await w.partOfPage(paged, markup, "of a kind"),
        await w.partOfPage(paged, markup, "of two"),
      ];
      const later = await w.redacted(paged, "<!doctype html><title>t</title><p>a page [removed]");
      declare(gone);
      await w.expunged(gone);
      assert.deepEqual(await extents(paged, later, other), ["whole", "whole", "open"]);
      putBack(state);
      assert.deepEqual(await extents(paged, later, other), ["whole", "whole", "open"]);
      w.here.kept.clear();
      assert.deepEqual(await extents(paged, later, other), ["open", "open", "open"]);

      // A text declared only after one between went is kept past it there too.
      const [kept, between] = [await w.brought("a rule of a kind"), "a rule of [removed]"];
      const went = await w.redacted(kept, between);
      const past = await w.redacted(went, "a [removed] of [removed]");
      await w.expunged(went);
      putBack(state);
      declare(kept);
      assert.deepEqual(await extents(kept, past), ["by place", "whole"]);

      // The same file brought in again stands where the one that went did, and what was made of that goes by it.
      const standard = await w.brought("a rule of its own");
      const cleaned = await w.redacted(standard, "a rule of [removed] own");
      await w.expunged(standard);
      const again = await w.brought("a rule of its own");
      for (const [from, to] of [
        [again, cleaned],
        [cleaned, again],
      ] as const) {
        declare(from);
        assert.deepEqual(await extents(to, from), ["whole", "by place"]);
      }

      // A picture that a page has, which came in by itself only once the page was gone.
      const words = "<!doctype html><title>t</title><p>a page with a picture";
      const holding = await w.fetched(words);
      const shown = await w.redacted(holding, "<!doctype html><title>t</title><p>a [removed]");
      await w.namedAsPart(holding, "a picture");
      await w.expunged(holding);
      const picture = await w.brought("a picture");
      declare(holding);
      assert.deepEqual(await extents(picture, shown, again), ["whole", "whole", "open"]);
      declare(picture);
      assert.deepEqual(await extents(picture, shown, again), ["by place", "whole", "open"]);

      // As many files as an archive holds, and none closed for their number.
      const many = Object.fromEntries(Array.from({ length: 510 }, (_, n) => [`${n}.txt`, `file ${n}`]));
      const whole = await w.brought(zipOf({ "x.txt": "all of them" }));
      await w.pass(HOUR);
      const parts = await w.redacted(whole, zipOf(many));
      for (let n = 0; n < 40 && madeFrom(w.capturing, parts).length < 510; n += 1) await w.pass(HOUR);
      const files = madeFrom(w.capturing, parts).map(({ document }) => document);
      assert.equal(files.length, 510);
      declare(first);
      assert.deepEqual(new Set(await extents(parts, ...files)), new Set(["open"]));
      declare(whole);
      await w.expunged(parts);
      putBack(state);
      assert.deepEqual(new Set(await extents(...files)), new Set(["whole"]));
    },

  // canon:dszjns — A search hit is an address, never content, and a candidate list withholds the whole row across the fence
  "the units a search names are given while they stand, and while a first reading lands": async (state, env) => {
    const { w, document, begin, land, whole, end } = await one(state, env);
    const id = value(begin("first"));
    const ladder = reading(2);
    value(land(id, ladder.piece({ 0: { words: ["zero"] } })));
    const all = { document, from: null, limit: 200 };
    const early = await w.done("ann", readText, all);
    assert.deepEqual([texts(early.items), early.stillReading], [["zero"], true]);
    const named = async (who: "ann" | "away" | "scheduler") => {
      const units = early.items.map((shown) => ({ document, unit: shown.unit }));
      const elsewhere = { document: "INFO-2026-0099" as Id<string>, unit: units[0]?.unit as UnitShown["unit"] };
      return unitsNamed(w.text, await w.as(who), [...units, elsewhere]);
    };
    for (const who of ["ann", "away", "scheduler"] as const) assert.deepEqual(await named(who), [early.items[0], null]);
    value(land(id, ladder.piece({ 1: { words: ["one"] } })));
    value(end(id, ladder.finished()));
    const again = value(begin("whole"));
    const anew = reading(2);
    whole(again, anew.piece({ 0: { words: ["zero"] }, 1: { words: ["one"] } }));
    value(end(again, anew.finished()));
    assert.deepEqual(await named("ann"), [null, null]);
    await w.alter(FILE, document);
    assert.deepEqual(await named("ann"), [null, null]);
  },

  // canon:jp2ka4 — A machine reading of a page image carries the rectangle of the image it read
  "the lines of a page and of a picture beside its text are told apart, with where each was read": async (
    state,
    env,
  ) => {
    const r = await one(state, env);
    const { w, document, begin, whole, end } = r;
    const id = value(begin("first"));
    const ladder = reading(2);
    const given = ladder.piece({
      0: { words: ["top\nbottom"], by: OCR, pictures: [PLACE, OTHER] },
      1: { words: ["one"] },
    });
    const lines = Array.from({ length: 230 }, (_, i) => line(`line ${i}`, [0, i, 9, i + 1]));
    whole(id, { ...given, piece: { ...given.piece, lines } });
    value(end(id, ladder.finished()));
    const all = { document, after: null, limit: 200 };
    const ofPage = async (page: number, after: string | null = null) =>
      await w.done("ann", linesOf, { ...all, of: { page }, after });
    const some = await ofPage(0);
    const rest = await ofPage(0, some.next);
    assert.deepEqual([...some.items, ...rest.items], lines);
    assert.equal((await w.done("assistant", linesOf, { ...all, of: { page: 0 } })).items.length, 50);
    assert.deepEqual(await ofPage(1), { items: [], next: null });
    const words = { ...read("a chart"), lines: [line("a chart", [1, 1, 5, 5], "pixels")] } as never;
    value(pictures(r).land(id, painted(0, PLACE), "ask", words));
    const ofPicture = async (picture: object) =>
      await w.ask("ann", linesOf, { ...all, of: { picture: json(picture) } });
    assert.deepEqual(value(await ofPicture(painted(0, PLACE))).items, [line("a chart", [1, 1, 5, 5], "pixels")]);
    assert.deepEqual(value(await ofPicture(painted(0, OTHER))).items, []);
    assert.equal(codeOf(await ofPicture(painted(1, PLACE))), "picture_absent");
    assert.equal(codeOf(await w.ask("ann", linesOf, { ...all, of: { page: 7 } })), "place_outside");
    assert.equal(codeOf(await w.ask("ann", linesOf, { ...all, of: { page: 0.5 } })), "place_malformed");
  },

  // canon:dnts7c — The envelope is extracted and kept apart from the body, and a formula is held beside its cached value
  // canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
  "what stands beside a text is listed a kind at a time, with what the file says of itself": async (state, env) => {
    const r = await one(state, env);
    const { w, document } = r;
    const digest = w.digestOf("seal");
    const table = { kind: "doc-table", ref: "table 1", table: 0 };
    const at = para(1);
    const comment = {
      kind: "envelope",
      ref: "comment",
      item: "comment",
      part: "word/comments.xml",
      at,
      name: null,
      n: 0,
    };
    const said = { author: "A. Clerk", date: null, initials: "AC" };
    const properties = {
      creator: "A. Clerk",
      lastModifiedBy: null,
      created: null,
      modified: null,
      title: null,
      revision: null,
    };
    landed(r, "docx", {
      units: [unit(0, para(0), "a"), unit(1, at, "b")],
      lists: {
        tables: [{ place: table, rows: 2, columns: null }],
        images: [{ kind: "image", ref: "image", part: digest, mime: "image/png", name: "seal.png" }],
        links: [
          { from: at, partition: "anchor", name: "fees", to: para(0) },
          { from: at, partition: "intra", sha256: digest, part: "word/embeddings/a.xlsx", name: "a.xlsx" },
          { from: null, partition: "deferred", url: "https://example.org/a" },
          { from: at, partition: "undetermined", why: "target-absent", target: null },
        ],
        envelope: [
          { item: "comment", place: comment, at, ...said, text: "check this" },
          { item: "tracked-change", change: "deletion", place: null, at, ...said, text: "forty" },
        ],
        active: [
          { kind: "macros", part: "word/vbaProject.bin", macros: { unread: [] } },
          { kind: "external", link: { part: "word/_rels/a.rels", type: null, target: "https://example.org" } },
          { kind: "unread", part: "word/b.bin", code: "part-malformed" },
        ],
        unread: [unread({ part: "word/b.bin", misses: ["active"] })],
      },
      end: { properties, unestablished: ["tables"] },
    });
    const list = async (what: "table" | "image" | "name" | "link" | "envelope" | "active") =>
      await w.done("ann", besideText, { document, what, after: null, limit: 200 });
    const tables = await list("table");
    assert.deepEqual(tables, {
      items: [{ of: "table", place: table, rows: 2, columns: null }],
      next: null,
      properties,
      lookedFor: false,
    });
    const image = { of: "image", place: { kind: "image", ref: "image", part: digest }, digest };
    assert.deepEqual([(await list("image")).items, (await list("image")).lookedFor], [[image], true]);
    assert.deepEqual([(await list("name")).items, (await list("name")).lookedFor], [[], true]);
    const link = { of: "link", target: null, to: null, why: null };
    const links = [
      { ...link, from: at, partition: "anchor", target: "fees", to: para(0) },
      { ...link, from: at, partition: "intra", target: "a.xlsx" },
      { ...link, from: null, partition: "deferred", target: "https://example.org/a" },
      { ...link, from: at, partition: "undetermined", why: "target-absent" },
    ];
    assert.deepEqual((await list("link")).items, links);
    const envelope = { of: "envelope", at, author: "A. Clerk", date: null };
    assert.deepEqual((await list("envelope")).items, [
      { ...envelope, item: "comment", change: null, place: comment, text: "check this" },
      { ...envelope, item: "tracked-change", change: "deletion", place: null, text: "forty" },
    ]);
    const active = await list("active");
    assert.deepEqual(
      [active.items.map((item) => item.of === "active" && [item.kind, item.part, item.unread]), active.lookedFor],
      [
        [
          ["macros", "word/vbaProject.bin", false],
          ["external", "word/_rels/a.rels", false],
          ["unread", "word/b.bin", true],
        ],
        false,
      ],
    );
    const some = await w.done("ann", besideText, { document, what: "link", after: null, limit: 3 });
    const rest = await w.done("ann", besideText, { document, what: "link", after: some.next, limit: 3 });
    assert.deepEqual([...some.items, ...rest.items], links);
    // The scheduler reaches no such op, and is answered all the same.
    const all = value(besideOf(w.text, await w.as("scheduler"), document, "link"));
    assert.deepEqual([[...all.items], all.lookedFor], [links, true]);
  },

  // canon:2j973e — A container's extents have three states, and are never zero
  "a kind of thing that was not looked for in all of a document is said so, and never to be absent": async (
    state,
    env,
  ) => {
    const pages = { 0: { words: ["zero"], pictures: [PLACE] }, 1: { words: ["one"], pictures: [OTHER, PLACE] } };
    const r = await readOf(state, env, [pages[0], { ...pages[1], more: { unread: "file-unavailable" } }]);
    const { w, begin, whole, end } = r;
    const of = async (document: Id<string>, what: "image" | "link" | "envelope") => {
      const { items, lookedFor, properties } = await w.done("ann", besideText, {
        document,
        what,
        after: null,
        limit: 200,
      });
      assert.equal(properties, null);
      return [items, lookedFor] as const;
    };
    const image = (page: number, rect: typeof PLACE | typeof OTHER) => ({
      of: "image",
      place: { kind: "image", ref: `image on page ${page + 1}`, page, rect: [...rect], space: "user" },
      digest: null,
    });
    const shown = [image(0, PLACE), image(1, OTHER), image(1, PLACE)];
    // What the storage gave no whole of may paint more than was seen.
    assert.deepEqual(await of(r.document, "image"), [shown, false]);
    const asked = { document: r.document, what: "image", limit: 2 } as const;
    const some = await w.done("ann", besideText, { ...asked, after: null });
    const rest = await w.done("ann", besideText, { ...asked, after: some.next });
    assert.deepEqual([...some.items, ...rest.items], shown);
    // Nobody has told of what else stands beside its text.
    assert.deepEqual(await of(r.document, "link"), [[], false]);
    const id = value(begin("whole"));
    const ladder = reading(2);
    const given = ladder.piece(pages);
    // A PDF's reader never says that all pictures are listed: they stand on its pages' accounts.
    const lists = { tables: [], named: [], images: [], links: [], envelope: [], active: [], unread: [] };
    const told = { facts: null, properties: null, imagesWhy: null, unestablished: ["images", "envelope"] };
    whole(id, { ...given, piece: { ...given.piece, structure: { lists, end: told } as never } });
    value(end(id, ladder.finished()));
    assert.deepEqual(await of(r.document, "image"), [shown, true]);
    assert.deepEqual(await of(r.document, "link"), [[], true]);
    assert.deepEqual(await of(r.document, "envelope"), [[], false]);
  },

  // canon:vkfdk1 — What the envelope adds
  "a workbook's hidden sheets, rows and columns are listed as its reader found them, and none is said to be missing":
    async (state, env) => {
      const { w, document, begin, whole, end } = await one(state, env);
      const cellAt = (at: string) => `<c r="${at}"><v>1</v></c>`;
      const book = workbookOf({
        Fees: {
          xml: `<cols><col min="2" max="3" hidden="1"/></cols><sheetData><row r="1">${cellAt("A1")}${cellAt("D1")}</row><row r="2" hidden="1"/><row r="3" hidden="1"/><row r="9">${cellAt("A9")}</row></sheetData>`,
        },
        Notes: { xml: `<sheetData><row r="1">${cellAt("A1")}${cellAt("B1")}</row></sheetData>`, isHidden: true },
        Empty: { xml: "<sheetData/>", isHidden: true },
      });
      const id = value(begin("first"));
      value(end(id, await readFile(book, (given) => whole(id, given))));
      const asked = { document, what: "envelope", after: null, limit: 9 } as const;
      const { items, lookedFor } = await w.done("ann", besideText, asked);
      const none = { of: "envelope", change: null, place: null, author: null, date: null, text: null };
      const at = (ref: string, sheet: string, range: string) => ({ kind: "sheet-range", ref, sheet, range });
      assert.deepEqual(items, [
        { ...none, item: "hidden-columns", at: at("Fees!B:C", "Fees", "B1:C9") },
        { ...none, item: "hidden-rows", at: at("Fees!2:3", "Fees", "A2:D3") },
        { ...none, item: "hidden-sheet", at: at("Notes", "Notes", "A1:B1") },
        { ...none, item: "hidden-sheet", at: at("Empty", "Empty", "A1:XFD1048576") },
      ]);
      assert.equal(lookedFor, true);
    },

  // canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
  // canon:2j973e — A container's extents have three states, and are never zero
  "a PDF's links, attached files, active parts and properties are listed, and what nobody looked for is said": async (
    state,
    env,
  ) => {
    const { w, document, begin, whole, end } = await one(state, env);
    const id = value(begin("first"));
    value(end(id, await readFile(pdfOf(["zero", "one"]), (given) => whole(id, given))));
    const list = async (what: "table" | "name" | "link" | "envelope" | "active") => {
      const { items, lookedFor, properties } = await w.done("ann", besideText, {
        ...{ document, what, after: null, limit: 9 },
      });
      const said = { creator: "Clerk", lastModifiedBy: null, created: null, modified: null, revision: null };
      assert.deepEqual(properties, { ...said, title: "Agenda" });
      return [items, lookedFor];
    };
    const link = { of: "link", to: null, why: null };
    const from = { kind: "pdf-page", ref: "page 1", page: 0, rect: [40, 690, 200, 720], space: "user" };
    assert.deepEqual(await list("link"), [
      [
        { ...link, from, partition: "deferred", target: "https://port-ellery.example/a" },
        { ...link, from: null, partition: "intra", target: "a.txt" },
      ],
      true,
    ]);
    const [active, lookedFor] = await list("active");
    assert.deepEqual(
      [(active as BesideItem[]).map((item) => item.of === "active" && item.kind), lookedFor],
      [["open-action", "embedded-file", "javascript"], true],
    );
    for (const what of ["table", "name", "envelope"] as const) assert.deepEqual(await list(what), [[], false]);
  },

  "a web page lists no link": async (state, env) => {
    const r = await one(state, env);
    const { w, document } = r;
    landed(r, "docx", { units: [unit(0, para(0), "a")] });
    const beside = async (what: "link") => {
      const { items, lookedFor } = await w.done("ann", besideText, { document, what, after: null, limit: 9 });
      return [items, lookedFor];
    };
    assert.deepEqual(await beside("link"), [[], true]);

    const id = value(r.begin("whole"));
    const { piece } = reading(0).piece({});
    const profile = { ...PROFILE, format: { ...PROFILE.format, format: "html" as const } };
    const link = { from: para(0), partition: "deferred", url: "https://example.org" };
    const lists = { tables: [], named: [], images: [], links: [link], envelope: [], active: [], unread: [] };
    const ends = { facts: null, imagesWhy: null, properties: null, unestablished: [] };
    const page = {
      ...piece,
      first: piece.first && { ...piece.first, pageCount: null },
      units: [unit(0, para(0), "a page")],
    };
    r.whole(id, { piece: { ...page, structure: { lists, end: ends } as never }, profile, digestChecked: true });
    value(r.end(id, reading(0).finished({ facts: null })));
    assert.deepEqual(await beside("link"), [[], false]);
  },
});
