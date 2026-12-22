// A text of the case made ready to be seen: nothing in it is hidden from a reader or changes how what stands beside it
// is shown.

// Characters that are not seen and act on the text around them: controls, the marks that turn the direction of what
// follows, and half of a surrogate pair, which has no bytes in UTF-8.
const UNSEEN =
  /[\u0000-\u0008\u000e-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\ufeff]|[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g;
const LINE_BREAK = /\r\n|[\n\r\v\f\u0085\u2028\u2029]/;

const seen = (text: string): string =>
  text.replace(UNSEEN, (unit) => `\\u{${unit.charCodeAt(0).toString(16).padStart(4, "0")}}`);

/** The lines of a text, each with what cannot be seen in it written out. */
export const visibleLines = (text: string): readonly string[] => text.split(LINE_BREAK).map(seen);
