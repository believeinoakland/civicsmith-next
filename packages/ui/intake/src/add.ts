// Add: a document from its address, a file or a photo, or what the member saw or heard.

import {
  type Ask,
  heading,
  layout,
  link,
  look,
  refreshed,
  row,
  type Screen,
  said,
  screenAddress,
  tabs,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { type Adding, filedFor, type Memory, openedFrom, type Reads, UNBEGUN, type Way } from "./adding.ts";
import { fromAddress } from "./address.ts";
import { brokenOff, fromFile } from "./bring.ts";
import { OPS } from "./ops.ts";
import { AT, pageAt, standingOf, toRegisters, withProjects } from "./parts.ts";
import { accounts, whatISaw } from "./saw.ts";
import { logins, requests } from "./standing.ts";

const WAYS = [
  { value: "address", words: "screen.add.from-address" },
  { value: "file", words: "screen.add.from-file" },
  { value: "saw", words: "screen.add.from-seeing" },
] as const satisfies readonly { readonly value: Way; readonly words: string }[];
/** How many requests, or accounts of the member's own, a page shows, and how many questions are offered to choose from. */
const REQUESTS = 10;
const QUESTIONS = 100;

const toHeld: View = row({
  mark: withIcon("capture"),
  words: said("screen.add.not-vouched"),
  end: link(screenAddress(AT.held), said("screen.add.to-held")),
});

function body(view: Adding): View {
  switch (view.memory.way) {
    case "address":
      return together(
        fromAddress(view),
        layout(
          "sheet",
          toHeld,
          toRegisters(openedFrom(view.address).project),
          row({
            mark: withIcon("clock"),
            words: said("screen.add.every-watched"),
            end: link(screenAddress(AT.watched), said("screen.add.to-watched")),
          }),
        ),
        requests(view),
        logins(view),
      );
    case "file":
      return together(fromFile(view), layout("sheet", toHeld), brokenOff(view));
    case "saw":
      return together(whatISaw(view), accounts(view));
  }
}

// canon:y550ez — Add
export const add: Screen<Reads, Memory> = {
  id: "add",
  at: AT.add,
  frame: "working",
  title: "screen.add.title",
  place: "add",
  opensPlace: true,
  memory: UNBEGUN,
  asks: (address, memory): { readonly [K in keyof Reads]: Ask<Reads[K]> } => {
    const { project, question } = openedFrom(address);
    const asked: { [K in keyof Reads]?: Ask<Reads[K]> } = {
      ...(question === null
        ? {
            questions: look(OPS.questions, {
              states: ["open"],
              about: null,
              project: project === null ? null : { project, how: "draws" as const },
              after: null,
              limit: QUESTIONS,
            }),
          }
        : { from: look(OPS.readQuestion, { question }) }),
      ...(project !== null && { project: standingOf(project) }),
      ...(memory.way === "address" && {
        saving: look(OPS.archiveSaving, {}),
        requests: refreshed(look(OPS.captureRequests, { which: "all", after: pageAt(memory.turned), limit: REQUESTS })),
        logins: look(OPS.sourceLogins, {}),
      }),
      ...(memory.way === "file" && {
        uploads: look(OPS.openUploads, {}),
        parts: look(OPS.sourcePartStanding, {}),
        ...(memory.filed !== null && {
          safety: refreshed(look(OPS.fileSafetyOf, { document: memory.filed.document, file: null })),
        }),
      }),
      ...(memory.way === "saw" && {
        accounts: withProjects(
          look(OPS.myObservations, { after: pageAt(memory.turnedAccounts), limit: REQUESTS }),
          ({ items }) => items.map(({ keptTo }) => keptTo),
        ),
      }),
    };
    return asked as { readonly [K in keyof Reads]: Ask<Reads[K]> };
  },
  draw: (view) => {
    const { me, memory, remember, address } = view;
    // Every way of adding asks for the right to contribute: whoever lacks it is told so, and given nothing to fill in.
    const adds = me?.capabilities.includes("contribute") === true;
    return together(
      heading("screen.add.purpose", "screen.add.heading", said("screen.add.lede")),
      filedFor(view),
      adds
        ? together(
            address.subject === null && memory.way !== "saw" ? layout("note", said("screen.add.filed-later")) : null,
            tabs({
              name: "way",
              label: "screen.add.ways",
              tabs: WAYS,
              stands: memory.way,
              choose: (chosen) => remember({ way: WAYS.find(({ value }) => value === chosen)?.value ?? "address" }),
              body: body(view),
            }),
          )
        : together(layout("note", said("screen.add.cannot")), layout("sheet", toHeld)),
    );
  },
};
