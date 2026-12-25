// A piece's words in a member's language, by the translator the assistant's package offers. Nothing of it is kept.
import type { DocumentNotInUse } from "@civicsmith/intake-capture";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type {
  Contents,
  ContentUnknown,
  LanguageMalformed,
  NoTranslator,
  NothingToTranslate,
  PieceAsked,
  ProjectNotJoined,
  Translated,
  TranslationOver,
  Translator,
  TranslatorRegistered,
  WordsNotKept,
} from "../contract.ts";
import { wordsOf } from "./content.ts";
import { isJoined } from "./observing.ts";
import { accept, refuse } from "./outcome.ts";
import { seenPiece } from "./reads.ts";
import { type ContentState, fill } from "./state.ts";
import { TRANSLATED_MAX } from "./values.ts";
import { Viewer } from "./viewer.ts";

export const registerTranslator = (contents: Contents, translator: Translator): Outcome<true, TranslatorRegistered> =>
  fill(contents, "translator", translator, "translator_registered");

/** Whether a text is a well-formed BCP 47 tag, whatever language it names. */
function isLanguage(tag: string): boolean {
  try {
    return Intl.getCanonicalLocales(tag).length === 1;
  } catch {
    return false;
  }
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
  state: ContentState,
  ctx: CallContext,
  asked: PieceAsked & { readonly to: string; readonly project: string | null; readonly account: string | null },
): Promise<Outcome<Translated, Refused>> {
  const { to, project, account } = asked;
  const viewer = new Viewer(state, ctx);
  const seen = seenPiece(viewer, asked);
  if (seen === null) return refuse("content_unknown");
  const { piece, holder } = seen;
  const text = wordsOf(viewer, piece, holder);
  if (text.words === null && text.why === "held") return refuse("document_not_in_use");
  if (text.words === null && text.why !== "not_kept") return refuse("nothing_to_translate");
  if (!isLanguage(to)) return refuse("language_malformed");
  if (project !== null && !isJoined(state, ctx, project)) return refuse("project_not_joined");
  if (piece.characters > TRANSLATED_MAX && text.words !== null) return refuse("translation_over");
  if (text.words === null) return refuse("words_not_kept");
  const { translator } = state.slots;
  if (translator === null) return refuse("no_translator");
  const words = text.words;
  const read = await translator(ctx, {
    words,
    to,
    document: piece.document,
    project: project as Id<string> | null,
    account,
  });
  if (!read.ok) return read;
  const { text: said, from, model, version } = read.value;
  return accept({ machine: { model, version }, from, to, text: said, original: words, of: text.digest });
}
