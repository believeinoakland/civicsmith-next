// The names of a PDF, which are the format's own or its maker's: a destination, a button's state, a resource. One of a
// maker's that repeats a removed passage is given another name, the same wherever it stands.

import { bytesOf, decodeAs } from "../platform.ts";
import type { Passages } from "../words.ts";
import { letterOf } from "./carried.ts";

/** The format's own names of four letters and more, which a passage of the same word is not looked for among. */
export const STANDARD: ReadonlySet<string> = new Set(
  (
    "Type Subtype Catalog Pages Page Parent Kids Count MediaBox CropBox BleedBox TrimBox ArtBox BoxColorInfo Resources " +
    "Contents Rotate Group Thumb Trans Annots Metadata PieceInfo StructParents StructParent SeparationInfo Tabs " +
    "TemplateInstantiated PresSteps UserUnit Version Extensions PageLabels Names Dests ViewerPreferences PageLayout " +
    "PageMode Outlines Threads OpenAction AcroForm StructTreeRoot MarkInfo Lang SpiderInfo OutputIntents OCProperties " +
    "Perms Legal Requirements Collection NeedsRendering SinglePage OneColumn TwoColumnLeft TwoColumnRight TwoPageLeft " +
    "TwoPageRight UseNone UseOutlines UseThumbs FullScreen UseOC UseAttachments Length Filter DecodeParms FFilter " +
    "FDecodeParms ASCIIHexDecode ASCII85Decode LZWDecode FlateDecode RunLengthDecode CCITTFaxDecode JBIG2Decode " +
    "DCTDecode JPXDecode Crypt Predictor Colors BitsPerComponent Columns EarlyChange EndOfLine EncodedByteAlign Rows " +
    "EndOfBlock BlackIs1 DamagedRowsBeforeError JBIG2Globals ColorTransform First Last Next Prev Title Dest Action Flags " +
    "Limits Nums ExtGState ColorSpace Pattern Shading XObject Font ProcSet Properties Text ImageB ImageC ImageI Image " +
    "Form Width Height ImageMask Mask Decode Interpolate Alternates SMask SMaskInData Name Matrix BBox FormType Matte " +
    "Default Identity Normal Compatible Multiply Screen Overlay Darken Lighten ColorDodge ColorBurn HardLight SoftLight " +
    "Difference Exclusion Saturation Color Luminosity Alpha Transparency Isolated Knockout DeviceGray DeviceRGB " +
    "DeviceCMYK CalGray CalRGB ICCBased Indexed Separation DeviceN NChannel WhitePoint BlackPoint Gamma Range Alternate " +
    "Colorants Process Components MixingHints Solidities PrintingOrder DotGain None All Cyan Magenta Yellow Black " +
    "PatternType PaintType TilingType XStep YStep ShadingType Background AntiAlias Coords Domain Function Functions " +
    "Extend VerticesPerRow BitsPerCoordinate BitsPerFlag FunctionType Size BitsPerSample Order Encode Bounds Type0 Type1 " +
    "Type3 MMType1 TrueType CIDFontType0 CIDFontType2 BaseFont FirstChar LastChar Widths FontDescriptor Encoding ToUnicode " +
    "FontBBox FontMatrix CharProcs DescendantFonts CIDSystemInfo CIDToGIDMap FontName FontFamily FontStretch FontWeight " +
    "ItalicAngle Ascent Descent Leading CapHeight XHeight StemV StemH AvgWidth MaxWidth MissingWidth FontFile FontFile2 " +
    "FontFile3 CharSet Style CIDSet Registry Ordering Supplement CMap CMapName WMode UseCMap BaseEncoding Differences " +
    "MacRomanEncoding MacExpertEncoding WinAnsiEncoding StandardEncoding PDFDocEncoding Type1C CIDFontType0C OpenType " +
    "Length1 Length2 Length3 Condensed Expanded Medium SemiCondensed SemiExpanded Annot Rect Border Link FreeText Line " +
    "Square Circle Polygon PolyLine Highlight Underline Squiggly StrikeOut Stamp Caret Popup FileAttachment Sound Movie " +
    "Widget PrinterMark TrapNet Watermark Redact RichMedia QuadPoints Open State StateModel Marked Unmarked Accepted " +
    "Rejected Cancelled Completed Review Subj CreationDate ModDate Popup Comment Help Insert NewParagraph Note Paragraph " +
    "Approved Experimental NotApproved AsIs Expired NotForPublicRelease Confidential Final Sold Departmental ForComment " +
    "TopSecret Draft ForPublicRelease GoTo GoToR GoToE Launch Thread Hide Named SubmitForm ResetForm ImportData JavaScript " +
    "SetOCGState Rendition GoTo3DView NextPage PrevPage FirstPage LastPage NewWindow Fields NeedAppearances SigFlags " +
    "Push Invert Outline Toggle DocMDP UByteRange ByteRange Reference TransformMethod TransformParams Reason Location " +
    "ContactInfo Cert Changes Adobe.PPKLite StructElem RoleMap ClassMap ParentTree ParentTreeNextKey IDTree ActualText " +
    "MCID MCID Artifact Span Document Part Sect Article BlockQuote TOCI Index NonStruct Private Table Head Body Foot " +
    "THead TBody TFoot Quote Code Figure Formula Caption Ruby Warichu Layout List PrintField Placement Block Inline Before " +
    "Start WritingMode BackgroundColor BorderColor BorderStyle BorderThickness Padding SpaceBefore SpaceAfter StartIndent " +
    "EndIndent TextIndent TextAlign BlockAlign InlineAlign LineHeight BaselineShift TextDecorationType ListNumbering " +
    "Decimal Disc UpperRoman LowerRoman UpperAlpha LowerAlpha RowSpan ColSpan Headers Scope Summary Column Both Middle " +
    "Center Justify After Solid Dashed Dotted Double Groove Ridge Inset Outset Hidden Auto OCGs OCMD Intent Usage View " +
    "Design Print Export Zoom User PageElement Toggle Unchanged BaseState AnyOn AllOn AnyOff AllOff Category Event Locked " +
    "RBGroups ListMode AllPages VisiblePages CreatorInfo Creator Language Preferred Subtype HideToolbar HideMenubar " +
    "HideWindowUI FitWindow CenterWindow DisplayDocTitle NonFullScreenPageMode Direction ViewArea ViewClip PrintArea " +
    "PrintClip PrintScaling Duplex Simplex AppDefault NumCopies OutputIntent OutputCondition OutputConditionIdentifier " +
    "RegistryName Info DestOutputProfile GTS_PDFX GTS_PDFA1 ISO_PDFE1 Suspects UserProperties Author Subject Keywords " +
    "Producer Trapped True False Unknown TransferFunction Halftone HalftoneType HalftoneName Frequency Angle SpotFunction " +
    "Perceptual AbsoluteColorimetric RelativeColorimetric FitH FitV FitR FitB FitBH FitBV ExtensionLevel BaseVersion ADBE " +
    "Helv ZaDb Yes_ Attached Attestation Volatile Printer Trailer Root Encrypt Measure Viewport Lock Include Exclude " +
    "Base Configs Desc EmbeddedFiles FixedPrint InkList IsMap MaxLen Namespaces OverlayText Path Phoneme PhoneticAlphabet " +
    "PreserveRB Repeat RoleMapNS Unix UseBlackPtComp Vertices"
  ).split(" "),
);

