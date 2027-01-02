// What whoever removes a document for good reads first: which letters that they see lose words with it, and always that
// there may be one they can't see. It needs no browser. No act is pressed here.
import assert from "node:assert/strict";
import test from "node:test";
import type { Reading } from "@civicsmith/ui-shell";
import { document } from "../src/document.ts";
import { BROUGHT, drawn, yes } from "./drawing.ts";

const letter = (text: string, action: string, sent: boolean, approved: boolean) => ({ text, action, sent, approved });
const named = (action: string, words: string | null) =>
  yes({ action: { action, name: { act: "ACT-1", words, drafted: null } } });

// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("before a document is removed for good the letters that quote it are told by their action, and that there may be others whatever there is", () => {
  const shown = (letters: readonly object[], each: readonly Reading<never>[] = []) =>
    drawn(BROUGHT, { readings: { letters: yes({ given: { letters }, each }) } });
  const unseen = "screen.document.remove-letters-unseen";
  const none = shown([]);
  assert.ok(none.keys.includes(unseen) && !none.keys.includes("screen.document.remove-letters"));
  const letters = [letter("OUTG-1", "ACTN-1", true, true), letter("OUTG-2", "ACTN-2", false, true)];
  const some = shown(letters, [named("ACTN-1", "Ask for the lease"), { is: "unreached" }]);
  assert.ok(some.text.includes("Ask for the lease") && some.text.includes("/app/start-and-send/ACTN-2"));
  for (const key of ["screen.document.remove-letters", "screen.document.remove-letter-of", unseen])
    assert.ok(some.keys.includes(key), key);
  assert.ok(some.keys.includes("screen.send.is-sent") && some.keys.includes("screen.send.is-approved"));
  const says = some.keys.indexOf("screen.document.remove-letters");
  assert.ok(says < some.keys.indexOf("screen.intake.ground"));

  const asks = document.asks({ subject: "INFO-1", within: null, secret: null }, document.memory, null, null, () => 0);
  const asked = JSON.stringify(asks.letters);
  // letters_quoting: PARSE.lettersQuoting takes `document` alone.
  assert.ok(asked.includes('"op":"letters_quoting","args":{"document":"INFO-1"}'), asked);
});
