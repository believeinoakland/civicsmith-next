// A quotation of a few letters that a member typed stays in a letter that was sent, once its document is expunged, and who
// reads the letter is pointed to it; from what wasn't sent it goes, and from that letter's version too where its sending is
// taken back.
import assert from "node:assert/strict";
import { passageText } from "@civicsmith/intake-text";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { takeBackEntry } from "@civicsmith/slice-action";
import { casesObject } from "@civicsmith/workers-test/cases";
import { id, value, type World } from "@civicsmith/world";
import { textKeepingOf } from "@civicsmith/world/intake-acquisition";
import { bring } from "@civicsmith/world/intake-capture";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { fillSlot } from "../../src/held.ts";
import { mark } from "./cited.ts";
import { slotOf } from "./kept.ts";
import { approve, prepare, readAs, says, send } from "./saying.ts";
import { opened, world } from "./world.ts";

const SHORT = "The minutes say: “No lease”, and no more.";
const LONG = "The minutes of that meeting say: “No lease was published in May.”";
const ASKS = "We ask you to tell us in writing why that was so.";
/** All that a document holds, as a member reads it. */
async function held(w: World, document: string): Promise<string> {
  const whole = { kind: "document", ref: "document" } as const;
  const read = value(passageText(textKeepingOf(w), await w.as("ann"), id(document), whole));
  return read.parts.map((part) => part.text).join("\n\n");
}
const expunged = async (w: World, document: string) => {
  await w.done("ann", expungeDocument, {
    ...{ document, ground: { ground: "unlawful_to_hold" }, reason: "It names a child." },
  });
  await w.settle();
};

export const Cases = casesObject({
  // canon:1kgn89 — A passage of under 16 letters goes from a sent letter only where Civicsmith filled it in, and the member is told that it may stand elsewhere
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "a short quotation stays in a letter that was sent, where a longer one goes, and the letter is named as one that may hold some still":
    async (state, env) => {
      const w = world(state, env);
      const { office, document, determination } = await oneOfEach(w);
      const cites = [{ determination }];
      const marks = [mark(SHORT, { cites }), mark(LONG, { cites })];
      const letter = `${SHORT} ${LONG} ${ASKS}`;
      const { text } = await prepare(w, await opened(w, office, { tier: "file_freely" }), letter, { marks });
      await approve(w, text);
      const went = await bring(w, letter);
      const { sent } = await send(w, text, 1, went.document);
      await expunged(w, document);

      const words = await held(w, went.document);
      assert.ok(words.includes(SHORT) && words.includes(ASKS), words);
      assert.ok(!words.includes("published in May"), words);
      assert.ok(words.includes("a few of the same words once more, that may still stand here"), words);
      const after = await readAs(w, text);
      const left = letter.replace("No lease was published in May.", "{{quoted_b}}");
      assert.equal(after.words.words, left);
      assert.ok(after.passageElsewhere.some((one) => String(one) === went.document));

      // Nothing was sent after all, so it goes as from any version.
      await w.done("ann", takeBackEntry, { entry: String(sent?.entry), reason: says("It never went out.").words });
      await w.pass(1000);
      assert.equal(slotOf(w, after.words.act, fillSlot("quoted_a")), null);
      assert.equal((await readAs(w, text)).words.words, left.replace("No lease", "{{quoted_a}}"));
    },

  // canon:1kgn89 — A passage of under 16 letters goes from a sent letter only where Civicsmith filled it in, and the member is told that it may stand elsewhere
  "a letter that quotes nothing longer stays as it was sent, what a member filled a blank with too, and one that wasn't sent loses it":
    async (state, env) => {
      const w = world(state, env);
      const { office, document, determination } = await oneOfEach(w);
      const more = { marks: [mark(SHORT, { cites: [{ determination }] })], fills: { account: SHORT } };
      const written = async (ends: string) =>
        (await prepare(w, await opened(w, office, { tier: "file_freely" }), `{{account}} ${ends}`, more)).text;
      const [text, draft] = [await written(ASKS), await written("Please answer us.")];
      const { approval: mine } = await approve(w, text);
      const { approval: other } = await approve(w, draft);
      const went = await bring(w, `${SHORT} ${ASKS}`);
      assert.equal((await send(w, text, 1, went.document)).asApproved, true);
      await expunged(w, document);

      const read = async (one: string) => {
        const { blanks, approvedBy } = await readAs(w, one);
        return [blanks.find(({ name }) => name === "account")?.value, approvedBy];
      };
      assert.deepEqual(
        [await read(text), await read(draft)],
        [
          [SHORT, ["ann"]],
          [null, []],
        ],
      );
      const files = [mine, other].map(({ approval }) => slotOf(w, approval, "file")?.includes("No lease"));
      assert.deepEqual(files, [true, false], "the file that was approved goes with the words");
      assert.ok((await held(w, went.document)).includes(`${SHORT} ${ASKS}`));
      const { asApproved, passageElsewhere } = await readAs(w, text);
      assert.deepEqual([asApproved, passageElsewhere.map(String)], [true, [went.document]]);
    },
});
