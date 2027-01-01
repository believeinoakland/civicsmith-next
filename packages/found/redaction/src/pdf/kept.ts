// What a copy of a PDF is made of. The format says of every object that a page leads to what it is and what may stand
// in it; each is written again with that alone, and where one leads on, with what stands there by the same rule. So
// nothing is in a copy that this table doesn't name: a key the format doesn't know, a stream under one, a page that is
// no longer among the pages, a comment or a field that no page lists, a second form of a picture, a font no page shows
// text in. What stands in the copy is looked through by its use (`Use`).

import type { LeftOut } from "../../contract.ts";
import { bytesOf, latin1 } from "../platform.ts";
import { Room } from "../refusal.ts";
import type { LeftOuts, Passages } from "../words.ts";
import type { Walk } from "./content.ts";
import { emptyText } from "./font-cut.ts";
import {
  copyOf,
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
} from "./graph.ts";
import type { Names } from "./names.ts";
import { ownUnder, saidIn, withFonts } from "./said.ts";

type PdfDict = Extract<PdfValue, { readonly t: "dict" }>;
type PdfArray = Extract<PdfValue, { readonly t: "arr" }>;
type Entries = Readonly<Record<string, PdfValue>>;
type Why = LeftOut;

/** What a stream of a copy is for, by which it is looked through: what a page paints; a picture; a font's program or a
 *  colour profile, which speak of themselves; what a font's codes stand for; figures; a text a reader is shown, and one
 *  no reader is. */
export type Use = "content" | "picture" | "font" | "profile" | "map" | "figures" | "shown" | "hidden";

/** What may stand in one place. Figures, names and texts may in any, and an array of what may. */
interface Sort {
  /** What may stand under each key of a dictionary, and under any other: that is a name of its maker's. */
  readonly keys?: Readonly<Record<string, Sort>>;
  readonly rest?: Sort;
  /** What its arrays hold, if not the same again, and whether their items stand by their place. */
  readonly items?: Sort;
  readonly isPlaced?: true;
  readonly use?: Use;
  /** Whether a reader is shown its texts; or a number stands in their place, since they only call something by a name. */
  readonly text?: "shown" | "numbered";
  /** Why what it doesn't keep under some keys is left out, where that isn't what the key says everywhere (`LEFT`). */
  readonly gone?: Readonly<Record<string, Why>>;
  /** What it is of what the place may hold; else why it is left out, or null where nothing is told of that. An array is
   *  asked of by its items, unless `isWhole`. */
  readonly pick?: (o: Obj, n: number | null, of: Kept) => Sort | Why | null;
  readonly isWhole?: true;
}

const isDict = (o: Obj): o is PdfDict => o !== null && typeof o === "object" && o.t === "dict";
const isArray = (o: Obj): o is PdfArray => o !== null && typeof o === "object" && o.t === "arr";

const PLAIN: Sort = {};
const SHOWN: Sort = { text: "shown", use: "shown" };
const HIDDEN: Sort = { use: "hidden" };
const NUMBERED: Sort = { text: "numbered" };
const MAP: Sort = {
  use: "map",
  keys: {
    get UseCMap() {
      return MAP;
    },
    get CIDSystemInfo() {
      return SYSTEM;
    },
    ...plain("Type CMapName WMode"),
  },
};
const SYSTEM: Sort = { keys: plain("Registry Ordering Supplement") };
const FIGURES: Sort = { use: "figures", keys: {} };
/** Anything that holds no stream: what an attribute, a layer or a program's setting says. */
const LOOSE: Sort = {
  get rest() {
    return LOOSE;
  },
};

function plain(keys: string): Record<string, Sort> {
  return Object.fromEntries(keys.split(" ").map((k) => [k, PLAIN]));
}
const sorted = (keys: string, sort: Sort): Record<string, Sort> =>
  Object.fromEntries(keys.split(" ").map((k) => [k, sort]));

/** What every stream states of how it is coded. */
const CODED: Record<string, Sort> = {
  ...plain("Length Filter"),
  DecodeParms: {
    keys: {
      JBIG2Globals: FIGURES,
      ...plain(
        "Predictor Colors BitsPerComponent Columns EarlyChange K EndOfLine EncodedByteAlign Rows EndOfBlock BlackIs1 " +
          "DamagedRowsBeforeError ColorTransform",
      ),
    },
  },
};
Object.assign(MAP.keys as Record<string, Sort>, CODED);
Object.assign(FIGURES.keys as Record<string, Sort>, CODED);

// ---- what a page paints ----

