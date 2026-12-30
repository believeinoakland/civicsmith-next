// The complete edition: the sections of the case as one HTML page that opens with nothing installed. It has no script,
// loads nothing and links nowhere, and the policy at its head tells a browser to allow none of it, so an address a case
// quotes is text and never a request.

import type { SshPublicKey } from "@civicsmith/found-signatures";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import { sayIn } from "@civicsmith/slice-case-words";
import type { CaseDocument } from "../contract.ts";
import type { Block, Item } from "./blocks.ts";
import { headOf, sectionsOf } from "./content.ts";
import { visibleLines } from "./visible.ts";

const ENTITIES: Readonly<Record<string, string>> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
/** Any text, as text: no character of it is markup. */
const escaped = (text: string): string =>
  [...visibleLines(text)].join("\n").replace(/[&<>"']/g, (mark) => ENTITIES[mark] as string);

// In print the notice heads a table, whose head a browser repeats on every page without laying it over the text.
// canon:58m2k2 — Every page of the complete edition carries the notice that identifies it
const STYLE = [
  ":root{color-scheme:light}",
  "body{font:1rem/1.5 Georgia,serif;color:#1b1b1b;background:#fff;max-width:46rem;margin:0 auto;padding:1rem}",
  "h1{font-size:1.7rem}h2{font-size:1.35rem;border-bottom:1px solid #767676;margin-top:2.5rem}h3{font-size:1.1rem}",
  "li ul{padding-left:1.1rem}",
  "h1,h2,h3,p,li,blockquote{white-space:pre-line;overflow-wrap:anywhere}",
  "blockquote{margin:.75rem 0;padding-left:.75rem;border-left:3px solid #767676}",
  ".highlighted{border:2px solid #1b1b1b;padding:.5rem}",
  ".notice{font:.8rem/1.4 Helvetica,Arial,sans-serif;border:1px solid #595959;padding:.5rem;overflow-wrap:anywhere}",
  ".team{font-size:1.2rem;font-weight:bold}",
  ".foot{font-size:.8rem;color:#595959}",
  "@media print{body{max-width:none;padding:0}.pages{display:table;width:100%;table-layout:fixed}",
  ".notice{display:table-header-group;break-inside:avoid;border:0}.pages>main{display:table-row-group}h2,h3{break-after:avoid}}",
].join("");

const itemHtml = ({ text, under, highlighted }: Item): string =>
  `<li${highlighted === true ? ' class="highlighted"' : ""}>${escaped(text)}${under.map(blockHtml).join("")}</li>`;

function blockHtml(block: Block): string {
  switch (block.is) {
    case "heading":
      return `<h3>${escaped(block.text)}</h3>`;
    case "paragraph":
      return `<p>${escaped(block.text)}</p>`;
    case "quote":
      return `<blockquote>${escaped(block.text)}</blockquote>`;
    case "list":
      return `<ul>${block.items.map(itemHtml).join("")}</ul>`;
  }
}

// canon:rmmcdb — Complete edition
// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
export function writeCompleteEdition(
  document: CaseDocument,
  sha256: Sha256Hex,
  keys: readonly SshPublicKey[],
  displayName: string | null,
): string {
  const say = sayIn(document.format);
  const notice = say("page.notice", {
    team: document.team.slug,
    case: document.case,
    edition: document.edition,
    document: sha256,
  });
  // canon:ff60cc — The team leads on the public face; Civicsmith is never presented as the publisher
  // canon:j4vjy6 — A display name is the team's own words, never in signed material, always shown with the slug
  const team = document.team.slug;
  const head =
    displayName === null
      ? [`<p class="team">${escaped(team)}</p>`]
      : [
          `<p class="team">${escaped(say("team.named", { name: displayName, team }))}</p>`,
          `<p class="foot">${escaped(say("team.name_not_signed", { name: displayName, team }))}</p>`,
        ];
  const sections = [...sectionsOf(document, say, [], keys)].map(
    ({ section, heading, blocks }) =>
      `<section id="${section}"><h2>${escaped(heading)}</h2>${blocks.map(blockHtml).join("")}</section>`,
  );
  return `${[
    "<!doctype html>",
    `<html lang="${document.language}">`,
    "<head>",
    '<meta charset="utf-8">',
    `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">`,
    '<meta name="viewport" content="width=device-width">',
    `<title>${escaped(document.title)}</title>`,
    `<style>${STYLE}</style>`,
    "</head>",
    '<body><div class="pages">',
    `<div class="notice">${escaped(notice)}</div>`,
    "<main>",
    ...head,
    `<h1>${escaped(document.title)}</h1>`,
    ...headOf(document, say).map(blockHtml),
    `<p>${escaped(say("label.document_digest", { document: sha256 }))}</p>`,
    ...sections,
    // canon:ff60cc — The team leads on the public face; Civicsmith is never presented as the publisher
    `<p class="foot">${escaped(say("made_with"))}</p>`,
    "</main>",
    "</div></body>",
    "</html>",
  ].join("\n")}\n`;
}
