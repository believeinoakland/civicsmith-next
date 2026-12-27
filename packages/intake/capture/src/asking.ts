// By which document an address may be asked whether it has changed.

import { normalizeAddress } from "@civicsmith/found-html-capture";
import { attestationsOf } from "@civicsmith/intake-attestations";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { type ArrivalRow, arrivalsAt } from "./arrivals.ts";
import { captureCame, gaveWay } from "./giving-way.ts";
import { Hold, limitOf, type State, seesDocument } from "./state.ts";

type Asked = NonNullable<ReturnType<typeof C.askedUnchanged>>;

/** What the source gave with a copy it served there itself, for nobody signed in: a source may answer one signed in
 *  with what it shows nobody else, so a public asking by that would tell nothing. */
function validatorsOf(state: State, one: ArrivalRow): Asked["unlessChanged"] | null {
  if (one.route !== "direct" || one.signedIn === true || one.transport?.through.route !== "publisher") return null;
  if (one.confirmed === "said_unchanged") return null;
  // Its bytes are held here no more, so that the source stands unchanged would say nothing of what is.
  if (gaveWay(state, one.document)) return null;
  const header = (name: string) => one.transport?.headers.find((header) => header.name === name)?.value ?? null;
  const validators = { etag: header("etag"), lastModified: header("last-modified") };
  return validators.etag === null && validators.lastModified === null ? null : validators;
}
// canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
/** Whether the act wants an archive's save that only an arrival of the bytes can be owed. */
function wantsSave(state: State, ctx: CallContext, document: string, archiveSave: C.DocumentFiling["archiveSave"]) {
  if (archiveSave === "declined") return false;
  const capture = captureCame(state, document) as Sha256Hex;
  const attested = attestationsOf(state.given.attesting, ctx, capture);
  if (!attested.ok) return archiveSave === "ask";
  const { attempts, owed, noArchiveSave } = attested.value;
  const isHeld = attempts.some(({ kind, outcome }) => kind === "archive_save" && outcome === "held");
  if (isHeld || owed.includes("archive_save")) return false;
  return archiveSave === "ask" || noArchiveSave === "declined";
}

// canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
export const askedUnchanged: typeof C.askedUnchanged = (hold, ctx, address, archiveSave) => {
  const state = Hold.of(hold);
  for (const one of arrivalsAt(state, normalizeAddress(address))) {
    const unlessChanged = validatorsOf(state, one);
    if (unlessChanged === null || limitOf(state, one.document) !== null) continue;
    if (!seesDocument(state, ctx, one.document)) continue;
    return wantsSave(state, ctx, one.document, archiveSave) ? null : { document: one.document, unlessChanged };
  }
  return null;
};
