// The contract of `found/redaction`: a copy of a file from which marked parts are gone. It takes a PDF, an office or
// OpenDocument file, a text, a web page or a picture, and the places to take out of it; it makes a new file without
// them, reads that file back, and answers it only where the reading proves them gone from its text, its hidden parts
// and its earlier saved states. Otherwise it refuses, and gives no copy. Pure: no storage, no clock, no words. Every
// input is untrusted bytes held to a `found/runtime-limits` row; every refusal is a returned code, never a throw.
//
// Rule: what tells. Of a passage removed these are looked for by themselves too, told by how they are written, in the
// Latin script, and by nobody's list of people: a house number with its street, as far as the street's name goes and its
// kind written out or in short, in small letters too where the kind ends it, or a box at a post office; a telephone number, with its area's number or without, and a
// mail address; any other number of six digits or more but a day, two years, a sum with a sign of money or commas, and a
// postal code; and a name, two words or three with a capital beside each other, in either order, but for titles, offices,
// months and the like, with its initials and without. Not its other words: a town, a house number or a first name alone; nor
// the name of whoever is told after a street and a comma, where a town stands. One that still stands where a reader sees it
// stops the copy as the whole passage would, of a page taken out whole too; and so does the last word of a name, written
// with a capital, by itself. One that is a word of the language too, such as Rose, or that has fewer than four letters is
// told of (`stillShown`) and stops nothing. Where no reader is shown them all are taken out. A house number and its street
// that were taken out one after the other, as from two cells, or that stand so elsewhere, count as one address.

import type { Source } from "@civicsmith/found-formats-container";
import type { Extent } from "@civicsmith/found-passages";
import { tableDown as tableDownImpl } from "./src/beside.ts";
import { findPlaces as findPlacesImpl } from "./src/find.ts";
import { redactFile as redactFileImpl } from "./src/redact.ts";
import { findUnseen as findUnseenImpl } from "./src/unseen.ts";

// ---- what is removed ----

/** A place whose content is to be removed:
 * - `extent`: a part of the document by its extent, as `found/formats` and `found/formats-pdf` place it, read as
 *   untrusted: a paragraph, a table's cell, a sheet's cell or range, a slide or a shape, a note, a comment or another
 *   part outside the body, an item of the envelope, an image, or a page of a PDF or a region of one. In an office file
 *   or a text it takes the words it covers, a slide's with those of its boxes, notes and comments, and a picture there
 *   goes by its own extent; of a PDF it takes everything it covers. A rectangle of a page is held to be made to fit words,
 *   as `findPlaces` makes it: what was drawn to fit them too, as a line beneath, goes with them, and the copy
 *   doesn't tell how wide they were, or says that it does (`followed`). Where other words stand on their line, up to a
 *   column, a drawing or a field beside them, that line is closed up: its words are written again one after another, each
 *   as its font has it, with a black mark of one length for each place covered, and nothing on it stands where it stood,
 *   nor is spaced as it was; blanks, dots and other signs that filled it up are fewer, and drawings, links and notes on it go. Where it
 *   can't be so and still say what it said, as on a picture, with words struck out, or in a script written from the right,
 *   all of it goes, and is black. Where no other words stand there, the black goes along the line as far, or to the page's
 *   edge, whatever words went. `chars`, for an extent that names one passage of text or one cell of a sheet (never a page of a PDF or a range of
 *   cells), narrows it to the characters `[from, to)` of that passage's text as `found/formats` reads it, so that a
 *   name goes and its sentence stays; of a slide's extent, those of the slide's own words, without its boxes and notes.
 *   A cell of a workbook is cut so only where it holds plain words: a number, a date, a formula or what one gave, a
 *   heading that its table names its column by, and words the format writes by codes go whole all the same, and
 *   `whole_cells` tells it where more went than was named. What stays of a cell is written as plain words, in the look of
 *   the cell.
 * - `area`: a rectangle `[x0, y0, x1, y1]` from the top left of a page of a PDF or of a picture, as it is shown (turned
 *   by its own rotation or orientation): in a picture's pixels, or in points of a PDF's page, 72 to the inch. Every
 *   letter, picture part and drawing in it goes, but for a straight rule, a ground or a shading that runs through it
 *   from side to side and is at least twice as long: that shows there only what it shows beside it. On a page it is
 *   somebody's own drawing, and the black is as they drew it.
 * - `page`: a whole page of a PDF, from zero, which stays in its place with nothing on it; or page 0, all of a picture.
 * - `metadata`: one of the file's own properties, by the name the file gives it (`Author` in a PDF, `creator` or a
 *   custom property's name in an office file) or the one its reading does (`DocumentProperties` of `found/formats`:
 *   `creator` for a PDF's `Author`). It goes wherever the file states it, under each name it has there. In a PDF
 *   `creator` is the author and `Creator` the program; in an OpenDocument file `creator` takes the author and whoever
 *   saved it last. For a picture, any name, since its details all go together. No property stays in a copy, whichever is
 *   named: naming one has what it says looked for in the file's other hidden parts too. Where a name may mean either of
 *   two properties both are looked for so, or no copy is made, and `hidden_words` tells that more than one went. */
