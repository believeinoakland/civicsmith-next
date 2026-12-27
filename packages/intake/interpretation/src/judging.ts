// What a document is judged to be, before its text is landed, and whether newer recognizers would judge it anew.
import type { Detection } from "@civicsmith/found-formats";
import { flattenText, profileRecord } from "@civicsmith/found-recognisers";
import { ACQUISITION_PAGE_MAX, type DocumentProfile, textsHeld } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { Contacts, LEAVES } from "./contacts.ts";
import { aboutDocument, contextOf, judgesNow, kindsFor, stackOf } from "./kinds.ts";
import { giveWay } from "./platform.ts";
import { Landing } from "./state.ts";
import { FOUND } from "./tables.ts";

const UNTOLD: DocumentProfile["format"] = { format: null, unread: null, variant: null, by: null, declared: null };
/** What bytes were told to be. */
const formatOf = (detected: Detection): DocumentProfile["format"] => {
  if (!detected.ok) return UNTOLD;
  const { by, declared } = detected;
  return detected.format === null
    ? { ...UNTOLD, unread: detected.unread, by, declared }
    : { format: detected.format, unread: null, variant: detected.variant, by, declared };
};
/** A kind that nothing told: watched by its substance, which reports any difference. */
const unjudged = (why: DocumentProfile["kind"]["why"]): DocumentProfile["kind"] => ({
  type: null,
  version: null,
  confidence: "none",
  signals: [],
  also: [],
  watching: "substance",
  why,
});

export const judgeKind: typeof C.judgeKind = async (kinds, ctx, document, known, before) => {
  const state = Landing.of(kinds);
  const at = state.instant();
  const format = known.detected === null ? (before?.format ?? UNTOLD) : formatOf(known.detected);
  // What isn't known now stands as it was judged before.
  if (known.detected === null && known.classify === null)
    return { at, stack: before?.stack ?? null, format, kind: before?.kind ?? unjudged("no_text") };
  const about = await aboutDocument(state, ctx, document, format.format);
  const stack = about.markup === null ? (before?.stack ?? null) : profileRecord(stackOf(about), at);
  const page = format.format === "html" ? (stack as DocumentProfile["stack"]) : null;
  const kindOf = async (): Promise<DocumentProfile["kind"]> => {
    if (known.classify === null) return before?.kind ?? unjudged("no_text");
    const flat = flattenText(known.classify.text);
    if (flat.undetermined > flat.chars) return unjudged("text_undetermined");
    if (flat.chars === 0) return unjudged("no_text");
    const view = state.given.view();
    const { sheets } = known.classify.text;
    const registry = kindsFor({ ...about, inPart: known.classify.scope !== null });
    const found = await registry.classifyYielding(
      { text: flat.text, ...contextOf(view, about, page), ...(sheets === undefined ? {} : { sheets }) },
      giveWay,
    );
    if (found.type.fallback === true) return unjudged(found.why ?? "no_type_recognised");
    // A signal may hold a line of the document, which keeps no telephone number or street here either.
    const contacts = new Contacts(view);
    return {
      type: found.type.key,
      version: found.type.version,
      confidence: found.confidence,
      signals: found.signals.map(({ text, ...signal }) => {
        const left = text === undefined ? null : contacts.leaving(found.type.key).text(text);
        return left === null ? signal : { ...signal, text: left };
      }),
      also: [...new Set(found.also.flatMap(({ key, error }) => (error === undefined ? [key] : [])))],
      watching: found.type.watching,
      why: null,
    };
  };
  return { at, stack: page, format, kind: await kindOf() };
};

export const kindReadersNewer: typeof C.kindReadersNewer = (kinds, ctx, documents) => {
  const state = Landing.of(kinds);
  if (documents.length > ACQUISITION_PAGE_MAX)
    throw new RangeError("interpretation: too many documents were asked for");
  const now = judgesNow();
  return textsHeld(state.given.text, ctx, documents as readonly Id<string>[]).map((held, n) => {
    if (held === null || typeof held === "string" || held.stands === "refused") return false;
    const { type, version } = held.reading.profile.kind;
    const [found] = state.rows(sql`SELECT type, version, judges FROM ${FOUND} WHERE document = ${documents[n] ?? ""}`);
    // One that nothing recognized was judged by all of them, and any that changed may recognize it now.
    if (type === null) return found !== undefined && String(found.judges) !== now.all;
    const current = now.versions.get(type);
    if (String(version) !== current) return true;
    return found !== undefined && (String(found.version) !== current || !String(found.judges).endsWith(` ${LEAVES}`));
  });
};
