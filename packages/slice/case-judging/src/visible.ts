// A text of the case as a reader sees it, with nothing hidden in it.

// Characters that are not seen, or act on the text around them: controls, joiners and spaces of no width, the marks
// that turn the direction of what follows, letters that are drawn as nothing, variation selectors and tags, which can
// hold a whole sentence, and half of a surrogate pair, which has no bytes in UTF-8. They are listed and not asked of
// the runtime by property: a later Unicode would change what a check of one version finds.
const UNSEEN = new RegExp(
  `[${[
    "\\u{0}-\\u{8}\\u{e}-\\u{1f}\\u{7f}-\\u{9f}\\u{ad}\\u{34f}\\u{61c}\\u{115f}\\u{1160}\\u{17b4}\\u{17b5}\\u{180b}-\\u{180f}",
    "\\u{200b}-\\u{200f}\\u{202a}-\\u{202e}\\u{2060}-\\u{206f}\\u{2800}\\u{3164}\\u{fe00}-\\u{fe0f}\\u{feff}\\u{ffa0}",
    "\\u{fff0}-\\u{fffb}\\u{1bca0}-\\u{1bca3}\\u{1d173}-\\u{1d17a}\\u{e0000}-\\u{e0fff}\\u{d800}-\\u{dfff}",
  ].join("")}]`,
  "gu",
);

/** A text without what cannot be seen in it. */
export const onlySeen = (text: string): string => text.replace(UNSEEN, "");
