// Handing material to the team, from outside and with no account; and a source's answer to what the team asked them.

import type { BoundTold, KnockReceipt } from "@civicsmith/intake-inbox";
import {
  act,
  called,
  field,
  figure,
  fold,
  form,
  heading,
  identifier,
  layout,
  list,
  look,
  moment,
  type Phrase,
  paragraph,
  type Reading,
  row,
  type Screen,
  type ScreenView,
  said,
  section,
  state,
  strong,
  together,
  toKeep,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { AT, alreadyIn, wayTo } from "./parts.ts";

type IconName = Parameters<typeof withIcon>[0];

/** What the `doorbell` op tells somebody about to hand something over, or to answer. */
type Told = {
  readonly knocks: BoundTold;
  readonly answers: BoundTold;
  readonly bytesMax: number;
  readonly secretMin: number;
};
type Memory = { readonly receipt: KnockReceipt | null; readonly answered: string | null };
type Doorbell = ScreenView<{ readonly told: Told }, Memory>;

const MEBIBYTE = 1_048_576;

/** A bound as it is published, with its method; and, where it is in effect for whoever reads, until when. */
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
// canon:3w96wr — A would-be knocker is told whenever a limit is in effect
function bound({ bounds, inEffect }: Told["knocks"], says: "screen.doorbell.bound" | "screen.doorbell.bound-answers") {
  return together(
    inEffect === null
      ? null
      : paragraph(
          said(
            inEffect.bound === "bound_reached_sender"
              ? "screen.doorbell.bound-you-until"
              : "screen.doorbell.bound-all-until",
          ),
          called(" "),
          moment(inEffect.until),
          called("."),
        ),
    layout(
      "note",
      said({ key: says, values: { sender: bounds.perSender, all: bounds.inAll, minutes: bounds.minutes } }),
    ),
  );
}

const told = (reading: Reading<Told>): Told | null => (reading.is === "read" ? reading.value : null);

// canon:hd7czd — Hand material to the team
function handing({ readings, remember }: Doorbell): View {
  const limits = told(readings.told);
  const least = limits?.secretMin ?? 0;
  return form(
    field({
      name: "file",
      label: "screen.doorbell.file",
      ...(limits !== null && {
        help: { key: "screen.doorbell.file-most", values: { most: Math.floor(limits.bytesMax / MEBIBYTE) } } as const,
      }),
      takes: { file: "" },
    }),
    // What it takes is told by the program: where that can't be read, that is said.
    limits === null ? state(readings.told, () => null) : null,
    field({
      name: "words",
      label: "screen.doorbell.words",
      help: "screen.doorbell.words-help",
      takes: "lines",
      ownWords: true,
    }),
    field({ name: "contact", label: "screen.doorbell.contact", help: "screen.doorbell.contact-help", takes: "line" }),
    // canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
    field({
      name: "secret",
      label: "screen.doorbell.secret",
      ...(limits !== null && { help: { key: "screen.doorbell.secret-help", values: { least } } as const }),
      takes: "password",
      autocomplete: "off",
    }),
    field({
      name: "make",
      label: "screen.doorbell.make",
      takes: {
        any: [{ value: "make", words: said("screen.doorbell.make-one"), means: "screen.doorbell.make-says" }],
      },
      choices: "plain",
    }),
    limits === null ? null : bound(limits.knocks, "screen.doorbell.bound"),
    act(OPS.knock, {
      args: ({ file, typed, ticked }) => {
        const [given, words, contact, own] = [file("file"), typed("words"), typed("contact").trim(), typed("secret")];
        const make = ticked("make").length > 0;
        if (given === null && words.trim() === "") return { missing: "screen.doorbell.nothing-given" };
        if (given !== null && limits !== null && given.size > limits.bytesMax)
          return {
            missing: { key: "screen.doorbell.file-over", values: { most: Math.floor(limits.bytesMax / MEBIBYTE) } },
          };
        if (make && own !== "") return { missing: "screen.doorbell.secret-both" };
        if (own !== "" && own.trim().length < least)
          return { missing: { key: "screen.doorbell.secret-short", values: { least } } };
        return {
          // The file's own bytes go beside the request (`bytes`), and stand here once it has come.
          material:
            given === null
              ? { text: words }
              : { file: null as never, name: given.name || null, mediaType: given.type || null },
          note: given === null || words.trim() === "" ? null : words,
          contact: contact === "" ? null : contact,
          secret: make ? ("make_one" as const) : own === "" ? null : { own },
        };
      },
      bytes: ({ file }) => {
        const given = file("file");
        return given === null ? null : { at: ["material", "file"], file: given };
      },
      label: "screen.doorbell.hand-over",
      tone: "primary",
      then: ({ written }) => remember({ receipt: written }),
    }),
    fold("after", "screen.doorbell.after", layout("note", said("screen.doorbell.after-says"))),
  );
}

// canon:hd7czd — Hand material to the team
function received(receipt: KnockReceipt): View {
  const { secret, ...kept } = receipt;
  const line = (icon: IconName, name: Phrase, value: View): View =>
    row({ mark: withIcon(icon), words: [said(name), called(": "), value] });
  return together(
    layout(
      "sheet",
      row({
        mark: withIcon("accepted"),
        words: [strong(said("screen.doorbell.received")), called(" "), said("screen.doorbell.received-says")],
      }),
      line("capture", "screen.doorbell.receipt-id", identifier(receipt.receipt)),
      line("clock", "screen.doorbell.receipt-at", moment(receipt.received)),
      line("capture", "screen.doorbell.receipt-bytes", figure(receipt.bytes)),
      line("capture", "screen.doorbell.receipt-digest", identifier(receipt.sha256)),
      line("capture", "screen.doorbell.receipt-fingerprint", identifier(receipt.fingerprint)),
      receipt.pseudonym === null
        ? null
        : line("subject", "screen.doorbell.receipt-pseudonym", identifier(receipt.pseudonym)),
    ),
    // Asked of once for both: the receipt goes with the phrase, and by itself where no phrase was made.
    toKeep({
      text: JSON.stringify(kept, null, 2),
      file: "receipt.json",
      shown: false,
      ...(secret === null && { once: true }),
    }),
    secret === null
      ? null
      : together(
          row({ mark: withIcon("flagged"), words: said("screen.doorbell.secret-once") }),
          toKeep({ text: secret, once: true }),
        ),
    layout("note", said("screen.doorbell.more")),
  );
}

// canon:e7sb3z — A source with no account consents by presenting their secret
function answering({ readings, memory, remember }: Doorbell): View {
  const limits = told(readings.told);
  return section(
    "screen.doorbell.asked",
    memory.answered !== null
      ? row({
          mark: withIcon("accepted"),
          words: [said("screen.doorbell.answer-received"), called(" "), moment(memory.answered)],
        })
      : together(
          layout("small", said("screen.doorbell.asked-says")),
          form(
            field({
              name: "answer-secret",
              label: "screen.doorbell.your-secret",
              takes: "password",
              autocomplete: "off",
            }),
            field({
              name: "ask",
              label: "screen.doorbell.question",
              help: "screen.doorbell.question-help",
              takes: "line",
            }),
            field({
              name: "answer",
              label: "screen.doorbell.answer",
              takes: {
                one: [
                  { value: "consent", words: said("screen.doorbell.consent") },
                  { value: "withdraw", words: said("screen.doorbell.withdraw") },
                ],
              },
              choices: "plain",
            }),
            limits === null ? null : bound(limits.answers, "screen.doorbell.bound-answers"),
            layout("note", said("screen.doorbell.answer-holds")),
            act(OPS.answerAsSource, {
              args: ({ typed, chosen }) => {
                const [secret, ask, answer] = [typed("answer-secret"), typed("ask").trim(), chosen("answer")];
                if (secret === "") return { missing: "screen.doorbell.secret-needed" };
                if (answer === null) return { missing: "screen.doorbell.answer-needed" };
                if (answer === "consent" && ask === "") return { missing: "screen.doorbell.question-needed" };
                return {
                  secret,
                  ask: ask === "" ? null : ask,
                  answer: answer === "consent" ? ("consent" as const) : ("withdraw" as const),
                };
              },
              tone: "primary",
              then: ({ written }) => remember({ answered: written.received }),
            }),
            // It stands for everybody alike, so that it says nothing of whether a secret is known here.
            // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
            layout("note", said("screen.doorbell.team-moved")),
          ),
        ),
  );
}

// canon:hd7czd — Hand material to the team
export const doorbell: Screen<{ readonly told: Told }, Memory> = {
  id: "doorbell",
  at: AT.doorbell,
  frame: "public",
  title: "screen.doorbell.path",
  memory: { receipt: null, answered: null },
  asks: () => ({ told: look(OPS.doorbell, {}) }),
  draw: (view) =>
    together(
      heading(
        "screen.doorbell.purpose",
        view.team === null
          ? "screen.doorbell.title"
          : { key: "screen.doorbell.title-named", values: { team: view.team } },
        said("screen.doorbell.lede"),
      ),
      view.me !== null
        ? together(alreadyIn(view.me, "screen.doorbell.signed-in"), wayTo("add"))
        : together(
            list([
              said("screen.doorbell.only-here"),
              said("screen.doorbell.member-reads"),
              said("screen.doorbell.address-not-kept"),
              said("screen.doorbell.court"),
            ]),
            view.memory.receipt === null ? handing(view) : received(view.memory.receipt),
            answering(view),
          ),
    ),
};
