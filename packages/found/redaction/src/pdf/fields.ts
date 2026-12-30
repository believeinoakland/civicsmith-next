// What a reader's program draws itself of an annotation: the value of a form's field, a list's choices, a button's
// caption, a note's words, where the file states no drawing of them or asks for all to be drawn anew. It takes the font
// that the annotation names, and in a copy that font may be cut down to the letters its pages still show. Were the letters
// of a value kept in it for that, the copy would tell which of them the font had, and so what the covered words had
// brought into it. So such words are given a font that every reader carries instead, wherever theirs was cut and doesn't
// show every letter of them by what is left: two originals that differ in the covered words alone are given the same.

import { decodeAs } from "../platform.ts";
import { unproven } from "../refusal.ts";
import type { LeftOuts } from "../words.ts";
import { carriedFont } from "./carried.ts";
import type { Walk } from "./content.ts";
import type { Left } from "./font-cut.ts";
import {
  copyOf,
  type Dict,
  dict,
  type Graph,
  isStream,
  list,
  name,
  nameOf,
  type Obj,
  type PdfValue,
  ref,
  refOf,
  text,
  textOf,
} from "./graph.ts";
import { isFontKept } from "./kept.ts";
import type { Names } from "./names.ts";
import { withFonts } from "./said.ts";
import { operations } from "./syntax.ts";

type Entries = Readonly<Record<string, PdfValue>>;

/** Every letter that a font with Windows' Latin encoding shows. */
const LATIN = new Set(
  Array.from({ length: 224 }, (_, i) => decodeAs(Uint8Array.of(i + 32), "windows-1252")).filter(
    (one) => !/\p{Cc}/u.test(one),
  ),
);
/** Fonts of signs, which show for a letter something else than it. */
const OF_SIGNS = /ding(?:bat)?s|symbol|pistd/i;
/** The one of them that every reader carries, by whose codes the signs of check boxes and radio buttons are written. */
const DINGBATS = /^(?:[A-Z]{6}\+)?(?:ITC)?zapfdingbats/i;

/** The fields above an annotation of one, which state for it what it doesn't state itself. */
function aboveOf(g: Graph, d: Entries): readonly Entries[] {
  const above: Entries[] = [];
  if (g.name(d.Subtype) === "Widget")
    for (let up = g.dict(d.Parent); up && above.length < 64 && g.name(up.Type) !== "Page"; up = g.dict(up.Parent))
      above.push(up);
  return above;
}
const fontsIn = (g: Graph, resources: PdfValue | undefined): Entries => g.dict(g.dict(resources)?.Font) ?? {};
/** The names by which a string that says how letters look calls fonts. */
function calledIn(look: Obj): ReadonlySet<string> {
  const called = new Set<string>();
  if (look !== null && typeof look === "object" && look.t === "str")
    for (const o of operations(look.raw)) if (o.op === "Tf") called.add(nameOf(o.args.at(-2)) ?? "");
  return called;
}
const among = (fonts: readonly Entries[], called: ReadonlySet<string>): PdfValue[] =>
  fonts.flatMap((one) => [...called].flatMap((key) => (Object.hasOwn(one, key) ? [one[key]!] : [])));

/** The fonts, by their objects, that a program may draw an annotation's words in. */
export function fontsNamed(g: Graph, d: Entries): readonly number[] {
  if (!/^(?:Widget|FreeText)$/.test(g.name(d.Subtype) ?? "")) return [];
  const all = [d, ...aboveOf(g, d), g.dict(g.dict(ref(g.root))?.AcroForm) ?? {}];
  const look = all.map(({ DA }) => g.get(DA)).find((v) => v !== null) ?? null;
  return among(
    all.map(({ DR }) => fontsIn(g, DR)),
    calledIn(look),
  ).flatMap((v) => refOf(v) ?? []);
}

/** What an annotation has drawn for it: each letter once, and whether it is a check box's sign, which its font alone has. */
interface Drawn {
  readonly letters: readonly string[];
  readonly isSign: boolean;
}

export class Fields {
  private readonly g: Graph;
  private readonly walk: Walk;
  private readonly cut: ReadonlyMap<number, Left | null>;
  private readonly gone: ReadonlySet<number>;
  private readonly names: Names;
  private readonly leftOut: LeftOuts;
  private readonly form: Entries | null;
  /** The form's fonts by their names, with those put there. */
  private readonly fonts: Dict;
  /** The fonts given in place of others, by the name every reader knows each by. */
  private readonly plain = new Map<string, number>();