/** What a program and a page are told by, whatever a passage says. */
const KEPT_UNDER = new Set("Type Subtype CMapName Filter FFilter".split(" "));
/** What a font is called by. One made of somebody's hand is often called by them; one word of it says nothing. */
const OF_FONT = new Set(["BaseFont", "FontName"]);

export class Names {
  private readonly passages: Passages;
  private readonly made = new Map<string, string>();
  constructor(passages: Passages) {
    this.passages = passages;
  }

  /** Whether a name of its maker's, under `key`, repeats a removed passage. */
  tells(name: string, key = ""): boolean {
    if (name.length < 2 || KEPT_UNDER.has(key) || STANDARD.has(name) || letterOf(name) !== null) return false;
    if (OF_FONT.has(key)) return this.passages.inNameOf(name);
    const says = /[\x80-\xff]/.test(name) && !/[^\0-\xff]/.test(name) ? decodeAs(bytesOf(name), "utf-8") : name;
    return this.passages.inHidden(name) || (says !== name && this.passages.inHidden(says));
  }

  /** The name to write for `name`: its own, or the one made for it. */
  of(name: string, key = ""): string {
    const made = this.made.get(name);
    if (made !== undefined && !KEPT_UNDER.has(key) && !OF_FONT.has(key)) return made;
    if (!this.tells(name, key)) return name;
    if (made !== undefined) return made;
    const to = `Renamed${this.made.size + 1}`;
    this.made.set(name, to);
    return to;
  }

  /** Whether any name was changed. */
  get any(): boolean {
    return this.made.size > 0;
  }
}
