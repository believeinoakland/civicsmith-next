// What tells somebody or something of the registry from another of the same name: what they are, the posts recorded of a
// person, their numbers, and since when they are followed. It is what is recorded, and never which of them is meant.

import { codeWord } from "@civicsmith/edge-words";
import {
  type Ask,
  called,
  each,
  look,
  moment,
  type Reading,
  said,
  taken,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { joined, line, space } from "./parts.ts";

/** What one post is called: as its source words it, and the office or the body it is in, each `null` where none is told. */
type Post = { readonly title: string | null; readonly of: string | null };
type Posts = { readonly posts: readonly Post[]; readonly more: boolean };
export type Known = { readonly is: Answer<"readEntity">; readonly posts: Reading<Posts> | null };

/** The most posts that are told beside a name. */
const POSTS = 5;
const askPosts = (entity: string): Ask<Posts> =>
  taken(
    each(
      look(OPS.linesOf, { entity, kinds: ["holds"], direction: "from", withdrawn: false, after: null, limit: POSTS }),
      ({ items }) =>
        items.length === 0 ? [] : [look(OPS.labelsOf, { ids: [...new Set(items.map(({ to }) => String(to.entity)))] })],
    ),
    ({ given: { items, next }, each: [labels] }): Posts => ({
      posts: items.map(({ title, to }) => ({
        title,
        of: labels?.is === "read" ? (labels.value.find(({ id }) => id === to.entity)?.label ?? null) : null,
      })),
      more: next !== null,
    }),
  );
// canon:b2hfhj — There is one entity per person across every role and every source
export const askKnown = (entity: string): Ask<Known> =>
  taken(
    each(look(OPS.readEntity, { entity }), ({ id, kind }) => (kind === "person" ? [askPosts(id)] : [])),
    ({ given, each: [posts] }): Known => ({ is: given, posts: posts ?? null }),
  );

/** That, in words, beside a name; `null` while it is on its way. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function knownSaid(known: Reading<Known>): View | null {
  if (known.is === "waiting") return null;
  if (known.is !== "read") return said("screen.subject.who-unread");
  const {
    is: { kind, identifiers, registered },
    posts,
  } = known.value;
  return line(
    said(codeWord("entities", kind)),
    posts === null || posts.is === "waiting"
      ? null
      : posts.is !== "read"
        ? said("screen.subject.posts-unread")
        : postsSaid(posts.value),
    identifiers.length === 0 ? null : called(identifiers.map(({ value }) => value).join(", ")),
    together(said("screen.subject.added-on"), space, moment(registered)),
  );
}
/** Nothing where none is recorded; of some whose names all couldn't be read, that. */
const postsSaid = ({ posts, more }: Posts): View | null => {
  const named = posts.flatMap(({ title, of }) => {
    const words = [title, of].filter((one) => one !== null).join(", ");
    return words === "" ? [] : [called(words)];
  });
  return named.length === 0
    ? posts.length === 0
      ? null
      : said("screen.subject.posts-unread")
    : together(
        said("screen.subject.posts-recorded"),
        space,
        joined(named, "; "),
        ...(more ? [called("; "), said("screen.subject.posts-more")] : []),
      );
};