export type Place =
  | { readonly at: "extent"; readonly extent: unknown; readonly chars?: readonly [from: number, to: number] }
  | {
      readonly at: "area";
      readonly page: number;
      readonly box: readonly [x0: number, y0: number, x1: number, y1: number];
    }
  | { readonly at: "page"; readonly page: number }
  | { readonly at: "metadata"; readonly field: string };

/** The formats of which a redacted copy is made: `found/formats`' names for them. */
export type RedactableFormat =
  | "pdf"
  | "docx"
  | "xlsx"
  | "pptx"
  | "odt"
  | "ods"
  | "odp"
  | "delimited"
  | "html"
  | "text"
  | "json"
  | "xml"
  | "jpeg"
  | "png";

// ---- a copy ----

/** Something the copy leaves out that no place named, since it could hold what was removed out of a reader's sight. The
 *  caller tells readers of the copy, who would otherwise think it whole. */
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
export type LeftOut =
  /** Earlier saved versions of the file, and a shared workbook's log of what its cells held. */
  | "earlier_versions"
  /** What a file says of itself: every property it states, in each of its records, whatever that says; and a picture's own
   *  details, one within a document too: camera, place, time, a small picture of it. */
  | "file_details"
  /** Data a program keeps for itself: private data, bound data stores, printer settings, calculation order, a drawing
   *  written a second time for a program, a picture that nothing an office file shows names; of a workbook in which a
   *  cell was removed, all that it keeps beside its cells and that isn't known to be harmless, such as its queries, its
   *  scenarios, the cells an XLSX kept of other workbooks (an OpenDocument one has them as a
   *  sheet, which stays and is searched as any), and the fields or the picture that a cell holds beside its words; of a web
   *  page its comments, its templates, and the descriptions and attributes that nothing of the page is shown by. */
  | "program_data"
  /** Files attached or embedded, and sound and video; of a web page all that it carries in itself, its pictures too, and
   *  a picture at an address that holds many digits of which it can't be told what they say. */
  | "attached_files"
  /** Macros, scripts and actions. */
  | "active_content"
  /** Digital signatures, which no longer hold for a changed file. */
  | "signatures"
  /** Small pictures of the pages. */
  | "thumbnails"
  /** Text a PDF states for those who cannot see its pages, all of it; and what an office file states so in the passages
   *  changed, with the names of the drawings in those. */
  | "text_descriptions"
  /** Lines, shapes and small pictures drawn in the page that reached into an area removed and went whole, or stood on a line
   *  that was closed up, as what underlines its other words; what a picture
   *  that a PDF's words stood on showed beside them on their line, as far as the black over them goes; in an office
   *  file, pictures that went black with a marked one, or with words, since they stand in one drawing with it. */
  | "drawings"
  /** Comments, form fields and other notes laid on a page that reached into an area removed from beyond it, and went
   *  whole; and notes on a line that was closed up. */
  | "notes"
  /** Links in the passages changed, and those of a page that reached into an area removed or lay on a line closed up. */
  | "links"
  /** Words deleted with changes tracked, in the paragraphs changed; the whole log of an OpenDocument workbook's. */
  | "tracked_changes"
  /** What else stood in a workbook's cells of which only some characters were named, and which could only go whole: a
   *  number, a date, a formula or what one gave, a table's heading. And what formulas anywhere in the workbook gave: a
   *  mark stands for it, and the formula stays, so that a program works it out anew. A result stays only where the
   *  formula is made of numbers, texts, signs of reckoning and comparison, single cells and ranges with both ends
   *  written, and functions of a short list, such as SUM, AVERAGE, COUNT, ROUND, IF and LEFT, and where none of those
   *  cells had anything removed or lost its own result. So every other formula loses it, whatever it reads: one with a
   *  name, a look-up, a sum by a condition, an array, a table's column, a whole column or row, or another workbook. */
  | "whole_cells"
  /** What a chart kept, its titles too, and the words of a shape that shows a cell, unless all it is drawn from is ranges
   *  with both ends written in which nothing was removed and no formula lost its result. It stays, and a program draws
   *  it anew from the cells. */
  | "chart_values"
  /** Fonts carried in the file, where they would have told which letters were removed, or where no page shows text in
   *  them: what a form's field or a note says in one stays whole, in a plain font of the reader's, a check box's sign too
   *  where its font was ZapfDingbats. */
  | "fonts"
  /** Words where no reader is shown them, and so could not be marked, that repeated a passage removed or stood in one
   *  removed whole: a field's code, a web page's styles and attributes. Whatever they say: a PDF's bookmarks, the words
   *  before its pages' numbers, what its form's fields are described by, who wrote a comment or a layer; the names of an
   *  office file's writers, beside its comments and tracked changes, and the folder it lay in; a web page's title. Of a workbook in
   *  which a cell was removed, what its form's controls were set to, and properties linked to a cell. And what a
   *  PDF still held that none of its pages leads to, whatever it says: pages taken out of it, and the form fields and
   *  comments that no page lists; and the letters and annotations that show nothing, of a page marked by sight
   *  (`bySight`) and on a line that lost words. */
  | "hidden_words";

