// A review copy as a file somebody can keep: one page of the web that holds everything itself, with its stamp repeated on
// every page it prints to, and at its end the very text that the stamp is over, so that anybody can check it.

import { codeWord, say, type WordKey } from "@civicsmith/edge-words";
import { type Evidence, factsOf } from "./case-seen.ts";
import type { Answer } from "./ops.ts";

type Exported = Answer<"exportReviewCopy">;
type Sentence = NonNullable<Exported["file"]["copy"]["statement"]>["sentences"][number];

const ESCAPES: Readonly<Record<string, string>> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
/** Words of anybody's as they are read, never as the page's own. */
const safe = (text: string): string => text.replace(/[&<>"]/g, (one) => ESCAPES[one] ?? one);
const word = (key: WordKey, values?: Readonly<Record<string, string | number>>): string =>
  safe(say(values === undefined ? { key } : { key, values }, null));
const whenSaid = (at: string): string => `${at.slice(0, 10)} ${at.slice(11, 16)} UTC`;
const listed = (all: readonly string[]): string =>
  all.length === 0 ? "" : `<ul>${all.map((one) => `<li>${one}</li>`).join("")}</ul>`;
const part = (title: string, body: string): string => (body === "" ? "" : `<h2>${title}</h2>${body}`);
const saidIn = (all: readonly Sentence[] | null | undefined): string =>
  (all ?? [])
    .map(({ text, as }) => {
      const how = as === "fact" ? "" : ` <small>(${word(codeWord("case-drafts", as))})</small>`;
      return `<p>${safe(text)}${how}</p>`;
    })
    .join("");

/** The stamp: the fingerprint of the text, its date, its author, the project's bar on both axes, and who the team is. */
// canon:s51j82 — Anything leaving the copy addressed to someone carries the in-band stamp
function stampOf({ stamp }: Exported): string {
  const { sha256, date, author, bar, identity, matterStake } = stamp;
  const { team, stake } = identity;
  const teamName =
    typeof team === "string" ? word("screen.review-copy.file-team-untold") : (team.displayName ?? team.slug);
  const axes = (["capture", "connection"] as const).map(
    (axis) => `${word(codeWord("basis", axis))} ${safe(bar?.[axis] ?? word("screen.published.bar-unset"))}`,
  );
  const credit = "name" in author ? safe(author.name) : word("screen.published.credit-team");
  return [
    `<strong>${word("screen.review-copy.mark")}</strong>`,
    `${word("screen.review-copy.stamp-fingerprint")} <code>${safe(sha256)}</code>`,
    `${word("screen.review-outside.changed")} ${whenSaid(date)}`,
    `${word("screen.review-copy.stamp-author")} ${credit}, ${safe(teamName)}`,
    bar === null ? word("screen.published.bar-none") : `${word("screen.published.bar")} ${axes.join(", ")}`,
    ...[stake, matterStake].flatMap((one) =>
      one === null ? [] : [`${word("screen.review-copy.stamp-stake")} ${safe(one.says)}`],
    ),
  ].join("<br>");
}

function findingsIn(facts: Evidence | null): string {
  const claims = new Map((facts?.chain ?? []).map(({ key, claim }) => [key, claim]));
  return listed(
    (facts?.findings ?? []).map(({ key, role, strength }) => {
      const grades = (["capture", "connection", "testimony"] as const).flatMap((axis) => {
        const one = strength[axis];
        return one.state === "graded" ? [`${word(codeWord("basis", axis))} ${safe(one.letter)}`] : [];
      });
      return [safe(claims.get(key) ?? key), word(codeWord("case-document", role)), ...grades].join(" · ");
    }),
  );
}

const STYLE =
  "body{font:16px/1.5 serif;max-width:46em;margin:0 auto;padding:1em}table{width:100%;border-collapse:collapse}" +
  "td{padding:0}thead td{font:12px/1.4 sans-serif;border-bottom:1px solid;padding:0 0 .5em}" +
  "pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:11px}code{overflow-wrap:anywhere}";

/** The file of a review copy, and what it is called. The head of a table is printed again on every page, so the stamp
 *  stands in one that holds the whole. */
// canon:5fbtte — Only a member may export a review copy to a file, stamped on every page, without the recipients or their comments
// canon:zds795 — The statement of what was left out leads the review copy
export function fileOf(given: Exported): { readonly name: string; readonly text: string } {
  const { copy } = given.file;
  const { statement, words, missing, edition } = copy;
  const facts = factsOf(copy);
  const title = words.title === null ? word("screen.case.untitled") : safe(words.title);
  const heading = (name: Parameters<typeof codeWord<"case-document">>[1]): string =>
    word(codeWord("case-document", name));
  const body = [
    `<h1>${title}</h1>`,
    `<p>${word("screen.review-copy.marking")}</p>`,
    part(
      heading("left_out"),
      statement === null
        ? `<p>${word("screen.case.left-out-none")}</p>`
        : saidIn(statement.sentences) +
            listed(statement.exclusions.map(({ what, why }) => `${safe(what)}: ${safe(why)}`)),
    ),
    part(
      word("screen.review-copy.missing"),
      listed(missing.missing.map(({ check }) => word(codeWord("review-copies", check)))) +
        (missing.judged === "undetermined" ? `<p>${word("screen.case.needs-untold")}</p>` : "") +
        (missing.more ? `<p>${word("screen.review-outside.missing-more")}</p>` : "") +
        (missing.judged === "whole" && !missing.more && missing.missing.length === 0
          ? `<p>${word("screen.case.needs-nothing")}</p>`
          : ""),
    ),
    part(heading("scope"), saidIn(words.statements.scope)),
    part(heading("says"), saidIn(words.statements.says)),
    part(heading("why_this_subject"), saidIn(words.statements.why_this_subject)),
    part(heading("findings"), findingsIn(facts)),
    part(heading("account"), saidIn(words.account)),
    part(heading("acknowledgment"), saidIn(words.statements.acknowledgment)),
    part(heading("what_changed"), saidIn(words.statements.what_changed)),
    `<p>${word(codeWord("review-copies", given.file.leftOut))}</p>`,
    part(
      word("screen.review-copy.file-whole"),
      `<p>${word("screen.review-copy.file-whole-says")}</p><pre>${safe(given.text)}</pre>`,
    ),
  ].join("");
  const of = edition === "first" ? "" : `-${edition.case}-${edition.edition}`;
  return {
    name: `review-copy${of}-${given.stamp.sha256.slice(0, 8)}.html`,
    text:
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title><style>${STYLE}</style></head>` +
      `<body><table><thead><tr><td>${stampOf(given)}</td></tr></thead><tbody><tr><td>${body}</td></tr></tbody></table>` +
      "</body></html>",
  };
}
