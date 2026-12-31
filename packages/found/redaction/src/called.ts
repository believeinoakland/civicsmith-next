// The names one property of a file goes by: the file's own in each of its records, and the one its reading gives it by
// (`DocumentProperties` of `found/formats`), which a member or a machine may have it from.

/** In small letters, each name that one property has beside its first, by that first one. */
const groups = (all: Readonly<Record<string, string>>): ReadonlyMap<string, string> =>
  new Map(Object.entries(all).flatMap(([first, others]) => others.split(" ").map((one) => [one, first] as const)));
const ALSO = {
  // The reading's names, and those a PDF's second record (XMP) has for what its own list (`/Info`) states.
  pdf: groups({
    author: "creator",
    creationdate: "created createdate",
    moddate: "modified modifydate",
    subject: "description",
  }),
  // A property of a member's own beside the one that programs show as the author.
  ooxml: groups({ creator: "author" }),
  odf: groups({
    "initial-creator": "author",
    creator: "lastmodifiedby",
    "creation-date": "created",
    date: "modified",
    "editing-cycles": "revision",
  }),
} as const;

const propertyOf = (kind: keyof typeof ALSO, name: string): string => {
  // A PDF's `Creator` is the program that made it, and `creator` its author.
  if (kind === "pdf" && name === "Creator") return "creatortool";
  const small = name.toLowerCase();
  return ALSO[kind].get(small) ?? small;
};

/** Whether `field` names the property that a file has under `name`: by that name, whatever its case, or by another that
 *  it goes by. */
export function isCalled(kind: keyof typeof ALSO, name: string, field: string): boolean {
  const property = propertyOf(kind, name);
  if (property === propertyOf(kind, field)) return true;
  // OpenDocument's `creator` saved the file last, and the reading calls its author so: a copy that kept either would
  // still tell what was named.
  return kind === "odf" && field.toLowerCase() === "creator" && property === "initial-creator";
}

/** Whether a PDF's second record gives `field` to what its list may have as `name` and may not: its `subject` is the
 *  list's keywords, and its `date` either of two. */
export const mayBeCalled = (name: string, field: string): boolean =>
  /^(?:subject=(?:subject|keywords)|date=(?:creation|mod)date)$/i.test(`${field}=${name}`);