/**
 * A redacted copy, read back and proved: its bytes, its media type and format, and what it leaves out beside the places
 * named, each once. A text's place shows a mark of one fixed length, which tells nothing of what stood there; an area
 * and a page of a PDF show black; the paragraphs, cells, slides and pages keep their numbers.
 *
 * `unsought` lists, by their index, the places of which some words were not looked for in the rest of the copy, because
 * they are too few to be told from chance (under four letters or digits; under two of a script written without spaces)
 * or are in a picture, which is not read here: what is proved of those is that they are gone from the place itself.
 * `stillShown` lists where a removed passage still stands in the copy, where the caller asked for that to be allowed or said that it stays; and,
 * whatever they asked, where a reader sees the last word of a name in it by itself, written with a capital, that is too short
 * or too common a word to stop a copy, or what the
 * caller lets stand so (`namesMayStand`, `homesMayStand`): a person looks there. Of the places in `mayStand` it says only where their words stand out of sight. `unread` lists where the copy may show words that could not be looked through, so that a person must:
 * each picture of an office file no place named, by its hash; each page of a PDF that still shows a picture, or letters
 * whose font does not say which they are; and the whole of a document whose pictures have no place of their own. Of a
 * file that is itself a picture, `unsought` tells it. Of a web page, a text, JSON, XML and a delimited file it is empty: a
 * page's copy holds nothing that was not read, and a text in which something can't be is refused.
 *
 * `followed` lists, by their index, the places of a PDF given by a rectangle of the page's own space by which the page
 * still shows how wide the words were, or may, so that whoever knows them for one of a few could measure which. A line's
 * own width is hidden by closing it up (`Place`). A place is listed unless its line is shown to stand free on the page, so
 * that nothing which stays there can have been fitted to it; one in a layout that nobody thought of is listed too. Shown is
 * that by all of these: nothing ends the line, on either side, but the sign before a part of a list; it is level, and its
 * blanks are as wide as others of the page; it begins at the page's margin as others do, or is set to the right or the middle as two
 * more are; its letters are as large as some on another line; nothing is drawn beneath the words or raised beside the line;
 * the words aren't several parts of the file's structure; and on the rows around it, up and down to the first that runs on
 * past its end as a sentence does, nothing begins behind that end, no column, no word by itself, and no side of a drawing, a field or a
 * note, but words set by the sheet (to its middle or its right margin), and what is drawn beneath another line's words or, half as
 * wide as the sheet, in its middle; nor does a column begin or end behind it both over the line and beneath it. So one in a sentence, a list or a
 * letter's text is seldom listed; one in a table, a form, a box, a letterhead's block or a page of two columns nearly always
 * is, whether or not the words did set the width, which nobody can tell. A larger area drawn there by
 * hand hides it: of a column, the whole table or page. Of any other file it is empty.
 *
 * What is looked for of a passage: the whole of it, by its letters and digits alone, so across ends of lines, hyphens
 * and accents; and by itself each part of it that tells somebody (rule: what tells). Words in a picture aren't read.
 *
 * Not looked for: a passage of one word, or of fewer than eight letters or digits, where it is run on to another word
 * (any other is found run on too, but for a figure run on to a figure); a word or a figure among the format's own, such
 * as widths, counts and the names of its parts; what a font or a colour profile carried in the file says of
 * itself or is called, but for a name (rule: what tells), by which the font is then called no longer and is written anew; and in a text what `found/formats` does not tell as a file (`ActivePart`), such as a short run of digits to
 * the base 64 that is no text, or words encrypted, digested or run together by a program, a name in the code of a
 * site's address (`xn--`) among them; and a passage whose letters are written in another order than they are read in, or
 * with their sounds between them (ruby).
 *
 * Not proved, since no reading of the copy can tell: that a person cannot work out what was removed from what is left,
 * such as a total beside the other figures (but for what a workbook's formula gave, `whole_cells`), a sentence about it,
 * the place of a row in a list sorted by it, or, on a page of a PDF, of a place in `followed`, the width of a column, a box
 * or a block, the size of letters shrunk to fit, or how many words of it were marked. Nor, of any place there: where its
 * line broke, and over how many lines the words ran, which in a text that runs on from line to line tells how wide they were
 * but for the width of the next line's first word: that is so of nearly every place in one, so no place is listed for it, and
 * whoever shows a copy to the one who judges it says it of every copy; how small a program made a whole page to fit its widest row; whether its
 * letters were set apart by more than a seventh of their height; by chance, what stands by it just as words of a sentence would: a line that begins as others
 * do though a block beside it was as wide as it, or a column blank on the words' own row that on the rows around it stands
 * off, to a sixteenth of a letter's height, by a blank between words, or a hundredth of a point in where a line stands that a
 * program reached by rounded steps over the words; and what an area drawn by hand leaves in sight beside it. Nor, of the
 * file's fonts: which of them the words stood in, since a font written anew can be told from one left as it was. A program
 * may take a letter that one font lacks from another, or write a font in another way because of one letter, so that words
 * with such a letter may be known from words without. Else the page says nothing of how many letters went, where each stood
 * or how far they reached. Nor does what stands in a font tell which letters went, or in which order they first came; nor
 * a PNG's rows, by how they are written, what they showed; nor an office file, by its runs, the marks of its spelling
 * checker and of languages, the widths and heights that a program fits to a cell or a box, a column's filter, and where a
 * removed cell's link leads.
 */
