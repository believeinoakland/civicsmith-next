// The forms names, codes and references are written in.
const WORDS = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;

/** Whether a value is lower-case words of `[a-z0-9]` joined by underscores. */
export const isWords = (value: unknown): value is string => typeof value === "string" && WORDS.test(value);

/** Whether a value is text of at least one visible character. */
export const isText = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";
