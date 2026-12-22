// The name grammars the record reads: lower-case words joined by underscores, as states, edge kinds, checks, codes,
// operations and fields are named.

const LOWER_WORDS = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;

/** Whether the value is lower-case words of `[a-z0-9]` joined by underscores. */
export const isLowerWords = (value: unknown): value is string => typeof value === "string" && LOWER_WORDS.test(value);

/** The number of bytes the text takes in UTF-8. */
export function utf8Length(text: string): number {
  let bytes = 0;
  for (let i = 0; i < text.length; i++) {
    const unit = text.charCodeAt(i);
    if (unit < 0x80) bytes += 1;
    else if (unit < 0x800) bytes += 2;
    else if (unit >= 0xd800 && unit <= 0xdbff && i + 1 < text.length) {
      const next = text.charCodeAt(i + 1);
      if (next >= 0xdc00 && next <= 0xdfff) {
        bytes += 4;
        i++;
      } else bytes += 3;
    } else bytes += 3;
  }
  return bytes;
}

/** The longest a reason given as one sentence may be. */
export const SENTENCE_MAX = 500;

/** Whether the text is one sentence as a reason is given: not empty once trimmed, on one line, and no longer than
 *  `SENTENCE_MAX` characters. The line is one as front matter is written, which U+2028 and U+2029 end too. */
export const isOneSentence = (text: unknown): text is string =>
  typeof text === "string" && text.trim() !== "" && !/[\r\n\u2028\u2029]/.test(text) && text.length <= SENTENCE_MAX;

/** Whether the text is given at all: not empty once trimmed. */
export const isStated = (text: unknown): text is string => typeof text === "string" && text.trim() !== "";