export interface Redacted {
  readonly ok: true;
  readonly bytes: Uint8Array;
  readonly mediaType: string;
  readonly format: RedactableFormat;
  readonly leftOut: readonly LeftOut[];
  readonly unsought: readonly number[];
  readonly stillShown: readonly Extent[];
  readonly unread: readonly Extent[];
  readonly followed: readonly number[];
}

// ---- refusals ----

/** Why no copy is given. Refusing the same file and places again gives the same refusal, but for a source that did not
 *  give its bytes. */
export type RedactCode =
  /** No copy is made here of files of this kind. Letters are among them, a mailbox and the body of one in parts too: each
   *  part is written in its own way, and one form of a letter's words says again what another does. */
  | "kind_not_redacted"
  /** A place named is not in the file, or nothing is there to remove; `place` is its index. */
  | "place_unknown"
  /** The file could not be read, or is over what is held here. */
  | "file_unreadable"
  /** What was to be removed could still be found, or the copy could not be shown to be without it. No copy is kept. */
  | "removal_unproven";

/** What a refusal rests on, for the member's next step and for logs. */
export type RedactDetail =
  /** The file's kind is recognised, or is none, and no copy of it is made here. */
  | "format"
  /** The picture is coded in a way that is not rewritten here (a progressive JPEG, an interlaced PNG). */
  | "picture_coding"
  /** No place was given: a copy with nothing removed is no redaction. */
  | "no_places"
  /** The place is not of the shape a place takes. */
  | "place_malformed"
  /** The file has no such part, page, area or property. */
  | "place_absent"
  /** The place holds nothing: no words, no picture, no drawing. */
  | "place_empty"
  /** The place is of a kind this format is not marked by: a run of a PDF page's text, which is marked by its area; the
   *  whole document; an area of an office file. */
  | "place_kind"
  /** The source did not give its bytes. */
  | "source"
  /** The file is over the most bytes a copy is made of (`limit.document.clean_bytes`, the inline figure), or one of its
   *  parts, or one paragraph, note or slide, is over its own limit; or a file, however few its bytes, would take more
   *  memory or more reading than one copy may: a PDF by its objects, an office file by the largest of its parts and by
   *  all of them unpacked, a text or a web page by its paragraphs and its tags. */
  | "too_large"
  /** The file is encrypted, or opens with a password. */
  | "encrypted"
  /** The file is damaged, or not what its kind should be. */
  | "damaged"
  /** A removed passage still stands in the copy where a reader sees it; `shownAt` says where, and `stands` what. One that
   *  stands over cells of a delimited file beside each other, as a first and a last name, is told by each of them. Marking those
   *  places too answers it, or saying of each such word that it stays. */
  | "still_shown"
  /** A removed passage still stands in the copy in a hidden part that could not be emptied. */
  | "still_hidden"
  /** Words in the place, or invisible words anywhere, are written in a font that does not say which letters they are, so
   *  they could not be looked for in the rest of the copy. */
  | "letters_unknown"
  /** Where the letters stand on the page could not be told. */
  | "letters_unplaced"
  /** On a page marked by sight (`bySight`), whether some of its letters show could not be told, as where they are pale and
   *  stand on a picture. The whole page can be marked instead. */
  | "letters_unseen"
  /** A font of the file, by its program or by what lists its letters, would tell which were removed, and could not be cut
   *  down; or a form's field or a note, which a reader draws itself, was in such a font and has letters or signs that no
   *  plain font of the reader's surely shows. Marking the field too, by an area over it, answers the latter. */
  | "font_tells"
  /** What a page of a PDF paints is stored in a way not read here, so that what it shows, and hides, could not be told. */
  | "page_unread"
  /** A picture that reaches into the area is coded in a way that cannot be rewritten here; or a workbook keeps a picture
   *  of cells, unless they are a range with both ends written in which nothing was removed and no result was lost. */
  | "picture_unread"
  /** A drawing in the area is made in a way whose parts cannot be told apart (a pattern, a mask or a mesh). */
  | "drawing_unread"
  /** The file holds a part whose content cannot be judged here: an embedded object, a control; in a workbook in which
   *  a cell was removed a pivot table, a scenario's sheet (OpenDocument), and any other thing that isn't known to be
   *  harmless and that the file would be damaged without; in a text, JSON, XML or a delimited file, a file written in its characters, or an address of its own
   *  (`data:`) that holds no text. */
  | "part_unread"
  /** The copy read back differs from the original where nothing was to change, or does not read back whole. */
  | "copy_differs"
  /** The making of the copy itself failed, by a defect of its own and no fault of the file's. */
  | "failed";

/** One thing that was removed and that a reader still sees elsewhere: `key`, by which the caller says at once of every way
 *  in which it is written that it stays (`RedactOptions.stays`), the same each time the same is removed from the same file;
 *  `says`, the words as they stand in what was removed, cut off past 120 characters, or `null` where no words tell, as of a
 *  picture that another page shows whole; whether it may stay, as nothing in `neverStand` may; `at`, where it stands, by the
 *  indexes of `shownAt`; and `many`, at how many places, those past the hundred that `shownAt` names among them. */
