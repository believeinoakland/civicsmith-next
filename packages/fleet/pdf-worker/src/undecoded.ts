// Which of a page's characters the engine did not decode. For a code whose character nothing states, the engine gives
// the code itself as a character: a glyph's number, read as text. Those are told by the engine's own account of each
// glyph it shows, taken out of the text, and counted.

/** A glyph the engine shows: its code in its font, and the text the engine gives for it. */
export interface ShownGlyph {
  readonly originalCharCode: number;
  readonly unicode: string;
}

/** A font as far as decoding goes: its name, and whether it is known which character a code stands for. */
export interface FontAccount {
  readonly name: string;
  decodes(code: number): boolean;
}

/** Glyphs shown together in one font; null for a font the engine could not open, whose glyphs it does not give. */
export interface ShownRun {
  readonly font: FontAccount | null;
  readonly glyphs: readonly ShownGlyph[];
}

/** What a page's text must lose. */
export interface Undecoded {
  /** The characters shown and not decoded; null when a font the engine could not open shows some, uncounted. */
  readonly count: number | null;
  /** `text`, shown in the font of that name, without the characters that were not decoded. */
  decodedIn(fontName: string, text: string): string;
}

const isBlank = (text: string): boolean => text.trim() === "";

/** Finds what of the glyphs a page shows was not decoded. Fonts of one name are taken together, since the engine joins
 *  their text. */
export function undecodedOf(runs: readonly ShownRun[]): Undecoded {
  const byName = new Map<string, { decoded: string[]; repeated: string[] }>();
  let isCounted = true;
  for (const { font, glyphs } of runs) {
    if (font === null) {
      isCounted = false;
      continue;
    }
    const shown = byName.get(font.name) ?? { decoded: [], repeated: [] };
    byName.set(font.name, shown);
    for (const { originalCharCode, unicode } of glyphs) {
      (font.decodes(originalCharCode) ? shown.decoded : shown.repeated).push(unicode);
    }
  }
  let count = 0;
  const leftOut = new Map<string, "all" | ReadonlySet<string>>();
  for (const [name, { decoded, repeated }] of byName) {
    count += repeated.length;
    const characters = new Set(repeated.filter((text) => !isBlank(text)));
    // Where the font also shows one of these characters for a code it does decode, the text cannot say which is which,
    // so none of what the font shows is kept as decoded.
    if (decoded.some((text) => Array.from(text).some((character) => characters.has(character)))) {
      count += decoded.filter((text) => !isBlank(text)).length;
      leftOut.set(name, "all");
    } else if (characters.size > 0) leftOut.set(name, characters);
  }
  return {
    count: isCounted ? count : null,
    decodedIn(fontName, text) {
      const left = leftOut.get(fontName);
      if (left === undefined) return text;
      if (left === "all") return "";
      return Array.from(text)
        .filter((character) => !left.has(character))
        .join("");
    },
  };
}