const FUNCTION: Sort = {
  use: "figures",
  keys: {
    get Functions() {
      return FUNCTION;
    },
    ...plain("FunctionType Domain Range Size BitsPerSample Order Encode Decode C0 C1 N Bounds"),
    ...CODED,
  },
};
const PROFILE: Sort = {
  use: "profile",
  keys: {
    get Alternate() {
      return COLOUR;
    },
    ...plain("N Range"),
    ...CODED,
  },
};
/** A colour space, in arrays one in another; what a stream in one is is told by itself, or by the space it stands in. */
const COLOUR: Sort = {
  isWhole: true,
  pick: (o) => {
    if (isArray(o)) return nameOf(o.items[0]) === "ICCBased" ? BY_PROFILE : IN_COLOUR;
    return isStream(o) ? "program_data" : IN_COLOUR;
  },
};
const BY_PROFILE: Sort = { items: { pick: (o) => (isStream(o) ? PROFILE : PLAIN) } };
const IN_COLOUR: Sort = {
  items: {
    isWhole: true,
    pick: (o) => {
      if (isStream(o)) return o.dict.FunctionType === undefined ? FIGURES : FUNCTION;
      if (isArray(o)) return COLOUR;
      return isDict(o) ? (o.map.FunctionType === undefined ? IN_COLOUR : FUNCTION) : PLAIN;
    },
  },
  keys: {
    get Colorants() {
      return COLOURS;
    },
    Process: {
      keys: {
        get ColorSpace() {
          return COLOUR;
        },
        Components: PLAIN,
      },
    },
    MixingHints: LOOSE,
    ...plain("Subtype WhitePoint BlackPoint Gamma Matrix Range"),
  },
};
const COLOURS: Sort = { rest: COLOUR };

const LAYER: Sort = {
  keys: {
    Name: NUMBERED,
    // Who made it, and for whom it is, is a person's name as often as not.
    Usage: {
      keys: sorted("Language Export Zoom Print View PageElement", LOOSE),
      gone: { CreatorInfo: "hidden_words", User: "hidden_words" },
    },
    ...plain("Type Intent"),
  },
};
/** A layer, or what says when several are seen. */
const LAYERS: Sort = {
  pick: (o, _n, { g }) => (g.name(g.dict(o)?.Type) === "OCMD" ? MEMBERSHIP : LAYER),
};
const MEMBERSHIP: Sort = {
  keys: {
    OCGs: LAYERS,
    VE: LAYERS,
    ...plain("Type P"),
  },
};

const PICTURE: Sort = {
  use: "picture",
  keys: {
    get SMask() {
      return MASK;
    },
    get Mask() {
      return MASK;
    },
    ColorSpace: COLOUR,
    OC: LAYERS,
    ...plain(
      "Type Subtype Width Height BitsPerComponent Intent ImageMask Decode Interpolate SMaskInData Name StructParent ID Matte",
    ),
    ...CODED,
  },
};
/** A picture's mask, which is a picture, or the colours that it doesn't show. */
const MASK: Sort = {
  pick: (o, n, { g, walk }) => {
    if (!isStream(o)) return PLAIN;
    if (g.name(o.dict.Subtype) !== "Image") return "program_data";
    return walk.painted.has(n ?? -1) ? PICTURE : null;
  },
};

const GROUP: Sort = { keys: { CS: COLOUR, ...plain("Type S I K") } };
const DRAWING: Sort = {
  use: "content",
  keys: {
    get Resources() {
      return RESOURCES;
    },
    Group: GROUP,
    OC: LAYERS,
    ...plain(
      "Type Subtype FormType BBox Matrix Name StructParent StructParents PatternType PaintType TilingType XStep YStep",
    ),
    ...CODED,
  },
};
/** A drawing or a picture, only where a page paints it. */
const PAINTED: Sort = {
  pick: (o, n, { walk, g }) => {
    if (!isStream(o) || !walk.painted.has(n ?? -1)) return null;
    const kind = g.name(o.dict.Subtype);
    return kind === "Image" ? PICTURE : kind === "Form" ? DRAWING : "program_data";
  },
};
const GLYPHS: Sort = {
  rest: { pick: (o, n, { walk }) => (isStream(o) && walk.painted.has(n ?? -1) ? DRAWING : null) },
};
const SHADING: Sort = {
  use: "figures",
  keys: {
    ColorSpace: COLOUR,
    Function: FUNCTION,
    ...plain(
      "ShadingType Background BBox AntiAlias Coords Domain Extend Matrix BitsPerCoordinate BitsPerComponent BitsPerFlag " +
        "Decode VerticesPerRow",
    ),
    ...CODED,
  },
};
const PATTERN: Sort = {
  pick: (o, n, { walk }) => (!isStream(o) ? SHADED : walk.painted.has(n ?? -1) ? DRAWING : null),
};
const SHADED: Sort = {
  keys: {
    Shading: SHADING,
    get ExtGState() {
      return STATE;
    },
    ...plain("Type PatternType Matrix"),
  },
};

