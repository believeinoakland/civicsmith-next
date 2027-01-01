// The sentences of what goes out and of what a document's page holds back from nobody: what a copy holds that no page
// shows, a photo nothing in which can be covered, a copy with parts covered, an account removed for good, and what is
// said of a file as it is added. They are no package's code; `screens.ts` takes them in.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ScreenWord } from "./outside/screens.ts";

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const GOES_OUT_SCREEN_WORDS = {
  "screen.add.file-empty": {
    en: "This file is empty: there is nothing in it to add. Choose the file again, or save it again first.",
  },
  "screen.add.held-back": { en: "It is held back: the safety check found a threat in it" },
  "screen.add.held-back-says": {
    en: "Nobody can open, search or cite it until it is released. Its page says what was found, and who can release it.",
  },
  "screen.add.leave-account-means": { en: "Closes this. The account stays as it is." },
  "screen.add.not-checked": { en: "Its safety check hasn't ended" },
  "screen.add.not-checked-says": { en: "Until it is cleared, the file can't be read, searched or cited." },
  "screen.add.not-same-file": {
    en: "That is not the same file, though it has the same size. Nothing was sent, and this upload still waits. Choose the file that you began with, or stop this upload and add the other one by itself.",
  },
  "screen.add.remove-account": { en: "Remove it for good" },
  "screen.add.remove-account-means": {
    en: "Taking an account back leaves its words where they can be read. Removing it deletes them, and that can never be undone.",
  },
  "screen.case.holds-home": { en: "A home address or phone number may stand in it:", protected: true },
  "screen.case.holds-home-more": { en: "There are more than these in it.", protected: true },
  "screen.case.holds-look": {
    en: "What was found in it that no page shows is listed here. All of it goes out with the copy. If some of it shouldn't, leave the document out, or add a file without it.",
    protected: true,
  },
  // What isn't looked for in a copy's file, by its kind: said beside every list, which is so never called complete.
  "screen.case.holds-missed-pdf": {
    en: "This may not be everything. For example, Civicsmith doesn't look for a field of a form that keeps another answer than its page shows.",
    protected: true,
  },
  "screen.case.holds-missed-presentation": {
    en: "This may not be everything. For example, Civicsmith doesn't look for something on a slide that only an animation covers, or for what a picture keeps under its see-through parts.",
    protected: true,
  },
  "screen.case.holds-missed-spreadsheet": {
    en: "This may not be everything. For example, Civicsmith doesn't look for words that no cell uses any more, a header that isn't printed, cells kept of a linked file, or what a picture keeps under its see-through parts.",
    protected: true,
  },
  "screen.case.holds-missed-text": {
    en: "This may not be everything. For example, Civicsmith doesn't look for a drawing that stands off the paper, or for what a picture keeps under its see-through parts.",
    protected: true,
  },
  "screen.case.holds-missed-web": {
    en: "This may not be everything. For example, Civicsmith doesn't look for words that another part of the page lies over.",
    protected: true,
  },
  "screen.case.holds-many": { en: "How many: {count}" },
  "screen.case.holds-from": { en: "from number {count} on" },
  "screen.case.holds-rest": { en: "More of the same kind: {count}" },
  "screen.case.holds-places": { en: "more places: {count}" },
  "screen.case.holds-none": { en: "Nothing was found in it that no page shows." },
  "screen.case.holds-open": { en: "Things in the copy that no page shows" },
  "screen.case.holds-open-means": {
    en: "Goes through the copy's own file, and lists what it finds there, such as hidden sheets, layers that are off, notes and names.",
  },
  "screen.case.holds-page": { en: "page {count}" },
  "screen.case.holds-unread": {
    en: "The copy's file couldn't be gone through, so it isn't known what it holds that no page shows. Look through it yourself before it goes out.",
    protected: true,
  },
  "screen.case.holds-untold": { en: "This can't be told, so look there yourself:", protected: true },
  "screen.document.holds-see": { en: "See the litigation holds, and who placed each" },
  "screen.document.photo-look": { en: "Having looked through it" },
  "screen.document.photo-nothing-needed": {
    en: "Say that you looked and there is nothing to cover, or where anybody can get this photo. If something in it has to be covered, add another file of it.",
  },
  "screen.document.photo-none-covered": {
    en: "Nothing in this photo can be covered, in any copy of it. So mark no area here. If a person, a license plate, a home address or a phone number has to be covered, this file won't do.",
  },
  "screen.document.file-empty": {
    en: "This file is empty. It has nothing in it to read, search or cite.",
  },
  "screen.file.covered-approve": { en: "Go to the document to approve it" },
  "screen.file.covered-approved": { en: "This is the copy with parts covered. It was approved." },
  "screen.file.covered-brought": {
    en: "A member made it with a tool of their own, and Civicsmith proved nothing of what it still holds.",
    protected: true,
  },
  "screen.file.covered-copy": { en: "the copy with parts covered" },
  "screen.file.covered-made-here": {
    en: "Civicsmith made it from the document. Look through it here, and check that everything is covered.",
  },
  "screen.file.covered-see": { en: "See the approved copy" },
  "screen.file.covered-waits": { en: "This is the copy with parts covered. Nobody has approved it yet." },
} as const satisfies Readonly<Record<`screen.${string}`, ScreenWord>>;
