// Helpers shared by the tests: bytes, a reference SHA-256, the stack fixtures the handlers were measured on, and a
// registry pair holding the built-in recognizers.

import { createHash } from "node:crypto";
import { contentRegistry, type Recognisers, registerContentTypes, stackRegistry } from "../contract.ts";

export const enc = (s: string): Uint8Array => new TextEncoder().encode(s);
export const sha256 = (b: Uint8Array | string): string => createHash("sha256").update(b).digest("hex");
export const NOW = "2026-03-20T12:00:00Z";

/** A fresh stack registry and a content registry holding the built-in types. */
export function recognisers(): Recognisers {
  const types = contentRegistry();
  registerContentTypes(types);
  return { stacks: stackRegistry(), types };
}

const vs = (v: string): string => `<input type="hidden" name="__VIEWSTATE" id="__VIEWSTATE" value="${v}" />`;

/** A meeting calendar served by WebForms; `header` is site furniture outside its `<main>`. */
export function calendarPage(
  rows: [string, string, string][],
  { state = "abc", header = "site header", nonce = "n1" } = {},
): string {
  const tr = rows
    .map(
      ([id, body, date]) =>
        `<tr><td><a href="MeetingDetail.aspx?ID=${id}&amp;GUID=x">${body}</a></td><td>${date}</td></tr>`,
    )
    .join("\n");
  return `<html><head><title>Calendar</title><script nonce="${nonce}"></script></head><body><form id="aspnetForm">${vs(state)}
<div id="ctl00_divTop">${header}</div>
<main id="mainContent" role="main">
<table>${tr}</table>
</main></form></body></html>`;
}

/** A WordPress article; `nav` is the site navigation outside the article. */
export function wordpressArticle({ nav = "Home | News", body = "The harbor reopened today." } = {}): string {
  return `<html><head><meta name="generator" content="WordPress 6.5" />
<link rel="stylesheet" href="/wp-content/themes/x/style.css?ver=1.2" /></head>
<body><nav>${nav}</nav><article><h1>Harbor</h1><p>${body}</p></article>
<footer>© the paper</footer></body></html>`;
}

/** A page nothing recognizes. */
export function plainHtml({ nav = "Home", body = "The harbor.", nonce = "n1" } = {}): string {
  return `<html><body><script nonce="${nonce}"></script><nav>${nav}</nav><p>${body}</p><a href="/">home</a></body></html>`;
}