export type StillStands = {
  readonly key: string;
  readonly says: string | null;
  readonly mayStay: boolean;
  readonly at: readonly number[];
  readonly many: number;
};

/** A copy not made: the code; what it rests on; the index of the place it concerns, else `null`; and, for
 *  `still_shown`, the places of the copy where a removed passage still stands (at most 100), which are the original's
 *  own, and what stands there, at most 200 such, the rest of which a next try tells. Nothing but `stands` holds a word of the
 *  file. */
export interface RedactRefusal {
  readonly ok: false;
  readonly code: RedactCode;
  readonly detail: RedactDetail;
  readonly place: number | null;
  readonly shownAt: readonly Extent[];
  readonly stands: readonly StillStands[];
}

// ---- the act ----

/** How a copy is made. `declaredType` is the media type the file was served or stored under, which tells a delimited
 *  file, JSON and XML from other text. `shownElsewhere` says what becomes of a removed passage that stands in another
 *  place where a reader sees it: `refuse` (the default), or `allow`, which gives the copy and says where
 *  (`stillShown`); in a hidden part it is never allowed. `stays` allows it for some words alone, each by its key
 *  (`StillStands`), wherever a reader sees them, as `allow` does for all. `mayStand` allows it for some places alone, each by its index in
 *  `places`, whatever `shownElsewhere` says: the words taken out there are gone from the place, are looked for in every
 *  hidden part, and may stand anywhere the document shows them, as the "Black" of a race's column may where James Black
 *  is taken out of the names. The copy isn't refused for them there, and `stillShown` doesn't list them: the caller
 *  answers for where else they are read. **Out of sight they are held to `shownElsewhere` as any others are:** in an
 *  office file's comments, notes to a speaker, tracked deletions, words said of a picture, and hidden sheets, slides,
 *  shapes and paragraphs; in what a PDF lays over its pages, a form's fields among it; and in what a web page's element
 *  hides by `hidden` or a style of its own. A row or a column that a sheet hides, hidden words within a paragraph that
 *  shows others, what a style sheet hides, and all that a page of a PDF writes, off its edge, invisible or on a layer
 *  switched off too, count as in sight. What another place takes out in the same words is looked for all the same, and
 *  an index that no place has changes nothing.
 *
 *  `namesMayStand` and `homesMayStand` list places, each by its index, of which a part that stands elsewhere by itself
 *  (rule: what tells) doesn't stop the copy: the former its names and other numbers, the latter its addresses, telephone
 *  numbers and mail addresses. The passage as a whole stops it all the same, and where no reader is shown them the parts
 *  are taken out as any are.
 *
 *  `neverStand` lists places, each by its index, whose words may be read nowhere else, whatever `shownElsewhere`, `stays` and `mayStand`
 *  allow: the copy is refused as `still_shown`. It binds the passage whole, and each address, telephone number and mail
 *  address in it by itself, unless it is a page taken out whole or has more than forty words, of which nobody said which
 *  address was meant. A name beside them may stand where the others allow it.
 *
 *  `together` lists places that are the pieces of one thing, each by its index in `places` and in the thing's own order,
 *  as `findPlaces` gives them for an address whose house number and street stand in two cells. They are looked for
 *  as the whole that they make, and as what of it is a house number with words after it; not each by itself, or a street
 *  called Main would refuse a copy that says "Main contractor". Pieces of which one says nothing that can be read or
 *  several things, as a line of a page does that a comment lies on, and more than twelve, are looked for each by itself;
 *  so is a place that a list of its own names, which is a thing by itself as well as a piece of another.
 *
 *  `bySight` names the places, each by its index in `places`, that somebody marked by what they saw. Of those that lie on
 *  a page of a PDF, where one lies on a picture, or on no letter that shows, every letter goes from that page that shows
 *  nothing, wherever it stands, since a scan's words may be written there again, set off from it: letters drawn
 *  invisible, off the page, clipped away, smaller than a point, without ink or an outline, in the colour of what is beneath
 *  them, on a layer switched off, or beneath a picture or a shape painted after them; and so does each annotation that the
 *  page shows nowhere. The copy tells them as `hidden_words`; they are not looked for elsewhere. Letters that show stay,
 *  and where it can't be told of one, no copy is made (`letters_unseen`). Not told: dark letters on a part of a picture as
 *  dark, letters of an older or a compact font (Type 1, CFF) that has no outline for them, and a font that calls its
 *  letters by others. Of any other kind of file it changes nothing. `yieldNow` is awaited between slices of long work; no answer depends on
 *  it, and one that throws is ignored. */
export interface RedactOptions {
  readonly declaredType?: string | null;
  readonly shownElsewhere?: "refuse" | "allow";
  readonly stays?: readonly string[];
  readonly mayStand?: readonly number[];
  readonly namesMayStand?: readonly number[];
  readonly homesMayStand?: readonly number[];
  readonly neverStand?: readonly number[];
  readonly together?: readonly (readonly number[])[];
  readonly bySight?: readonly number[];
  readonly yieldNow?: () => unknown;
}

