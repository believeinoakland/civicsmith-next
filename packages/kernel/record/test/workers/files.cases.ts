// A bundle's files under the call's sight: what a type's owner says its files name, and the read that withholds a file
// naming what the caller may not see.
import assert from "node:assert/strict";
import { declareIdKind, type ObjectTypeName } from "@civicsmith/kernel-grammar";
import { bindPackage, type PackageDeclaration } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  bindRecordPackage,
  deleteBundle,
  type FileAsked,
  type FileReferencesReader,
  type Promoted,
  readFile,
  readOwnFile,
  registerFileReferences,
  registerProjectReader,
  registerRowKind,
  releaseRestriction,
} from "../../contract.ts";
import {
  actor,
  bindTerms,
  id,
  inline,
  inTx,
  large,
  PROJECT_A,
  pkg,
  refusedWith,
  value,
  type World,
  world,
  writeNote,
} from "./support.ts";

const NOTE = "note" as ObjectTypeName;

/** Reads the file's text as the list of references the case wrote in it, as JSON. */
const fromText: FileReferencesReader = (file) => JSON.parse(file.text);
const naming = (w: World, ...references: readonly unknown[]) =>
  value(writeNote(w, { files: [inline("names.json", JSON.stringify(references))] })) as Promoted;

export const Cases = casesObject({
  "what a type's files name is said once for each type, by its owner, at startup": async (s) => {
    const w = await world(s);
    assert.throws(() => registerFileReferences(w.notes, NOTE, {} as FileReferencesReader), TypeError);
    refusedWith(registerFileReferences(w.casesHold, NOTE, fromText), "type_not_owned");
    assert.equal(value(registerFileReferences(w.notes, NOTE, fromText)), true);
    refusedWith(registerFileReferences(w.notes, NOTE, fromText), "file_references_registered");
    readFile(w.notes, w.ctx.ann, id("NOTE-2026-0001"), "bundle.md");
    assert.throws(() => registerFileReferences(w.casesHold, "case" as ObjectTypeName, fromText), TypeError);
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "until a type's owner says what its files name, no hold is given one but its document": async (s) => {
    const w = await world(s);
    const terms = bindTerms(w);
    const landed = naming(w);
    refusedWith(readFile(terms.hold, w.ctx.ann, landed.bundle, "names.json"), "files_undeclared");
    refusedWith(readFile(terms.hold, w.ctx.operator, landed.bundle, "names.json"), "files_undeclared", "any sight");
    refusedWith(readFile(terms.hold, w.ctx.ann, landed.bundle, "absent.txt"), "file_unknown");
    assert.ok(value(readFile(terms.hold, w.ctx.ann, landed.bundle, "bundle.md")).text.includes("Why is the sky blue?"));
    refusedWith(readFile(w.notes, w.ctx.ann, landed.bundle, "names.json"), "files_undeclared", "its owner's own hold");
    refusedWith(readOwnFile(w.notes, w.ctx.ann, landed.bundle, "names.json"), "files_undeclared", "nor its own read");
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a file naming a passage, a document or a row out of the caller's sight is withheld, through its owner's hold too":
    async (s) => {
      const w = await world(s);
      const terms = bindTerms(w);
      const EVT = value(declareIdKind("EVT", "sequential", null, false));
      const events: PackageDeclaration<"meaning"> = {
        name: pkg("substrate-events"),
        scope: "meaning",
        tables: [],
        idKinds: [EVT],
        dependsOn: [],
      };
      value(bindPackage(w.store, events));
      const eventsHold = value(bindRecordPackage(w.record, w.stores.meaning, events, []));
      value(registerRowKind(eventsHold, EVT, (_fact, ctx) => ctx.caller !== "bo"));
      value(registerFileReferences(w.notes, NOTE, fromText));
      value(registerProjectReader(w.record, (project) => (project === PROJECT_A ? { owners: [actor("ann")] } : null)));
      const open = value(writeNote(w)) as Promoted;
      const secret = value(writeNote(w, { restrictedTo: [PROJECT_A] })) as Promoted;
      const passage = (document: string) => ({ document, extent: { kind: "document" } });
      const shown = naming(w, passage(open.bundle), { id: open.bundle });
      const hidden = {
        passage: naming(w, { id: open.bundle }, passage(secret.bundle)),
        document: naming(w, { id: secret.bundle }),
        row: naming(w, { id: "EVT-2026-0001" }),
        "id beside a passage": naming(w, { ...passage(open.bundle), id: secret.bundle }),
        "passage beside an id": naming(w, { ...passage(secret.bundle), id: open.bundle }),
      };
      for (const hold of [w.notes, terms.hold]) {
        assert.ok(value(readFile(hold, w.ctx.bo, shown.bundle, "names.json")));
        for (const [what, landed] of Object.entries(hidden)) {
          refusedWith(readFile(hold, w.ctx.bo, landed.bundle, "names.json"), "file_withheld", what);
          assert.ok(value(readFile(hold, w.ctx.ann, landed.bundle, "names.json")), `ann sees the ${what}`);
        }
      }
      value(
        inTx(w.notesStore, (tx) =>
          releaseRestriction(w.notes, tx, w.ctx.ann, { bundle: secret.bundle, reason: "It was published." }),
        ),
      );
      assert.ok(value(readFile(terms.hold, w.ctx.bo, hidden.document.bundle, "names.json")), "released to the team");
      value(
        inTx(w.notesStore, (tx) =>
          deleteBundle(w.notes, tx, w.ctx.ann, { bundle: open.bundle, base: open.version, reason: "A duplicate." }),
        ),
      );
      refusedWith(readFile(w.notes, w.ctx.ann, shown.bundle, "names.json"), "file_withheld", "a document held no more");
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "an owner reads its own file whatever it names, and no other package's hold does": async (s) => {
    const w = await world(s);
    const terms = bindTerms(w);
    value(registerFileReferences(w.notes, NOTE, fromText));
    const secret = value(writeNote(w, { restrictedTo: [PROJECT_A] })) as Promoted;
    const landed = value(
      writeNote(w, {
        files: [inline("names.json", JSON.stringify([{ id: secret.bundle }])), large("scan.pdf", "one")],
      }),
    ) as Promoted;
    refusedWith(readFile(w.notes, w.ctx.bo, landed.bundle, "names.json"), "file_withheld");
    const own = value(readOwnFile(w.notes, w.ctx.bo, landed.bundle, "names.json"));
    assert.deepEqual([JSON.parse(own.text), own.file.path], [[{ id: secret.bundle }], "names.json"]);
    refusedWith(readOwnFile(terms.hold, w.ctx.ann, landed.bundle, "names.json"), "type_not_owned");
    refusedWith(readOwnFile(w.notes, w.ctx.bo, landed.bundle, "scan.pdf"), "file_large");
    refusedWith(readOwnFile(w.notes, w.ctx.bo, landed.bundle, "absent.txt"), "file_unknown");
    refusedWith(readOwnFile(w.notes, w.ctx.bo, secret.bundle, "bundle.md"), "bundle_unknown", "a bundle out of sight");
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a file whose owner keeps it from the call, or whose names cannot be read, is withheld": async (s) => {
    const w = await world(s);
    const asked: FileAsked[] = [];
    let answer: unknown = [];
    value(
      registerFileReferences(w.notes, NOTE, (file, ctx) => {
        asked.push(file);
        return ctx.class === "assistant" ? null : (answer as ReturnType<FileReferencesReader>);
      }),
    );
    const landed = value(writeNote(w, { files: [inline("text.txt", "said")] })) as Promoted;
    const read = (ctx = w.ctx.ann) => readFile(w.notes, ctx, landed.bundle, "text.txt");
    assert.equal(value(read()).text, "said");
    assert.deepEqual(asked, [{ bundle: landed.bundle, version: landed.version, path: "text.txt", text: "said" }]);
    refusedWith(read(w.ctx.assistant), "file_withheld", "its owner keeps it from an assistant");
    for (const wrong of [
      undefined,
      null,
      "none",
      {},
      [null],
      [{}],
      [{ id: 7 }],
      [{ id: "" }],
      [{ document: landed.bundle, id: null }],
    ]) {
      answer = wrong;
      refusedWith(read(), "file_withheld", JSON.stringify(wrong));
    }
  },
});
