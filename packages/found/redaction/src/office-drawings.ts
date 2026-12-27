// Which pictures of an office package may be forms of one another. A file keeps a picture in several: a drawing beside
// the points made of it, a preview of an object, what an older program is shown. The ways it may say so are not listed
// here, since one that is on no list would pass. What is listed is what holds things that are all shown, one beside
// another: a text, a table, a slide, a sheet (`APART`). The outermost thing in one of these is one drawing, whatever it
// is, and all the pictures it names, however and through whatever parts, are taken for forms of each other.

import { isLeftOut, relationships, targetOf } from "./office-parts.ts";
import type { OfficeFormat, Parts } from "./package.ts";
import { unproven, unreadable } from "./refusal.ts";
import { type Element, expand, type Markup, textOf } from "./xml.ts";

/** A part that is a picture, a drawing of lines among them, by its name. */
export const PICTURE_OR_DRAWING = /\.(?:png|jpe?g|jpe|jfif|gif|emf|wmf|tiff?|bmp|webp|ico|wdp|heic|svg)$/i;

/** What an OpenDocument file keeps to be shown in the place of an object. */
const REPLACEMENT = /(?:^|\/)ObjectReplacements\//;

const named = (names: string): ReadonlySet<string> => new Set(names.split(" "));
/** What holds things that are all shown, one beside another, by the names of the formats' own spaces. Any other thing is
 *  taken for one drawing with all that stands in it. */
const APART: readonly (readonly [RegExp, ReadonlySet<string>])[] = [
  [
    /^http:\/\/(?:schemas\.openxmlformats\.org\/wordprocessingml\/2006|purl\.oclc\.org\/ooxml\/wordprocessingml)\/main$/,
    named(
      "document body p r tbl tr tc hdr ftr footnotes footnote endnotes endnote comments comment glossaryDocument " +
        "docParts docPart docPartBody sdt sdtContent hyperlink ins del moveFrom moveTo smartTag customXml fldSimple dir " +
        "bdo numbering",
    ),
  ],
  [
    /^http:\/\/(?:schemas\.openxmlformats\.org\/presentationml\/2006|purl\.oclc\.org\/ooxml\/presentationml)\/main$/,
    named("sld sldLayout sldMaster notes notesMaster handoutMaster cSld spTree"),
  ],
  [
    /^http:\/\/(?:schemas\.openxmlformats\.org\/spreadsheetml\/2006|purl\.oclc\.org\/ooxml\/spreadsheetml)\/main$/,
    named("worksheet chartsheet dialogsheet"),
  ],
  [
    /^http:\/\/(?:schemas\.openxmlformats\.org\/drawingml\/2006|purl\.oclc\.org\/ooxml\/drawingml)\/spreadsheetDrawing$/,
    named("wsDr"),
  ],
  // The pictures that stand in cells, as Excel and WPS keep them.
  [/^http:\/\/schemas\.microsoft\.com\/office\/spreadsheetml\/\d+\/richvaluerel$/, named("richValueRels")],
  [/^http:\/\/schemas\.microsoft\.com\/office\/spreadsheetml\/\d+\/richdatawebimage$/, named("webImagesSrd")],
  [/^http:\/\/www\.wps\.cn\/officeDocument\/\d+\/etCustomData$/, named("cellImages")],
  [
    /^urn:oasis:names:tc:opendocument:xmlns:(?:office|text|table|drawing|presentation|style):1\.0$/,
    named(
      "document-content document-styles body text presentation spreadsheet drawing page p h span a section list " +
        "list-item list-header table table-row table-cell covered-table-cell table-rows table-header-rows " +
        "table-row-group shapes notes note note-body header footer header-left footer-left header-first footer-first " +
        "tracked-changes changed-region deletion insertion styles automatic-styles master-styles master-page",
    ),
  ],
];

/** Where a part's markup names another part, or a folder of an OpenDocument file that is a document of its own: by
 *  which of its elements, in which of its drawings. */
interface Use {
  readonly source: string;
  readonly by: number;
  readonly unit: number;
  readonly part: string;
}

/** A shape of an older drawing: the numbers it and those in it have, its pictures, and whether it says itself what it is
 *  (a note's, a header's), which is no object's. */
interface Shape {
  readonly numbers: string[];
  readonly pictures: Set<string>;
  isSaid: boolean;
}

/** An object or a control, by its local name. */
const OBJECT = /^(?:object|oleObj|oleObject|control)$/;
const numberOf = (id: string): string | undefined => /_s(\d+)$/.exec(id)?.[1];

/** What one weighs in memory, in bytes about. */
const USE_WEIGHT = 250;

/** What a part is: one whose things stand apart, a drawing of lines, a theme, whose pictures are grounds of its own that
 *  whatever rests on it may show, or any other, which is of whatever names it. */
type Kind = "apart" | "lines" | "theme" | "within";

