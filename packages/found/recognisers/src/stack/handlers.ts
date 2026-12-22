// The four built-in stack recognizers. Each was written from measured captures: churn is a property of the stack, not
// of the web, so each handler names only what its stack rebuilds on every response (mechanical) and what surrounds the
// document (presentational), and the conservative handler, reached when nothing is recognized, presumes almost nothing.

import type { DocumentKind, NormalisingRule, Page, Signal, StackHandler, Subresource } from "../../contract.ts";
import { hasSingleClass } from "./scan.ts";

const header = (page: Page, name: string): string => {
  const h = page.context.headers;
  const v = h && typeof h === "object" ? h[name] : undefined;
  return typeof v === "string" ? v : "";
};

// A deliberate non-fetch is not an absence: a third party's part was never the document's under any handler.
const deliberatelyUnfetched = (part: Subresource): boolean =>
  part.reason === "third_party" || part.reason === "outside_the_document" || part.reason === "collapsed_srcset_family";

// Every pattern below does work linear in the text (contract `NormalisingRule`): a run inside a tag stops at the next
// `<` or `>` and at most `TAG` characters, and a run between an opening and its closing never crosses the opening of
// another candidate, so no candidate re-scans what another already scanned.
const TAG = 1024;
const inTag = `[^<>]{0,${TAG}}?`;
/** One `<name ...>` to its next `</name>`, never crossing another `<name`, in three groups. The inside is written as
 *  runs of characters other than `<`, each `<` that opens neither, so the engine keeps one entry per `<`, not per
 *  character. */
const element = (name: string): RegExp =>
  new RegExp(`(<${name}\\b[^<>]*>)([^<]*(?:<(?!\\/?${name}\\b)[^<]*)*)(<\\/${name}>)`, "gi");

// ---- ASP.NET WebForms ----

// Measured on a WebForms calendar: two fetches three seconds apart differed by 31% of their bytes, every differing byte
// inside the view state and event validation fields; with those normalized the rest was byte-identical. Nothing about
// the calendar's rows is normalized, because its date window legitimately moves.
const VIEWSTATE_FIELDS =
  "__VIEWSTATE|__VIEWSTATEGENERATOR|__VIEWSTATEENCRYPTED|__EVENTVALIDATION" +
  "|__PREVIOUSPAGE|__SCROLLPOSITIONX|__SCROLLPOSITIONY|__LASTFOCUS";