/**
 * Makes a redacted copy of the file `source` gives, without what `places` name, or refuses. The source is read whole and
 * is never changed.
 *
 * The data itself goes, and is not covered: letters from the page's own text, points from a picture, cells with their
 * formulas and stored strings. The file is written afresh from what is left, so nothing of an earlier version stays in
 * it, and hidden parts that could repeat what was removed are emptied or left out (`leftOut`). The copy is then opened
 * and read as any file is, and given only where every place reads as empty, no removed passage is found in any part of
 * it, whole, by what tells in it (rule: what tells) or, in a hidden part, four words together, and everything that was not marked reads as it did. Never rejects.
 *
 * Per format: a PDF's earlier revisions, attachments, actions, signatures and second set of properties never stay, nor a
 * picture or a drawing no page paints, nor a second form of a picture, nor a carried font no page shows text in. A PDF's
 * copy is made of what its pages lead to and of its pages' numbers, form, structure and layers, each with what the
 * format says it holds and nothing else, and none of the names its maker gave fields, layers and places: a number stands
 * for those of fields and layers, and a link to a place by its name leads there all the same; where something in one can't be read, and so not judged, no copy is made. A
 * field's value that a reader draws itself stays whole, in a plain font of the reader's where its own was cut or left out. An
 * office or OpenDocument file keeps its other parts as they were, but for its properties and its writers' names; macros, embedded files and stored copies of bound data
 * never stay. Of a web page only what it shows is kept, with the attributes and styles that say how: its scripts, templates
 * and comments, what it carries in addresses of its own, and all that is not known to be for its reader go, whatever they
 * say. A text, JSON, XML and a delimited file are shown whole, and are looked through as what they say with every way of
 * writing undone (references, escapes, codes, digits to the base 64, tags). Text is written as UTF-8. A picture keeps its format and its orientation, and none of its details. A copy
 * is not made of Word's and Excel's older binary formats, of archives, nor of any format `found/formats` does not read.
 *
 * What a file says of itself never stays. This may, and is looked through for what was removed by its words alone: a
 * picture's description in an office file or a web page; the day of a comment or of a tracked change; the names of an
 * office file's sheets, styles and bookmarks; and the details of a picture in a form out of which they can't be taken, as a
 * drawing made of commands. `findUnseen` tells of what a copy holds so.
 */
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
export const redactFile: (
  source: Source,
  places: readonly Place[],
  options?: RedactOptions,
) => Promise<Redacted | RedactRefusal> = redactFileImpl;

// ---- finding what is to go ----

/** A stretch of a text, from one offset up to another. */
export interface Stretch {
  readonly from: number;
  readonly to: number;
}

/** What a text given to be looked at is: a passage, a slide's or a page's words or one cell of a table, in a word-processing document
 *  each paragraph of a cell, given with what the table says beside it (`CellBeside`); or a table's row, its cells parted
 *  by tabs, given after its cells for what stands in several of them. Of a row only a stretch that reaches into a second
 *  cell is taken. */
export type LookedAt = "passage" | "row";

/**
 * What a table says beside one of its cells, for whoever looks at a cell whose words alone don't say what it is. It is
 * only ever a reason to look more closely, never a sign that something found without it is nothing: a heading may stand
 * over what it doesn't name. So a column under "Phone" that holds years, amounts or an extension is told with that
 * heading as any other, and whoever looks judges, or asks a member.
 *
 * - `column`: the headings the cell stands under, from the top, each once, its spaces made one. No format marks them, so
 *   they are told by where words and figures stand: the cells with a letter above it in its column that stand in a row
 *   with no cell of figures alone, or over the column's first cell of figures alone. So a title above the headings, words
 *   among the data and the headings of a second table lower on a sheet may be among them. Of headings right above each
 *   other, as "Contact" over "number", both are given and the two together. For a heading over several columns, an empty
 *   cell of such a row takes the words at its left, up to 20 columns away, where its column has had no heading in itself;
 *   but not those alone in the first column, which are a title. Of more than twelve the first six and the last six are given, and none of over 120
 *   characters. Empty where no row above has words.
 * - `row`: the first filled cell of its row, where that has a letter and isn't the cell itself; else `null`. A cell over
 *   several rows is of each of them. So is one at the left of blank cells, down to the next filled one, where it stood
 *   before five digits or more, since not every format says how many rows a cell is over; but only for what stands in
 *   such a row before any words of its own, and the first row with words before its number, or with words and none, ends
 *   it: "Telephone" isn't told of "Subtotal, 3580245" below it.
 * - `before`: its row from the nearest cell before it that has a letter up to it, tabs between; empty where there is none
 *   within 20 columns.
 * - `after`: the next filled cell of its row; empty where there is none.
 *
 * A table is gone through once, from its top, however long or wide, so a cell is told what stands above it and never
 * what stands below; one that goes on over pages is one table, and so are the rows of a web page's tables with nothing
 * between them. A sheet, with all that stands on it, is one table. A cell over several columns or rows stands in the
 * first of them, and those after it in their own; of a web page's table so by HTML's rules, for its first 256 columns,
 * where one over several columns heads each of them:
 * such a cell ends with its group of rows (`<thead>`), a row that shows nothing is a row, and a table within a cell has
 * columns of its own, after which the row goes on. Where a page's markup can't be followed, its columns go by the tabs of
 * its rows.
 */
export interface CellBeside {
  readonly column: readonly string[];
  readonly row: string | null;
  readonly before: string;
  readonly after: string;
}

