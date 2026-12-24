// The links a page carries: its source's own pointers, each with a word for what the record holds of where it leads, and
// none of them live until the member has read what leaving the record means.

import { codeWord, foreignCodeWord, type WordKey } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-capture";
import {
  empty,
  gap,
  identifier,
  layout,
  link,
  list,
  moment,
  press,
  type Reading,
  type RowParts,
  row,
  said,
  section,
  state,
  strong,
  subsection,
  tag,
  together,
  undetermined,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { documentAt, documentNamed, line, space, turning } from "./parts.ts";
import { type DocumentView, type Link, type Links, type Reads, turnedIn, turner } from "./seen.ts";

/** The groups the links stand in, in the order of the drawing: within the page; held by the team; outside the record;
 *  and those refused as the page was captured. */
type Group = "inside" | "held" | "outside" | "refused";
const groupOf = ({ partition, target }: Link): Group =>
  partition === "refused"
    ? "refused"
    : partition === "inside"
      ? "inside"
      : target !== null
        ? "held"
        : partition === "alongside"
          ? "inside"
          : "outside";
const GROUPS: readonly (readonly [Group, WordKey])[] = [
  ["inside", "screen.document.links-inside"],
  ["held", "screen.document.links-held"],
  ["outside", "screen.document.links-outside"],
  ["refused", "screen.document.links-refused"],
];

type Verdict = NonNullable<Link["verdict"]>;
/** The word a verdict is said by, what it rests on, and when it was given. Undetermined is the usual one, and no fault. */
// canon:59fezs — Verdicts are dated and appended, never overwritten
const verdictSays = ({ verdict, basis, at }: Verdict): View =>
  together(
    verdict === "undetermined"
      ? undetermined(said("screen.document.version-untold"))
      : strong(said(codeWord("capture", verdict))),
    space,
    line(...(basis === null ? [] : [said(codeWord("capture.verdict-basis", basis))]), moment(at)),
  );

const furniture = ({ furniture: { furniture: is } }: Link): View | null =>
  is === true ? tag("screen.document.site-furniture") : null;

/** The verdicts given on a link so far, shown once the member asks. */
function verdicts({ memory, remember, readings }: DocumentView, { index }: Link): View {
  const shown = memory.judged === index;
  return together(
    press({
      label: "screen.document.every-verdict",
      means: "screen.document.every-verdict-means",
      tone: "quiet",
      on: shown,
      does: () => remember({ judged: shown ? null : index }),
    }),
    shown
      ? state(readings.verdicts, (all: Reads["verdicts"]) => (all.length === 0 ? empty() : list(all.map(verdictSays))))
      : null,
  );
}

function heldRow(view: DocumentView, one: Link, target: Reading<HeldDocument> | undefined): RowParts {
  const { index, written, target: document, verdict } = one;
  return {
    key: `link-${index}`,
    mark: withIcon("capture"),
    words:
      target?.is === "read"
        ? documentNamed(target.value)
        : document === null
          ? identifier(written)
          : documentAt(document, "screen.document.held-copy"),
    beneath: [identifier(written), furniture(one)],
    says: together(verdict === null ? gap("nobody") : verdictSays(verdict), space, verdicts(view, one)),
  };
}

function refusedRow({ index, written, refused }: Link): RowParts {
  const why = refused === null ? null : foreignCodeWord("@civicsmith/found-html-capture" as never, refused);
  return {
    key: `link-${index}`,
    mark: withIcon("refused"),
    words: identifier(written),
    beneath: [strong(said("screen.document.link-refused")), why === null ? null : said(why)],
    says: said("screen.document.link-refused-says"),
  };
}

/** What a member reads before a link takes them out of the record, and the link itself. */
// canon:gh4hs4 — A captured page's outbound links are evidence, never blanked and never left live
const leaving = ({ remember }: DocumentView, address: string): View =>
  layout(
    "box",
    strong(said("screen.document.leaving")),
    said("screen.document.leaving-says"),
    identifier(address),
    layout(
      "acts",
      link(address, withIcon("outward", said("screen.document.open-anyway")), { as: "button" }),
      press({
        label: "screen.document.stay",
        means: "screen.document.stay-means",
        tone: "quiet",
        does: () => remember({ leaving: null }),
      }),
    ),
  );

/** Whether an address is one a browser opens as a page of the web, and nothing that acts here. */
const opens = (address: string): boolean => /^https?:\/\//i.test(address);

function outsideLink(view: DocumentView, one: Link): View {
  const { index, written, address } = one;
  const { memory, remember } = view;
  return layout(
    "stack",
    line(
      withIcon("outward", identifier(address ?? written)),
      strong(said("screen.document.none-held")),
      furniture(one),
    ),
    address === null || !opens(address)
      ? null
      : memory.leaving === index
        ? leaving(view, address)
        : press({
            key: `leave-${index}`,
            label: "screen.document.open-outside",
            means: "screen.document.open-outside-means",
            tone: "quiet",
            does: () => remember({ leaving: index }),
          }),
  );
}

function insideRow(one: Link): RowParts {
  return {
    key: `link-${one.index}`,
    mark: withIcon("capture"),
    words: identifier(one.written),
    beneath: [
      one.partition === "inside"
        ? together(strong(said("screen.document.link-final")), space, said("screen.document.link-final-says"))
        : together(strong(said("screen.document.link-beside")), space, said("screen.document.link-beside-says")),
      furniture(one),
    ],
  };
}

function groupShown(view: DocumentView, group: Group, of: Links): readonly View[] {
  const links = of.given.items.filter((one) => groupOf(one) === group);
  switch (group) {
    case "inside":
      return [layout("sheet", ...links.map((one) => row(insideRow(one))))];
    case "held": {
      // Each document asked for by a link that leads to it, in the links' order.
      const targets = of.given.items.filter(({ target }) => target !== null);
      return [
        layout("sheet", ...links.map((one) => row(heldRow(view, one, of.each[targets.indexOf(one)])))),
        layout("note", said("screen.document.verdicts-say")),
      ];
    }
    case "outside":
      return [layout("outside", ...links.map((one) => outsideLink(view, one)))];
    case "refused":
      return [layout("sheet", ...links.map((one) => row(refusedRow(one))))];
  }
}

/** The links, grouped by where they lead; nothing at all for a document that is no page. */
// canon:a91wgz — Document
export function carriedLinks(view: DocumentView): View {
  const { readings, memory } = view;
  const { links } = readings;
  if (links.is === "refused" && links.refusal.code === "not_a_page") return together();
  return section(
    "screen.document.links",
    state(links, (all) => {
      const { items, next } = all.given;
      const turned = turnedIn(memory, "links");
      return together(
        layout("note", said("screen.document.links-says")),
        items.length === 0
          ? empty("screen.document.no-links")
          : GROUPS.map(([group, title]) => {
              const count = items.filter((one) => groupOf(one) === group).length;
              return count === 0
                ? null
                : together(subsection({ key: title, values: { count } }, ...groupShown(view, group, all)));
            }),
        turning("links", turned, next, turner(view, "links")),
      );
    }),
    { means: "screen.document.links-means" },
  );
}
