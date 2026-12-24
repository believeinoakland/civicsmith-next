// The page that receives a copy from the browser tool: the member sees what came, says what any upload says, and files it.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import type { FileStated, UPLOAD_PART_BYTES } from "@civicsmith/intake-capture";
import type { OwnBrowserAddress, OwnBrowserCost } from "@civicsmith/intake-fetch";
import {
  type CopyReceived,
  GIVE_PATH,
  type Receiving,
  type ReceivingEnded,
  type ReceivingView,
  receiveCopy,
} from "@civicsmith/tool-browser-capture";
import {
  act,
  called,
  facts,
  field,
  figure,
  heading,
  identifier,
  layout,
  list,
  look,
  moment,
  paragraph,
  type Screen,
  type ScreenDesk,
  type ScreenView,
  said,
  section,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { AT, type Computer, toFront } from "./parts.ts";
import { signInForm } from "./sign-in.ts";

/** The size of each part of an upload but its last, as capture takes them. */
const PART: typeof UPLOAD_PART_BYTES = 8_388_608;
/** What fetching in one's own browser costs, each said before the member files. */
const COSTS: readonly OwnBrowserCost[] = ["source_sees_your_address", "source_sees_your_sign_in", "record_names_you"];

type Choices = Pick<FileStated["weighing"], "classification" | "criticality"> & Pick<FileStated, "evidence">;
type Memory = {
  readonly computer: Computer | null;
  readonly shown: ReceivingView;
  /** The mark of the one fetch the member said this copy was. */
  readonly ticket: string | null;
  /** The upload under way, and how many of its parts the program has. */
  readonly upload: { readonly id: string; readonly parts: number } | null;
  readonly filed: "captured" | "already_held" | null;
} & Choices;
type Give = ScreenView<Record<never, never>, Memory>;

// ---- receiving ----

/** The one receiving of a page: the tool gives a copy once to each loading, and signing in draws the screen anew. */
type Held = { desk: ScreenDesk<Memory> | null; last: ReceivingView; receiving: Receiving };
const RECEIVING = new WeakMap<object, Held>();
/** How long a page may be without this screen before what came is dropped, in milliseconds: signing in takes less. */
const LEFT_FOR = 10_000;

function begins(desk: ScreenDesk<Memory>): () => void {
  const { window } = desk;
  const key = window;
  const before = RECEIVING.get(key);
  const held: Held = before ?? { desk, last: { at: "waiting" }, receiving: { signedInNow: () => {}, stop: () => {} } };
  held.desk = desk;
  if (before !== undefined) {
    desk.remember({ shown: held.last });
    if (desk.me !== null) held.receiving.signedInNow();
  } else {
    RECEIVING.set(key, held);
    const opener = window.opener as Window | null;
    held.receiving = receiveCopy({
      opener: opener === null ? null : { say: (says, to) => opener.postMessage(says, to) },
      onSaid: (listener) => window.addEventListener("message", (event) => listener(event.data, event.origin)),
      signedIn: () => held.desk !== null && held.desk.me !== null,
      takesAddress: async (address) => {
        const asked = held.desk;
        if (asked === null) throw new Error("the page was left");
        const answer = await asked.ask(look(OPS.judgeOwnBrowserAddress, { address }));
        if (answer.is === "read") return { ok: true, value: answer.value as OwnBrowserAddress };
        if (answer.is === "refused") return { ok: false, code: answer.refusal.code as never };
        throw new Error("the address was not judged");
      },
      after: (milliseconds, then) => {
        const waiting = window.setTimeout(then, milliseconds);
        return () => window.clearTimeout(waiting);
      },
      show: (shown) => {
        held.last = shown;
        held.desk?.remember({ shown });
      },
    });
  }
  return () => {
    held.desk = null;
    window.setTimeout(() => {
      if (held.desk === null) held.receiving.stop();
    }, LEFT_FOR);
  };
}

// ---- what is shown ----

const MEBIBYTE = 1_048_576;

/** Why nothing came, in the words of whoever's code it is: the tool's side, or fetch's of an address it doesn't take. */
const whyEnded = (why: ReceivingEnded): View =>
  paragraph(said(foreignCodeWord("@civicsmith/tool-browser-capture" as never, why) ?? "screen.give.not-received"));

function received({ offered, address }: CopyReceived): View {
  return together(
    facts([
      ["screen.give.from", identifier(offered.address)],
      ...(offered.title === null ? [] : [["screen.give.page-title", called(offered.title)] as const]),
      ["screen.give.what", said(codeWord("provenance", offered.copy))],
      ["screen.give.taken", moment(offered.takenAt)],
      ["screen.give.size", figure(offered.bytes)],
      ...(offered.left.length === 0
        ? []
        : [
            [
              "screen.give.left-out",
              list(
                offered.left.map(({ what, count }) =>
                  together(said(codeWord("provenance", what)), called(": "), figure(count)),
                ),
              ),
            ] as const,
          ]),
    ]),
    section(
      "screen.give.costs",
      list([
        ...COSTS.map((cost) => said(codeWord("fetch", cost))),
        ...(address.unprotected ? [said("screen.give.unprotected")] : []),
      ]),
    ),
  );
}

/** What any upload asks of the member who brings it. The letter and whose account it was have no answer beforehand; the
 *  rest stand as a document that supports, which is what a document is where nobody says otherwise. */
// canon:170x29 — An upload requires the member's statement of where the file came from
// canon:hdyjxk — A received capture's grade is the member's authored letter, bounded by the computed ceiling
// canon:rwrmga — Every submission carries its classification and its criticality
// canon:vdg0d2 — Nothing is chosen for a member unseen: any default is visible and changeable at the moment it applies
function asked({ memory, remember }: Give, name: string): View {
  const choose = <K extends keyof Choices>(
    what: K,
    label: "screen.give.kind" | "screen.give.class" | "screen.give.weight",
    all: readonly { readonly value: Choices[K]; readonly words: View }[],
  ) =>
    field({
      name: what,
      label,
      takes: { one: all },
      atOnce: { stands: memory[what], choose: (value) => remember({ [what]: value } as Partial<Memory>) },
    });
  return together(
    field({ name: "file-name", label: "screen.give.name", takes: "line", starts: name, most: 200 }),
    field({
      name: "signed-in-as",
      label: "screen.give.signed-in-as",
      takes: {
        one: [
          { value: "nobody", words: said("screen.give.as-nobody") },
          { value: "member", words: said("screen.give.as-you") },
          { value: "team", words: said("screen.give.as-team") },
        ],
      },
    }),
    field({
      name: "letter",
      label: "screen.give.letter",
      help: "screen.give.letter-help",
      takes: {
        one: [
          { value: "B", words: said("screen.give.letter-b") },
          { value: "C", words: said("screen.give.letter-c") },
          { value: "D", words: said("screen.give.letter-d") },
        ],
      },
    }),
    choose("evidence", "screen.give.kind", [
      { value: "document", words: said(codeWord("provenance", "document")) },
      { value: "recording", words: said(codeWord("provenance", "recording")) },
      { value: "witness_account", words: said(codeWord("provenance", "witness_account")) },
    ]),
    choose("classification", "screen.give.class", [
      { value: "fact", words: said(codeWord("capture", "fact")) },
      { value: "analysis", words: said(codeWord("capture", "analysis")) },
      { value: "judgment", words: said(codeWord("capture", "judgment")) },
    ]),
    choose("criticality", "screen.give.weight", [
      { value: "supporting", words: said(codeWord("capture", "supporting")) },
      { value: "crucial", words: said(codeWord("capture", "crucial")) },
    ]),
  );
}

/** Filing takes two presses, since the first tells the record that the source was asked from the member's browser, which
 *  is an act of its own: it is felt outside. */
// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
function filing({ memory, remember }: Give, copy: CopyReceived): View {
  if (memory.ticket === null)
    return act(OPS.beginOwnBrowserFetch, {
      args: ({ chosen }) =>
        chosen("signed-in-as") === null
          ? { missing: "screen.give.signed-in-as-needed" }
          : chosen("letter") === null
            ? { missing: "screen.give.letter-needed" }
            : { address: copy.address.address, costsShown: COSTS },
      label: "screen.give.mine",
      tone: "primary",
      then: ({ written }) => remember({ ticket: written.ticket }),
    });
  const { ticket } = memory;
  return act(OPS.finishUpload, {
    args: () => ({ upload: memory.upload?.id ?? "" }),
    first: async (_, { typed, chosen }, send) => {
      const as = chosen("signed-in-as");
      let upload = memory.upload;
      if (upload === null) {
        const { written } = await send(OPS.beginUpload, {
          sha256: copy.sha256,
          bytes: copy.bytes.byteLength,
          name: typed("file-name").trim() || null,
          mediaType: copy.offered.mediaType || null,
          arrival: {
            came: copy.came,
            ticket,
            means: copy.means,
            signedInAs: as === "member" || as === "team" ? as : null,
            copy: copy.stated,
          },
          evidence: memory.evidence,
          letter: (chosen("letter") ?? "D") as FileStated["letter"],
          weighing: { classification: memory.classification, criticality: memory.criticality },
          purpose: { question: null, project: null },
          limitedTo: null,
        });
        upload = { id: written.upload, parts: written.partsHeld };
        remember({ upload });
      }
      for (let part = upload.parts; part * PART < copy.bytes.byteLength; part += 1) {
        const bytes = copy.bytes.slice(part * PART, (part + 1) * PART);
        await send(
          OPS.putUploadPart,
          { upload: upload.id, index: part, bytes: null as never },
          { at: ["bytes"], file: new Blob([bytes]) },
        );
        remember({ upload: { id: upload.id, parts: part + 1 } });
      }
      return { upload: upload.id };
    },
    label: "screen.give.file-it",
    tone: "primary",
    then: ({ written }) => remember({ filed: written.outcome }),
  });
}

function drawn(view: Give): View {
  const { memory, remember, device } = view;
  const { shown } = memory;
  if (memory.filed !== null)
    return layout(
      "panel",
      paragraph(said(memory.filed === "captured" ? "screen.give.filed" : "screen.give.held-already")),
      paragraph(said("screen.give.close")),
    );
  switch (shown.at) {
    case "alone":
      return paragraph(said("screen.give.alone"));
    case "sign_in":
      return layout(
        "panel",
        paragraph(said("screen.give.sign-in")),
        signInForm({
          computer: memory.computer,
          own: device.own,
          choose: (computer) => remember({ computer }),
          opens: GIVE_PATH,
        }),
      );
    case "waiting":
      return paragraph(said("screen.give.waiting"));
    case "receiving":
      return paragraph(
        said({
          key: "screen.give.receiving",
          values: {
            received: Math.floor(shown.received / MEBIBYTE),
            of: Math.ceil(shown.offered.bytes / MEBIBYTE),
          },
        }),
      );
    case "ended":
      return together(whyEnded(shown.why), layout("note", said("screen.give.nothing-kept")));
    case "received":
      return together(
        paragraph(said("screen.give.not-yet")),
        received(shown.copy),
        layout("panel", asked(view, shown.copy.offered.name), filing(view, shown.copy)),
      );
  }
}

// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
export const give: Screen<Record<never, never>, Memory> = {
  id: "give",
  at: AT.give,
  frame: "public",
  title: "screen.give.title",
  memory: {
    computer: null,
    shown: { at: "waiting" },
    ticket: null,
    upload: null,
    filed: null,
    evidence: "document",
    classification: "fact",
    criticality: "supporting",
  },
  asks: () => ({}),
  begins,
  draw: (view) => together(heading("screen.give.purpose", "screen.give.title"), drawn(view), paragraph(toFront)),
};
