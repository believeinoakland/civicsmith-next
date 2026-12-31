// The names one property of a file goes by: the file's own in each of its records, and the one its reading gives it by
// (`DocumentProperties` of `found/formats`), which a member or a machine may have it from.

const pairs = (all: string) => new Map(all.split(" ").map((one) => one.split("=") as [string, string]));
/** By a name in small letters, what else the same property stands under. */
const ALSO = {
  // The reading's names, and those a PDF's second record (XMP) has for what its own list (`/Info`) states.
  pdf: pairs(
    "creator=author created=creationdate createdate=creationdate modified=moddate modifydate=moddate " +
      "creatortool=creator description=subject",
  ),
  // A property of a member's own beside the one that programs show as the author.
  ooxml: pairs("author=creator creator=author"),
  // OpenDocument's `creator` saved the file last, and the reading calls its author so: a copy that kept either would
  // still tell what was named.
  odf: pairs(
    "author=initial-creator creator=initial-creator lastmodifiedby=creator created=creation-date modified=date " +
      "revision=editing-cycles",
  ),
} as const;

/** Whether `field` names the property that a file has under `name`: by that name, whatever its case, or by another that
 *  it goes by. */
export function isCalled(kind: keyof typeof ALSO, name: string, field: string): boolean {
  if (name === field) return true;
  // A PDF's `Creator` is the program that made it, and `creator` its author.
  if (kind === "pdf" && field === "Creator") return false;
  const [was, said] = [name.toLowerCase(), field.toLowerCase()];
  return ALSO[kind].get(said) === was || (was === said && !(kind === "pdf" && said === "creator"));
}

/** Whether a PDF's second record gives `field` to what its list may have as `name` and may not: its `subject` is the
 *  list's keywords, and its `date` either of two. */
export const mayBeCalled = (name: string, field: string): boolean =>
  /^(?:subject=(?:subject|keywords)|date=(?:creation|mod)date)$/i.test(`${field}=${name}`);
