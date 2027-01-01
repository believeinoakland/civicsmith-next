// The page that receives a copy from the browser tool: the member sees what came, says what any upload says, and files it.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import type { ReceivedLetter } from "@civicsmith/intake-capture";
import type { FileStated, UPLOAD_PART_BYTES } from "@civicsmith/intake-gathering";
import type { OwnBrowserAddress, OwnBrowserCost } from "@civicsmith/intake-member-sign-ins";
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
  type Given,
  heading,
  identifier,
  layout,
  list,
  look,
  type Missing,
  moment,
  type Phrase,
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
import { AT, type Computer, wayTo } from "./parts.ts";
import { signInForm } from "./sign-in.ts";

/** The size of each part of an upload but its last, as capture takes them. */
const PART: typeof UPLOAD_PART_BYTES = 8_388_608;
/** What fetching in one's own browser costs, each said before the member files. The browser holds the copy by then, so
 *  what the site saw is told as what has happened. */
const COSTS: Readonly<Record<OwnBrowserCost, Phrase>> = {
  source_sees_your_address: "screen.give.site-saw-address",
  source_sees_your_sign_in: "screen.give.site-saw-sign-in",
  record_names_you: "screen.give.record-names-you",
};
const COSTS_SHOWN = Object.keys(COSTS) as OwnBrowserCost[];

/** Whose account the member's browser was signed in under. */
const SIGNED_IN_AS = {
  nobody: "screen.give.as-nobody",
  member: "screen.give.as-you",
  team: "screen.give.as-team",
} as const;
type SignedInAs = keyof typeof SIGNED_IN_AS;
const LETTERS: Readonly<Record<ReceivedLetter, Phrase>> = { B: "screen.give.letter-b", C: "screen.give.letter-c" };
const among = <K extends string>(all: Readonly<Record<K, unknown>>, given: string | null): K | null =>
  (Object.keys(all) as K[]).find((one) => one === given) ?? null;

type Choices = Pick<FileStated["weighing"], "classification" | "criticality"> & Pick<FileStated, "evidence">;
/** What the member stated of the copy. */
type Stated = { readonly name: string; readonly as: SignedInAs; readonly letter: ReceivedLetter } & Choices;
/** How far the filing of a copy has come. */
type Work = {
  /** The mark of the one fetch the member said this copy was. An upload spends it. */
  readonly ticket: string | null;
  /** The upload under way, how many of its parts the program has, and what was stated as it began. */
  readonly upload: { readonly id: string; readonly parts: number; readonly stated: Stated } | null;
  /** Whether filing was tried by this ticket. */
  readonly tried: boolean;
  readonly filed: "captured" | "already_held" | null;
};
const UNBEGUN: Work = { ticket: null, upload: null, tried: false, filed: null };
type Memory = {
  readonly computer: Computer | null;
  readonly shown: ReceivingView;
  readonly work: Work;
  /** Keeps how far it has come with the copy itself, so that signing in again goes on from there. */
  readonly keeps: (some: Partial<Work>) => void;
} & Choices;
type Give = ScreenView<Record<never, never>, Memory>;

// ---- receiving ----

/** The one receiving of a page: the tool gives a copy once to each loading, and signing in draws the screen anew. */
type Held = {
  desk: ScreenDesk<Memory> | null;
  last: ReceivingView;
  receiving: Receiving;
  /** The member who was signed in last, whose copy it is. */
  member: string | null;
  work: Work;
};
const RECEIVING = new WeakMap<object, Held>();
/** How long a page may be without this screen before what came is dropped, in milliseconds: signing in takes less. */
const LEFT_FOR = 10_000;

function begins(desk: ScreenDesk<Memory>): () => void {
  const { window } = desk;
  const key = window;
  const before = RECEIVING.get(key);
  const member = desk.me?.member ?? null;
  const held: Held = before ?? {
    desk,
    last: { at: "waiting" },
    receiving: { signedInNow: () => {}, stop: () => {} },
    member,
    work: UNBEGUN,
  };
  // One member's copy is never another's to see.
  if (member !== null && held.member !== null && member !== held.member) {
    held.desk = null;
    held.receiving.stop();
    held.last = { at: "alone" };
    held.work = UNBEGUN;
  }
  held.member = member ?? held.member;
  held.desk = desk;
  desk.remember({
    work: held.work,
    keeps: (some) => {
      if (held.member !== member) return;
      held.work = { ...held.work, ...some };
      held.desk?.remember({ work: held.work });
    },
  });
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
        ...COSTS_SHOWN.map((cost) => said(COSTS[cost])),
        ...(address.unprotected ? [said("screen.give.unprotected")] : []),
      ]),
    ),
  );
}

const KINDS = ["document", "recording", "witness_account"] as const;
const CLASSES = ["fact", "analysis", "judgment"] as const;
const WEIGHTS = ["supporting", "crucial"] as const;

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
  const named = (words: Readonly<Record<string, Phrase>>) => ({
    one: Object.entries(words).map(([value, word]) => ({ value, words: said(word) })),
  });
  return together(
    field({ name: "file-name", label: "screen.give.name", takes: "line", starts: name, most: 200 }),
    field({ name: "signed-in-as", label: "screen.give.signed-in-as", takes: named(SIGNED_IN_AS) }),
    field({ name: "letter", label: "screen.give.letter", help: "screen.give.letter-help", takes: named(LETTERS) }),
    choose(
      "evidence",
      "screen.give.kind",
      KINDS.map((value) => ({ value, words: said(codeWord("provenance", value)) })),
    ),
    choose(
      "classification",
      "screen.give.class",
      CLASSES.map((value) => ({ value, words: said(codeWord("capture", value)) })),
    ),
    choose(
      "criticality",
      "screen.give.weight",
      WEIGHTS.map((value) => ({ value, words: said(codeWord("capture", value)) })),
    ),
  );
}
/** What was stated, once an upload has begun with it: the program holds it so, and nothing chosen here would change it. */
const stated = ({ name, as, letter, evidence, classification, criticality }: Stated): View =>
  facts([
    ...(name === "" ? [] : [["screen.give.name", called(name)] as const]),
    ["screen.give.signed-in-as", said(SIGNED_IN_AS[as])],
    ["screen.give.letter", said(LETTERS[letter])],
    ["screen.give.kind", said(codeWord("provenance", evidence))],
    ["screen.give.class", said(codeWord("capture", classification))],
    ["screen.give.weight", said(codeWord("capture", criticality))],
  ]);

