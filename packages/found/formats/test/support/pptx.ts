// PowerPoint decks written in memory for the tests, their parts as PowerPoint names and relates them. Deterministic.
import { enc, type Member, REL, rels, zip } from "./zip.ts";

const NS =
  'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"';
const MODERN = "http://schemas.microsoft.com/office/2018/10/relationships";
export const DECK_MAIN = "application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml";

export type Rel = { id: string; type: string; target: string; external?: boolean };
/** A relationship of one of Office's own kinds. */
export const rel = (id: string, kind: string, target: string, external = false): Rel => ({
  id,
  type: kind === "modern-comments" ? `${MODERN}/comments` : `${REL}/${kind}`,
  target,
  external,
});

/** A paragraph of these words, linked by a relationship when one is given. */
export const para = (words: string, link?: string): string =>
  `<a:p><a:r>${link === undefined ? "" : `<a:rPr><a:hlinkClick r:id="${link}"/></a:rPr>`}<a:t>${words}</a:t></a:r></a:p>`;
/** A shape holding one paragraph. */
export const shape = (words: string, link?: string): string => `<p:sp><p:txBody>${para(words, link)}</p:txBody></p:sp>`;
/** A text box holding a paragraph for each of these. */
export const box = (...words: readonly string[]): string =>
  `<p:sp><p:nvSpPr><p:cNvPr id="2" name="Box"/><p:cNvSpPr txBox="1"/></p:nvSpPr><p:txBody>${words.map((w) => para(w)).join("")}</p:txBody></p:sp>`;
export const picture = (id: string): string => `<p:pic><p:blipFill><a:blip r:embed="${id}"/></p:blipFill></p:pic>`;
export const group = (...inner: readonly string[]): string => `<p:grpSp>${inner.join("")}</p:grpSp>`;
export const either = (choice: string, fallback: string): string =>
  `<mc:AlternateContent><mc:Choice Requires="p14">${choice}</mc:Choice><mc:Fallback>${fallback}</mc:Fallback></mc:AlternateContent>`;

/** A part written like a slide, of this root. */
export const tree = (inner: string, root = "p:sld", attrs = ""): string =>
  `<?xml version="1.0"?><${root} ${NS}${attrs}><p:cSld><p:spTree>${inner}</p:spTree></p:cSld></${root}>`;

export type SlideSpec = {
  /** The file it is kept in, which need not say where it stands. */
  file: string;
  /** Its shapes. */
  shapes?: string;
  show?: string;
  /** `show` on the deck's own list. */
  listed?: string;
  rels?: readonly Rel[];
  /** The words of its speaker notes. */
  notes?: string;
  declaredSize?: number;
};

export type DeckSpec = {
  slides?: readonly SlideSpec[];
  /** The deck's main part, where it is not the one its slides make. */
  presentation?: string;
  /** The main part's relationships beside its slides'; null for no relationships part at all. */
  mainRels?: readonly Rel[] | null;
  mainType?: string;
  extra?: readonly Member[];
};

/** The main part listing these entries, with `after` after the list. */
export const presentation = (entries: string, after = ""): string =>
  `<?xml version="1.0"?><p:presentation ${NS}><p:sldIdLst>${entries}</p:sldIdLst>${after}</p:presentation>`;

/** A PPTX whose slides stand in the order given. */
export function pptx(o: DeckSpec = {}): Uint8Array {
  const slides = o.slides ?? [];
  const members: Member[] = [
    {
      name: "[Content_Types].xml",
      data:
        `<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
        `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
        `<Default Extension="xml" ContentType="application/xml"/>` +
        `<Override PartName="/ppt/presentation.xml" ContentType="${o.mainType ?? DECK_MAIN}"/></Types>`,
    },
    { name: "_rels/.rels", data: rels([rel("rId1", "officeDocument", "ppt/presentation.xml")]) },
    {
      name: "ppt/presentation.xml",
      data:
        o.presentation ??
        presentation(
          slides
            .map(
              (s, i) =>
                `<p:sldId id="${256 + i}" r:id="s${i + 1}"${s.listed === undefined ? "" : ` show="${s.listed}"`}/>`,
            )
            .join(""),
        ),
    },
  ];
  if (o.mainRels !== null)
    members.push({
      name: "ppt/_rels/presentation.xml.rels",
      data: rels([...slides.map((s, i) => rel(`s${i + 1}`, "slide", `slides/${s.file}`)), ...(o.mainRels ?? [])]),
    });
  for (const s of slides) {
    const show = s.show === undefined ? "" : ` show="${s.show}"`;
    const size = s.declaredSize === undefined ? {} : { declaredSize: s.declaredSize };
    members.push({ name: `ppt/slides/${s.file}`, data: tree(s.shapes ?? "", "p:sld", show), ...size });
    const own = [...(s.rels ?? [])];
    if (s.notes !== undefined) {
      own.push(rel("rNotes", "notesSlide", `../notesSlides/of-${s.file}`));
      members.push({ name: `ppt/notesSlides/of-${s.file}`, data: tree(shape(s.notes), "p:notes") });
    }
    if (own.length > 0) members.push({ name: `ppt/slides/_rels/${s.file}.rels`, data: rels(own) });
  }
  return zip([...members, ...(o.extra ?? [])].map((m) => ({ ...m, data: enc(m.data) })));
}