const PROGRAM: Sort = { use: "font", keys: { ...plain("Subtype Length1 Length2 Length3"), ...CODED } };
const DESCRIPTOR: Sort = {
  keys: {
    FontFile: PROGRAM,
    FontFile2: PROGRAM,
    FontFile3: PROGRAM,
    CIDSet: FIGURES,
    Style: LOOSE,
    ...plain(
      "Type FontName FontStretch FontWeight Flags FontBBox ItalicAngle Ascent Descent Leading CapHeight XHeight StemV StemH " +
        "AvgWidth MaxWidth MissingWidth CharSet Lang",
    ),
  },
};
/** A font a page shows text in; another only where it carries nothing, as those that a form's fields are filled in with. */
const FONT: Sort = {
  pick: (o, n, { g, walk }) => {
    const d = g.dict(o);
    if (!d) return null;
    return isFontKept(g, walk, n, d) ? A_FONT : null;
  },
};
/** Whether a copy has the font `d`, whose object is `n` where it is one. */
export function isFontKept(g: Graph, walk: Walk, n: number | null, d: Entries): boolean {
  if (walk.hasShown(n, d)) return n !== null || !walk.isGone(d);
  // One that no page shows, and that had a part of a font that was cut.
  if (["Encoding", "Widths", "FontDescriptor"].some((k) => walk.spent.has(refOf(d[k]) ?? -1))) return false;
  const descriptor = g.dict(d.FontDescriptor);
  const carries =
    ["DescendantFonts", "CharProcs", "ToUnicode"].some((k) => d[k] !== undefined) ||
    isStream(g.get(d.Encoding)) ||
    (descriptor !== null && Object.keys(descriptor).some((k) => k.startsWith("FontFile")));
  return !carries;
}
const A_FONT: Sort = {
  keys: {
    get DescendantFonts() {
      return A_FONT;
    },
    get Resources() {
      return RESOURCES;
    },
    FontDescriptor: DESCRIPTOR,
    ToUnicode: MAP,
    Encoding: { ...MAP, keys: { ...MAP.keys!, ...plain("BaseEncoding Differences") } },
    CharProcs: GLYPHS,
    CIDSystemInfo: SYSTEM,
    CIDToGIDMap: FIGURES,
    ...plain("Type Subtype Name BaseFont FirstChar LastChar Widths FontBBox FontMatrix DW W DW2 W2"),
  },
};
const STATE: Sort = {
  keys: {
    Font: { items: { pick: (o) => (typeof o === "number" ? PLAIN : FONT) } },
    SMask: {
      pick: (o, _n, { g, walk }) => {
        const d = g.dict(o);
        return d === null || !isStream(g.get(d.G)) || walk.painted.has(refOf(d.G) ?? -1) ? SOFT_MASK : null;
      },
    },
    ...sorted("TR TR2 BG BG2 UCR UCR2", FUNCTION),
    ...plain("Type LW LC LJ ML D RI OP op OPM FL SM SA BM CA ca AIS TK UseBlackPtComp"),
  },
};
const SOFT_MASK: Sort = { keys: { G: DRAWING, TR: FUNCTION, ...plain("Type S BC") } };
const RESOURCES: Sort = {
  keys: {
    Font: { rest: FONT },
    XObject: { rest: PAINTED },
    Pattern: { rest: PATTERN },
    ExtGState: { rest: STATE },
    ColorSpace: COLOURS,
    Shading: { rest: SHADING },
    Properties: {
      rest: { pick: (o, _n, { g }) => (/^OC(?:G|MD)$/.test(g.name(g.dict(o)?.Type) ?? "") ? LAYERS : LOOSE) },
    },
    ProcSet: PLAIN,
    // What a form's fonts have for the letters they show.
    Encoding: { rest: { keys: plain("BaseEncoding Differences") } },
  },
};

// ---- pages, and what leads to them ----

/** One of the pages; one that isn't among them any longer doesn't stay, whatever names it. */
const PAGE: Sort = { pick: (_o, n, { pages }) => (pages.has(n ?? -1) ? A_PAGE : "hidden_words") };
const BRANCH: Sort = {
  pick: (_o, n, { pages, branches }) => (pages.has(n ?? -1) ? A_PAGE : branches.has(n ?? -1) ? PAGES : null),
};
const PAGES: Sort = {
  keys: {
    get Resources() {
      return RESOURCES;
    },
    Parent: BRANCH,
    Kids: BRANCH,
    ...plain("Type Count MediaBox CropBox Rotate"),
  },
};
/** Where a link or a bookmark leads: by a name, or to a page as it is to be shown. */
const AIM: Sort = {
  isWhole: true,
  pick: (o, _n, { g, pages }) => {
    if (isDict(o)) return AIMED;
    // One by a name leads where the name does (`Kept.aims`), or nowhere.
    if (!isArray(o)) return null;
    const to = o.items[0];
    // A page of another file is told by its number.
    if (typeof g.get(to) === "number") return PLAIN;
    return pages.has(refOf(to) ?? -1) ? TO_PAGE : g.get(to) === null ? null : "hidden_words";
  },
};
const TO_PAGE: Sort = { items: { pick: (_o, n, { pages }) => (pages.has(n ?? -1) ? A_PAGE : PLAIN) } };
const AIMED: Sort = { keys: { D: AIM, S: PLAIN } };

