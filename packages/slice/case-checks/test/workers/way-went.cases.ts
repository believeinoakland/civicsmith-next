// The way that a text goes which quotes two documents, once both were removed as confidential under a litigation hold: one
// for good, since its owner alone knew it, and one into a locked copy; and that of one which gives words of its project's own.
import assert from "node:assert/strict";
import { captureAddress, filesInArchive } from "@civicsmith/intake-gathering";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import { registerLocks } from "@civicsmith/kernel-store";
import { expungeFromQuestion } from "@civicsmith/slice-citing";
import { type ActId, declareBar, drawOn, expungeStanceWords, setStance } from "@civicsmith/slice-project-stances";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND, TIPS, value } from "@civicsmith/world";
import { capture, gatheringOf } from "@civicsmith/world/intake-capture";
import { pagesOf } from "@civicsmith/world/intake-fetch";
import { accepted, opened } from "@civicsmith/world/slice-inquiry";
import { joiningOf } from "@civicsmith/world-stances";
import { whatWent } from "../../contract.ts";
import { composed, drafted, finding, pause, tarred } from "./support.ts";
import { checksOf, slotsOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "it follows the one that is locked, though the other went first, and is destroyed once anything of it was": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const page = async (name: string, text: string): Promise<Id<string>> =>
      (await capture(w, `https://port.example.gov/${name}`, text)).document;
    const own = await page("minutes", "The Board approved the lease.");
    const held = await page("agenda", "Item 7. The lease of the berth.");
    const last = await page("notice", "The lease begins in May.");
    const question = await finding(w, [own, held, last]);
    const draft = await drafted(w, [question], [own, held, last]);
    await pause();
    await w.pass(SECOND);
    const { asked, pins, evidencePins } = await composed(w, draft);
    const of = { draft: asked.draft, pins, evidencePins, opens: asked.opens, at: asked.at };

    const judge = async ({ over }: { readonly over: { readonly form: string; readonly bundle?: string } }) =>
      over.bundle === own ? ("free" as const) : ("locked" as const);
    value(registerLocks(w.store, judge));
    const removes = async (document: Id<string>, ground: "confidential" | "unlawful_to_hold") => {
      await pause();
      await w.pass(SECOND);
      await w.done("ann", expungeDocument, { document, ground: { ground }, reason: "It names a child." });
    };
    await removes(own, "confidential");
    await removes(held, "confidential");
    assert.deepEqual(whatWent(checksOf(w), of), { is: "removed", follows: held, ground: "confidential" });
    await removes(last, "unlawful_to_hold");
    assert.equal(whatWent(checksOf(w), of)?.is, "destroyed");
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:8ghvb1 — Undetermined is a first-class answer
  "of words that the project alone holds it goes by their own removal, and where nothing tells of that by no other":
    async (state, env) => {
      const w = world(state, env);
      const { document } = await capture(w, "https://port.example.gov/minutes", "The Board approved the lease.");
      const question = await finding(w, [document]);
      const other = await opened(w, "Who signed the lease?");
      const draft = await drafted(w, [question], [document]);
      const on = { project: TIPS, bar: { capture: "B", connection: null } } as const;
      const first = await w.done("ann", declareBar, { ...on, reason: "Mrs Vole said so.", was: null });
      await pause();
      await w.pass(SECOND);
      const { asked, pins, evidencePins } = await composed(w, draft);
      const of = { draft: asked.draft, pins, evidencePins, opens: asked.opens, at: asked.at };
      value(registerLocks(w.store, async () => "locked"));
      const ann = await w.as("ann");
      const removes = async (act: ActId, ground: "confidential" | "unlawful_to_hold") => {
        await w.pass(SECOND);
        value(await expungeStanceWords(joiningOf(w), ann, TIPS, [act], { ground }, "She asked us."));
      };
      assert.deepEqual(whatWent(checksOf(w), of), { is: "stands" });

      // Something that another package gives went, and nothing tells what it was.
      slotsOf(w).gone = true;
      const untold = { is: "removed", follows: null, ground: null };
      assert.deepEqual(whatWent(checksOf(w), of), untold);
      const drawn = (await w.done("ann", drawOn, { project: TIPS, question: other })).stance;
      const aside = { project: TIPS, question: other, to: "deferred", reason: "It can wait.", was: drawn.act } as const;
      const { stance } = await w.done("ann", setStance, aside);
      await removes(stance.act, "unlawful_to_hold");
      assert.deepEqual(whatWent(checksOf(w), of), untold);

      await removes(first.act, "unlawful_to_hold");
      assert.equal(whatWent(checksOf(w), of)?.is, "destroyed");
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:8ghvb1 — Undetermined is a first-class answer
  "with a version of its question gone in confidence it follows nothing, though a document it quotes went for good":
    async (state, env) => {
      const w = world(state, env);
      const { document } = await capture(w, "https://port.example.gov/minutes", "The Board approved the lease.");
      const question = await finding(w, [document]);
      await accepted(w, question, "A claim that nobody stands on", "second");
      const draft = await drafted(w, [question], [document]);
      await pause();
      await w.pass(SECOND);
      const { asked, pins, evidencePins } = await composed(w, draft);
      const of = { draft: asked.draft, pins, evidencePins, opens: asked.opens, at: asked.at };
      const judge = async ({ over }: { readonly over: { readonly form: string; readonly bundle?: string } }) =>
        over.bundle === document ? ("free" as const) : ("locked" as const);
      value(registerLocks(w.store, judge));
      const without = async (version: string, ground: "confidential" | "unlawful_to_hold") => {
        await pause();
        await w.pass(SECOND);
        const { seen } = await w.done("ann", readQuestion, { question });
        const places = [{ at: "version", version }];
        const asks = { question, seen, places, ground: { ground }, reason: "It names a child." };
        await w.done("ann", expungeFromQuestion, asks as never);
      };
      await without("first", "confidential");
      await pause();
      await w.pass(SECOND);
      const ground = { ground: "confidential" } as const;
      await w.done("ann", expungeDocument, { document, ground, reason: "It names a child." });
      const untold = { is: "removed", follows: null, ground: null };
      assert.deepEqual(whatWent(checksOf(w), of), untold);
      // Another version than the case states is nothing to its text.
      await without("second", "unlawful_to_hold");
      assert.deepEqual(whatWent(checksOf(w), of), untold);
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:8ghvb1 — Undetermined is a first-class answer
  "it isn't destroyed with an archive that only stands behind the file it quotes, though that was unlawful to hold":
    async (state, env) => {
      const w = world(state, env);
      const address = "https://port.example.gov/files.tar";
      const body = tarred({ "cover.txt": "The Board's papers on piers." });
      pagesOf(w).set(address, { type: "application/x-tar", body });
      const ended = await w.done("ann", captureAddress, {
        ...{ address, page: "as_served", archiveSave: "declined", signIn: null },
        weighing: { classification: "fact", criticality: "supporting" },
        purpose: { question: null, project: null },
      });
      await w.settle();
      const archive = ended.outcome === "captured" ? ended.document : assert.fail("not captured");
      const { entries } = value(filesInArchive(gatheringOf(w), archive as Id<string>, null, 10));
      const [cover = assert.fail("no file")] = entries.items.map((one) =>
        "document" in one.state ? String(one.state.document) : assert.fail("not cut"),
      );
      const draft = await drafted(w, [await finding(w, [cover])], [cover]);
      await pause();
      await w.pass(SECOND);
      const { asked, pins, evidencePins } = await composed(w, draft);
      const of = { draft: asked.draft, pins, evidencePins, opens: asked.opens, at: asked.at };
      value(registerLocks(w.store, async () => "locked"));
      const removes = async (document: string) => {
        await pause();
        await w.pass(SECOND);
        const ground = { ground: "unlawful_to_hold" } as const;
        await w.done("ann", expungeDocument, { document, ground, reason: "It names a child." });
      };
      await removes(archive);
      assert.deepEqual(whatWent(checksOf(w), of), { is: "removed", follows: null, ground: null });
      await removes(cover);
      assert.equal(whatWent(checksOf(w), of)?.is, "destroyed");
    },
});
