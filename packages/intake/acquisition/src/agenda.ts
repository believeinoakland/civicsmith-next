// Which of an agenda's files belong to which of its items, read from where their links stand on the page: a file's link
// belongs to the item printed above it. Which links are items and which are files is told by the active profiles.
import type { View } from "@civicsmith/found-jurisdictions";
import { type Extent, extentCovers, type PdfPageExtent } from "@civicsmith/found-passages";
import type { Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { BesideItem } from "../contract.ts";
import type { ReadingRow } from "./rows.ts";
import type { AcquisitionState } from "./state.ts";
import { BESIDE, DOCUMENT } from "./tables.ts";
import { json } from "./values.ts";

export interface MembershipFound {
  readonly item: Id<string>;
  readonly file: Id<string>;
  readonly place: Extent;
}

interface Shape {
  readonly hosts: readonly string[];
  readonly item: RegExp;
  readonly file: RegExp;
}

const compiled = (pattern: unknown): RegExp | null => {
  const { re, flags } = (pattern ?? {}) as { readonly re?: unknown; readonly flags?: unknown };
  if (typeof re !== "string" || re === "") return null;
  try {
    return new RegExp(re, String(flags ?? "").replace(/[^iu]/g, ""));
  } catch {
    return null;
  }
};

/** How each system the view names writes its links to items and to files. */
// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
function shapesOf(view: View): readonly Shape[] {
  const systems = Array.isArray(view.systems) ? view.systems : [];
  return systems.flatMap((system) => {
    const { hosts, links } = (system ?? {}) as {
      readonly hosts?: unknown;
      readonly links?: { readonly item?: unknown; readonly file?: unknown };
    };
    const [item, file] = [compiled(links?.item), compiled(links?.file)];
    return item !== null && file !== null && Array.isArray(hosts)
      ? [{ hosts: hosts.map((host) => String(host).toLowerCase()), item, file }]
      : [];
  });
}

const partsOf = (address: string): { readonly host: string; readonly rest: string } | null => {
  const [, host, rest] = /^https?:\/\/([^/?#]+)([^#]*)/i.exec(address) ?? [];
  return host === undefined ? null : { host: host.toLowerCase(), rest: rest === "" || rest === undefined ? "/" : rest };
};

/** A link by where it stands on the page. */
interface Placed {
  readonly address: string;
  readonly at: PdfPageExtent & { readonly rect: NonNullable<PdfPageExtent["rect"]> };
}

const top = ({ at: { rect } }: Placed): number => Math.max(rect[1], rect[3]);
const left = ({ at: { rect } }: Placed): number => Math.min(rect[0], rect[2]);
const inOrder = (a: Placed, b: Placed): number => a.at.page - b.at.page || top(b) - top(a) || left(a) - left(b);
/** Whether the one stands no lower than the other. */
const isAbove = (a: Placed, b: Placed): boolean =>
  a.at.page < b.at.page || (a.at.page === b.at.page && top(a) >= top(b));

/** The memberships of the files linked in a part of an agenda: each file, a document in use here, in the item, in use
 *  here too, whose link stands last above it, over a page break as well. */
// canon:ypddrk — An agenda item's membership in a file derived from positional text is labeled machine work and graded as inferred
export function filesOf(
  state: AcquisitionState,
  view: View,
  reading: ReadingRow,
  part: Extent,
  inUse: (document: Id<string>) => boolean,
): readonly MembershipFound[] {
  const links = state
    .rows(sql`SELECT items FROM ${BESIDE} WHERE reading = ${reading.reading} AND what = 'link' ORDER BY n`)
    .flatMap(({ items }) => json<readonly BesideItem[]>(items))
    .flatMap((link): readonly Placed[] => {
      if (link.of !== "link" || link.target === null || link.from?.kind !== "pdf-page") return [];
      const from = link.from as PdfPageExtent;
      return from.rect === undefined ? [] : [{ address: link.target, at: { ...from, rect: from.rect } }];
    });
  const isOf = (shape: Shape, which: "item" | "file", { address }: Placed): boolean => {
    const parts = partsOf(address);
    return parts !== null && shape.hosts.includes(parts.host) && shape[which].test(parts.rest);
  };
  const shape = shapesOf(view).find((one) => links.some((link) => isOf(one, "item", link)));
  if (shape === undefined) return [];
  const items = links.filter((link) => isOf(shape, "item", link)).sort(inOrder);
  const files = links.filter((link) => !isOf(shape, "item", link) && isOf(shape, "file", link)).sort(inOrder);
  return files.flatMap((file) => {
    if (!extentCovers(part, file.at)) return [];
    const item = items.filter((one) => isAbove(one, file)).at(-1);
    const held = heldAt(state, file.address, inUse);
    const of = item === undefined ? null : heldAt(state, item.address, inUse);
    return held === null || of === null || held === of ? [] : [{ item: of, file: held, place: file.at }];
  });
}

/** The last to come into use here of the documents captured at an address that are in use now, or `null` where none
 *  is. */
const heldAt = (
  state: AcquisitionState,
  address: string,
  inUse: (document: Id<string>) => boolean,
): Id<string> | null => {
  const bare = address.replace(/#.*$/, "");
  return (
    state
      .rows(sql`SELECT document FROM ${DOCUMENT} WHERE address IN (${bare}, ${address}) ORDER BY released DESC`)
      .map(({ document }) => String(document) as Id<string>)
      .find(inUse) ?? null
  );
};