const FILE: Sort = { keys: plain("Type FS F UF DOS Mac Unix ID V Desc") };
/** What an annotation or a bookmark does; what runs a program, plays or sends doesn't stay. */
const ACTION: Sort = {
  pick: (o, _n, { g }) => {
    if (!isDict(o)) return null;
    const kind = g.name(o.map.S) ?? "";
    // One that hides a field calls it by its name.
    return Object.hasOwn(ACTIONS, kind) ? ACTIONS[kind]! : "active_content";
  },
};
const acts = (more: Record<string, Sort>): Sort => ({
  keys: {
    get Next() {
      return ACTION;
    },
    ...plain("Type S"),
    ...more,
  },
});
const ACTIONS: Readonly<Record<string, Sort>> = {
  GoTo: acts({ D: AIM }),
  GoToR: acts({ D: PLAIN, F: FILE, NewWindow: PLAIN }),
  URI: acts(plain("URI IsMap")),
  Named: acts(plain("N")),
  SetOCGState: acts({ State: LAYERS, PreserveRB: PLAIN }),
  Trans: acts({ Trans: LOOSE }),
  Thread: acts({ D: PLAIN, F: FILE, B: PLAIN }),
};
/** An annotation that a page lists, or a field that one of those shows. */
const LISTED: Sort = {
  pick: (o, n, { g, listed, fields, cut }) => {
    if (!isDict(o)) return null;
    if (n !== null && listed.has(n)) return ON_PAGE;
    if (n !== null && fields.has(n)) return FIELD;
    if (n !== null && cut.has(n)) return null;
    return g.name(o.map.FT) === "Sig" ? "signatures" : "hidden_words";
  },
};
const HOLDS_FILE = new Set("FileAttachment RichMedia Screen Movie Sound 3D".split(" "));
/** The annotations whose words a reader opens as a note. Of any other they are a description that nobody is shown. */
const SAYS_WORDS = new Set(
  "Text FreeText Line Square Circle Polygon PolyLine Highlight Underline Squiggly StrikeOut Stamp Caret Ink Popup Redact".split(
    " ",
  ),
);
const ON_PAGE: Sort = {
  pick: (o, _n, { g }) => {
    if (!isDict(o)) return null;
    const kind = g.name(o.map.Subtype) ?? "";
    if (HOLDS_FILE.has(kind)) return "attached_files";
    return kind === "Widget" ? WIDGET : SAYS_WORDS.has(kind) ? REMARK : ANNOTATION;
  },
};
/** A field's value; a signature holds for the file as it was. */
const value = (sort: Sort): Sort => ({
  pick: (o) => (isDict(o) ? "signatures" : sort),
});
const VALUED = value(SHOWN);
const VALUED_UNSEEN = value(HIDDEN);
const OF_FIELD: Record<string, Sort> = {
  Parent: LISTED,
  Kids: LISTED,
  Lock: LOOSE,
  T: NUMBERED,
  ...plain("FT Ff DA Q DS TI I MaxLen"),
};
/** What an annotation draws, in each of its states. */
const LOOK: Sort = { pick: (o) => (isStream(o) ? DRAWING : LOOKS) };
const LOOKS: Sort = { rest: { pick: (o) => (isStream(o) ? DRAWING : null) } };
/** Why what describes an annotation goes, and who wrote it. */
const UNSAID: Readonly<Record<string, Why>> = {
  ...Object.fromEntries("T TU TM Subj NM".split(" ").map((k) => [k, "hidden_words"] as const)),
  ...{ Contents: "text_descriptions", RC: "text_descriptions" },
};
const OF_ANNOTATION: Record<string, Sort> = {
  P: PAGE,
  DR: RESOURCES,
  AP: { keys: { N: LOOK, R: LOOK, D: LOOK } },
  // A button's pictures stand in what it draws too.
  MK: { keys: { IF: LOOSE, ...sorted("CA RC AC", SHOWN), ...plain("R BC BG TP") } },
  OC: LAYERS,
  Popup: LISTED,
  IRT: LISTED,
  A: ACTION,
  PA: ACTION,
  Dest: AIM,
  BS: LOOSE,
  BE: LOOSE,
  Measure: LOOSE,
  FixedPrint: LOOSE,
  ...plain(
    "Type Subtype Rect M F AS Border C StructParent BM CA ca Lang CreationDate RT IT H QuadPoints CL RD LE L IC LL LLE " +
      "Cap LLO CP CO Vertices Path InkList Name Open State StateModel OverlayText Repeat Sy Rotate",
  ),
};
const ANNOTATION: Sort = { keys: { ...OF_ANNOTATION, Parent: LISTED }, gone: UNSAID };
/** A comment, without the name of whoever wrote it. */
const REMARK: Sort = {
  keys: { ...OF_ANNOTATION, Parent: LISTED, ...sorted("Contents RC", SHOWN), DS: PLAIN, DA: PLAIN, Q: PLAIN },
  gone: UNSAID,
};
/** A field where a page shows it. */
const WIDGET: Sort = {
  keys: { ...OF_ANNOTATION, ...OF_FIELD, Opt: SHOWN, ...sorted("V DV RV", VALUED) },
  gone: UNSAID,
};
const FIELD: Sort = {
  keys: { ...OF_FIELD, Type: PLAIN, Opt: HIDDEN, ...sorted("V DV RV", VALUED_UNSEEN) },
  gone: UNSAID,
};

