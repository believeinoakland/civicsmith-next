// What a member quoted from a document goes from the letter as it was sent too, once that document is expunged.
import assert from "node:assert/strict";
import { passageText } from "@civicsmith/intake-text";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value } from "@civicsmith/world";
import { textKeepingOf } from "@civicsmith/world/intake-acquisition";
import { bring } from "@civicsmith/world/intake-capture";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { mark } from "./cited.ts";
import { approve, prepare, readAs, send } from "./saying.ts";
import { opened, world } from "./world.ts";

export const Cases = casesObject({
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "a quotation goes from the letter as it was sent, whose own words and whose approval stay": async (state, env) => {
    const w = world(state, env);
    const { office, document, determination } = await oneOfEach(w);
    const action = await opened(w, office, { tier: "file_freely" });
    const quoting = "The minutes of that meeting say: “No lease was published in May.”";
    const letter = `${quoting} We ask you to tell us in writing why that was so.`;
    const marks = [mark(quoting, { cites: [{ determination }] })];
    const { text } = await prepare(w, action, letter, { marks });
    await approve(w, text);
    const went = await bring(w, letter);
    assert.equal((await send(w, text, 1, went.document)).asApproved, true);
    await w.done("ann", expungeDocument, {
      ...{ document, ground: { ground: "unlawful_to_hold" }, reason: "It names a child." },
    });
    await w.settle();
    const whole = { kind: "document", ref: "document" } as const;
    const read = value(passageText(textKeepingOf(w), await w.as("ann"), went.document, whole));
    const words = read.parts.map((part) => part.text).join("\n\n");
    assert.ok(!words.includes("No lease was published"), words);
    assert.ok(words.includes("The minutes of that meeting say"), words);
    assert.ok(words.includes("We ask you to tell us in writing why that was so."), words);
    const after = await readAs(w, text);
    assert.deepEqual([after.sent?.version, after.approvedBy], [1, ["ann"]]);
  },
});
