// What stands in the name of a file, or in an address of the web, of somebody's home or telephone: such a name has no
// blanks as a rule, and its words are parted by other signs or by none.

/** A name without the signs by which an address of the web writes others, each run of them read as one text. */
const plainOf = (name: string): string =>
  name.replace(/(?:%[\da-f]{2})+/giu, (run) => {
    try {
      return decodeURIComponent(run);
    } catch {
      return " ";
    }
  });
/** A name as words: its folders apart, without its ending, with the signs that stand for blanks as such, and with what is
 *  run together set apart, as in "1221OakStreet" and "Complaint412ElmStreet". In a name that has blanks a sign stands for
 *  one only beside letters, so that a date keeps its own; a letter alone before a sign and figures is a permit's. */
function wordsOf(plain: string): string {
  const signs = /\s/u.test(plain) ? /_|(?<=\p{L}\p{L})[.+\p{Pd}]|[.+\p{Pd}](?=\p{L})/gu : /[_.+\p{Pd}]/gu;
  return plain
    .replace(/\.[\p{L}\p{N}]{1,8}$/u, "")
    .replace(/[/\\&]/g, "\n")
    .replace(signs, " ")
    .replace(/(?<=\p{Ll})(?=\d{2,6} ?\p{Lu}\p{Ll})|(?<=\p{Ll}|\p{N})(?=\p{Lu}\p{Ll})/gu, " ");
}

export function contactsInName<T>(name: string, look: (text: string) => readonly T[]): readonly T[] {
  const written = look(name);
  return written.length > 0 ? written : look(wordsOf(plainOf(name)));
}