const BEAD: Sort = {
  keys: {
    get T() {
      return THREAD;
    },
    get N() {
      return BEAD;
    },
    get V() {
      return BEAD;
    },
    P: PAGE,
    ...plain("Type R"),
  },
};
const THREAD: Sort = { keys: { F: BEAD, Type: PLAIN }, gone: { I: "file_details" } };
const A_PAGE: Sort = {
  keys: {
    Parent: BRANCH,
    Resources: RESOURCES,
    Contents: { use: "content", keys: CODED },
    Group: GROUP,
    Annots: { items: ON_PAGE },
    B: BEAD,
    BoxColorInfo: LOOSE,
    Trans: LOOSE,
    VP: LOOSE,
    ...plain(
      "Type MediaBox CropBox BleedBox TrimBox ArtBox Rotate Dur StructParents ID PZ Tabs TemplateInstantiated UserUnit",
    ),
  },
};

// ---- what a file says beside its pages ----

const tree = (of: Sort): Sort => {
  const node: Sort = {
    keys: {
      get Kids() {
        return node;
      },
      Names: { items: of, isPlaced: true },
      Nums: { items: of, isPlaced: true },
      Limits: PLAIN,
    },
  };
  return node;
};

/** A part of a file's structure, but one of a page that isn't there any longer. */
const PART: Sort = {
  pick: (o, n, { g, pages, structure }) => {
    if (n !== null && n === structure) return STRUCTURE;
    if (!isDict(o)) return PLAIN;
    const { Pg: page, Type: type } = o.map;
    if (page !== undefined && g.dict(page) !== null && !pages.has(refOf(page) ?? -1)) return "hidden_words";
    const kind = g.name(type);
    return kind === "OBJR" ? OBJECT : kind === "MCR" ? MARKED : ELEMENT;
  },
};
const MARKED: Sort = {
  keys: {
    Pg: PAGE,
    Stm: { pick: (o, n, { drawn }) => (isStream(o) && drawn.has(n ?? -1) ? DRAWING : null) },
    ...plain("Type MCID"),
  },
};
const OBJECT: Sort = {
  keys: {
    Pg: PAGE,
    Obj: { pick: (o, n, { listed }) => (n !== null && listed.has(n) ? ON_PAGE : isStream(o) ? PAINTED : null) },
    Type: PLAIN,
  },
};
const ELEMENT: Sort = {
  keys: {
    P: PART,
    K: PART,
    Ref: PART,
    Pg: PAGE,
    A: LOOSE,
    NS: { keys: { RoleMapNS: LOOSE, ...plain("Type NS") } },
    ...plain("Type S ID C R Lang PhoneticAlphabet Phoneme"),
  },
  gone: { T: "text_descriptions" },
};
const STRUCTURE: Sort = {
  keys: {
    K: PART,
    IDTree: tree(PART),
    // An array of these is gone through by the numbers a page gives its parts.
    ParentTree: tree({ isWhole: true, pick: (o) => (isArray(o) ? BY_NUMBER : PART) }),
    RoleMap: LOOSE,
    ClassMap: LOOSE,
    Namespaces: { keys: { RoleMapNS: LOOSE, ...plain("Type NS") } },
    ...plain("Type ParentTreeNextKey"),
  },
};
const BY_NUMBER: Sort = { items: PART, isPlaced: true };
const SETTING: Sort = {
  gone: { Name: "hidden_words", Creator: "hidden_words" },
  keys: {
    ...sorted("ON OFF Order RBGroups Locked", LAYERS),
    AS: { keys: { OCGs: LAYERS, ...plain("Event Category") } },
    ...plain("BaseState Intent ListMode"),
  },
};

const CATALOG: Sort = {
  keys: {
    Pages: BRANCH,
    // Words before a page's number are its maker's, as a chapter's name is.
    PageLabels: tree({ keys: plain("Type S St"), gone: { P: "hidden_words" } }),
    Names: { keys: {} },
    Threads: THREAD,
    StructTreeRoot: PART,
    AcroForm: { keys: { Fields: LISTED, CO: LISTED, DR: RESOURCES, ...plain("NeedAppearances DA Q") } },
    OCProperties: { keys: { OCGs: LAYERS, D: SETTING, Configs: SETTING } },
    OutputIntents: {
      keys: {
        DestOutputProfile: PROFILE,
        ...plain("Type S OutputCondition OutputConditionIdentifier RegistryName Info"),
      },
    },
    Extensions: LOOSE,
    ViewerPreferences: LOOSE,
    MarkInfo: LOOSE,
    URI: { keys: plain("Base") },
    ...plain("Type Version PageLayout PageMode Lang"),
  },
};

