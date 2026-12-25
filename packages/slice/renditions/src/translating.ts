// A piece's words in a member's language, by the translator the assistant's package offers. Nothing of it is kept.
import type { ContentAddress } from "@civicsmith/found-passages";
import type { DocumentNotInUse } from "@civicsmith/intake-capture";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, RefusalFact } from "@civicsmith/kernel-ops";
import {
  type Content,
  type ContentUnknown,
  contentNamed,
  type PieceAsked,
  type ProjectNotJoined,
} from "@civicsmith/slice-content";
import type {
  LanguageMalformed,
  NoTranslator,
  NothingToTranslate,
  Renditions,
  Translated,
  TranslationOver,
  Translator,
  TranslatorRegistered,
  WordsNotKept,
} from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { RenditionsState } from "./state.ts";
import { TRANSLATED_MAX } from "./values.ts";

export function registerTranslator(
  renditions: Renditions,
  translator: Translator,
): Outcome<true, TranslatorRegistered> {
  const state = RenditionsState.of(renditions);
  if (state.translator !== null) return refuse("translator_registered");
  state.translator = translator;
  return accept(true);
}

/** Whether a text is a well-formed BCP 47 tag, whatever language it names. */
function isLanguage(tag: string): boolean {
  try {
    return Intl.getCanonicalLocales(tag).length === 1;
  } catch {
    return false;
  }
}

/** A piece whose document is in use, or that is of an observation. */
function pieceNow(
  state: RenditionsState,
  ctx: CallContext,
  { document, address }: PieceAsked,
): Outcome<Content, ContentUnknown | DocumentNotInUse> {
  const asked = { document: document as Id<string>, address: address as ContentAddress };
  const [piece] = contentNamed(state.given.contents, ctx, [asked]);
  if (piece === undefined || piece === null) return refuse("content_unknown");
  return piece.text.words === null && piece.text.why === "held" ? refuse("document_not_in_use") : accept(piece);
}

function isJoined(state: RenditionsState, ctx: CallContext, project: string): boolean {
  const position = state.given.position(ctx, project as Id<string>);
  return position === "joined" || position === "owner";
}

type Refused =
  | ContentUnknown
  | DocumentNotInUse
  | NothingToTranslate
  | LanguageMalformed
  | ProjectNotJoined
  | TranslationOver
  | WordsNotKept
  | NoTranslator
  | ForeignCode;

// canon:6mxbdz — The team's own writing and captured documents can be read in a member's language as a labeled machine translation, never replacing the original
// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
export async function translateContent(
  state: RenditionsState,
  ctx: CallContext,
  asked: PieceAsked & { readonly to: string; readonly project: string | null; readonly account: string | null },
): Promise<Outcome<Translated, Refused, { readonly facts?: readonly RefusalFact[] }>> {
  const { to, project, account } = asked;
  const piece = pieceNow(state, ctx, asked);
  if (!piece.ok) return piece;
  const { document, text } = piece.value;
  if (text.words === null && text.why !== "not_kept") return refuse("nothing_to_translate");
  if (!isLanguage(to)) return refuse("language_malformed");
  if (project !== null && !isJoined(state, ctx, project)) return refuse("project_not_joined");
  if (text.words === null) return refuse("words_not_kept");
  const { words, digest, whole } = text;
  if (words.length > TRANSLATED_MAX || !whole)
    return refuse("translation_over", {
      facts: [...(whole ? [{ name: "size", value: words.length }] : []), { name: "bound", value: TRANSLATED_MAX }],
    });
  const { translator } = state;
  if (translator === null) return refuse("no_translator");
  const read = await translator(ctx, { words, to, document, project: project as Id<string> | null, account });
  const still = pieceNow(state, ctx, asked);
  if (!still.ok) return still;
  if (!read.ok) return read;
  const { text: said, from, model, version } = read.value;
  const { useLimit } = still.value;
  return accept({ machine: { model, version }, from, to, text: said, original: words, of: digest, useLimit });
}
