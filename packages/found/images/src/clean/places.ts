// The addresses that a document leads to. One on the web is kept; one of a file on somebody's computer or network says
// whose it is, by a folder or a name, and leads a reader nowhere.

/** An address that leads somewhere from wherever it is read. */
const OUTWARD =
  /^\s*(?:(?:https?|ftps?|mailto|tel|sms|news|urn|doi|geo|about):|#|www\.|(?:[a-z0-9-]+\.)+[a-z]{2,}\/|$)/i;
/** Whether an address leads to a file where the document lay, one beside it too. */
export const isLocal = (address: string): boolean => !OUTWARD.test(address);

const DRIVE = "[a-z]:[\\\\/]";
/** Whether a text is the path of a file on a computer or a network. */
const PATH = new RegExp(`^\\s*(?:file:|/?${DRIVE}|\\\\\\\\|/(?:Users|home|Volumes|private)/)`, "i");
export const isPath = (text: string): boolean => PATH.test(text);
/** The same of an address in a web page, where one may begin with any folder of its site. */
const PAGE_PATH = new RegExp(`^\\s*(?:file:|/?${DRIVE}|\\\\\\\\)`, "i");
export const isPagePath = (address: string): boolean => PAGE_PATH.test(address);
/** Whether an instruction of a field, as Word writes one, names such a path anywhere. */
export const namesPath = (instruction: string): boolean => /file:|(?<![a-z])[a-z]:[\\/]|\\\\\\\\/i.test(instruction);
/** Whether a picture's name is that of the file it was put in from, or its path. */
export const isFileName = (name: string): boolean => isPath(name) || /\.[a-z][a-z0-9]{2,4}\s*$/i.test(name);