  /** For the fonts that `cutFonts` cut or let go of; asked before the latter are taken out. */
  constructor(
    g: Graph,
    walk: Walk,
    fonts: { readonly cut: ReadonlyMap<number, Left | null>; readonly gone: ReadonlySet<number> },
    names: Names,
    leftOut: LeftOuts,
  ) {
    this.g = g;
    this.walk = walk;
    this.cut = fonts.cut;
    this.gone = fonts.gone;
    this.names = names;
    this.leftOut = leftOut;
    this.form = g.dict(g.dict(ref(g.root))?.AcroForm);
    this.fonts = copyOf(fontsIn(g, this.form?.DR));
  }

  /** A page's annotations, each that needs another font with one; null where none does. Those that are objects of their
   *  own are written there. `place` is one of the page's, for a refusal. */
  async fitted(annotations: readonly PdfValue[], place: number | null): Promise<readonly PdfValue[] | null> {
    let own: PdfValue[] | null = null;
    for (const [i, a] of annotations.entries()) {
      const d = this.g.dict(a);
      const now = d && (await this.withFont(d, place));
      if (!now) continue;
      const n = refOf(a);
      if (n !== null) this.g.objects.set(n, dict(now));
      else (own ??= [...annotations])[i] = dict(now);
    }
    return own;
  }

  /** Writes the form with the fonts that were put into it. */
  end(): void {
    const { g, form } = this;
    if (form === null || this.plain.size === 0) return;
    const now = dict(copyOf({ ...form, DR: this.withFonts(form.DR, this.fonts) }));
    const root = g.dict(ref(g.root))!;
    const n = refOf(root.AcroForm);
    if (n !== null) g.objects.set(n, now);
    else g.objects.set(g.root, dict(copyOf({ ...root, AcroForm: now })));
  }

  private withFonts(resources: PdfValue | undefined, fonts: Dict): PdfValue {
    return dict(copyOf({ ...this.g.dict(resources), Font: dict(fonts) }));
  }

  // The annotation with a font that shows what is drawn for it, or null where its own does, or nothing is.
  private async withFont(d: Entries, place: number | null): Promise<Dict | null> {
    const { g } = this;
    const above = aboveOf(g, d);
    const stated = (key: string): Obj => {
      for (const one of [d, ...above]) {
        const v = g.get(one[key]);
        if (v !== null) return v;
      }
      return null;
    };
    const drawn = await this.drawnFor(d, stated);
    const look = stated("DA") ?? g.get(this.form?.DA);
    if (!drawn || look === null || typeof look !== "object" || look.t !== "str") return null;
    const called = calledIn(look);

    // Programs differ in where they look a font up first. What a field has for its parts stays in no copy.
    const drawing = g.get(g.dict(d.AP)?.N);
    const kept = [fontsIn(g, d.DR), this.fonts, fontsIn(g, isStream(drawing) ? drawing.dict.Resources : undefined)];
    const lost = above.map((one) => fontsIn(g, one.DR));
    const known = new Set(among(kept, called).map(refOf));
    const old =
      among(lost, called).find((v) => g.dict(v) !== null && (refOf(v) === null || !known.has(refOf(v)))) ??
      among(kept, called).find((v) => this.isLacking(v, drawn)) ??
      null;
    if (old === null) return null;

    this.leftOut.add("fonts");
    const base = g.name(g.dict(old)!.BaseFont) ?? "";
    const isDingbats =
      drawn.isSign && DINGBATS.test(base) && drawn.letters.every((one) => one > " " && one <= "\u00fe");
    if (!isDingbats && (drawn.isSign || OF_SIGNS.test(base) || !drawn.letters.every((one) => LATIN.has(one)))) {
      // A word that a program would show wrong is worse than no copy, but for one that nobody sees.
      if (this.isSeen(d)) throw unproven("font_tells", place);
      return null;
    }
    const [to, font] = this.plainFor(old, kept, isDingbats);
    const own = this.g.dict(d.DR) !== null || this.form === null;
    if (this.form !== null) this.fonts[to] = font;
    return copyOf({
      ...d,
      DA: withFonts(look, (one) => (called.has(one) ? to : one)),
      ...(own ? { DR: this.withFonts(d.DR, copyOf({ ...fontsIn(g, d.DR), [to]: font })) } : {}),
    });
  }

  private isSeen(d: Entries): boolean {
    const [x0 = 0, y0 = 0, x1 = 0, y1 = 0] = this.g.numbers(d.Rect) ?? [];
    return ((this.g.number(d.F) ?? 0) & 2) === 0 && Math.abs(x1 - x0) >= 0.5 && Math.abs(y1 - y0) >= 0.5;
  }

