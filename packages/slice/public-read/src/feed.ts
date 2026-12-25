// A case's feed as the Atom document a feed reader takes. Every word is the edge's, and every text of the page's is
// written as text.
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { PublishedEntry } from "@civicsmith/slice-public-docket";
import type * as Contract from "../contract.ts";
import type { FeedPage, FeedWordKey, Stake } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { publicPath } from "./paths.ts";

type Values = Readonly<Record<string, string | number>>;

/** A phrase with each name in braces filled, once, so that what fills one is never read as another. */
const filled = (phrase: string, values: Values): string =>
  phrase.replace(/\{([a-zA-Z]+)\}/g, (whole, name: string) =>
    Object.hasOwn(values, name) ? String(values[name]) : whole,
  );

// What XML cannot hold in any form, half of a pair of code units included, is written as the sign for what is lost.
const UNWRITABLE = /[^\t\n\r\u{20}-\u{d7ff}\u{e000}-\u{fffd}\u{10000}-\u{10ffff}]/gu;
const ESCAPED: Readonly<Record<string, string>> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "\r": "&#13;",
};
const escaped = (text: string): string =>
  text.replace(UNWRITABLE, "\u{fffd}").replace(/[&<>"\r]/g, (one) => ESCAPED[one] ?? one);

const element = (name: string, text: string): string => `<${name}>${escaped(text)}</${name}>`;
const asText = (name: string, text: string): string => `<${name} type="text">${escaped(text)}</${name}>`;

/** A digest as an address that names the bytes and no place (RFC 6920). */
function namedBy(digest: Sha256Hex): string {
  const { btoa } = globalThis as unknown as { readonly btoa: (binary: string) => string };
  const binary = digest.replace(/../g, (pair) => String.fromCharCode(Number.parseInt(pair, 16)));
  return `ni:///sha-256;${btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}`;
}

// canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export const writeFeed: typeof Contract.writeFeed = (page, words) => {
  const { address, identity, title } = page;
  if (address === null) return refuse("origin_unknown");
  const { team } = identity;
  // While the copy cannot say which team it is, its own address is all there is to name it by.
  const host = address.replace(/^https:\/\/([^/]*).*$/, "$1");
  const slug = typeof team === "string" ? host : team.slug;
  const named = typeof team === "string" ? host : (team.displayName ?? team.slug);
  const common: Values = { team: named, slug, case: page.case };
  const say = (key: FeedWordKey, values: Values = {}): string => filled(words[key], { ...common, ...values });
  const ordered = (by: { readonly case: string; readonly entry: number }): Values => ({
    orderCase: by.case,
    orderEntry: by.entry,
  });

  const entryTitle = (entry: PublishedEntry): string => {
    const values = { entry: entry.entry, date: entry.date };
    const what = say(`entry.${entry.kind}`, values);
    return entry.takenBack === null
      ? what
      : say("entry.taken_back", { ...values, what, by: entry.takenBack.by, byDate: entry.takenBack.date });
  };
  const entries = page.entries.flatMap(({ address: link, updated, entry }) => {
    const { says } = entry;
    return [
      "<entry>",
      element("id", namedBy(entry.sha256)),
      asText("title", entryTitle(entry)),
      element("published", entry.publishedAt),
      element("updated", updated),
      ...(link === null ? [] : [`<link rel="alternate" href="${escaped(link)}"/>`]),
      asText(
        "content",
        "text" in says
          ? says.text
          : say("entry.withheld", { entry: entry.entry, date: entry.date, ...ordered(says.withheld) }),
      ),
      "</entry>",
    ];
  });

  const beneath = [
    ...(page.laterMissing === null ? [] : [say("feed.later_missing")]),
    ...stakesOf(page).map(({ key, stake }) =>
      say(key, stake === null ? {} : { stake: stake.says, since: stake.since }),
    ),
  ];
  const self = publicPath({ at: "feed", case: page.case });
  const docket = `${address.slice(0, address.length - self.length)}${publicPath({ at: "docket", case: page.case, after: null })}`;
  return accept(
    [
      '<?xml version="1.0" encoding="utf-8"?>',
      '<feed xmlns="http://www.w3.org/2005/Atom">',
      element("id", namedBy(page.firstEdition)),
      asText(
        "title",
        typeof title === "string"
          ? say("feed.title", { title })
          : "deleted" in title
            ? say("feed.title_deleted", ordered(title.deleted))
            : say("feed.title_withheld", ordered(title.withheld)),
      ),
      ...(beneath.length === 0 ? [] : [asText("subtitle", beneath.join("\n"))]),
      element("updated", page.updated),
      `<author>${element("name", named === slug ? slug : `${named} (${slug})`)}</author>`,
      `<link rel="self" type="application/atom+xml" href="${escaped(address)}"/>`,
      `<link rel="alternate" href="${escaped(docket)}"/>`,
      ...entries,
      "</feed>",
      "",
    ].join("\n"),
  );
};

/** What the team has at stake, as the feed says it: its own, and in the case's matter, where either is declared, and
 *  that the matter's was never told. */
// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
function stakesOf({
  identity,
  matterStake,
}: FeedPage): readonly { readonly key: FeedWordKey; readonly stake: Stake | null }[] {
  return [
    ...(identity.stake === null ? [] : [{ key: "feed.stake", stake: identity.stake } as const]),
    ...(matterStake === "stake_none"
      ? []
      : matterStake === "stake_untold"
        ? [{ key: "feed.matter_stake_untold", stake: null } as const]
        : [{ key: "feed.matter_stake", stake: matterStake } as const]),
  ];
}
