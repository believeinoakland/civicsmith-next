// A text of the case made ready to be seen: nothing in it is hidden from a reader or changes how what stands beside it
// is shown.

// Characters that are not seen, or act on the text around them: controls, joiners and spaces of no width, the marks
// that turn the direction of what follows, letters that are drawn as nothing, variation selectors and tags, which can
// hold a whole sentence, and half of a surrogate pair, which has no bytes in UTF-8. They are listed and not asked of
// the runtime by property: what a page shows is part of its format, and a later Unicode would change it.
const UNSEEN = new RegExp(
  `[${[
    "\\u{0}-\\u{8}\\u{e}-\\u{1f}\\u{7f}-\\u{9f}\\u{ad}\\u{34f}\\u{61c}\\u{115f}\\u{1160}\\u{17b4}\\u{17b5}\\u{180b}-\\u{180f}",
    "\\u{200b}-\\u{200f}\\u{202a}-\\u{202e}\\u{2060}-\\u{206f}\\u{2800}\\u{3164}\\u{fe00}-\\u{fe0f}\\u{feff}\\u{ffa0}",
    "\\u{fff0}-\\u{fffb}\\u{1bca0}-\\u{1bca3}\\u{1d173}-\\u{1d17a}\\u{e0000}-\\u{e0fff}\\u{d800}-\\u{dfff}",
  ].join("")}]`,
  "gu",
);
const LINE_BREAK = /\r\n|[\n\r\v\f\u0085\u2028\u2029]/g;

const seen = (text: string): string =>
  text.replace(UNSEEN, (one) => `\\u{${(one.codePointAt(0) as number).toString(16).padStart(4, "0")}}`);

/** A text without what cannot be seen in it. */
export const onlySeen = (text: string): string => text.replace(UNSEEN, "");

/** The lines of a text, each with what cannot be seen in it written out. They are given one at a time, so a reader who
 *  stops at one holds no more of them. */
export function* visibleLines(text: string): Generator<string, void> {
  let from = 0;
  for (const { 0: mark, index } of text.matchAll(LINE_BREAK)) {
    yield seen(text.slice(from, index));
    from = index + mark.length;
  }
  yield seen(text.slice(from));
}