/** What a key that isn't kept held, where it is known; any other is a program's own. */
const LEFT: Readonly<Record<string, Why>> = {
  Metadata: "file_details",
  Thumb: "thumbnails",
  AF: "attached_files",
  EF: "attached_files",
  RF: "attached_files",
  EmbeddedFiles: "attached_files",
  Collection: "attached_files",
  AA: "active_content",
  JavaScript: "active_content",
  OpenAction: "active_content",
  Perms: "signatures",
  DSS: "signatures",
  Outlines: "hidden_words",
  ActualText: "text_descriptions",
  Alt: "text_descriptions",
  E: "text_descriptions",
};
/** Those that hold nothing of a file's, or nothing that the copy is without: how it was signed is told by the signature;
 *  a font is called by its other names; and a place to go to by a name is written where something leads to it. */
const UNTOLD = new Set(["SigFlags", "NeedsRendering", "FontFamily", "Dests"]);

// canon:pwc60v — A Worker has a 128 MB memory ceiling
const AGAIN_MOST = 32 * 1024 * 1024;
/** What a name for a place weighs in memory beside its letters, in bytes about. */
const AIM_WEIGHT = 120;

/** What of a file's structure says how large something on a page is, which may be as wide as its words. */
const MEASURES = new Set("BBox Width Height StartIndent EndIndent TextIndent ColumnWidths ColumnGap".split(" "));
/** A place to go to on a page without how far from its sides that is, or null where it says none of that. */
function withoutSides(g: Graph, [page = null, kind = null, ...at]: readonly PdfValue[]): readonly PdfValue[] | null {
  switch (g.name(kind)) {
    case "XYZ":
      return g.get(at[0]) === null ? null : [page, kind, null, ...at.slice(1)];
    case "FitV":
    case "FitBV":
      return g.get(at[0]) === null ? null : [page, kind, null];
    case "FitR":
      return [page, name("FitH"), at[3] ?? null];
    default:
      return null;
  }
}

/** What a copy keeps, gone through once from its catalog. */
export class Kept {
  readonly g: Graph;
  readonly walk: Walk;
  readonly pages: ReadonlySet<number>;
  /** The nodes of the pages' tree. */
  readonly branches = new Set<number>();
  /** The annotations the pages list, and the fields above them that say what each is of. */
  readonly listed = new Set<number>();
  readonly fields = new Set<number>();
  /** What the listed annotations draw and the pages paint. */
  readonly drawn: Set<number>;
  /** The fields whose parts were taken out with an area. */
  readonly cut: ReadonlySet<number>;
  readonly structure: number | null;
  private readonly changed: ReadonlySet<number>;
  private readonly passages: Passages;
  private readonly names: Names;
  private readonly leftOut: LeftOuts;
  private readonly sorts = new Map<number, Sort>();
  /** By an object's number and what else it stands for: the number of its other copy, and the first of each such. */
  private readonly twins = new Map<Sort, Map<number, number>>();
  private readonly first = new Map<number, number>();
  /** What the streams written more than once may come to: a large one may stand for as many things as there are. */
  private readonly again = new Room(AGAIN_MOST);
  /** Where each name leads that a link may have for a place: names are their maker's words, and none stays. */
  private readonly aims = new Map<string, PdfValue>();
  private numbers = 0;
  private readonly waiting: number[] = [];
  /** The objects written again, and what those had been that weren't as the file has them. */
  private readonly rewritten = new Set<number>();
  private readonly before = new Map<number, Obj>();

  constructor(
    g: Graph,
    walk: Walk,
    of: {
      readonly changed: ReadonlySet<number>;
      readonly cut: ReadonlySet<number>;
      readonly annotations: (page: number) => readonly PdfValue[];
      readonly drawnBy: (annotation: Entries) => Iterable<PdfValue>;
    },
    passages: Passages,
    names: Names,
    leftOut: LeftOuts,
  ) {
    this.g = g;
    this.walk = walk;
    this.pages = new Set(g.pages);
    this.changed = of.changed;
    this.cut = of.cut;
    this.passages = passages;
    this.names = names;
    this.leftOut = leftOut;
    this.drawn = new Set(walk.painted);
    this.gatherAims();
    this.structure = refOf(g.dict(ref(g.root))?.StructTreeRoot);
    this.plant(refOf(g.dict(ref(g.root))?.Pages), null);
    for (const page of g.pages)
      for (const a of of.annotations(page)) {
        const [n, d] = [refOf(a), g.dict(a)];
        if (!d) continue;
        if (n !== null) this.listed.add(n);
        for (const v of of.drawnBy(d)) this.drawn.add(refOf(v) ?? -1);
        for (let up = refOf(d.Parent), i = 0; up !== null && i < 64 && !this.fields.has(up); i++) {
          const above = g.dict(ref(up));
          // A comment's window names the comment as a part of a field names the field.
          if (!above || this.pages.has(up) || this.branches.has(up) || ("Rect" in above && !("FT" in above))) break;
          this.fields.add(up);
          up = refOf(above.Parent);
        }
      }
  }