export const aspnetWebforms: StackHandler = {
  key: "aspnet_webforms",
  version: 1,
  textual: true,
  detect(page) {
    const f = page.facts;
    const signals: Signal[] = [];
    // The view state field is the definitive signal: only WebForms emits it, on every page.
    if (f.viewstate) signals.push({ code: "viewstate_field" });
    if (f.eventValidation) signals.push({ code: "eventvalidation_field" });
    if (f.marks.has("aspnet_form")) signals.push({ code: "aspnet_form" });
    const powered = header(page, "x-powered-by");
    if (/asp\.net/i.test(powered)) signals.push({ code: "x_powered_by", text: powered });
    const version = header(page, "x-aspnet-version");
    if (version) signals.push({ code: "x_aspnet_version", text: version });
    const server = header(page, "server");
    if (/microsoft-iis/i.test(server)) signals.push({ code: "server_iis", text: server });
    // A header alone is only likely: ASP.NET also serves MVC and Core pages, which carry no view state.
    if (f.viewstate || f.eventValidation) return { match: true, confidence: "certain", signals };
    if (signals.length) return { match: true, confidence: "likely", signals };
    return { match: false, confidence: "none" };
  },
  // A detail page is a record of one thing and should be stable; an index lists items and legitimately changes.
  kind(page): DocumentKind {
    const p = String(page.context.locator ?? "").toLowerCase();
    if (/detail\.aspx/.test(p)) return "record";
    if (/(calendar|legislation|meeting|people|departments)\.aspx/.test(p)) return "index";
    if (/\.aspx/.test(p)) return "page";
    return "unknown";
  },
  rules(): readonly NormalisingRule[] {
    return [
      {
        key: "webforms_page_state",
        region: "mechanical",
        patterns: [
          new RegExp(`(<input${inTag}\\bname="(?:${VIEWSTATE_FIELDS})"${inTag}\\bvalue=")([^"]*)(")`, "gi"),
          // Attribute order is the page author's choice, so the value-first order is read too.
          new RegExp(`(<input${inTag}\\bvalue=")([^"]*)("${inTag}\\bname="(?:${VIEWSTATE_FIELDS})")`, "gi"),
        ],
      },
      {
        key: "webforms_antiforgery",
        region: "mechanical",
        patterns: [
          new RegExp(`(<input${inTag}\\bname="__RequestVerificationToken"${inTag}\\bvalue=")([^"]*)(")`, "gi"),
          /(\bnonce=")([^"]*)(")/gi,
        ],
      },
      { key: "aspnet_session", region: "mechanical", patterns: [/(\bASP\.NET_SessionId=)([A-Za-z0-9._%-]+)()/gi] },
      // A third party's script output is that party's, never the publisher's: machinery, not decoration.
      {
        key: "ad_slots",
        region: "mechanical",
        patterns: [
          /(\bdata-google-query-id=")([^"]*)(")/gi,
          /(["'&](?:correlator|cachebuster|ord|gclid|_ga|_gid)=)([^"'&\s]+)()/gi,
        ],
      },
    ];
  },
  // The page carries no nav, header or footer elements, only generated control divs, and exactly one `<main>`, which is
  // the document: naming that boundary is one structural fact where cataloguing the furniture is a list of guesses.
  boundary() {
    return "main";
  },
  // A stylesheet decides whether the page reads as published; a font, an icon or a background image does not.
  renderCritical(part) {
    return part.kind === "stylesheet" || (part.kind === "css-asset" && /\.css($|\?)/i.test(part.url ?? ""));
  },
  ignorable: deliberatelyUnfetched,
};

// ---- a client-rendered shell ----

// Measured on a reporting portal: the capture hashed clean and held no anchors and no content; everything a member
// would cite is assembled by script after the bytes arrive. Its bytes are stable, so without this handler monitoring
// would report "unchanged" forever while holding nothing.
export const clientRendered: StackHandler = {
  key: "client_rendered",
  version: 1,
  textual: true,
  shell: true,
  warning: "shell_captured",
  detect(page) {
    const f = page.facts;
    const signals: Signal[] = [];
    if (f.mount) signals.push({ code: "empty_mount" });
    if (f.marks.has("next_data")) signals.push({ code: "next_data" });
    if (f.marks.has("ng_version")) signals.push({ code: "angular" });
    if (f.marks.has("react_root")) signals.push({ code: "react_root" });
    if (f.marks.has("opengov")) signals.push({ code: "opengov" });
    if (f.marks.has("hydration")) signals.push({ code: "hydration" });
    // The structural test: a body of any size with no anchors and no paragraphs is not a document, whatever built it.
    // Markup exists where the text opens `<html>` or `<body>` or holds ten tags; a CSV or plain text never is a shell.
    const markup = f.htmlOrBody || f.tags >= 10;
    const noProse = f.bodyLength > 2000 && f.anchors === 0 && f.paras <= 1 && markup;
    if (noProse) signals.push({ code: "no_links_no_prose" });
    if (noProse && signals.length >= 2) return { match: true, confidence: "certain", signals };
    if (signals.length >= 2) return { match: true, confidence: "likely", signals };
    if (signals.length) return { match: true, confidence: "possible", signals };
    return { match: false, confidence: "none" };
  },
  // A server-rendered page with one framework marker is a possible match, not a shell.
  kind(_page, confidence) {
    return confidence === "certain" ? "shell" : undefined;
  },
  // Nothing is normalized: a shell's digest moves whenever the shell moves, so a stable hash is never read as a stable
  // document.
  rules: () => [],
  // In a shell the script is the document.
  renderCritical: () => true,
  ignorable: () => false,
};

// ---- WordPress ----

// Measured on a news site: two fetches byte-identical, no per-render machinery at all, and a great deal of furniture
// (teaser rails, related stories) that changes as the site publishes and is no change to the article captured.
function wordpressKind(page: Page): DocumentKind {
  const p = String(page.context.locator ?? "");
  // The address decides first: a front page read as an article by its markup would have its articles, which are its
  // substance there, normalized away and be reported unchanged forever.
  if (/^https?:\/\/[^/]+\/?(?:\?|#|$)/.test(p)) return "index";
  if (/\/(?:category|tag|author|page|section|topics?)\//i.test(p)) return "index";
  if (/\/(?:feed|search)\/?$/i.test(p) || /[?&]s=/.test(p)) return "index";
  if (/\/\d{4}\/\d{2}\//.test(p)) return "article";
  if (page.facts.ogArticle && !page.facts.ogWebsite) return "article";
  if (hasSingleClass(page.context)) return "article";
  return "page";
}

// The opening of a block of related stories, up to the word in its class that names it.
const RELATED = `<(?:div|section)${inTag}\\bclass="[^"]*(?:related|recirc|more-from|trending|newsletter)`;

export const wordpress: StackHandler = {
  key: "wordpress",
  version: 1,
  textual: true,
  detect(page) {
    const f = page.facts;
    const signals: Signal[] = [];
    // The theme and core asset paths appear on essentially every WordPress page; two together are conclusive.
    if (f.marks.has("wp_content")) signals.push({ code: "wp_content" });
    if (f.marks.has("wp_includes")) signals.push({ code: "wp_includes" });
    if (f.marks.has("wp_json")) signals.push({ code: "wp_json" });
    if (f.generator) signals.push({ code: "generator", text: f.generator });
    if (f.marks.has("wp_block")) signals.push({ code: "block_editor" });
    if (f.generator || signals.length >= 2) return { match: true, confidence: "certain", signals };
    if (signals.length) return { match: true, confidence: "likely", signals };
    return { match: false, confidence: "none" };
  },
  kind: wordpressKind,
  rules(page) {
    const rules: NormalisingRule[] = [
      {
        key: "wp_nonce",
        region: "mechanical",
        patterns: [
          new RegExp(`(\\bname="_wpnonce"${inTag}\\bvalue=")([^"]*)(")`, "gi"),
          /(["'&](?:_wpnonce|_ajax_nonce|nonce)["']?\s*[:=]\s*["'])([A-Za-z0-9]+)(["'])/gi,
          /(\bnonce=")([^"]*)(")/gi,
        ],
      },
      // The asset is captured and hashed on its own, so its version stamp is addressing, not content. Only `?ver=` on
      // an asset path: a bare `?v=` elsewhere is content often enough to matter.
      {
        key: "wp_asset_version",
        region: "mechanical",
        patterns: [
          /((?:\/wp-content\/|\/wp-includes\/)(?:(?!\/wp-(?:content|includes)\/)[^"'\s<>?]){0,1024}\?(?:[^"'\s<>&]{0,128}&){0,16}?ver=)([^"'&\s>]+)()/gi,
        ],
      },
      {
        key: "wp_ads",
        region: "mechanical",
        patterns: [
          /(\bdata-google-query-id=")([^"]*)(")/gi,
          /(\bid="div-gpt-ad-)([0-9]{6,}[^"]*)(")/gi,
          /(["'&](?:correlator|cachebuster|ord|gclid|_ga|_gid|utm_[a-z]+)=)([^"'&\s]+)()/gi,
        ],
      },
    ];
    // Furniture only on an article: on a listing the articles are the substance.
    if (wordpressKind(page) === "article")
      rules.push(
        {
          key: "wp_chrome",
          region: "presentational",
          patterns: [element("nav"), element("footer")],
        },
        {
          key: "wp_related",
          region: "presentational",
          patterns: [
            element("aside"),
            new RegExp(
              `(${RELATED}[^"]*"[^<>]{0,${TAG}}>)((?:(?!${RELATED})[\\s\\S]){0,20000}?)(<\\/(?:div|section)>)`,
              "gi",
            ),
          ],
        },
      );
    return rules;
  },
  // An article's own boundary when the theme marks one, and only on an article.
  boundary(page) {
    return wordpressKind(page) === "article" ? "article" : null;
  },
  renderCritical(part) {
    return part.kind === "stylesheet";
  },
  ignorable: deliberatelyUnfetched,
};

// ---- the conservative fallback ----

// The handler for a page nothing recognizes, useless in the safe direction: it presumes nothing is decoration and
// only what is machinery by definition, so any difference is reported. Its noise marks a source worth measuring.
// canon:t5wfrr — A recognizer that is not certain declines to narrow, and the conservative default applies
export const conservative: StackHandler = {
  key: "conservative",
  version: 1,
  conservative: true,
  fallback: true,
  textual: true,
  detect: () => ({ match: false, confidence: "none" }),
  kind: () => "unknown",
  // A nonce that repeated would not be a nonce: definitional, not a guess about a framework.
  rules: () => [{ key: "csp_nonce", region: "mechanical", patterns: [/(\bnonce=")([^"]*)(")/gi] }],
  // With no idea what the page is, every part it names may be load-bearing.
  renderCritical: () => true,
  ignorable: deliberatelyUnfetched,
};

/** The built-in handlers in their order: the shell first (a shell may also be served by WebForms or WordPress, and
 *  profiling it as a page with content is the one silent failure), the conservative fallback last. */
export const builtInHandlers: readonly StackHandler[] = Object.freeze([
  clientRendered,
  aspnetWebforms,
  wordpress,
  conservative,
]);
