// The name grammar of what is declared: lower-case words joined by underscores, as states, edge kinds, checks, codes,
// operations and fields are named.

const LOWER_WORDS = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;

/** Whether the value is lower-case words of `[a-z0-9]` joined by underscores. */
export const isLowerWords = (value: unknown): value is string => typeof value === "string" && LOWER_WORDS.test(value);

/** Whether the text is given at all: not empty once trimmed. */
export const isStated = (text: unknown): text is string => typeof text === "string" && text.trim() !== "";
