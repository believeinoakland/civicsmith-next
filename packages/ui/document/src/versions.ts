// The versions of a document: every copy the record holds of its address, newest first, and which of them is read beside
// this one; and how its source stands beside the copy held.

import { codeWord } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-capture";
import {
  called,
  changed,
  empty,
  event,
  gap,
  identifier,
  layout,
  link,
  moment,
  paragraph,
  press,
  said,
  screenAddress,
  section,
  state,
  strong,
  tag,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { documentAt, INTAKE, line, pageAt, space, turning } from "./parts.ts";
import { againstOf, type DocumentView, turnedIn, turner, type Version, type Versions } from "./seen.ts";

/** What stands beside a copy: that it is this one, or repeats another, and the way to read it beside this one. */
function versionShown(view: DocumentView, one: Version, own: Version | undefined): View {
  const { memory, remember, address } = view;
  const { document, at, last, by, cut, repeats } = one;
  const here = document === address.subject;
  const beside = memory.view === "copies" && memory.against?.document === document;
  return event({
    key: document,
    when: line(
      together(said("screen.document.served"), space, moment(at)),
      last === at ? null : together(said("screen.document.last-seen"), space, moment(last)),
      said(codeWord("capture", by)),
    ),
    what: here ? said("screen.document.this-copy") : documentAt(document, "screen.document.open-copy"),
    says: together(
      ...(repeats === null ? [] : [said("screen.document.says-the-same"), space]),
      ...(cut ? [tag("screen.document.address-cut")] : []),
      here || own === undefined || cut
        ? null
        : press({
            key: document,
            label: "screen.document.compare",
            means: "screen.document.compare-means",
            tone: "quiet",
            on: beside,
            does: () => remember({ view: "copies", against: againstOf(one, own) }),
          }),
      beside ? layout("small", said("screen.document.stand-beside")) : null,
    ),
  });
}

/** Whether the publisher still has what is held here, as somebody last looked. */
// canon:a91wgz — Document
function atItsSource({ source }: HeldDocument): View {
  if (source === null) return paragraph(gap("nobody"), space, said("screen.document.source-not-looked"));
  const { status, at } = source;
  const word = codeWord("capture", status);
  return paragraph(
    status === "unchanged" ? strong(said(word)) : changed(word),
    space,
    said("screen.document.as-of"),
    space,
    moment(at),
    called("."),
  );
}

// canon:02fp31 — See the versions the record holds of one address
export function versions(view: DocumentView, held: HeldDocument): View {
  const { memory, readings } = view;
  const read = readings.document.is === "read" ? readings.document.value.each[0] : undefined;
  return section(
    "screen.document.versions",
    held.address === null || held.addressCut || read === undefined
      ? layout("note", said(held.addressCut ? "screen.document.address-cut-says" : "screen.document.no-address"))
      : together(
          layout("stack", identifier(held.address), atItsSource(held)),
          state(read, ({ items, next }: Versions) => {
            const own = items.find(({ document }) => document === held.document);
            return together(
              items.length === 0 ? empty() : layout("versions", ...items.map((one) => versionShown(view, one, own))),
              items.length === 1 && pageAt(turnedIn(memory, "versions")) === null && next === null
                ? layout("note", said("screen.document.only-version"))
                : null,
              turning("versions", turnedIn(memory, "versions"), next, turner(view, "versions")),
            );
          }),
          layout("links", link(screenAddress(INTAKE.watched), said("screen.document.see-watched"))),
        ),
    { means: "screen.document.versions-means" },
  );
}
