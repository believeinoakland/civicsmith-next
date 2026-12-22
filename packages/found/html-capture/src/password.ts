// Whether a page asks for a password, read from its fields alone.
import { attr, tokens } from "./markup.ts";

/** Reads the markup as a browser that runs scripts does, so a field in a `noscript`, a template or a comment is none. */
// canon:sm9h8n — A refused source is explained in plain words, with what was tried and the one next step a member can take
export function asksPassword(html: string): boolean {
  let within = 0;
  const page = tokens(html);
  for (let token = page.next(); token !== null; token = page.next()) {
    if (token.kind !== "tag") continue;
    if (token.name === "template") within = Math.max(0, within + (token.closing ? -1 : 1));
    if (within > 0 || token.closing || token.name !== "input") continue;
    const hidden = token.attrs.some(({ name }) => name === "hidden");
    if (!hidden && attr(token.attrs, "type")?.trim().toLowerCase() === "password") return true;
  }
  return false;
}