/** What goes down one table, for whoever holds its cells itself: `next` takes the filled cells of its next row, from the
 *  left, each with its column from 0, and answers what stands beside each, by its column. A blank one among them is
 *  answered too, and says nothing of another. */
export interface TableDown {
  readonly next: (row: readonly (readonly [column: number, text: string])[]) => ReadonlyMap<number, CellBeside>;
}

/** Begins at the top of a table that isn't a file's here, and tells of its cells what `findPlaces` tells of a file's, by
 *  the one rule (`CellBeside`), but for how many rows or columns a cell is known to be over. It holds no more of the table than its columns' headings, and a row costs as much as its
 *  filled cells, however far apart they stand. */
export const tableDown: () => TableDown = tableDownImpl;

/** One thing found: the stretch as `look` gave it; its words as the file has them; the part of the file it stands in; and
 *  the places that take it out, all of them together, as `redactFile` takes them: of a cell, its characters, and of what
 *  stands over several cells of a row those of each. A comment or a field on a page goes whole. `places` is empty where the thing is shown and no place names it: its letters' places on the page can't be
 *  told, or it stands in a web page's menus, header or footer, which are no passage of it. */
export interface FoundPlace<T extends Stretch> {
  readonly of: T;
  readonly words: string;
  readonly at: Extent;
  readonly places: readonly Place[];
}

/** What was found, in the file's order; and in `unread` where the file may show words that could not be looked through,
 *  so that a person must, as `Redacted` has it: each page of a PDF that shows a picture or letters whose font doesn't
 *  say which they are; each picture of an office file; the whole of a web page that shows any; and all of a picture. */
export interface PlacesFound<T extends Stretch> {
  readonly ok: true;
  readonly found: readonly FoundPlace<T>[];
  readonly unread: readonly Extent[];
}

/**
 * Takes a file and what looks for something in a text, looks through every text of the file that a reader is shown, its
 * notes and comments included, and answers what was found, or refuses as `redactFile` does of a file it makes no copy of
 * or can't read. A text is never cut in two for its length. What stands in two passages is not found, nor what a program
 * keeps out of a reader's sight, such as a file's own properties: `redactFile` takes out of those what repeats a passage
 * it removes. `look` may be asked of the same words twice. Never rejects.
 *
 * With each cell `look` is given what its table says beside it, in the same pass; with any other text `null`. The
 * tables are those of a delimited file, a workbook, a web page, a word-processing document and a slide, those in its
 * notes, headers, footers and text boxes among them; of a web page's list
 * each name (`<dt>`) is of the row of what it names (`<dd>`); and of JSON and XML each value is given as a cell, read
 * without its escapes, with its name as its heading, wherever between the two a line ends, and after it the name with that
 * of each thing that holds it, six at most, before it, "phone number" for "number" in "phone"; an element's own attributes
 * head its text too, `<field name="phone">`; in JSON a list of lists is a table. Of a plain text those lines are rows that
 * follow each other and that the reader of delimited files parts alike, by commas, semicolons, tabs or upright strokes,
 * and lines apart from them with as many cells: one table for each such sign, over what stands between. Where
 * cells stand among other words of one passage, `look` is asked of what stands around them too, on a slide without the
 * cells and in a text or data with them, and what is found so more than once is given once, the longest; what reaches from
 * one cell of a slide into another is found in their row alone, and of a text in the whole of it too, a tab being a blank. What a page of a PDF shows as
 * a table, or a text in any other way, is given as its words are read, and which of them are cells is not told. `at` is what the text is of: a page of a PDF,
 * a paragraph, a slide, a cell, or the whole of a web page for what stands in its menus.
 */
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
// canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
export const findPlaces: <T extends Stretch>(
  source: Source,
  look: (text: string, of: LookedAt, beside: CellBeside | null, at: Extent) => readonly T[],
  options?: Pick<RedactOptions, "declaredType" | "yieldNow">,
) => Promise<PlacesFound<T> | RedactRefusal> = findPlacesImpl;

// ---- what a file holds and no page shows ----