/** How often parts of a markup may be gone through again, where alternatives stand in one another. */
const STEPS_MOST = 5_000_000;

/** What is black in the copy, and what nothing shown names, which it leaves out. */
export interface Blackened {
  readonly black: ReadonlySet<string>;
  readonly strays: ReadonlySet<string>;
}

/** The drawings of a package, by what they name. */
export class Drawings {
  private readonly parts: Parts;
  private readonly format: OfficeFormat;
  private readonly kinds = new Map<string, Kind>();
  /** The uses in each part, in their elements' order; and those of each part that is named. */
  private readonly inPart = new Map<string, Use[]>();
  private readonly ofPart = new Map<string, Use[]>();
  /** What the drawings of a part name by the name of a style, which names the picture: none of it is a form that a
   *  program shows in the place of another, so it is held by itself. */
  private readonly byStyle = new Map<string, Use[]>();
  /** The older drawings, in VML, that a slide or sheet has beside its own. */
  private readonly older = new Set<string>();
  /** Whether a relationship leads to a part that the package is not found to have. */
  private isLost = false;
  /** The parts each has a relationship to, and those that have one to it. */
  private readonly leads = new Map<string, Set<string>>();
  private readonly ledFrom = new Map<string, Set<string>>();
  /** The markups that stand in each folder of an OpenDocument file. */
  private readonly folders = new Map<string, string[]>();
  private steps = 0;

  private constructor(format: OfficeFormat, parts: Parts) {
    this.format = format;
    this.parts = parts;
  }

  /** Those of a package, or null where it has no picture and none is `marked`. */
  static async of(format: OfficeFormat, parts: Parts, marked: boolean): Promise<Drawings | null> {
    if (!marked && !parts.names().some((name) => PICTURE_OR_DRAWING.test(name) || REPLACEMENT.test(name))) return null;
    const out = new Drawings(format, parts);
    await out.gather();
    return out;
  }

  // A part of another name that is no markup is none: a copy never carries it, or is refused for it (`dropParts`). Nor
  // is an empty one, which shows nothing.
  private isPicture(part: string): boolean {
    return (
      this.kinds.get(part) === "lines" ||
      (!this.kinds.has(part) && this.parts.size(part) > 0 && (PICTURE_OR_DRAWING.test(part) || REPLACEMENT.test(part)))
    );
  }

