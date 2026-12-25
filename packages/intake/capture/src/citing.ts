// A source that can't be captured, filed as a document that holds no bytes.
import { normalizeAddress } from "@civicsmith/found-html-capture";
import { sha256 } from "@civicsmith/kernel-grammar";
import { allocateId, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { ARRIVAL_ID, WORDS_MAX } from "./declare.ts";
import { dateCapture, insertDocument, isPurposeKnown, recordPurpose } from "./filing.ts";
import { noteOf } from "./grade.ts";
import { createBundle } from "./record.ts";
import { Hold, nextOf, runIn } from "./state.ts";
import { ARRIVAL } from "./tables.ts";
import { accept, isWords, must, refuse } from "./values.ts";

// canon:xvfx4f — Grade C is a capture through a web archive, or a citation with no archived bytes
// canon:cx8aw6 — The gap to Grade A is recorded, and a failed capture is recorded as attempted and unavailable
export const fileCitation: typeof C.fileCitation = (hold, open, ctx, source, why, weighing, purpose) => {
  const state = Hold.of(hold);
  const address = "address" in source ? source.address : null;
  const words = "words" in source ? source.words : null;
  if (!isWords(why, WORDS_MAX) || (words !== null && !isWords(words, WORDS_MAX))) return refuse("words_malformed");
  if (address !== null && address.trim() === "") return refuse("words_malformed");
  if (!isPurposeKnown(state, ctx, purpose)) return refuse("purpose_unknown");

  const tx = state.join(open);
  const by = ctx.class === "interface" ? ctx.caller : null;
  const { document } = createBundle(state, tx, ctx, null, null);
  insertDocument(state, tx, ctx, document, { capture: null, bytes: null, uncaptured: why }, by, by);
  const at = state.instant();
  const arrival = must(allocateId(tx, ARRIVAL_ID, Number(at.slice(0, 4)), null), "an arrival's name");
  runIn(
    tx,
    sql`INSERT INTO ${ARRIVAL} (n, arrival, document, at, own_receipt, came, route, confirmed, caller, by_actor, name, address, normal, signed_in, unprotected, fetched, public, given, said) VALUES (${nextOf(tx, ARRIVAL)}, ${arrival}, ${document}, ${at}, 0, 'cited', 'cited', 'first', ${ctx.caller}, ${by}, ${words}, ${address}, ${address === null ? null : normalizeAddress(address)}, 0, 0, 0, ${Number(address !== null)}, 0, ${sha256(`${document} cited`)})`,
  );
  recordPurpose(state, tx, document, purpose, by, at);
  dateCapture(state, tx, document, at, { ...weighing, by });
  return accept({ document, grade: noteOf(state, ctx, document) });
};