/** One thing that a file holds and that whoever reads its pages isn't shown:
 *  - of a workbook: `hidden_sheet`, its name in `called`; `hidden_rows` and `hidden_columns`, by their sheet and how many,
 *    with what their cells say;
 *    `stored_rows`, the rows that a pivot table keeps of what it is reckoned from; `stored_values`, the cells kept of
 *    another workbook; and `file_path`, a formula that names a file or a folder of somebody's computer;
 *  - of a slide show: `hidden_slide`, `speaker_note`, and `hidden_shape`, what is hidden on a slide, or stands beside it whole, together for each slide;
 *  - of a document: `hidden_words`, words formatted as hidden, with their whole paragraph where others of it show, and those that Word keeps to be put into a text, or for a first or an even page that the text doesn't have; of a PDF's page the letters on it that show nothing, as a scan's read
 *    words do, or white ones, or ones beneath a picture, a shape or the page's edge, and those of a drawing that no page paints; and of a web page what an element of
 *    it hides;
 *  - `deleted_words`, deleted with changes tracked; `comment`, which a program shows and paper doesn't; and
 *    `picture_text`, what the file says of a picture for those who can't see it;
 *  - `side_words`: what the file keeps beside what shows, told together: the tip of a link, the help of a form or a cell, the
 *    code of a field in Word, as of an index or a cited work, other figures kept for a sheet, and what the tags of a web
 *    page say in words, as titles; and a formula in which `look` finds something;
 *  - `choices`: all that a list in a form or beside a cell offers, of which a page shows what was chosen;
 *  - of a PDF: `layer`, one that is switched off, by its name; `hidden_picture`, one that doesn't show on its page, or that
 *    no page paints, as one cut out of a longer file brings along, and in an office file one that nothing in it names; and `hidden_note`, a comment, a field or a
 *    stamp that no page shows;
 *  - `link`, one by which somebody is written to, or a folder of their own opened, or in which `look` finds something;
 *  - `names`: of bookmarks, styles, defined names, fonts and the like, which `called` tells apart (`NamesOf`), in `says`. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export type UnseenKind =
  | "hidden_sheet"
  | "hidden_rows"
  | "hidden_columns"
  | "stored_rows"
  | "stored_values"
  | "file_path"
  | "hidden_slide"
  | "hidden_shape"
  | "speaker_note"
  | "hidden_words"
  | "deleted_words"
  | "comment"
  | "picture_text"
  | "side_words"
  | "choices"
  | "layer"
  | "hidden_picture"
  | "hidden_note"
  | "link"
  | "names";

/** What the names of a `names` are of. Those that every file of its format has, or that read as a
 *  program's own do ("Picture 4"), aren't told, unless `look` finds something in one. `shapes` are those of shapes, slides
 *  and sections; the `styles` of a PDF are the kinds of its structure's parts. */
export type NamesOf =
  "bookmarks" | "styles" | "defined_names" | "tables" | "connections" | "tags" | "controls" | "shapes" | "fonts";

/** One thing unseen: where it stands, as far as an extent names it; what it is called, `null` where nothing calls it; how
 *  many there are, where more than one is told together or what it holds is counted, as letters, rows and columns are; the first of a run of rows or columns; its
 *  words, cut off past 200 characters, `null` where it has none or they aren't read; what `look` found in all of them, up to 20 things, and whether there are
 *  `more`. A link, or what is said of a picture, that stands in many places is told once, by the first. */
export type Unseen<T> = {
  readonly what: UnseenKind;
  readonly at: Extent | null;
  readonly called: string | null;
  readonly many: number | null;
  readonly first: number | null;
  readonly says: string | null;
  readonly found: readonly T[];
  readonly more: boolean;
};

/** What can't be told of a file, so that it may hold more than is listed:
 *  - `letters`: whether some letters of a page show, as pale ones on a picture;
 *  - `pictures`: whether all of a page's pictures show, since something is painted over them, a mask or a layer may hide some of them, they are
 *    cut, or reach past its edge; or which of the file's pictures no page shows, where a page wasn't read whole;
 *  - `faint`: whether some words show, which are written in white, on black or very small, or by a style that may hide them;
 *  - `beneath`: whether all words and pictures of a slide, a text or a sheet show, since something lies over them or a part of them, or a shape
 *    reaches past its slide's edge or states no place;
 *  - `page`: what a page shows at all, which couldn't be read, or is too much to be gone through;
 *  - `style_sheet`: what a web page's style sheets hide;
 *  - `part`: what a part of the file holds, which isn't read here;
 *  - `words`: whether some of its words are hidden, or deleted, or which those are in a paragraph that has both;
 *  - `more`: there are more things than are listed, which are 500, and as many again in which `look` finds something. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type UnseenUntold = {
  readonly why: "letters" | "pictures" | "faint" | "beneath" | "page" | "style_sheet" | "part" | "words" | "more";
  readonly at: Extent | null;
};

/** What was found that a file holds and no page shows. It is never all that may be there: each format has places that are
 *  looked for neither to list nor to say untold, as a drawing off a text's paper, an element of a web page laid over others by a style
 *  of its own, a table that Calc keeps of another file, a string or a header that a workbook doesn't use, the colors under a PNG's
 *  clear parts, a PDF field whose value isn't what it draws, and a slide that only its animation covers. So whoever shows
 *  the list says beside it, by its `format`, that it may not be everything. */
export type UnseenRead<T> = {
  readonly ok: true;
  readonly format: RedactableFormat;
  readonly holds: readonly Unseen<T>[];
  readonly untold: readonly UnseenUntold[];
};

/**
 * Takes a file, and what looks for something in a text, and answers what it found that the file holds and no page of it shows, read from
 * the file itself: each thing once, in the file's order by its kind. It is asked of a copy before it goes out, since a copy
 * keeps these (`found/images`' `cleanDocument`, and `redactFile` but for what it takes out). What it looked for and can't tell is told as that, and never as nothing. Of a
 * text, a delimited file, JSON and XML there is none: they are shown whole. Of a picture none is told: what it was made from is no part of its file. It refuses as `findPlaces` does. Never rejects.
 */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
export const findUnseen: <T>(
  source: Source,
  look: (text: string) => readonly T[],
  options?: Pick<RedactOptions, "declaredType" | "yieldNow">,
) => Promise<UnseenRead<T> | RedactRefusal> = findUnseenImpl;
