/** The longest row read, in characters of the text. */
// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
export const ROW_CHARS_MAX = 8_000_000;

/** How deep JSON or XML may nest and still be read as such. What is deeper is no text of rows, and a value that deep
 *  could not be written out again by whoever is given it. */
export const DEPTH_MAX = 1000;

/** How many of the rows at a list's head are looked at to tell what names its fields. */
export const HEADER_WITHIN = 50;
