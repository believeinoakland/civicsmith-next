// Which of an agenda's files belong to which of its items: read from where their links stand, and given to
// `substrate/ties` as machine work.
import { canonicalExtent, type Extent } from "@civicsmith/found-passages";
import { arrivalsOf, documentFacts, documentsAt } from "@civicsmith/intake-capture";
import { useOf } from "@civicsmith/intake-file-safety";
import { passageParts } from "@civicsmith/intake-text";
import { type Id, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { markFileMembershipsStale, recordFileMemberships } from "@civicsmith/substrate-ties";
import { AT_END, elementOf, itemsOf, type Spot, type Stretch, spotOf } from "./agenda.ts";
import { type StretchKept, thingsHeld } from "./found.ts";
import { isOwnText, type Point } from "./given.ts";
import { type LinkAt, linksRead, type PageWords } from "./links.ts";
import { AGENDA } from "./parts.ts";
import { type Ended, markGone, type PartRead, partRead, type Run, writeDrawn } from "./running.ts";
import { runIn, type State, unitsAt, WHOLE } from "./state.ts";
import { AGENDA_LINK } from "./tables.ts";

const spotAt = (point: Point | null): Spot | null => (point === null ? null : spotOf(point.place, point.at));

/** The runs of the pages of a document, or of its paragraphs that carry an item's number: what of the text is looked at
 *  again. */
type Runs = ReadonlyMap<number, readonly { readonly run: number; readonly text: string }[]>;
function runsOf(run: Run, keyed: ReadonlySet<number>): Runs {
  const runs = new Map<number, { run: number; text: string }[]>();
  for (const unit of unitsAt(run.state, run.ctx, run.document, WHOLE) ?? []) {
    const element = elementOf(unit.place);
    if (element === null || !isOwnText(unit) || (unit.place.kind !== "pdf-page" && !keyed.has(element))) continue;
    const held = runs.get(element) ?? [];
    held.push({ run: spotOf(unit.place, 0)?.[1] ?? 0, text: unit.text });
    runs.set(element, held);
  }
  return runs;
}
const wordsOn =
  (runs: Runs) =>
  (page: number): PageWords => {
    const here = runs.get(page) ?? [];
    return {
      text: here.map(({ text }) => text).join(""),
      spot(offset) {
        let left = offset;
        for (const { run, text } of here) {
          if (left <= text.length) return [page, run, left];
          left -= text.length;
        }
        return [page, AT_END, AT_END];
      },
    };
  };
/** The end of the line a spot is on; that of the page or the paragraph, where no other line follows. */
function lineEnds(runs: Runs, [element, run, offset]: Spot): Spot {
  const text = runs.get(element)?.find((one) => one.run === run)?.text ?? "";
  const at = text.indexOf("\n", offset);
  return at === -1 ? [element, AT_END, AT_END] : [element, run, at];
}

/** An agenda's items: where each number of each stands, and the place of the first that gives it. */
type Items = {
  readonly stretches: readonly Stretch[];
  readonly places: ReadonlyMap<number, Extent>;
  readonly runs: Runs;
};
/** `null` where a place of them is none on a page or in a paragraph, so that nothing can be placed among them. */
function agendaItems(run: Run): Items | null {
  const kept: { readonly item: number; readonly stretch: StretchKept }[] = [];
  for (const { n, thing } of thingsHeld(run.state, run.document, 0))
    for (const stretch of thing.stretches ?? []) kept.push({ item: n, stretch });
  const keyed = new Set(kept.flatMap(({ stretch }) => elementOf(stretch.keyed.place) ?? []));
  const runs = runsOf(run, keyed);
  const places = new Map<number, Extent>();
  const stretches: Stretch[] = [];
  for (const { item, stretch } of kept) {
    const at = spotAt(stretch.keyed);
    if (at === null) return null;
    if (!places.has(item)) places.set(item, stretch.keyed.place);
    const [opens, ends] = [spotAt(stretch.opens), spotAt(stretch.ends)];
    stretches.push({ item, opens, keyed: at, lineEnds: lineEnds(runs, at), ends });
  }
  return { stretches, places, runs };
}

/** Whether text of a page or a paragraph is missing, or may be: a picture there that nobody read has words too. */
function gapsOf(run: Run, read: PartRead, isPaged: boolean): (element: number) => boolean {
  const cut = elementOf(read.found.cutAt);
  if (cut === null && run.text().complete === "whole") return () => false;
  const met = new Map<number, boolean>();
  return (element) => {
    const known = met.get(element);
    if (known !== undefined) return known;
    const ref = isPaged ? `p. ${element + 1}` : `¶${element + 1}`;
    const place: Extent = isPaged ? { kind: "pdf-page", ref, page: element } : { kind: "doc-para", ref, para: element };
    const there = passageParts(run.state.given.text, run.ctx, run.document, place);
    const isGap = (cut !== null && element >= cut) || (there.ok && there.value.read !== "whole");
    met.set(element, isGap);
    return isGap;
  };
}

const isInUse = (state: State, ctx: CallContext, document: Id<string>): boolean => {
  const use = useOf(state.given.safety, ctx, document, null);
  return use.ok && use.value.use === "released";
};
/** The file that a link leads to as the record has it now: the one the page pointed at, where that is known and in use;
 *  else the last served at its address that is. */
function fileOf(run: Run, { address, target }: LinkAt): Id<string> | null {
  const { state, ctx, document } = run;
  const held = target !== null && isInUse(state, ctx, target) ? target : null;
  if (held !== null && held !== document) return held;
  if (address === null) return null;
  return (
    documentsAt(state.given.capturing, address).find((one) => one !== document && isInUse(state, ctx, one)) ?? null
  );
}

/** A link of an item's. */
type Tied = { readonly link: LinkAt; readonly item: number; readonly address: string };
/** The place that says of which item a file is: the line of the item's number, a paragraph of its own; or, of a page,
 *  where nothing says where on it that line stands, the link's own rectangle. */
const basisOf = ({ link, item }: Tied, places: Items["places"]): Extent => {
  const at = places.get(item) as Extent;
  return at.kind === "pdf-page" && link.place !== null ? link.place : at;
};
/** How many memberships are given at once. */
const AT_ONCE = 100;

// canon:ypddrk — An agenda item's membership in a file derived from positional text is labeled machine work and graded as inferred
export async function drawFiles(run: Run): Promise<boolean> {
  const { state, ctx, document, part } = run;
  const read = partRead(run);
  const isAgenda = read.found.type === AGENDA;
  const why = read.why ?? (isAgenda ? null : "no_reader");
  const items = why === null ? agendaItems(run) : null;
  const tied: Tied[] = [];
  let isUnread = why === null && items === null;
  if (items !== null) {
    const text = run.text();
    const isPaged = text.reading.profile.format.format === "pdf";
    const pages = Array.from({ length: isPaged ? (text.reading.pages ?? 0) : 0 }, (_, page) => page);
    const inPart = pages.filter((page) => {
      const place: Extent = { kind: "pdf-page", ref: `p. ${page + 1}`, page };
      return read.holds(place) || elementOf(run.place) === page;
    });
    const { links, all } = await linksRead(state, ctx, document, text, inPart, wordsOn(items.runs));
    // The file was waited for, and the document may have been read again.
    run.text();
    isUnread = !all;
    const isWeb = text.reading.profile.format.format === "html";
    const itemAt = itemsOf(items.stretches, { isWeb, isGap: gapsOf(run, read, isPaged) });
    for (const link of links) {
      const at = link.place ?? link.after;
      const isHere = at === null ? read.isWhole : read.holds(at) || (isPaged && elementOf(at) === elementOf(run.place));
      if (!isHere) continue;
      // One that the file ties to no place may be any item's.
      const item = link.range === null ? (items.stretches.length === 0 ? null : undefined) : itemAt(link.range);
      if (item === null) continue;
      if (item === undefined || link.address === null) isUnread = true;
      else tied.push({ link, item, address: link.address });
    }
  }
  const places: Items["places"] = items?.places ?? new Map();
  const markOf = (one: Tied): string => sha256(JSON.stringify([canonicalExtent(basisOf(one, places)), one.address]));
  const filesNow = () =>
    tied.flatMap((one) => {
      const file = fileOf(run, one.link);
      return file === null ? [] : [{ one, file }];
    });
  const files = filesNow();
  for (let from = 0; from < files.length; from += AT_ONCE) {
    const some = files.slice(from, from + AT_ONCE).map(({ one, file }) => ({
      mark: markOf(one),
      place: basisOf(one, places),
      held: file as string,
      given: { item: document, file, basis: { document, extent: basisOf(one, places) } } as unknown as JsonValue,
      thing: null,
    }));
    await run.give(recordFileMemberships, { memberships: some.map(({ given }) => given) });
    run.write((tx) => writeDrawn(run, tx, some));
  }
  const still = new Set(tied.map(markOf));
  if (why === null || why === "place_gone" || why === "no_text")
    if (!isUnread)
      // A link that couldn't be read or placed this time says nothing of whether its file still belongs there.
      await markGone(
        run,
        read,
        (mark) => still.has(mark),
        (rows) => run.give(markFileMembershipsStale, { memberships: rows.map(({ given }) => given) }),
      );
  const found = new Set(tied.map((one) => JSON.stringify([one.item, one.address]))).size;
  const ended: Ended =
    why !== null
      ? { why }
      : isUnread
        ? { why: "links-unread" }
        : read.givenAll(run.place)
          ? { found, resolved: null }
          : { why: "text_given_in_part" };
  const told = JSON.stringify(files.map(({ file }) => file));
  return run.end(ended, (tx) => {
    // A file that came into use meanwhile is not lost: the links are looked at once more.
    if (JSON.stringify(filesNow().map(({ file }) => file)) !== told) return false;
    runIn(tx, sql`DELETE FROM ${AGENDA_LINK} WHERE part = ${part}`);
    for (const address of new Set(tied.map((one) => one.address)))
      runIn(tx, sql`INSERT INTO ${AGENDA_LINK} (address, part, document) VALUES (${address}, ${part}, ${document})`);
    return true;
  });
}

/** The interpreted parts of agendas with a link to one of the addresses that a document came from. */
export function partsLinking(state: State, tx: Transaction, document: Id<string>): readonly number[] {
  const partsAt = (address: string) =>
    runIn(tx, sql`SELECT part FROM ${AGENDA_LINK} WHERE address = ${address}`).map(({ part }) => Number(part));
  const [facts] = documentFacts(state.given.capturing, [document]);
  const own =
    facts === null || facts === undefined || facts.address === null || facts.addressCut ? null : facts.address;
  if (arrivalsOf(state.given.capturing, document).length <= 1) return own === null ? [] : partsAt(own);
  // It came more than once, and maybe from other addresses, which `intake/capture` tells by the address alone.
  const addresses = runIn(tx, sql`SELECT DISTINCT address FROM ${AGENDA_LINK}`).map(({ address }) => String(address));
  return addresses
    .filter((one) => documentsAt(state.given.capturing, one).includes(document as never))
    .flatMap(partsAt);
}
