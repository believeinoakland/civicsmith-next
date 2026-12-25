// A source that can't be captured, filed as a document that holds no bytes.
import { normalizeAddress } from "@civicsmith/found-html-capture";
import { sha256 } from "@civicsmith/kernel-grammar";
import { allocateId } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { insertArrival } from "./arrivals.ts";
import { ARRIVAL_ID, WORDS_MAX } from "./declare.ts";
import { dateCapture, insertDocument, isPurposeKnown, recordPurpose } from "./filing.ts";
import { noteOf } from "./grade.ts";
import { createBundle } from "./record.ts";
import { Hold, nextOf, notAway } from "./state.ts";
import { ARRIVAL } from "./tables.ts";
import { accept, isWords, must, refuse } from "./values.ts";

// canon:xvfx4f — Grade C is a capture through a web archive, or a citation with no archived bytes
// canon:cx8aw6 — The gap to Grade A is recorded, and a failed capture is recorded as attempted and unavailable
export const fileCitation: typeof C.fileCitation = (hold, open, ctx, source, why, weighing, purpose) => {
  const state = Hold.of(hold);
  notAway(ctx);
  const address = "address" in source ? source.address : null;
  const words = "words" in source ? source.words : null;
  if (!isWords(why, WORDS_MAX) || (words !== null && !isWords(words, WORDS_MAX))) return refuse("words_malformed");
  if (address !== null && address.trim() === "") return refuse("words_malformed");
  if (!isPurposeKnown(state, ctx, purpose)) return refuse("purpose_unknown");

  const tx = state.join(open);
  const by = ctx.class === "interface" ? ctx.caller : null;
  const { document } = createBundle(state, tx, ctx, null, null);
  insertDocument(state, tx, ctx, document, { capture: null, bytes: null, uncaptured: why }, by, by, false);
  const at = state.instant();
  const arrival = must(allocateId(tx, ARRIVAL_ID, Number(at.slice(0, 4)), null), "an arrival's name");
  insertArrival(tx, {
    n: nextOf(tx, ARRIVAL),
    arrival,
    document,
    at,
    own_receipt: 0,
    receipt_at: null,
    came: "cited",
    route: "cited",
    confirmed: "first",
    caller: ctx.caller,
    by_actor: by,
    asked: null,
    name: words,
    media_type: null,
    address,
    normal: address === null ? null : normalizeAddress(address),
    address_cut: 0,
    served_by: null,
    served_at: null,
    directed: null,
    signed_in: 0,
    from_document: null,
    from_copy: null,
    depth: null,
    page_at: null,
    letter: null,
    letter_by: null,
    kept: null,
    unprotected: 0,
    fetched: 0,
    public: Number(address !== null),
    given: 0,
    said: sha256(`${document} cited`),
    transport: null,
    copy_said: null,
    root_arrival: null,
    root_address: null,
    root_by: null,
    root_signed_in: null,
  });
  recordPurpose(state, tx, document, purpose, by, at);
  dateCapture(state, tx, document, at, { ...weighing, by });
  return accept({ document, grade: noteOf(state, ctx, document) });
};
