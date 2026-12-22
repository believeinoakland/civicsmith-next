// Reviewers' comments on slides, in both forms PowerPoint writes: the older list, whose authors are numbered, and the
// threads that came after it, whose replies are comments of their own. Both are read by one reader, since their
// element names do not clash.

import type { PartName } from "@civicsmith/found-formats-container";
import type { DocumentRefusal, Unread } from "../../contract.ts";
import { Gathered } from "../office/parts.ts";
import { oneBranch } from "../office/scan.ts";
import type { OfficeFile } from "../reader.ts";
import { symbolsUnread } from "../units.ts";
import { type SidePart, scanAt } from "./deck.ts";
import { type LinkMade, LinksMade, ParagraphReader } from "./slide.ts";

/** A comment as its part states it, each field `null` where it states none. */
export type Comment = { readonly author: string | null; readonly date: string | null; readonly text: string };

/** Reads a part's comments in order, a reply after the comment it answers, and the links made in them. */
export async function readComments(
  file: OfficeFile,
  side: SidePart,
  into: Unread[],
): Promise<
  { readonly ok: true; readonly comments: readonly Comment[]; readonly links: readonly LinkMade[] } | DocumentRefusal
> {
  const gathered = new Gathered();
  const links = new LinksMade(gathered);
  type Read = { author: string | null; date: string | null; lines: string[] };
  const all: Read[] = [];
  // The comments open where the scan stands: a thread's replies come before its own words.
  const open: Read[] = [];
  const paragraphs = new ParagraphReader(gathered, (line) => {
    if (line !== "") open.at(-1)?.lines.push(line);
  });
  // The older form holds its words in one element, read here as one paragraph.
  let older = false;
  const reader = oneBranch({
    open(name, attrs, empty) {
      if (name === "AlternateContent") gathered.object();
      links.open(name, attrs, null);
      if ((name === "cm" || name === "reply") && !empty) {
        gathered.object();
        const comment = { author: attrs.get("authorId"), date: attrs.get("dt") ?? attrs.get("created"), lines: [] };
        all.push(comment);
        open.push(comment);
      } else if (name === "text" && !empty) {
        older = true;
        paragraphs.open("p", false);
        paragraphs.open("t", false);
      } else if (!older) paragraphs.open(name, empty);
    },
    close(name) {
      if (name === "text") {
        older = false;
        paragraphs.end();
      } else if (name === "cm" || name === "reply") {
        paragraphs.end();
        open.pop();
      } else if (!older) paragraphs.close(name);
    },
    text: (text) => paragraphs.text(text),
  });
  const at = side.slides[0]?.place ?? null;
  const scan = await scanAt(file, side.part, reader, at, into, gathered);
  if (typeof scan !== "boolean") return scan;
  paragraphs.end();
  if (scan) into.push(...symbolsUnread(side.part, paragraphs.symbols, at));
  return {
    ok: true,
    links: scan ? links.made : [],
    comments: scan ? all.map(({ author, date, lines }) => ({ author, date, text: lines.join("\n") })) : [],
  };
}

export type Author = { readonly name: string | null; readonly initials: string | null };

/** Those of the deck's authors its comments name, by the id they are named by. No more are kept than are asked for. */
export async function readAuthors(
  file: OfficeFile,
  parts: readonly PartName[],
  asked: ReadonlySet<string>,
  into: Unread[],
): Promise<{ readonly ok: true; readonly authors: ReadonlyMap<string, Author> } | DocumentRefusal> {
  const authors = new Map<string, Author>();
  for (const part of parts) {
    const reader = oneBranch({
      open(name, attrs) {
        const id = name === "cmAuthor" || name === "author" ? attrs.get("id") : null;
        if (id === null || !asked.has(id)) return;
        authors.set(id, { name: attrs.get("name"), initials: attrs.get("initials") });
      },
      close() {},
      text() {},
    });
    const scan = await scanAt(file, part, reader, null, into, new Gathered());
    if (typeof scan !== "boolean") return scan;
  }
  return { ok: true, authors };
}
