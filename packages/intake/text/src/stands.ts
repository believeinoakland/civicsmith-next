// Where a document's text stands: what is held of it, and the reading it is of.
import { type Chain, derivationCap } from "@civicsmith/found-text-chain";
import type * as C from "../contract.ts";
import { ACQUISITION_PAGE_MAX } from "./declare.ts";
import { outOfUse } from "./gate.ts";
import { accountOf, countUnits, isMachinesAny, machineRead, says, wordsRead } from "./held.ts";
import { completeOf, judged, tierOf } from "./missing.ts";
import { type Body, State } from "./state.ts";
import { promised } from "./values.ts";

/** A chain as it is answered: a step that covers the whole document names no pages. */
// canon:e9kdw0 — A chain, never a token
export const chainShown = (chain: Chain): C.ChainShown =>
  chain.map(({ extent, ...step }) =>
    extent === undefined || extent === null ? step : { ...step, extent },
  ) as C.ChainShown;

const NOTHING_TOLD = { picturesUnread: false, onlyPictures: false, overLimit: false };

export const textsHeld: typeof C.textsHeld = (text, ctx, documents) => {
  const state = State.of(text);
  promised(documents.length <= ACQUISITION_PAGE_MAX, "more documents were asked about than one call answers");
  return documents.map((document): C.TextHeld | C.TextUntold | null => {
    const refused = outOfUse(state, ctx, document);
    if (refused !== null) return UNTOLD[refused.code];
    if (state.isRegisterFile(document)) return "register_rows";
    const body = state.told(document);
    return body === null ? "waiting" : heldOf(state, body);
  });
};
const UNTOLD = { document_unknown: null, document_not_in_use: "held", nothing_captured: "no_capture" } as const;

function heldOf(state: State, body: Body): C.TextHeld {
  const { why } = accountOf(state, body);
  const reading = readingHeld(state, body);
  if (why !== null) return { stands: "refused", complete: null, ...NOTHING_TOLD, why, reading } as C.TextHeld;
  if (body.side === "waiting") return { stands: "landing", complete: null, ...NOTHING_TOLD, why, reading };
  return { stands: "read", ...judged(state, body), why, reading };
}

export function readingHeld(state: State, body: Body): C.ReadingHeld {
  const { at, build, asked, chain, counts, words, tier, compared, why } = accountOf(state, body);
  const profile = says(state, body, "profile");
  if (profile === null) throw new Error("text: a text has no profile");
  return {
    reading: body.reading,
    at,
    build,
    profile,
    title: body.title,
    pages: body.pages,
    chain: chain === null ? null : chainShown(chain),
    noChain: noChain(state, body, chain, why !== null),
    // canon:df2y4r — A question about content with no chain or no cap answers "does not apply"
    cap: chain === null ? null : derivationCap(chain),
    // The ladder says both as a reading ends; until then they are what has landed.
    tier: words === null ? tierOf(state, body) : tier,
    machineRead: machineRead(chain, null) || wordsRead(state, body).size > 0 || isMachinesAny(state, body),
    counts,
    words: words ?? { read: countUnits(state, body, null).words, total: null },
    encoding: says(state, body, "encoding"),
    dialect: says(state, body, "dialect"),
    totals: says(state, body, "totals"),
    compared,
    asked,
  };
}
/** Why a text has no chain. One of which no word has landed yet may still have one; and of one that lacks some of its
 *  text nobody can say that it holds none. */
// canon:6jpmbz — An instance with no OCR worker claims nothing about a scan's text
// canon:33jd38 — A document that never reached a text surface carries no chain
function noChain(state: State, body: Body, chain: Chain | null, isRefused: boolean): C.NoChain | null {
  if (chain !== null) return null;
  if (isRefused) return "never_read";
  if (body.side === "waiting") return null;
  return completeOf(state, body) === "partial" ? "not_transcribed" : "no_text";
}
