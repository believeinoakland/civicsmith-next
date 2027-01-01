// What kind of file an entry carries, told by the bytes of the very file that goes: whatever its name or its sender says,
// and of a copy by the copy's own.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { fetchedAt } from "@civicsmith/world-docket/cases";
import { toldAs } from "../../src/kind.ts";
import { SIGN, world } from "./world.ts";

const LETTER = { origin: "A letter", printed: null };

export const Cases = casesObject({
  // canon:hwqetm — A file's kind is decided from its structure, whatever its size and name
  // canon:3tzrdt — A file's name is not evidence of a document's kind
  "what kind of file goes is told by its bytes alone, and neither its name nor what its sender called it is told":
    async (state, env) => {
      const w = await world(state, env);
      const table = { name: "Kim Lee, draft 2.csv", mediaType: "text/csv" };
      const sent = await w.read("Item,Price\nPier,4200\n", table);
      const { captured } = await w.goes(sent, "response", LETTER);
      assert.equal(captured.kind, "txt", "that it is a table only its name and its sender say");
      assert.doesNotMatch(JSON.stringify(captured), /csv|Kim Lee/);
      // Bytes of which nothing says what they are: nothing is said of them either, and they go.
      const bytes = Uint8Array.from({ length: 64 }, (_, i) => (i * 37 + 11) % 256).fill(0, 20, 24);
      const unknown = await w.brought(bytes, { name: "answer.pdf", mediaType: "application/octet-stream" });
      await w.settle();
      const { captured: untold, file } = await w.goes(unknown, "response", LETTER);
      assert.deepEqual(["kind" in untold, untold.carried, file?.bytes], [false, true, 64]);
    },

  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  // canon:41fn5w — A public "Reactions elsewhere" entry shows date, source, links and a summary in the team's words, never the article whole
  "of a photo the kind is that of the copy which goes, and of a reaction, of which nothing goes, none is told": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.pages.set("https://city.example.org/sign.jpg", { type: "image/png", body: SIGN });
    const photo = await fetchedAt(w, "https://city.example.org/sign.jpg");
    await w.pass(1000);
    const { captured } = await w.goes(photo, "disclosure");
    assert.deepEqual([captured.copy?.as, captured.kind], ["photo_copy", "png"]);
    const article = await w.fetched("article", "The lease was never put to a vote, a neighbor writes.\n", true);
    assert.equal("kind" in (await w.goes(article, "reaction")).captured, false);
  },

  // canon:y8r3mz — A format is known in one place, its registry entry
  "a file that holds macros or is a template is told as that, and one that may be of several kinds as none":
    async () => {
      const by = "parts" as const;
      const declared = "none" as const;
      const of = (format: "docx" | "xlsx" | "pptx" | "text", variant: string | null) =>
        toldAs({ ok: true, format, variant, by, declared });
      assert.deepEqual(
        [of("docx", null), of("docx", "docm"), of("xlsx", "xltx"), of("pptx", "ppsx"), of("text", "mbox")],
        ["docx", "docm", "xltx", "ppsx", "txt"],
      );
      const unread = (one: "email" | "legacy-powerpoint" | "legacy-office" | "seven-zip") =>
        toldAs({ ok: true, format: null, unread: one, by, declared });
      assert.deepEqual(
        [unread("email"), unread("legacy-powerpoint"), unread("seven-zip"), unread("legacy-office")],
        ["eml", "ppt", "7z", null],
      );
      assert.equal(toldAs({ ok: false, code: "empty" }), null);
    },
});
