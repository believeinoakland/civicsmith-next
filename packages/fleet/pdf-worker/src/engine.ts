// The PDF engine (pdf.js, as `unpdf` builds it for Workers), and the only file that names it. It opens a document and
// gives one page's text at a time; what it holds for the document is let go when the caller is done.

import { getResolvedPDFJS } from "unpdf";
import type { PageText } from "../contract.ts";
import { LinePlaces } from "./line-places.ts";
import { type FontAccount, type ShownGlyph, type ShownRun, undecodedOf } from "./undecoded.ts";

/** What the engine read of a page: its text, a line feed between one line and the next, without the characters it could
 *  not decode; where each of the lines stands, null when it cannot tell of all; and how many those characters are, null
 *  when it cannot tell. */
export interface EngineText {
  readonly text: string;
  readonly lines: PageText["lines"] | null;
  readonly undetermined: number | null;
}

/** A document the engine has open. */
export interface OpenDocument {
  /** The pages the engine can be asked for. */
  readonly pageCount: number;
  /** The text of the page at `page` from zero. Rejects when it cannot be read. */
  pageText(page: number): Promise<EngineText>;
}

/** Why the engine did not open a document. */
export type OpenRefusal = "password-required" | "document-unreadable";

type Engine = Awaited<ReturnType<typeof getResolvedPDFJS>>;
type EngineDocument = Awaited<ReturnType<Engine["getDocument"]>["promise"]>;
type EnginePage = Awaited<ReturnType<EngineDocument["getPage"]>>;

/** What the engine keeps of a font it sent with a page's operators, as far as this file reads it. */
interface EngineFont {
  readonly name: string;
  /** The character of each code; without `_map`, a font for which the engine repeats every code as a character. */
  readonly toUnicode?: { readonly _map?: readonly (string | undefined)[] };
  clearData(): void;
}

/** The account of the font the engine holds under `id`, or null for one it could not open. */
async function fontAccount(page: EnginePage, id: string): Promise<FontAccount | null> {
  // The engine keeps no font under the id it gives one the file does not hold.
  if (id === "g_font_error") return null;
  const font = await new Promise<EngineFont | string>((resolve) => {
    page.commonObjs.get(id, resolve);
  });
  // In place of a font it failed to read, the engine keeps the reason as text.
  if (typeof font === "string") return null;
  // The outlines, which only drawing needs.
  font.clearData();
  const characters = font.toUnicode?._map ?? [];
  return { name: font.name, decodes: (code) => Boolean(characters[code]) };
}

/** The glyphs the page shows, in runs of one font, and the fonts by id. */
async function shownOn(page: EnginePage, { OPS }: Engine) {
  const { fnArray, argsArray } = await page.getOperatorList({ annotationMode: 0 });
  const fonts = new Map<string, FontAccount | null>();
  const runs: ShownRun[] = [];
  const saved: (FontAccount | null)[] = [];
  let font: FontAccount | null = null;
  const select = async (id: string): Promise<void> => {
    if (!fonts.has(id)) fonts.set(id, await fontAccount(page, id));
    font = fonts.get(id) ?? null;
  };
  for (let i = 0; i < fnArray.length; i++) {
    const args = argsArray[i];
    switch (fnArray[i]) {
      case OPS.setFont:
        await select(args[0]);
        break;
      case OPS.setGState:
        for (const [key, value] of args[0]) if (key === "Font") await select(value[0]);
        break;
      case OPS.save:
      case OPS.paintFormXObjectBegin:
        saved.push(font);
        break;
      case OPS.restore:
      case OPS.paintFormXObjectEnd:
        if (saved.length > 0) font = saved.pop() ?? null;
        break;
      case OPS.showText:
        runs.push({ font, glyphs: args[0].filter((glyph: ShownGlyph | number) => typeof glyph !== "number") });
        break;
    }
  }
  return { runs, fonts };
}

async function readPage(page: EnginePage, engine: Engine): Promise<EngineText> {
  const { runs, fonts } = await shownOn(page, engine);
  const undecoded = undecodedOf(runs);
  // The engine is asked not to normalize, which could turn one character into several before any is left out.
  const content = await page.getTextContent({ disableNormalization: true });
  const places = new LinePlaces();
  let given = "";
  for (const item of content.items) {
    if (!("str" in item)) continue;
    const shown = undecoded.decodedIn(fonts.get(item.fontName)?.name ?? "", item.str);
    places.stretch(shown, item.transform, item.width, content.styles[item.fontName]?.vertical === true);
    given += shown;
    if (!item.hasEOL) continue;
    given += "\n";
    places.ended();
  }
  const text = engine.normalizeUnicode(given);
  return { text, lines: places.of(text), undetermined: undecoded.count };
}

/** Opens `bytes`, gives the document to `use`, and releases it once `use` settles. The engine takes the bytes over:
 *  they cannot be read afterwards. */
export async function withDocument<T>(
  bytes: Uint8Array,
  use: (document: OpenDocument) => Promise<T>,
): Promise<T | OpenRefusal> {
  const engine = await getResolvedPDFJS();
  const task = engine.getDocument({
    data: bytes,
    useSystemFonts: true,
    disableFontFace: false,
    // Each font's own account of its codes.
    fontExtraProperties: true,
    // No image is decoded: only text is read.
    maxImageSize: 0,
    // The engine's warnings can quote the document, and a log holds no captured content, so only its errors are logged.
    // canon:p762cz — Logs carry codes, keys, ids and measured numbers only
    verbosity: 0,
  });
  try {
    let document: EngineDocument;
    try {
      document = await task.promise;
    } catch (error) {
      return error instanceof Error && error.name === "PasswordException" ? "password-required" : "document-unreadable";
    }
    return await use({
      pageCount: document.numPages,
      async pageText(index) {
        const page = await document.getPage(index + 1);
        try {
          return await readPage(page, engine);
        } finally {
          page.cleanup();
        }
      },
    });
  } finally {
    await task.destroy();
  }
}