function statedIn({ typed, chosen }: Given, { evidence, classification, criticality }: Choices): Stated | Missing {
  const as = among(SIGNED_IN_AS, chosen("signed-in-as"));
  const letter = among(LETTERS, chosen("letter"));
  if (as === null) return { missing: "screen.give.signed-in-as-needed" };
  if (letter === null) return { missing: "screen.give.letter-needed" };
  return { name: typed("file-name").trim(), as, letter, evidence, classification, criticality };
}

/** Filing takes two presses, since the first tells the record that the source was asked from the member's browser, which
 *  is an act of its own. Nothing leaves by it: the browser holds the copy already. Its ticket ends, and an upload may be dropped: the first press is then made
 *  again, which is also how what was stated is changed once an upload holds it. */
// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
function filing({ memory }: Give, copy: CopyReceived): View {
  const { work, keeps } = memory;
  const { ticket, upload: begun } = work;
  const begin = (label: "screen.give.mine" | "screen.give.again", tone: "primary" | "quiet") =>
    act(OPS.beginHeldCopy, {
      args: (given) => {
        const now = begun?.stated ?? statedIn(given, memory);
        return "missing" in now ? now : { address: copy.address.address, costsShown: COSTS_SHOWN };
      },
      label,
      tone,
      then: ({ written }) => keeps({ ...UNBEGUN, ticket: written.ticket }),
    });
  if (ticket === null) return begin("screen.give.mine", "primary");
  return together(
    act(OPS.finishUpload, {
      key: ticket,
      args: (given) => {
        const now = begun?.stated ?? statedIn(given, memory);
        return "missing" in now ? now : { upload: begun?.id ?? "" };
      },
      first: async (_, given, send) => {
        let upload = begun;
        try {
          if (upload === null) {
            const now = statedIn(given, memory);
            if ("missing" in now) return now;
            const { written } = await send(OPS.beginUpload, {
              sha256: copy.sha256,
              bytes: copy.bytes.byteLength,
              name: now.name || null,
              mediaType: copy.offered.mediaType || null,
              arrival: {
                came: copy.came,
                ticket,
                means: copy.means,
                signedInAs: now.as === "nobody" ? null : now.as,
                copy: copy.stated,
              },
              evidence: now.evidence,
              letter: now.letter,
              weighing: { classification: now.classification, criticality: now.criticality },
              purpose: { question: null, project: null },
              limitedTo: null,
            });
            upload = { id: written.upload, parts: written.partsHeld, stated: now };
            keeps({ upload });
          }
          for (let part = upload.parts; part * PART < copy.bytes.byteLength; part += 1) {
            const bytes = copy.bytes.slice(part * PART, (part + 1) * PART);
            await send(
              OPS.putUploadPart,
              { upload: upload.id, index: part, bytes: null as never },
              { at: ["bytes"], file: new Blob([bytes]) },
            );
            keeps({ upload: { ...upload, parts: part + 1 } });
          }
          return { upload: upload.id };
        } finally {
          keeps({ tried: true });
        }
      },
      label: "screen.give.file-it",
      tone: "primary",
      then: ({ written }) => keeps({ filed: written.outcome }),
    }),
    work.tried ? together(layout("note", said("screen.give.again-says")), begin("screen.give.again", "quiet")) : null,
  );
}

const signingIn = ({ memory, remember, device }: Give, says: "screen.give.sign-in" | "screen.give.sign-in-again") =>
  layout(
    "panel",
    paragraph(said(says)),
    signInForm({
      computer: memory.computer,
      own: device.own,
      choose: (computer) => remember({ computer }),
      opens: GIVE_PATH,
    }),
  );

function drawn(view: Give): View {
  const { shown, work } = view.memory;
  if (work.filed !== null)
    return layout(
      "panel",
      paragraph(said(work.filed === "captured" ? "screen.give.filed" : "screen.give.held-already")),
      paragraph(said("screen.give.close")),
    );
  // What a member brought is shown to nobody else who comes to this device once their session has ended.
  // canon:cagrsg — Your team's page
  if (view.me === null && (shown.at === "receiving" || shown.at === "received"))
    return signingIn(view, "screen.give.sign-in-again");
  switch (shown.at) {
    case "alone":
      return together(paragraph(said("screen.give.alone")), view.me === null ? null : wayTo("add"));
    case "sign_in":
      return signingIn(view, "screen.give.sign-in");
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
        layout(
          "panel",
          work.upload === null ? asked(view, shown.copy.offered.name) : stated(work.upload.stated),
          filing(view, shown.copy),
        ),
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
    work: UNBEGUN,
    keeps: () => {},
    evidence: "document",
    classification: "fact",
    criticality: "supporting",
  },
  asks: () => ({}),
  begins,
  draw: (view) => together(heading("screen.give.purpose", "screen.give.title"), drawn(view)),
};