  // Goes down the pages' tree. One whose parent isn't the node that lists it takes what it had from that as its own.
  private plant(n: number | null, above: number | null): void {
    const { g } = this;
    const d = g.dict(ref(n ?? -1));
    if (n === null || !d || this.branches.has(n)) return;
    const isPage = this.pages.has(n);
    if (!isPage) this.branches.add(n);
    if (above !== null && refOf(d.Parent) !== above) {
      const own = copyOf(d);
      for (const k of ["Resources", "MediaBox", "CropBox", "Rotate"]) {
        const v = g.inherited(n, k);
        if (v !== undefined) own[k] = v;
      }
      own.Parent = ref(above);
      g.objects.set(n, dict(own));
    }
    if (!isPage) for (const kid of g.array(d.Kids) ?? []) this.plant(refOf(kid), n);
  }

  /** Writes every object that is kept with what may stand in it, and forgets every other. */
  clean(): void {
    const { g } = this;
    this.sorts.set(g.root, CATALOG);
    this.waiting.push(g.root);
    for (let n = this.waiting.pop(); n !== undefined; n = this.waiting.pop()) {
      const was = g.objects.get(n);
      if (was === undefined) continue;
      const isSet = g.objects.isSet(n);
      const now = this.inside(was, this.sorts.get(n)!, "") ?? null;
      // One that wasn't changed is read again when it is asked for.
      if (now === was) continue;
      if (isSet) this.before.set(n, was);
      this.rewritten.add(n);
      g.objects.set(n, now);
    }
    this.cleanInfo();
    g.forget();
  }

  /** What the stream `n` of the copy is for, or null where it is none that is kept. */
  useOf(n: number): Use | null {
    return this.sorts.get(n)?.use ?? null;
  }

  // None of the file's own properties stays, whatever it says: no page shows them, and who wrote a paper, for whom and about
  // what, is often what was covered.
  private cleanInfo(): void {
    const { g } = this;
    if (g.info && Object.keys(g.info).length > 0) this.leftOut.add("file_details");
    g.info = null;
  }

  private gatherAims(): void {
    const { g } = this;
    const root = g.dict(ref(g.root)) ?? {};
    const add = (key: string, to: PdfValue | undefined): void => {
      if (to === undefined || this.aims.has(key)) return;
      this.again.take(AIM_WEIGHT + 2 * key.length);
      this.aims.set(key, to);
    };
    for (const [k, to] of Object.entries(g.dict(root.Dests) ?? {})) add(`/${k}`, to);
    const met = new Set<number>();
    const waiting: (PdfValue | undefined)[] = [g.dict(root.Names)?.Dests];
    while (waiting.length > 0) {
      const node = waiting.pop();
      const n = refOf(node);
      if (n !== null && met.has(n)) continue;
      if (n !== null) met.add(n);
      const d = g.dict(node);
      const named = g.array(d?.Names) ?? [];
      for (let i = 0; i + 1 < named.length; i += 2) {
        const said = g.get(named[i]!);
        if (said !== null && typeof said === "object" && said.t === "str") add(`(${latin1(said.raw)}`, named[i + 1]);
      }
      waiting.push(...(g.array(d?.Kids) ?? []));
    }
  }

  // Where a place to go to leads that is given by a name; undefined where the name is nobody's.
  private aimOf(o: Obj): PdfValue | undefined {
    if (o === null || typeof o !== "object" || (o.t !== "str" && o.t !== "name")) return undefined;
    const to = this.aims.get(o.t === "str" ? `(${latin1(o.raw)}` : `/${o.v}`);
    const d = this.g.dict(to);
    const aim = d ? d.D : to;
    return this.g.array(aim) ? aim : undefined;
  }

  // The object `n` with all that it held: what it stood for first may have kept but a part.
  private was(n: number): Obj | undefined {
    const origin = this.first.get(n) ?? n;
    if (!this.rewritten.has(origin)) return this.g.objects.get(origin);
    return this.before.get(origin) ?? this.g.objects.asRead(origin);
  }

  // What stays of a value in a place for `sort`; undefined where none of it does.
  private fit(v: PdfValue, sort: Sort, key: string): PdfValue | undefined {
    const { g } = this;
    let n = refOf(v);
    for (let i = 0; n !== null && refOf(g.objects.get(n)) !== null && i < 64; i++) n = refOf(g.objects.get(n));
    const o: Obj = n === null ? v : (this.was(n) ?? null);
    if (n !== null && (o === null || refOf(o) !== null)) return undefined;
    const aim = sort === AIM ? this.aimOf(o) : undefined;
    if (aim !== undefined) return this.fit(aim, sort, key);
    const number = n === null ? null : (this.first.get(n) ?? n);
    let is: Sort | Why | null = sort;
    while (is !== null && typeof is === "object" && is.pick && (is.isWhole || !isArray(o)))
      is = is.pick(o, number, this);
    if (is === null) return undefined;
    if (typeof is === "string") {
      this.leftOut.add(is);
      return undefined;
    }
    if (n === null) return this.inside(o, is, key) as PdfValue | undefined;
    if (o !== null && typeof o === "object") {
      const holds = o.t === "stream" ? is.use !== undefined : o.t !== "dict" || is.keys || is.rest;
      if (!holds) {
        this.leftOut.add("program_data");
        return undefined;
      }
    }
    const to = this.numbered(n, o, is);
    return to === refOf(v) ? v : ref(to);
  }

