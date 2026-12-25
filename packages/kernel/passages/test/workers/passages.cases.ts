// The one reader of a passage, which applies the sight to its document and asks the passage reader whether the version
// cited, and the newest later document of its address, hold it.
import assert from "node:assert/strict";
import type { ExtentBounds } from "@civicsmith/found-passages";
import type { Id, ObjectTypeName } from "@civicsmith/kernel-grammar";
import {
  changeState,
  type Diverged,
  deleteBundle,
  type PassageRef,
  type Promoted,
  promote,
  readFile,
  registerUseReader,
  type StateName,
  type VersionKey,
} from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type DocumentVersion,
  type PassageReader,
  readPassage,
  registerNewerDocumentsReader,
  registerPassageReader,
} from "../../contract.ts";
import {
  bindTerms,
  caseStore,
  documentOf,
  type Fields,
  INSIDE,
  id,
  inline,
  inTx,
  large,
  OUTSIDE,
  PROJECT_A,
  refusedWith,
  termOf,
  UNTOLD,
  value,
  type World,
  world,
  writeNote,
} from "./support.ts";

const NOTE_TYPE = "note" as ObjectTypeName;
const CASE_TYPE = "case" as ObjectTypeName;

const note = (w: World, fields: Fields = {}) => writeNote(w, { fields });

