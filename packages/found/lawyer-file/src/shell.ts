// The shell of every file: the page with its script, its style and its policy, as a release is built.
import type { LawyersPageWords } from "../contract.ts";
import { MARK, utf8 } from "./form.ts";
import { MAIN_ID } from "./shown.ts";
import { STYLE } from "./style.ts";

const escaped = (text: string): string =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

/** How a policy names a script or a style that stands in the page. */
async function sourceOf(text: string): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", utf8(text)));
  return `'sha256-${btoa(String.fromCharCode(...digest))}'`;
}

// canon:91ph0h — `found/lawyer-file`: the sealed file for a lawyer, and the page that opens it
export async function lawyersShell(script: string, words: LawyersPageWords): Promise<string> {
  // A browser would end the script there, or read on past its end; and it takes a line's end in one way only, so that
  // another would have another digest.
  if (/<\/script|<!--|\r/i.test(script)) throw new Error("the script of a lawyer's page can't stand in a web page");
  // Forms and the base of addresses aren't held by `default-src`. The last two keep any text from being made markup.
  const policy = [
    "default-src 'none'",
    `script-src ${await sourceOf(script)}`,
    `style-src ${await sourceOf(STYLE)}`,
    "base-uri 'none'",
    "form-action 'none'",
    "require-trusted-types-for 'script'",
    "trusted-types 'none'",
  ].join("; ");
  return [
    "<!DOCTYPE html>",
    // A browser that translates a page sends its text to whoever does it.
    '<html lang="en" translate="no">',
    "<head>",
    '<meta charset="utf-8">',
    `<meta http-equiv="Content-Security-Policy" content="${policy}">`,
    '<meta name="google" content="notranslate">',
    '<meta name="referrer" content="no-referrer">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${escaped(words.title)}</title>`,
    `<style>${STYLE}</style>`,
    `<script>${script}</script>`,
    "</head>",
    "<body>",
    `<noscript><p>${escaped(words.no_script)}</p></noscript>`,
    `<main id="${MAIN_ID}"><p>${escaped(words.reading)}</p></main>`,
    MARK,
    "</body>",
    "</html>",
    "",
  ].join("\n");
}
