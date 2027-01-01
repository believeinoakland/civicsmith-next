// The versions of a document: every copy the record holds of its address, newest first, and which of them is read beside
// this one; and how its source stands beside the copy held.

import { codeWord } from "@civicsmith/edge-words";
import type { ArchiveSaveChoice } from "@civicsmith/intake-fetch";
import type { HeldDocument } from "@civicsmith/intake-review";
import {
  act,
  called,
  changed,
  empty,
  event,
  field,
  form,
  identifier,
  layout,
  link,
  moment,
  type Phrase,
  paragraph,
  press,
  type RowParts,
  row,
  said,
  screenAddress,
  section,
  state,
  strong,
  tag,
  together,
  undetermined,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { documentAt, INTAKE, isProject, line, pageAt, projectNamed, type Standings, space, turning } from "./parts.ts";
import { againstOf, type DocumentView, type Reads, turnedIn, turner, type Version, type Versions } from "./seen.ts";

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
      said(codeWord("review", by)),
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
  // A project that looked and found it the same is not told of here, so it can't be said that nobody has.
  // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
  if (source === null) return paragraph(undetermined(said("screen.document.source-not-looked")));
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

/** That a look which the member may know of brought something else, and what came of it isn't known yet: how the source
 *  stands is then said as it was before. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
const stillSettling = ({ readings: { watches } }: DocumentView): View | null =>
  watches.is === "read" && watches.value.items.some(({ last }) => last?.found.found === "waiting")
    ? layout("note", said("screen.document.look-waiting"))
    : null;

type Watch = Reads["watches"]["items"][number];
/** Whether a watch still stands: one a member stopped, or whose last day has passed, is asked for anew. */
const stillStands = ({ running }: Watch): boolean =>
  running.runs || !running.why.some((why) => why === "stopped" || why === "ended");

/** Who watches the address, as far as the member sees, when it was last looked at, and having it looked at now. */
// canon:a91wgz — Document
const watchRow = (one: Watch, { remember }: DocumentView, standings: Standings): RowParts => ({
  key: `watch-${one.watch}`,
  mark: withIcon("clock"),
  words:
    one.project === null
      ? said("screen.document.watched-by-team")
      : together(said("screen.document.watched-by-project"), space, projectNamed(one.project, standings)),
  beneath: [
    link(screenAddress(INTAKE.watched, { subject: one.watch }), said("screen.document.see-watch")),
    one.running.runs ? null : said("screen.document.watch-not-running"),
    one.last === null
      ? said("screen.watched.never")
      : together(said("screen.watched.checked"), space, moment(one.last.at)),
    // A look for a project that finds the same is told nowhere else on this page.
    one.last?.found.found === "unchanged" ? said(codeWord("operations", "unchanged")) : null,
    one.last?.flagged === true ? withIcon("changed", said("screen.watched.flagged")) : null,
  ],
  end: act(OPS.checkNow, {
    on: one.watch,
    tone: "quiet",
    args: () => ({ act: one.watch }),
    then: () => remember({ lookedNow: true }),
  }),
});

const SAVES: readonly ArchiveSaveChoice[] = ["team_setting", "ask", "declined"];
/** What the team's setting on asking a public archive is now. */
const teamSaves = (saving: DocumentView["readings"]["saving"]): Phrase =>
  saving.is !== "read" ? "screen.add.save-unread" : saving.value.on ? "screen.add.save-on" : "screen.add.save-off";

/** Having the address looked at from now on. How a page is to be taken is the member's to say; a file is taken as its
 *  source sends it. */
// canon:a91wgz — Document
// canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
function watching(
  { address: { within }, offers, readings, memory, remember }: DocumentView,
  { document, page }: HeldDocument,
): View | null {
  if (!offers(OPS.watchDocument)) return null;
  const project = within !== null && isProject(within) ? within : null;
  const HOW = ["as_seen", "as_served"] as const;
  return form(
    page === null
      ? null
      : field({
          name: "watch-page",
          label: "screen.document.watch-page",
          takes: { one: HOW.map((value) => ({ value, words: said(codeWord("gathering", value)) })) },
          choices: "plain",
        }),
    field({
      name: "watch-save",
      label: "screen.add.save",
      help: ["screen.add.save-tells", teamSaves(readings.saving)],
      takes: { one: SAVES.map((value) => ({ value, words: said(codeWord("fetch", value)) })) },
      choices: "plain",
      atOnce: {
        stands: memory.save,
        choose: (value) => remember({ save: SAVES.find((one) => one === value) ?? "team_setting" }),
      },
    }),
    act(OPS.watchDocument, {
      label: "screen.document.watch",
      args: ({ chosen }) => {
        const how = page === null ? "as_served" : HOW.find((one) => one === chosen("watch-page"));
        return how === undefined
          ? { missing: "screen.document.watch-page-needed" }
          : { document, project, page: how, archiveSave: memory.save, until: null };
      },
      then: ({ written }) => remember({ watchUnseen: written.watch.watch === null }),
    }),
  );
}

/** Every watch of the address, and the way to have it watched where the team, or the project the document was opened
 *  from, doesn't watch it yet. */
function watched(view: DocumentView, held: HeldDocument): View {
  const { within } = view.address;
  const project = within !== null && isProject(within) ? within : null;
  const unseen = view.memory.watchUnseen;
  return state(view.readings.watches, ({ items, standings }) =>
    together(
      items.length > 0
        ? layout("sheet", ...items.map((one) => row(watchRow(one, view, standings))))
        : layout("note", said(unseen ? "screen.add.watched" : "screen.document.watched-by-none")),
      items.length > 0 && unseen ? layout("note", said("screen.add.watched")) : null,
      unseen || items.some((one) => one.project === project && stillStands(one)) ? null : watching(view, held),
    ),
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
          layout("stack", identifier(held.address), atItsSource(held), stillSettling(view)),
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
          watched(view, held),
          layout("links", link(screenAddress(INTAKE.watched), said("screen.document.see-watched"))),
        ),
    { means: "screen.document.versions-means" },
  );
}
