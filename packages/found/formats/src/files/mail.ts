// What the head of a part of a letter says, wherever in a text it stands.

/** A signature under a letter, which holds nothing else. */
export const SEAL = /^application\/(?:x-)?(?:pkcs7|pgp)-signature$/i;

/** What a head says of its part under a name that begins `Content-`. */
export const saidIn = (head: string, name: string): string =>
  new RegExp(`^content-${name}[ \\t]*:[ \\t]*([^\\r\\n]*)`, "im")
    .exec(head.replace(/(?:\r\n|\r|\n)[ \t]+/g, " "))?.[1]
    ?.trim() ?? "";

/** The ways of writing a part that leave its words as they are, and what some programs put there in their place. */
const LEGIBLE = /^(?:[78][ -]?bits?|binary|quoted-?printable|none|identity|utf-?8|us-ascii|iso-8859-\d+|text)$/i;
/** How a part is written by what its head says of it, which may stand in marks or after a remark. */
const written = (said: string): string => /^(?:\s|\([^()]*\)|\\?["'])*([\w-]+)/.exec(said)?.[1]?.toLowerCase() ?? "";
/** Whether a part so written shows none of its words. One of a name not known is. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const isEncoded = (said: string): boolean => {
  const way = written(said);
  return way !== "" && !LEGIBLE.test(way);
};
export const isQuoted = (said: string): boolean => /^quoted-?printable$/.test(written(said));