  // The number of the object `n` as what `sort` says: one that stands for two things is written for each.
  private numbered(n: number, o: Obj, sort: Sort): number {
    const had = this.sorts.get(n);
    if (had === sort) return n;
    if (had === undefined) {
      this.sorts.set(n, sort);
      this.waiting.push(n);
      return n;
    }
    const origin = this.first.get(n) ?? n;
    if (this.sorts.get(origin) === sort) return origin;
    let twins = this.twins.get(sort);
    if (!twins) this.twins.set(sort, (twins = new Map()));
    let twin = twins.get(origin);
    if (twin === undefined) {
      if (isStream(o)) this.again.take(o.raw.length);
      twin = this.g.add(o);
      twins.set(origin, twin);
      this.first.set(twin, origin);
      this.sorts.set(twin, sort);
      this.waiting.push(twin);
    }
    return twin;
  }

  private inside(o: Obj, sort: Sort, key: string): Obj | undefined {
    if (o === null || typeof o !== "object") return o;
    switch (o.t) {
      case "str": {
        if (sort.text === "numbered") return o.raw.length > 0 ? text(bytesOf(String(++this.numbers))) : o;
        if (sort.text !== undefined || !this.passages.inHidden(saidIn(o, key), true, ownUnder(key)))
          return key === "DA" ? withFonts(o, (one) => this.names.of(one)) : o;
        this.leftOut.add("hidden_words");
        return emptyText;
      }
      case "name": {
        const to = this.names.of(o.v, key);
        return to === o.v ? o : name(to);
      }
      case "arr": {
        const of = sort.items ?? sort;
        // How far from the side of a changed page something is to be shown may be where words behind those gone began.
        const isAimed = sort === TO_PAGE && this.changed.has(refOf(o.items[0]) ?? -1);
        const aimed = isAimed ? withoutSides(this.g, o.items) : null;
        if (aimed) return this.inside(list(aimed), { items: of }, key);
        let isSame = true;
        const items: PdfValue[] = [];
        for (const x of o.items) {
          const left = this.fit(x, of, key);
          isSame &&= left === x;
          if (left !== undefined) items.push(left);
          else if (sort.isPlaced) items.push(null);
        }
        return isSame ? o : list(items);
      }
      case "dict": {
        if (!sort.keys && !sort.rest) break;
        const map = this.entries(o.map, sort);
        return map === o.map ? o : dict(map);
      }
      case "stream": {
        if (sort.use === undefined) break;
        const map = this.entries(o.dict, sort);
        return map === o.dict ? o : { ...o, dict: map };
      }
      default:
        return o;
    }
    this.leftOut.add("program_data");
    return undefined;
  }

  private entries(d: Entries, sort: Sort): Record<string, PdfValue> {
    const out = copyOf({});
    let isSame = true;
    // What is of a page that was changed.
    const pg = refOf(d.Pg);
    const describes = sort === ELEMENT && (d.Pg === undefined || this.changed.has(pg ?? -1));
    for (const [k, v] of Object.entries(d)) {
      const own = sort.keys && Object.hasOwn(sort.keys, k) ? sort.keys[k] : undefined;
      const rest = sort === LOOSE && Object.hasOwn(LEFT, k) ? undefined : sort.rest;
      const isType = !own && !sort.rest && k === "Type";
      const of = own ?? (isType ? PLAIN : rest);
      let left: PdfValue | undefined;
      if (!of) {
        const held = this.g.get(v);
        const why = sort.gone?.[k] ?? (Object.hasOwn(LEFT, k) ? LEFT[k]! : "program_data");
        if (held !== null && !UNTOLD.has(k)) this.leftOut.add(why);
      }
      // Nor in which language or by which sounds something there was said, or how large it was.
      else if (describes && /^(?:Lang|Phoneme|PhoneticAlphabet)$/.test(k)) left = undefined;
      else if (sort === LOOSE && this.changed.size > 0 && MEASURES.has(k)) left = undefined;
      else if (sort === BEAD && k === "R" && this.changed.has(refOf(d.P) ?? -1))
        left = this.g.inherited(refOf(d.P)!, "MediaBox");
      else left = this.fit(v, of, k);
      const to = own || isType ? k : this.names.of(k);
      isSame &&= left === v && to === k;
      if (left !== undefined) out[to] = left;
    }
    return isSame ? (d as Record<string, PdfValue>) : out;
  }
}
