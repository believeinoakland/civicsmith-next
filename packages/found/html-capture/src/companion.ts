// The render companion: the page rewritten so it shows as it looked from held bytes alone, and reaches nothing else.

import { attrsOf, cssImports, cssUrls, dropOpenTags, mapElements, mapTags, replaceCss } from "./markup.ts";
import { srcsetCandidates } from "./scan.ts";

/** What a held part's reference becomes. */
export const placeholderFor = (sha256: string): string => `about:capture#${sha256}`;
/** What a reference becomes when no bytes are held for it. */
export const UNAVAILABLE = "about:capture#unavailable";

/** The placeholder a part reference becomes, or null to leave it as written. */
export type Resolve = (ref: string, kind: "css-asset" | "image" | "asset" | "script") => string | null;
/** What a link becomes: its partition, its wrapper, and the address it named. */
export type ClassifyLink = (ref: string) => { type: string; wrapper: string; address: string | null };

// Frames and objects are live fetches wearing the page's clothes, with no placeholder that makes them safe.
const STRIPPED = ["script", "iframe", "object", "embed", "applet", "frame", "frameset", "noembed"];

// canon:ydwpgt — The render companion is derived, labeled and separately hashed, with its scripts removed
// Nothing may be reached but a placeholder the viewer substitutes with verified bytes: opened without that viewer the
// companion renders blank rather than reaching the network.
const CSP =
  "default-src 'none'; img-src blob: about:; style-src blob: about: 'unsafe-inline'; " +
  "font-src blob: about:; media-src blob: about:; script-src 'none'; frame-src 'none'; " +
  "object-src 'none'; form-action 'none'; base-uri 'none'";

function strip(html: string): string {
  let out = html;
  for (const el of STRIPPED) {
    out = mapElements(out, el, () => "");
    out = dropOpenTags(out, el);
    out = out.replace(new RegExp(`<\\/${el}\\s*>`, "gi"), "");
  }
  // A <base href> would repoint every relative reference at the live site; a refresh is navigation by another name.
  out = dropOpenTags(out, "base");
  return dropOpenTags(out, "meta", (tag) => /http-equiv\s*=\s*["']?\s*refresh/i.test(tag));
}

// Inside an attribute the placeholder is quoted with the quote the attribute does not use, so it cannot end it.
function rewriteCss(css: string, resolve: (u: string) => string | null, quote = '"'): string {
  let out = replaceCss(css, cssUrls(css), (whole, u) => {
    const t = resolve(u.trim());
    return t === null
      ? whole
      : whole.replace(/url\(\s*(?:"[^"]*"|'[^']*'|[^)'"\s]*)\s*\)/i, `url(${quote}${t}${quote})`);
  });
  out = replaceCss(out, cssImports(out), (whole, u) => {
    const t = resolve(u.trim());
    return t === null ? whole : `@import url(${quote}${t}${quote})`;
  });
  return out;
}

const URL_ATTRS = new Set(["href", "src", "poster", "xlink:href", "data"]);

export function renderCompanion(
  html: string,
  {
    resolve,
    classifyLink,
    primarySha,
    at,
  }: { resolve: Resolve; classifyLink: ClassifyLink; primarySha: string; at: string },
): string {
  let src = strip(String(html));
  src = mapElements(
    src,
    "style",
    (attrs, body) => `<style${attrs}>${rewriteCss(body, (u) => resolve(u, "css-asset"))}</style>`,
  );
  src = mapTags(src, (whole, { name, blob, selfClose }) => {
    const tag = name.toLowerCase();
    const as = attrsOf(blob);
    if (!as.length) return whole;
    const kept: string[] = [];
    for (const a of as) {
      // Event handlers are executable; integrity over bytes the viewer substitutes would fail by construction, and the
      // record's own digest is the stronger check.
      if (/^on[a-z]+$/.test(a.name) || a.name === "integrity" || a.name === "nonce") continue;
      if (!a.present || a.value === null) {
        kept.push(a.raw);
        continue;
      }
      const q = a.quote || '"';
      const put = (v: string): void => {
        kept.push(`${a.name}=${q}${v}${q}`);
      };
      if (a.name === "style") {
        put(rewriteCss(a.value, (u) => resolve(u, "css-asset"), q === '"' ? "'" : '"'));
        continue;
      }
      if (a.name === "srcset" || a.name === "imagesrcset") {
        // A browser picks a candidate by viewport and density, so a candidate left as a dead placeholder may be the
        // one it shows: only held candidates stay, and a sole survivor loses its descriptor to be shown always.
        const live: { url: string; descriptor: string }[] = [];
        let anyDead = false;
        for (const c of srcsetCandidates(a.value)) {
          const t = resolve(c.url, "image");
          if (t === UNAVAILABLE) {
            anyDead = true;
            continue;
          }
          live.push({ url: t ?? c.url, descriptor: c.descriptor });
        }
        const first = live[0];
        if (!first) put(UNAVAILABLE);
        else if (live.length === 1 && anyDead) put(first.url);
        else put(live.map((c) => (c.descriptor ? `${c.url} ${c.descriptor}` : c.url)).join(", "));
        continue;
      }
      if (URL_ATTRS.has(a.name)) {
        if (tag === "a" || tag === "area") {
          // The address the page pointed at is kept beside the wrapper, so no address is lost.
          const l = classifyLink(a.value);
          kept.push(`data-link="${l.type}"`);
          if (l.address) kept.push(`data-href="${l.address.replace(/"/g, "&quot;")}"`);
          put(l.wrapper);
          continue;
        }
        put(resolve(a.value, tag === "script" ? "script" : "asset") ?? a.value);
        continue;
      }
      kept.push(a.raw);
    }
    return `<${name}${kept.length ? ` ${kept.join(" ")}` : ""}${selfClose ? "/" : ""}>`;
  });
  const label =
    `<!-- civicsmith:derived render-companion of=${primarySha} at=${at} ` +
    `placeholders=about:capture#sha256 unavailable=${UNAVAILABLE} -->\n` +
    `<meta http-equiv="Content-Security-Policy" content="${CSP}">\n`;
  // After <head> where there is one, so the policy governs everything after it; at the start otherwise.
  const head = /<head\b/i.exec(src);
  const end = head ? src.indexOf(">", head.index) : -1;
  if (end !== -1) return `${src.slice(0, end + 1)}\n${label}${src.slice(end + 1)}`;
  return label + src;
}