  private async gather(): Promise<void> {
    const { parts } = this;
    const odf = this.format.startsWith("od");
    const markups = parts.names().filter((name) => parts.isMarkup(name) && !isListing(name));
    // A part is found by its name in letters of either case, as programs do.
    const byLetters = new Map<string, string>();
    const lasts = new Set<string>();
    for (const name of parts.names()) {
      byLetters.set(name.toLowerCase(), name);
      lasts.add(lastOf(name));
    }
    if (odf)
      for (const name of markups) {
        const folder = name.slice(0, name.lastIndexOf("/") + 1);
        if (folder === "") continue;
        addTo(this.folders, folder, name);
        lasts.add(lastOf(folder.slice(0, -1)));
      }
    const partOf = (name: string): string | undefined => {
      for (const one of [name, unescaped(name)]) {
        const found = parts.has(one) ? one : (byLetters.get(one.toLowerCase()) ?? null);
        if (found !== null) return found;
        if (this.folders.has(`${one}/`)) return `${one}/`;
      }
      return undefined;
    };
    // A number that a part gives twice is of both: which one a program takes is not known.
    const ids = new Map<string, Map<string, Set<string>>>();
    for await (const r of relationships(parts)) {
      if (r.external) continue;
      const to = partOf(targetOf(r.source, r.target));
      if (to === undefined) {
        if (r.id !== null && !r.target.startsWith("#")) this.isLost = true;
        continue;
      }
      parts.room.take(USE_WEIGHT + 2 * ((r.id?.length ?? 0) + to.length));
      add(this.leads, r.source, to);
      add(this.ledFrom, to, r.source);
      if (r.id === null) continue;
      const own = ids.get(r.source) ?? new Map<string, Set<string>>();
      add(own, r.id, to);
      ids.set(r.source, own);
    }
    const kindIn = (m: Markup, isApart: (e: Element) => boolean): Kind => {
      const root = m.elements.at(0)!;
      return isApart(root)
        ? "apart"
        : root.local === "svg"
          ? "lines"
          : /^theme(?:Override)?$/.test(root.local)
            ? "theme"
            : "within";
    };
    for (const name of markups)
      await parts.read(name, (m) => {
        const isApart = apartIn(m);
        const kind = kindIn(m, isApart);
        if (isOlder(m.elements.at(0)!)) this.older.add(name);
        this.kinds.set(name, PICTURE_OR_DRAWING.test(name) ? "lines" : kind);
        const own = ids.get(name);
        // What a part within another says may be numbered as that one numbers it.
        const around =
          kind === "within" ? [...(this.ledFrom.get(name) ?? [])].flatMap((one) => ids.get(one) ?? []) : [];
        const byPath = (odf && !name.endsWith(".rdf")) || kind === "lines";
        let longest = 0;
        for (const some of own ? [own, ...around] : around)
          for (const id of some.keys()) longest = Math.max(longest, id.length);
        if (longest === 0 && !byPath) return;
        const uses: { readonly by: number; readonly part: string }[] = [];
        const take = (by: number, part: string): void => {
          parts.room.take(USE_WEIGHT);
          uses.push({ by, part });
        };
        m.eachAttribute((by, attribute, from, to) => {
          if (attribute.startsWith("xmlns")) return;
          if (byPath) {
            const isPath = /(?:^|:)href$/.test(attribute);
            const slash = m.source.lastIndexOf("/", to - 1);
            if (!isPath && slash < from) return;
            const says = expand(m.source.slice(from, to));
            const paths = [says, says.replace(/[?#].*$/s, "")].map((one) => one.replace(/\/+$/, ""));
            const found = new Set<string>();
            for (const path of paths) {
              if (!lasts.has(lastOf(path))) continue;
              for (const source of [name, ""]) {
                const part = partOf(targetOf(source, path));
                if (part !== undefined) found.add(part);
              }
            }
            for (const part of found) take(by, part);
            return;
          }
          if (to - from > longest && !m.source.slice(from, Math.min(to, from + 10 * longest)).includes("&")) return;
          const id = expand(m.source.slice(from, to));
          // Where a link leads is no part of the drawing it is on.
          const others = attribute.includes(":") ? [] : around.flatMap((one) => [...(one.get(id) ?? [])]);
          const named = new Set([...(own?.get(id) ?? []), ...others]);
          if (!named.size || /^hlink/.test(m.elements.at(by)!.local)) return;
          for (const one of named) take(by, one);
        });
        const unitOf = unitsIn(m, isApart, new Set(uses.map(({ by }) => by)));
        for (const { by, part } of uses) {
          const use = { source: name, by, unit: unitOf(m.elements.at(by)!), part };
          addTo(this.inPart, name, use);
          addTo(this.ofPart, part, use);
        }
      });
    if (odf) await this.gatherStyled(markups);
    else for (const name of this.leads.keys()) await this.gatherShapes(name);
  }

  // An object or a control names what an older program draws of it by a shape's number, not by a part: the shape stands
  // in an older drawing that the slide or sheet (`source`) has a relationship to. One that isn't shown to have a shape of
  // its own is taken to name every shape that nothing explains, so that none passes for a thing apart unshown.
  private async gatherShapes(source: string): Promise<void> {
    const olders = [...(this.leads.get(source) ?? [])].filter((one) => this.older.has(one));
    if (!olders.some((one) => this.inPart.has(one))) return;
    const shapes: Shape[] = [];
    const byNumber = new Map<string, Shape[]>();
    const byName = new Map<string, Shape[]>();
    const headers = new Set<string>();
    await this.parts.read(source, (m) => {
      for (const older of olders) {
        const uses = (this.ofPart.get(older) ?? []).filter((u) => u.source === source);
        if (uses.length && uses.every((u) => m.elements.at(u.by)!.local === "legacyDrawingHF")) headers.add(older);
      }
    });
    for (const older of olders)
      await this.parts.read(older, (m) => {
        this.step(m.elements.length);
        const unitOf = unitsIn(m, apartIn(m), new Set());
        const own = new Map<number, Shape>();
        const shapeOf = (unit: number): Shape => {
          let shape = own.get(unit);
          if (!shape) {
            this.parts.room.take(USE_WEIGHT);
            shape = { numbers: [], pictures: new Set(), isSaid: headers.has(older) };
            own.set(unit, shape);
            shapes.push(shape);
          }
          return shape;
        };
        for (const { unit, part } of this.inPart.get(older) ?? [])
          if (this.isPicture(part)) shapeOf(unit).pictures.add(part);
        for (const e of m.elements) {
          const ids: string[] = [];
          for (const { name, from, to } of e.attrs) {
            if (name === "id" || /:spid$/.test(name)) ids.push(expand(m.source.slice(from, to)));
            // A note says that it is one.
            if (name === "ObjectType" && m.source.slice(from, to) === "Note" && e.parent?.index === unitOf(e))
              shapeOf(unitOf(e)).isSaid = true;
          }
          const unit = ids.length ? unitOf(e) : -1;
          if (unit < 0) continue;
          const shape = shapeOf(unit);
          const number = ids.map(numberOf).find((one) => one !== undefined) ?? ids[0]!;
          this.parts.room.take(USE_WEIGHT + 2 * number.length);
          shape.numbers.push(number);
          addTo(byNumber, number, shape);
          for (const id of ids) addTo(byName, id, shape);
        }
      });
    // What names a shape, by its whole name in any attribute or by its number in one for that; and each object or
    // control, one written for several programs being one.
    const named = new Map<string, { readonly by: number; readonly shape: Shape }[]>();
    const things = new Map<string, { name: string; at: number[]; numbers: Set<string>; isObject: boolean }>();
    const isOwn = (name: string): boolean => ![...(this.leads.get(name) ?? [])].some((one) => this.older.has(one));
    const around = [source, ...[...(this.leads.get(source) ?? [])].filter((one) => !this.older.has(one) && isOwn(one))];
    for (const name of around)
      await this.parts.read(name, (m) => {
        this.step(m.elements.length);
        const says = new Map<number, string>();
        m.eachAttribute((by, attribute, from, to) => {
          const id = expand(m.source.slice(from, to));
          const isNumber = /^(?:.*:)?(?:spid|shapeid)$/i.test(attribute);
          const number = numberOf(id) ?? id;
          if (isNumber) says.set(by, number);
          for (const shape of (isNumber ? byNumber.get(number) : byName.get(id)) ?? []) {
            this.parts.room.take(USE_WEIGHT);
            if (shape.pictures.size) addTo(named, name, { by, shape });
          }
        });
        const objects = m.names.some((one) => OBJECT.test(one.slice(one.indexOf(":") + 1)));
        const all = objects ? m.elements.filter((e) => OBJECT.test(e.local)).map((e) => e.index) : [];
        for (const by of new Set([...all, ...says.keys()])) {
          const e = m.elements.at(by)!;
          const isObject = OBJECT.test(e.local);
          let either = isObject ? e.parent : null;
          for (; either && either.local !== "AlternateContent"; either = either.parent) this.step(1);
          const id = e.attrs.find((one) => one.name.endsWith(":id"));
          const own = id ? `r ${expand(m.source.slice(id.from, id.to))}` : `s ${says.get(by) ?? by}`;
          const key = either ? `${either.index} ${own} ${name}` : `at ${by} ${name}`;
          this.parts.room.take(USE_WEIGHT + 2 * key.length);
          const thing = things.get(key) ?? { name, at: [], numbers: new Set(), isObject };
          things.set(key, thing);
          thing.at.push(by);
          if (says.has(by)) thing.numbers.add(says.get(by)!);
        }
      });
    // A number shows whose a shape is where one shape has it and one object says it.
    const saidBy = new Map<string, number>();
    for (const { numbers, isObject } of things.values())
      for (const one of isObject ? numbers : []) saidBy.set(one, (saidBy.get(one) ?? 0) + 1);
    const isShown = (one: string): boolean => byNumber.get(one)?.length === 1 && (saidBy.get(one) ?? 0) <= 1;
    const isExplained = ({ isSaid, numbers }: Shape): boolean =>
      isSaid || (numbers.length > 0 && numbers.every((one) => isShown(one) && saidBy.has(one)));
    const loose = shapes.filter((one) => one.pictures.size > 0 && !isExplained(one));
    for (const { name, at, numbers } of things.values()) {
      if (numbers.size && [...numbers].every(isShown)) continue;
      this.step(at.length * loose.length);
      this.parts.room.take(USE_WEIGHT * at.length * loose.length);
      for (const by of at) for (const shape of loose) if (shape.pictures.size) addTo(named, name, { by, shape });
    }
    for (const [name, own] of named)
      await this.parts.read(name, (m) => {
        const unitOf = unitsIn(m, apartIn(m), new Set(own.map(({ by }) => by)));
        const uses = own.flatMap(({ by, shape }) =>
          [...shape.pictures].map((part) => ({ source: name, by, unit: unitOf(m.elements.at(by)!), part })),
        );
        this.parts.room.take(USE_WEIGHT * uses.length);
        for (const use of uses) addTo(this.ofPart, use.part, use);
        this.inPart.set(
          name,
          [...(this.inPart.get(name) ?? []), ...uses].sort((a, b) => a.by - b.by),
        );
      });
  }

  // An OpenDocument drawing names a picture that fills it, or lies behind it, by its style: the style's name, which may
  // name another, which names the picture. What lies behind a text, a table or a page is of no drawing.
  private async gatherStyled(markups: readonly string[]): Promise<void> {
    // The pictures each style leads to, by the folder of its document and by its name.
    const styles = new Map<string, Map<string, Set<string>>>();
    const isStyle = (e: Element): boolean => /^(?:automatic-)?styles$/.test(e.parent?.local ?? "");
    let isMore = true;
    const leads = (m: Markup, name: string, e: Element, to: Iterable<string>): void => {
      for (const { name: attribute, from, to: end } of e.attrs) {
        if (!attribute.endsWith(":name")) continue;
        const own = styles.get(folderOf(name)) ?? new Map<string, Set<string>>();
        styles.set(folderOf(name), own);
        const says = expand(m.source.slice(from, end));
        for (const part of to) {
          if (own.get(says)?.has(part)) continue;
          this.parts.room.take(USE_WEIGHT + 2 * says.length);
          add(own, says, part);
          isMore = true;
        }
      }
    };
    for (const name of markups)
      if (this.inPart.has(name))
        await this.parts.read(name, (m) => {
          for (const { unit, part } of this.inPart.get(name)!) {
            const e = m.elements.at(unit);
            if (e && this.isPicture(part) && isStyle(e)) leads(m, name, e, [part]);
          }
        });
    // Tells of each attribute that is the name of such a style, and the pictures that leads to.
    const eachNamed = (m: Markup, name: string, tell: (by: number, to: ReadonlySet<string>) => void): void => {
      const own = styles.get(folderOf(name));
      if (!own) return;
      this.step(m.elements.length);
      let longest = 0;
      for (const says of own.keys()) longest = Math.max(longest, says.length);
      m.eachAttribute((by, _, from, to) => {
        if (to - from > 10 * longest) return;
        const found = own.get(expand(m.source.slice(from, to)));
        if (found) tell(by, found);
      });
    };
    while (styles.size && isMore) {
      isMore = false;
      for (const name of markups)
        await this.parts.read(name, (m) =>
          eachNamed(m, name, (by, to) => {
            let e: Element | null = m.elements.at(by)!;
            for (; e && !isStyle(e); e = e.parent) this.step(1);
            if (e) leads(m, name, e, [...to]);
          }),
        );
    }
    for (const name of styles.size ? markups : [])
      await this.parts.read(name, (m) => {
        const unitOf = unitsIn(m, apartIn(m), new Set((this.inPart.get(name) ?? []).map(({ by }) => by)));
        eachNamed(m, name, (by, to) => {
          const unit = unitOf(m.elements.at(by)!);
          if (unit < 0) return;
          for (const part of to) {
            this.parts.room.take(USE_WEIGHT);
            const use = { source: name, by, unit, part };
            addTo(this.byStyle, name, use);
            addTo(this.ofPart, part, use);
          }
        });
      });
  }

  // ---- what is bound to a marked picture ----

  /** What goes black with the pictures of these names, each by the place that marked it, and with those that show words
   *  removed (`besideWords`). Those of one hash in `hashes` are one picture. Refuses the copy where another form of a
   *  marked one is no picture, or where nothing is found to name a marked one but something is named that is not found. */
  async blacken(
    marked: ReadonlyMap<string, number>,
    beside: ReadonlySet<string>,
    hashes: ReadonlyMap<string, string>,
  ): Promise<Blackened> {
    const alike = new Map<string, string[]>();
    for (const [name, hash] of hashes) addTo(alike, hash, name);
    const likeOf = (name: string): readonly string[] => alike.get(hashes.get(name) ?? "") ?? [];
    for (const [name, index] of this.isLost ? marked : [])
      if (![name, ...likeOf(name)].some((one) => this.ofPart.has(one))) throw unproven("picture_unread", index);
    const black = new Set<string>();
    const seen = new Set<string>();
    for (const [name, index] of [...marked, ...[...beside].map((one) => [one, null] as const)]) {
      const own = this.boundTo(name, likeOf, black, seen);
      if (index === null) await this.judge(own, new Set(), index);
      else await this.judge(own, marked, index);
    }
    const strays = new Set<string>();
    if (marked.size) {
      const shown = this.reached();
      for (const name of this.parts.names())
        if (
          (PICTURE_OR_DRAWING.test(name) || this.kinds.get(name) === "lines") &&
          !shown.has(name) &&
          !marked.has(name)
        )
          strays.add(name);
    }
    for (const name of strays) black.delete(name);
    return { black, strays };
  }

  // Every picture that a drawing names together with this one, or with one so bound: added to `black`, and what was
  // gone through to `seen`. Answers what is new.
  private boundTo(first: string, likeOf: (name: string) => readonly string[], black: Set<string>, seen: Set<string>) {
    const units = new Map<string, Set<number>>();
    const wholes = new Set<string>();
    const pictures: string[] = [];
    const queue: (() => void)[] = [];
    const once = (key: string, go: () => void): void => {
      if (seen.has(key)) return;
      this.parts.room.take(100 + 2 * key.length);
      seen.add(key);
      queue.push(go);
    };
    const usesOf = (part: string): readonly Use[] => this.ofPart.get(part) ?? [];
    const picture = (name: string): void =>
      once(`p ${name}`, () => {
        black.add(name);
        pictures.push(name);
        for (const one of likeOf(name)) picture(one);
        for (const u of usesOf(name)) unit(u);
        if (this.kinds.has(name)) for (const u of this.inPart.get(name) ?? []) unit(u);
      });
    const unit = ({ source, unit: own }: Use): void =>
      once(`u ${own} ${source}`, () => {
        add(units, source, own);
        for (const u of this.within(source, own)) {
          if (this.isPicture(u.part)) picture(u.part);
          // A drawing names a document with its pictures; a list of slides or sheets names nothing else.
          else if (this.kinds.get(u.part) !== "apart" || this.within(source, own).some((x) => this.isPicture(x.part)))
            whole(u.part);
        }
        around(source);
      });
    // What a part belongs to: of one within another, whatever names that; of a document in a folder, what shows it.
    const around = (name: string): void =>
      once(`a ${name}`, () => {
        const kind = this.kinds.get(name);
        if (kind === "lines") picture(name);
        else if (kind === "within") whole(name);
        else if (kind === "apart") {
          for (const u of usesOf(folderOf(name))) unit(u);
          for (const u of usesOf(name)) if (this.within(u.source, u.unit).some((x) => this.isPicture(x.part))) unit(u);
        }
      });
    const whole = (name: string): void =>
      once(`w ${name}`, () => {
        wholes.add(name);
        for (const one of this.folders.get(name) ?? []) whole(one);
        if (!name.endsWith("/") && !this.carries(name, new Set())) return;
        for (const those of [this.inPart, this.byStyle]) for (const u of those.get(name) ?? []) unit(u);
        for (const u of usesOf(name)) unit(u);
      });
    picture(first);
    for (let go = queue.pop(); go; go = queue.pop()) go();
    return { units, wholes, pictures };
  }

  private within(source: string, unit: number): readonly Use[] {
    this.byUnit ??= new Map();
    let units = this.byUnit.get(source);
    if (!units) {
      units = new Map();
      for (const those of [this.inPart, this.byStyle]) for (const u of those.get(source) ?? []) addTo(units, u.unit, u);
      this.byUnit.set(source, units);
    }
    return units.get(unit) ?? [];
  }
  private byUnit: Map<string, Map<number, Use[]>> | null = null;

  // Whether a part names a picture, or one within it does.
  private carries(name: string, passed: Set<string>): boolean {
    const known = this.carry.get(name);
    if (known !== undefined) return known;
    const queue = [name];
    let found = false;
    for (let one = queue.pop(); one !== undefined && !found; one = queue.pop()) {
      if (passed.has(one)) continue;
      passed.add(one);
      this.step(1);
      for (const u of this.inPart.get(one) ?? []) {
        if (this.isPicture(u.part)) found = true;
        else if (this.kinds.get(u.part) !== "apart") queue.push(u.part, ...(this.folders.get(u.part) ?? []));
      }
      for (const next of this.leads.get(one) ?? []) if (this.kinds.get(next) === "within") queue.push(next);
    }
    this.carry.set(name, found);
    return found;
  }
  private readonly carry = new Map<string, boolean>();

  // The pictures that something shown names.
  private reached(): ReadonlySet<string> {
    const out = new Set<string>();
    const queue = this.format.startsWith("od") ? [...this.kinds.keys()].filter((name) => !name.includes("/")) : [""];
    const passed = new Set<string>();
    for (let name = queue.pop(); name !== undefined; name = queue.pop()) {
      if (passed.has(name)) continue;
      passed.add(name);
      for (const u of this.inPart.get(name) ?? []) {
        if (this.isPicture(u.part)) out.add(u.part);
        queue.push(u.part);
      }
      // A relationship by itself shows no picture, and no drawing but an older one, whose shapes stand apart.
      for (const one of this.leads.get(name) ?? []) {
        const isDrawn = this.kinds.get(one) === "within" && name !== "";
        if (!this.isPicture(one) && !isDrawn) queue.push(one);
      }
      queue.push(...(this.folders.get(name) ?? []));
    }
    return out;
  }

  // ---- what cannot be made black ----

  // Refuses the copy where a drawing that goes black holds a picture written in its markup, or where what may be shown
  // in the place of a marked picture is no picture: a chart, a formula, lines.
  private async judge(
    { units, wholes, pictures }: ReturnType<Drawings["boundTo"]>,
    marked: ReadonlySet<string> | ReadonlyMap<string, number>,
    index: number | null,
  ): Promise<void> {
    const asked = new Map<string, number[]>();
    for (const name of marked.size ? pictures : []) {
      const uses = this.ofPart.get(name) ?? [];
      if (marked.has(name) || uses.length > 1) for (const u of uses) addTo(asked, u.source, u.by);
    }
    for (const name of new Set([...units.keys(), ...wholes, ...asked.keys()]))
      await this.parts.read(name, (m) => {
        const own = units.get(name) ?? new Set();
        if (this.kinds.get(name) !== "lines" && holdsBytes(m, wholes.has(name) ? null : own))
          throw unproven("picture_unread", index);
        this.eachEither(m, asked.get(name) ?? [], (either, branch) => {
          if (branch === null) {
            // An object and its preview.
            if (this.usesFrom(name, either).some((u) => this.isMade(u.part))) throw unproven("picture_unread", index);
            return;
          }
          const has = new Set(this.usesFrom(name, branch).map((u) => u.part));
          for (const other of either.children()) {
            if (other.index === branch.index || NO_FORM.test(other.local)) continue;
            const uses = this.usesFrom(name, other);
            const isMore = uses.some((u) => this.isMade(u.part) && !has.has(u.part));
            const isLines = other.past - other.index > (either.local === "frame" ? 0 : 2);
            if (isMore || (isLines && !uses.some((u) => this.isPicture(u.part))))
              throw unproven("picture_unread", index);
          }
        });
      });
  }

  // Whether a part is markup that a program draws something of.
  private isMade(part: string): boolean {
    return (
      !this.isPicture(part) &&
      this.kinds.get(part) !== "theme" &&
      !/(?:^|\/)tags\//.test(part) &&
      !isLeftOut(this.format, part)
    );
  }

  private step(n: number): void {
    this.steps += n;
    if (this.steps > STEPS_MOST) throw unreadable("too_large");
  }

  // The uses in an element.
  private usesFrom(source: string, e: Element): readonly Use[] {
    const all = this.inPart.get(source) ?? [];
    let [low, high] = [0, all.length];
    while (low < high) {
      const middle = (low + high) >> 1;
      if (all[middle]!.by < e.index) low = middle + 1;
      else high = middle;
    }
    let end = low;
    while (end < all.length && all[end]!.by < e.past) end++;
    this.step(1 + end - low);
    return all.slice(low, end);
  }

  // Tells of each thing around these elements of which a program shows one form: the branch they stand in, or null where
  // it has none but is an object with what stands for it.
  private eachEither(
    m: Markup,
    from: readonly number[],
    tell: (either: Element, branch: Element | null) => void,
  ): void {
    const passed = new Set<number>();
    for (const start of from) {
      let branch: Element | null = null;
      for (let e = m.elements.at(start) ?? null; e; branch = e, e = e.parent) {
        const { local } = e;
        if (branch && (local === "AlternateContent" || local === "frame")) tell(e, branch);
        else if (OBJECT.test(local) && !passed.has(e.index)) tell(e, null);
        if (passed.has(e.index)) break;
        this.parts.room.take(8);
        passed.add(e.index);
      }
    }
  }

  // ---- the pictures of words ----

  /** The pictures that may be shown in the place of these texts of a part, each by the element it stands in. */
  async besideWords(words: ReadonlyMap<string, readonly number[]>): Promise<ReadonlySet<string>> {
    const out = new Set<string>();
    const passed = new Set<string>();
    let next = new Map([...words].map(([name, own]) => [name, [...own]]));
    while (next.size) {
      const now = next;
      next = new Map();
      for (const [name, from] of now) {
        await this.parts.read(name, (m) =>
          this.eachEither(m, from, (either, branch) => {
            if (!branch) return;
            const has = new Set(this.usesFrom(name, branch).map((u) => u.part));
            for (const u of this.usesFrom(name, either))
              if (this.isPicture(u.part) && !has.has(u.part)) out.add(u.part);
          }),
        );
        if (passed.has(name)) continue;
        passed.add(name);
        for (const one of [name, folderOf(name)])
          for (const u of this.kinds.get(name) === "apart" && one === name ? [] : (this.ofPart.get(one) ?? []))
            addTo(next, u.source, u.by);
      }
    }
    return out;
  }
}

/** What stands in an OpenDocument frame and is no form of what it shows. */
const NO_FORM = /^(?:title|desc|event-listeners|glue-point|image-map|contour-polygon|contour-path)$/;

const isListing = (name: string): boolean => name === "[Content_Types].xml" || /\.rels$|^META-INF\//.test(name);
const lastOf = (path: string): string => unescaped(path.slice(path.lastIndexOf("/") + 1)).toLowerCase();
const folderOf = (name: string): string => name.slice(0, name.lastIndexOf("/") + 1);
const unescaped = (path: string): string => {
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
};

function add<K, V>(to: Map<K, Set<V>>, key: K, one: V): void {
  const those = to.get(key);
  if (those) those.add(one);
  else to.set(key, new Set([one]));
}
function addTo<K, V>(to: Map<K, V[]>, key: K, one: V): void {
  const those = to.get(key);
  if (those) those.push(one);
  else to.set(key, [one]);
}

// Whether this is the root of an older drawing, a part of its own whose shapes stand apart.
const isOlder = (e: Element): boolean => e.index === 0 && e.name === "xml";

// Tells whether an element of a markup holds things apart: by its name in a space of the formats', whichever its prefix
// stands for where it is.
function apartIn(m: Markup): (e: Element) => boolean {
  const localOf = (name: string): string => name.slice(name.indexOf(":") + 1);
  const prefixOf = (name: string): string => name.slice(0, Math.max(0, name.indexOf(":")));
  const names = new Set(m.names.filter((name) => APART.some(([, those]) => those.has(localOf(name)))));
  if (!names.size) return isOlder;
  // Of each prefix, from which element on it stands for which space, and what is still open of that.
  interface Spaces {
    readonly from: number[];
    readonly says: string[];
    readonly open: { readonly past: number; readonly says: string }[];
  }
  const spaces = new Map<string, Spaces>([...names].map((name) => [prefixOf(name), { from: [], says: [], open: [] }]));
  const closeTo = ({ from, says, open }: Spaces, at: number): void => {
    for (let last = open.at(-1); last && last.past <= at; last = open.at(-1)) {
      open.pop();
      from.push(last.past);
      says.push(open.at(-1)?.says ?? "");
    }
  };
  m.eachAttribute((by, name, from, to) => {
    const own = /^xmlns(?::|$)/.test(name) ? spaces.get(name.slice(6)) : undefined;
    if (!own) return;
    closeTo(own, by);
    const says = expand(m.source.slice(from, to));
    if (says === (own.open.at(-1)?.says ?? "")) return;
    own.open.push({ past: m.elements.at(by)!.past, says });
    own.from.push(by);
    own.says.push(says);
  });
  for (const own of spaces.values()) closeTo(own, Number.POSITIVE_INFINITY);
  const holders = new Map<string, ReadonlySet<string> | undefined>();
  return (e) => {
    const { name } = e;
    if (!names.has(name)) return isOlder(e);
    const { from, says } = spaces.get(prefixOf(name))!;
    let [low, high] = [0, from.length];
    while (low < high) {
      const middle = (low + high) >> 1;
      if (from[middle]! <= e.index) low = middle + 1;
      else high = middle;
    }
    const space = says[low - 1] ?? "";
    if (!holders.has(space)) holders.set(space, APART.find(([where]) => where.test(space))?.[1]);
    return holders.get(space)?.has(e.local) ?? false;
  };
}

// The outermost thing around an element that is not known to hold things apart, by its number; one that names a part
// itself is none that does. What is found is kept for each gone past, as they may stand in one another by the thousand.
function unitsIn(m: Markup, isApart: (e: Element) => boolean, naming: ReadonlySet<number>): (e: Element) => number {
  const known = new Map<number, number>();
  return (e) => {
    const passed: Element[] = [];
    let unit = -1;
    for (let x: Element | null = e; x; x = x.parent) {
      const at = known.get(x.index);
      if (at !== undefined) {
        unit = at;
        break;
      }
      passed.push(x);
    }
    for (const x of passed.reverse()) {
      if (unit < 0 && (!isApart(x) || naming.has(x.index))) unit = x.index;
      known.set(x.index, unit);
    }
    return unit;
  };
}

// Whether something in these elements of a markup, or in all of it, is written in the letters that stand for bytes: a
// picture, or a package of its own. What is left out of every copy (`gfxdata`) is not asked.
function holdsBytes(m: Markup, units: ReadonlySet<number> | null): boolean {
  const ranges = units ? [...units].map((i) => m.elements.at(i)!).map((e) => ({ from: e.index, past: e.past })) : null;
  ranges?.sort((a, b) => a.from - b.from);
  let at = 0;
  let found = false;
  m.eachAttribute((by, name, from, to) => {
    if (found || to - from < BYTES_LEAST || name.endsWith("gfxdata")) return;
    if (ranges) {
      while (at < ranges.length && ranges[at]!.past <= by) at++;
      if (at >= ranges.length || ranges[at]!.from > by) return;
    }
    found = areBytes(expand(m.source.slice(from, to)));
  });
  if (found) return true;
  if (!ranges) return m.texts.some((t) => t.to - t.from >= BYTES_LEAST && areBytes(textOf(m, t)));
  for (const { from } of ranges) {
    const e = m.elements.at(from)!;
    for (const t of m.textsIn(e.from, e.to)) if (t.to - t.from >= BYTES_LEAST && areBytes(textOf(m, t))) return true;
  }
  return false;
}

/** How many letters that stand for bytes are taken for a picture, and how many of a line of them for words. A quarter are
 *  letters of the alphabet, which a line to write on and the figures of a shape's outline are not. */
const BYTES_LEAST = 100;
function areBytes(says: string): boolean {
  let [length, end] = [0, 0];
  for (const { 0: run, index } of says.matchAll(/[A-Za-z0-9+/=_-]{40,}/g)) {
    if (4 * run.replace(/[^A-Za-z]/g, "").length < run.length) continue;
    length = index - end <= 4 ? length + run.length : run.length;
    end = index + run.length;
    if (length >= BYTES_LEAST) return true;
  }
  return false;
}