  // What a program draws of an annotation by the font it names; null where that is nothing.
  private async drawnFor(d: Entries, stated: (key: string) => Obj): Promise<Drawn | null> {
    const { g } = this;
    const isDrawn = g.get(g.dict(d.AP)?.N) !== null;
    const kind = g.name(d.Subtype);
    const says: string[] = [];
    let isSign = false;
    if (kind === "FreeText" && !isDrawn) says.push(...(await this.textsOf(d.Contents)));
    else if (kind === "Widget" && (!isDrawn || g.get(this.form?.NeedAppearances) === true)) {
      const flags = g.number(stated("Ff")) ?? 0;
      switch (nameOf(stated("FT"))) {
        case "Tx":
          // A password shows none of its letters.
          if ((flags & 0x2000) === 0) says.push(...(await this.textsOf(stated("V"))));
          break;
        case "Ch":
          says.push(...(await this.textsOf(stated("V"))));
          // A choice is shown by the second of its two texts, where it has two.
          for (const x of g.array(stated("Opt")) ?? []) says.push(...(await this.textsOf(g.array(x)?.[1] ?? x)));
          break;
        case "Btn": {
          const looks = g.dict(d.MK);
          for (const k of ["CA", "RC", "AC"]) says.push(...(await this.textsOf(looks?.[k])));
          isSign = (flags & 0x10000) === 0;
        }
      }
    }
    const letters = new Set(says.flatMap((one) => [...one]).filter((one) => !/\p{Cc}/u.test(one)));
    return [...letters].some((one) => one.trim() !== "") ? { letters: [...letters], isSign } : null;
  }

  // The texts that a value is: one, or a list of them.
  private async textsOf(v: Obj | undefined): Promise<string[]> {
    const { g } = this;
    const said: string[] = [];
    for (const x of g.array(v) ?? [v]) {
      const o = g.get(x);
      const plain = isStream(o) ? await g.plain(o) : null;
      said.push(textOf(plain ? text(plain) : o) ?? "");
    }
    return said;
  }

  // Whether the copy has a font otherwise than the original, and not every one of these letters in it.
  private isLacking(v: PdfValue, { letters, isSign }: Drawn): boolean {
    const [n, d] = [refOf(v), this.g.dict(v)];
    if (!d) return false;
    const isGone = (n !== null && this.gone.has(n)) || !isFontKept(this.g, this.walk, n, d);
    if (!isGone && (n === null || !this.cut.has(n))) return false;
    const left = isGone ? null : this.cut.get(n!);
    if (!left) return true;
    const isOfSigns = isSign || OF_SIGNS.test(this.g.name(d.BaseFont) ?? "");
    return !letters.every((one) => left.letters.has(one) || (isOfSigns && left.codes.has(one.codePointAt(0)!)));
  }

  // The font for what `old` showed, as near to it as those that every reader carries are, and a name that none of `within`
  // has for another. The name is counted up and too short to repeat a passage, so it is the same whatever was covered.
  private plainFor(old: PdfValue, within: readonly Entries[], isDingbats: boolean): readonly [string, PdfValue] {
    const { g } = this;
    const d = g.dict(old)!;
    const base = g.name(d.BaseFont) ?? "";
    const inner = g.dict(g.array(d.DescendantFonts)?.[0]) ?? d;
    const flags = g.number(g.dict(inner.FontDescriptor)?.Flags) ?? 0;
    const bold = /bold/i.test(base) ? "Bold" : "";
    // Its flag for letters all of a width isn't asked: some programs tell that by the letters used.
    const nearest = (): string =>
      carriedFont(base) ??
      (/courier|mono|typewriter/i.test(base)
        ? "Courier"
        : flags & 2
          ? `Times-${bold || "Roman"}`
          : `Helvetica${bold && "-Bold"}`);
    const by = isDingbats ? "ZapfDingbats" : nearest();
    let n = this.plain.get(by);
    if (n === undefined) {
      const said = {
        Type: "Font",
        Subtype: "Type1",
        BaseFont: by,
        ...(isDingbats ? {} : { Encoding: "WinAnsiEncoding" }),
      };
      n = g.add(dict(copyOf(Object.fromEntries(Object.entries(said).map(([k, one]) => [k, name(one)])))));
      this.plain.set(by, n);
    }
    let i = 1;
    while (
      this.names.tells(`Fn${i}`) ||
      within.some((fonts) => Object.hasOwn(fonts, `Fn${i}`) && refOf(fonts[`Fn${i}`]) !== n)
    )
      i++;
    return [`Fn${i}`, ref(n)];
  }
}

/** Gives every annotation of the pages whose words a program draws a font that shows them. */
export async function fitFields(
  g: Graph,
  fields: Fields,
  rest: () => Promise<void>,
  {
    annotationsOf,
    setAnnotations,
    placeOn,
  }: {
    readonly annotationsOf: (page: number) => readonly PdfValue[];
    readonly setAnnotations: (page: number, annotations: PdfValue) => void;
    /** One of the places on the page of this index. */
    readonly placeOn: (index: number) => number | null;
  },
): Promise<void> {
  for (const [i, page] of g.pages.entries()) {
    await rest();
    const own = await fields.fitted(annotationsOf(page), placeOn(i));
    if (own) setAnnotations(page, list(own));
  }
  fields.end();
}
