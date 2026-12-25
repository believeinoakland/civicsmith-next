// Adding a document from its address: capturing it now or asking for it later, what came of it, and watching it.

import { codeWord } from "@civicsmith/edge-words";
import type { Weighing } from "@civicsmith/intake-capture";
import type { ArchiveSaveChoice } from "@civicsmith/intake-fetch";
import type { PageAs } from "@civicsmith/intake-gathering";
import {
  act,
  called,
  field,
  form,
  type Given,
  layout,
  link,
  type Missing,
  type Phrase,
  press,
  row,
  said,
  screenAddress,
  section,
  strong,
  together,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { type Adding, another, forWhich, named, openedFrom, purposeOf, weighing } from "./adding.ts";
import { broughtIn, broughtNothing, goingOn } from "./came.ts";
import { lookRow, pausedNow } from "./found.ts";
import { OPS } from "./ops.ts";
import { AT, FIND, waysOn } from "./parts.ts";

const PAGES: readonly { readonly value: PageAs; readonly words: Phrase }[] = [
  { value: "as_served", words: "screen.add.page-sent" },
  { value: "as_seen", words: "screen.add.page-seen" },
];
const SAVES: readonly ArchiveSaveChoice[] = ["team_setting", "ask", "declined"];
const among = <T extends string>(all: readonly T[], value: string, otherwise: T): T =>
  all.find((one) => one === value) ?? otherwise;

/** What a screen that asks for captures holds of how each is made. */
type AsCaptured = {
  readonly readings: Partial<Pick<Adding["readings"], "saving">>;
  readonly memory: Pick<Adding["memory"], "page" | "save">;
  readonly remember: (some: { readonly page?: PageAs; readonly save?: ArchiveSaveChoice }) => void;
};
/** Whether a page is kept as the site sent it, or as it is seen in a browser. */
export const pageField = ({ memory, remember }: AsCaptured): View =>
  field({
    name: "page-as",
    label: "screen.add.page",
    help: "screen.add.page-help",
    takes: { one: PAGES.map(({ value, words }) => ({ value, words: said(words) })) },
    choices: "plain",
    atOnce: {
      stands: memory.page,
      choose: (value) => remember({ page: value === "as_seen" ? "as_seen" : "as_served" }),
    },
  });
/** How a page is kept, said of something that was set up so. */
export const pageKept = (page: PageAs): View =>
  said(page === "as_seen" ? "screen.add.page-seen" : "screen.add.page-sent");
/** What the team's setting on asking a web archive is now. */
const teamSaves = (saving: AsCaptured["readings"]["saving"]): Phrase =>
  saving?.is !== "read" ? "screen.add.save-unread" : saving.value.on ? "screen.add.save-on" : "screen.add.save-off";
/** Whether a public web archive is asked to save what something brings in, and what asking tells the public. */
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
export const savedToo = (saving: AsCaptured["readings"]["saving"], choice: ArchiveSaveChoice): ViewPart => [
  said(codeWord("fetch", choice)),
  called(". "),
  choice === "team_setting" ? [said(teamSaves(saving)), called(" ")] : null,
  choice === "declined" ? null : said("screen.add.save-tells"),
];
/** Whether a public web archive is asked to save the page too: the team's setting, or the member's choice this once. */
// canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
export function saving({ readings, memory, remember }: AsCaptured): View {
  return field({
    name: "archive-save",
    label: "screen.add.save",
    help: ["screen.add.save-tells", teamSaves(readings.saving)],
    takes: { one: SAVES.map((value) => ({ value, words: said(codeWord("fetch", value)) })) },
    choices: "plain",
    atOnce: { stands: memory.save, choose: (value) => remember({ save: among(SAVES, value, "team_setting") }) },
  });
}

/** What is asked of an address, whether it is captured now or later. */
type Stated = {
  readonly address: string;
  readonly page: PageAs;
  readonly weighing: Weighing;
  readonly purpose: ReturnType<typeof purposeOf>;
  readonly archiveSave: ArchiveSaveChoice;
};
function asking(view: Adding): View {
  const { memory, remember } = view;
  const stated = (given: Given): Stated | Missing => {
    const address = given.typed(named(view, "address")).trim();
    if (address === "") return { missing: "screen.add.address-needed" };
    const { classification, criticality } = memory.weighed;
    return {
      address,
      page: memory.page,
      weighing: { classification, criticality },
      purpose: purposeOf(view, given),
      archiveSave: memory.save,
    };
  };
  return form(
    field({
      name: named(view, "address"),
      label: "screen.add.address",
      help: "screen.add.address-help",
      takes: "line",
      autocomplete: "off",
    }),
    forWhich(view),
    pageField(view),
    ...weighing(view, false),
    saving(view),
    layout("note", said("screen.add.team-sees")),
    layout(
      "acts",
      act(OPS.captureAddress, {
        args: (given) => {
          const now = stated(given);
          return "missing" in now ? now : { ...now, signIn: null };
        },
        first: async (args) => {
          remember({ asked: args.address, question: args.purpose.question, came: null, watch: null, looked: null });
          return args;
        },
        label: "screen.add.capture",
        tone: "primary",
        then: ({ written }) => remember({ came: written }),
      }),
      act(OPS.askForCapture, { args: stated, label: "screen.add.later" }),
    ),
  );
}

// ---- once it is captured ----

/** What may be done with a watch that the member may see. */
const watchWays = (watch: string, remember: Adding["remember"]): readonly View[] => [
  act(OPS.checkNow, {
    on: watch,
    args: () => ({ act: watch }),
    label: "screen.add.check-now",
    then: ({ written }) => remember({ looked: written }),
  }),
  waysOn([screenAddress(AT.watched, { subject: watch }), "screen.add.set-how-often"]),
];

/** Watching the address of what was captured, and looking there now. */
// canon:y550ez — Add
function watching({ address, memory, remember }: Adding, document: string): View {
  const { watch, looked } = memory;
  return section(
    "screen.add.watching",
    together(
      layout("small", said("screen.add.watching-says")),
      watch === null
        ? act(OPS.watchDocument, {
            args: () => ({
              document,
              project: openedFrom(address).project,
              page: memory.page,
              archiveSave: memory.save,
              until: null,
            }),
            label: "screen.add.watch",
            then: ({ written }) => remember({ watch: { id: written.watch.watch } }),
          })
        : together(
            layout("sheet", row({ mark: withIcon("accepted"), words: said("screen.add.watched") })),
            looked === null ? null : [layout("sheet", ...looked.looks.map(lookRow)), pausedNow(looked.paused)],
            // A watch the member may not see is neither checked nor opened: that the address is watched is all they learn.
            ...(watch.id === null ? [] : watchWays(watch.id, remember)),
          ),
    ),
  );
}

/** The way to finding the passage that answers the question the document was captured for. */
const toCite = (document: string, question: string): View =>
  layout(
    "sheet",
    row({
      mark: withIcon("search"),
      words: said("screen.add.cite-from-it"),
      end: link(screenAddress(FIND.findIn, { subject: document, within: question }), said("screen.add.to-cite")),
    }),
  );

function outcome(view: Adding): View | null {
  const { came, asked, question } = view.memory;
  if (came === null) return null;
  const about = layout("small", said("screen.add.asked-for"), called(" "), strong(called(asked)));
  switch (came.outcome) {
    case "captured":
    case "already_held":
      return together(
        about,
        broughtIn(came),
        question === null ? null : toCite(came.document, question),
        watching(view, came.document),
        another(view),
      );
    case "going_on":
      return together(about, goingOn(came), another(view));
    case "not_captured":
      return together(about, broughtNothing(came, "now", bringIt(view)));
  }
}
/** Goes over to bringing the file in oneself. */
export const bringIt = ({ remember }: Adding, key = "now"): View =>
  press({
    key,
    label: "screen.add.bring-instead",
    means: "screen.add.bring-instead-means",
    does: () => remember({ way: "file" }),
  });

// canon:y550ez — Add
export const fromAddress = (view: Adding): View => together(asking(view), outcome(view));