export const Cases = casesObject({
  // canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
  "a passage is unreadable until the passage reader is registered, which is registered at startup": async (s) => {
    const w = await world(s);
    const shown = value(note(w)) as Promoted;
    assert.throws(
      () => registerPassageReader(w.record, "a reader" as unknown as PassageReader),
      TypeError,
      "a reader that is no function",
    );
    refusedWith(
      await readPassage(w.notes, w.ctx.ann, { document: shown.bundle, extent: { kind: "document" } }, null),
      "passages_unreadable",
    );
    const reader: PassageReader = () => INSIDE;
    assert.throws(() => registerPassageReader(w.record, reader), TypeError, "after the record serves");
  },

  // canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a passage is answered under the call's sight, with whether the version cited and the newer document hold it": async (
    s,
  ) => {
    const w = await world(s);
    const terms = bindTerms(w);
    // The passage reader the test registers: what each version holds, by extent, answered later for an extent that
    // asks so; to any other it gives an answer of no shape it promised.
    const answers = new Map<string, unknown>();
    const asked: string[] = [];
    const reader: PassageReader = (passage, version) => {
      const key = `${version.version}|${JSON.stringify(passage.extent)}`;
      asked.push(`${version.bundle}|${key}|${version.files.length}`);
      const answer = answers.get(key) as ExtentBounds;
      const later = typeof passage.extent === "object" && passage.extent !== null && "later" in passage.extent;
      return later ? Promise.resolve(answer) : answer;
    };
    assert.equal(value(registerPassageReader(w.record, reader)), true);
    refusedWith(registerPassageReader(w.record, reader), "passage_reader_registered", "there is one");
    const later = new Map<string, readonly Id<string>[]>();
    value(registerNewerDocumentsReader(w.record, (document) => later.get(document) ?? []));
    const first = value(note(w)) as Promoted;
    const at = (para: number): PassageRef => ({ document: first.bundle, extent: { kind: "doc-para", para } });
    answers.set(`${first.version}|${JSON.stringify(at(3).extent)}`, INSIDE);
    assert.deepEqual(value(await readPassage(terms.hold, w.ctx.bo, at(3), null)), {
      document: first.bundle,
      version: first.version,
      holds: true,
      bounds: INSIDE,
      newer: null,
      historyRead: true,
    });
    assert.deepEqual(asked, [`${first.bundle}|${first.version}|${JSON.stringify(at(3).extent)}|1`]);
    const live = value(
      inTx(w.notesStore, (tx) =>
        promote(w.notes, tx, w.ctx.ann, {
          target: { bundle: first.bundle, base: first.version },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("note", { title: "Revised" }))],
          resolves: [],
        }),
      ),
    ) as Promoted;
    const second = value(note(w, { title: "A newer capture" })) as Promoted;
    later.set(first.bundle, [second.bundle]);
    answers.set(`${second.version}|${JSON.stringify(at(3).extent)}`, OUTSIDE);
    assert.deepEqual(value(await readPassage(w.notes, w.ctx.ann, at(3), first.version)), {
      document: first.bundle,
      version: first.version,
      holds: true,
      bounds: INSIDE,
      newer: { document: second.bundle, version: second.version, holds: false, bounds: OUTSIDE },
      historyRead: true,
    });
    // The record then holds no fact of the document, its kind included.
    const nothing: ExtentBounds = { ok: true, within: "undetermined", level: "container_kind", why: "not_held" };
    const asked9 = `${first.version}|${JSON.stringify(at(9).extent)}`;
    for (const [answer, bounds] of [
      [UNTOLD, UNTOLD],
      [undefined, nothing],
      [null, nothing],
      [false, nothing],
      [true, nothing],
      [{ ok: true }, nothing],
      [{ ok: true, within: "undetermined" }, nothing],
      [{ ok: false }, nothing],
      [{ ok: false, code: "content_unread" }, nothing],
      [{ ok: false, code: "toString" }, nothing],
      [{ ok: false, code: "extent_outside" }, nothing],
      [{ ok: false, code: "extent_outside", field: "page", value: 12 }, nothing],
      [{ ok: false, code: "extent_outside", field: "page", value: 12, figure: "9" }, nothing],
      [{ ok: false, code: "extent_wrong_container", kind: "pdf-page", container: null }, nothing],
      [{ ok: false, code: "extent_field_invalid", field: "page", fault: "because" }, nothing],
      [{ ...OUTSIDE, ok: true }, nothing],
      [{ ...UNTOLD, level: "moon" }, nothing],
      [{ ...UNTOLD, why: "because" }, nothing],
    ] as const) {
      answers.set(asked9, answer);
      assert.deepEqual(
        value(await readPassage(w.notes, w.ctx.ann, at(9), first.version)),
        {
          document: first.bundle,
          version: first.version,
          holds: null,
          bounds,
          newer: { document: second.bundle, version: second.version, holds: null, bounds: nothing },
          historyRead: true,
        },
        `a reader that cannot tell is never read as not held: ${JSON.stringify(answer)}`,
      );
    }
    answers.set(asked9, OUTSIDE);
    const outside = value(await readPassage(w.notes, w.ctx.ann, at(9), first.version));
    assert.deepEqual([outside.holds, outside.bounds], [false, OUTSIDE], "refused by name, with the figure");
    const refusals: readonly ExtentBounds[] = [
      { ok: false, code: "extent_outside", field: "sheet", value: "Budget", figure: null },
      { ok: false, code: "extent_wrong_container", kind: "pdf-page", container: "word-processing" },
      { ok: false, code: "extent_not_a_container" },
      { ok: false, code: "extent_no_image_painted", page: 3 },
      { ok: false, code: "extent_unreadable" },
      { ok: false, code: "extent_unproduced", kind: "node" },
      { ok: false, code: "extent_field_invalid", field: "at.para", fault: "not_whole" },
      { ok: false, code: "extent_not_user_space", space: "image" },
      { ok: false, code: "extent_ref_missing" },
    ];
    for (const refusal of refusals) {
      answers.set(asked9, { ...refusal, passage: "what the reader read" });
      const read = value(await readPassage(w.notes, w.ctx.ann, at(9), first.version));
      assert.deepEqual([read.holds, read.bounds], [false, refusal], "each refusal of the grammar, its own fields only");
    }
    const branch = value(
      inTx(w.notesStore, (tx) =>
        promote(w.notes, tx, w.ctx.ann, {
          target: { bundle: first.bundle, base: first.version },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("note", { title: "Over a stale base" }))],
          resolves: [],
        }),
      ),
    ) as Diverged;
    assert.equal(branch.landed, "diverged");
    refusedWith(await readPassage(w.notes, w.ctx.ann, at(3), branch.branch), "passage_unknown", "a kept branch");
    refusedWith(await readPassage(w.notes, w.ctx.ann, at(3), "NOTE-2026-0404#1" as VersionKey), "passage_unknown");
    refusedWith(
      await readPassage(w.notes, w.ctx.ann, { document: id("NOTE-2026-0404"), extent: null }, null),
      "passage_unknown",
    );
    refusedWith(await readPassage(w.notes, w.ctx.ann, null as unknown as PassageRef, null), "passage_unknown");
    const secret = termOf(w, terms, {}, [PROJECT_A]);
    const inSecret: PassageRef = { document: secret.bundle, extent: { kind: "document" } };
    assert.equal(value(await readPassage(w.notes, w.ctx.ann, inSecret, null)).version, secret.version);
    const before = asked.length;
    refusedWith(
      await readPassage(w.notes, w.ctx.bo, inSecret, null),
      "passage_unknown",
      "a restricted document bo may not see",
    );
    assert.equal(asked.length, before, "the reader is not asked of what the caller may not see");
    value(
      inTx(w.notesStore, (tx) =>
        deleteBundle(w.notes, tx, w.ctx.ann, { bundle: first.bundle, base: live.version, reason: "A duplicate." }),
      ),
    );
    refusedWith(await readPassage(w.notes, w.ctx.ann, at(3), null), "passage_unknown", "removed by a gated deletion");
  },

  // canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
  // canon:3sxgpd — The document's own bytes are the record's word on what it is
  "a later version of a document is no newer capture; the reader is shown each version's text, and may answer later":
    async (s) => {
      const w = await world(s);
      const texts: (string | null)[] = [];
      const reader: PassageReader = async (_passage, version) => {
        texts.push(version.text("bundle.md"), version.text("absent.md"));
        return version.text("bundle.md")?.includes("It is green.") ? INSIDE : OUTSIDE;
      };
      value(registerPassageReader(w.record, reader));
      const first = value(note(w)) as Promoted;
      const passage: PassageRef = { document: first.bundle, extent: { kind: "document" } };
      const verified = value(
        inTx(w.notesStore, (tx) =>
          changeState(w.notes, tx, w.ctx.ann, {
            bundle: first.bundle,
            base: first.version,
            to: "verified" as StateName,
            reason: "It was checked.",
          }),
        ),
      );
      assert.deepEqual(
        value(await readPassage(w.notes, w.ctx.ann, passage, first.version)),
        {
          document: first.bundle,
          version: first.version,
          holds: false,
          bounds: OUTSIDE,
          newer: null,
          historyRead: false,
        },
        "a state change captures nothing",
      );
      const document = value(readFile(w.notes, w.ctx.ann, first.bundle, "bundle.md")).text;
      const second = value(
        inTx(w.notesStore, (tx) =>
          promote(w.notes, tx, w.ctx.ann, {
            target: { bundle: first.bundle, base: verified.version },
            writer: { writer: "authored" },
            files: [inline("bundle.md", document.replace("Why is the sky blue?", "It is green."))],
            resolves: [],
          }),
        ),
      ) as Promoted;
      assert.equal(second.landed, "promoted");
      assert.deepEqual(value(await readPassage(w.notes, w.ctx.ann, passage, first.version)), {
        document: first.bundle,
        version: first.version,
        holds: false,
        bounds: OUTSIDE,
        newer: null,
        historyRead: false,
      });
      assert.equal(
        value(await readPassage(w.notes, w.ctx.ann, passage, null)).holds,
        true,
        "the live version's own text",
      );
      texts.length = 0;
      await readPassage(w.notes, w.ctx.ann, passage, null);
      assert.equal(texts.length, 2);
      assert.ok(texts[0]?.includes("It is green."), "the version's own inline text");
      assert.equal(texts[1], null, "a path the version does not hold");
    },

  // canon:vkf4bz — A project scope, one per project, holds the project's own thinking
  // canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
  "a passage in a project's document is read through a hold opened on that project, by a caller who sees it": async (
    s,
  ) => {
    const w = await world(s);
    value(registerPassageReader(w.record, () => INSIDE));
    const kase = value(
      inTx(caseStore(w), (tx) =>
        promote(w.cases, tx, w.ctx.ann, {
          target: { create: CASE_TYPE, year: 2026, slug: null },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("case"))],
          resolves: [],
        }),
      ),
    ) as Promoted;
    const passage: PassageRef = { document: kase.bundle, extent: { kind: "document" } };
    assert.deepEqual(value(await readPassage(w.cases, w.ctx.ann, passage, null)), {
      document: kase.bundle,
      version: kase.version,
      holds: true,
      bounds: INSIDE,
      newer: null,
      historyRead: false,
    });
    refusedWith(await readPassage(w.cases, w.ctx.bo, passage, null), "passage_unknown", "a project bo does not see");
    refusedWith(await readPassage(w.notes, w.ctx.ann, passage, null), "passage_unknown", "not through the project");
    const shown = value(note(w)) as Promoted;
    for (const document of [kase.bundle, shown.bundle]) {
      refusedWith(
        await readPassage(w.casesHold, w.ctx.ann, { document, extent: { kind: "document" } }, null),
        "passage_unknown",
        "a project-scoped hold not opened on a project reaches no document",
      );
    }
    assert.equal(
      value(await readPassage(w.notes, w.ctx.ann, { document: shown.bundle, extent: { kind: "document" } }, null))
        .holds,
      true,
    );
  },

  // canon:3sxgpd — The document's own bytes are the record's word on what it is
  "the passage reader is shown the file stated to be the captured original, and none is guessed at": async (s) => {
    const w = await world(s);
    const shown: DocumentVersion[] = [];
    value(registerUseReader(w.record, () => ({ use: "released" })));
    value(
      registerPassageReader(w.record, (_passage, version) => {
        shown.push(version);
        return INSIDE;
      }),
    );
    const files = [large("page.png", "a picture"), large("scan.pdf", "a scan")];
    const stated = value(writeNote(w, { files, capture: "scan.pdf" })) as Promoted;
    const unstated = value(writeNote(w, { files })) as Promoted;
    for (const { bundle } of [stated, unstated]) {
      value(await readPassage(w.notes, w.ctx.ann, { document: bundle, extent: { kind: "document" } }, null));
    }
    assert.deepEqual(
      shown.map(({ capture }) => capture),
      [stated.files.find((file) => file.path === "scan.pdf"), null],
    );
  },
});
