// Handing material to the team, from outside and with no account; and a source's answer to what the team asked them.

import type { BoundTold, KnockReceipt } from "@civicsmith/intake-sources";
import {
  act,
  facts,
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
  paragraph,
  type Reading,
  type Screen,
  type ScreenView,
  said,
  section,
  state,
  together,
  toKeep,
  type View,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { AT, alreadyIn, toFront } from "./parts.ts";

/** What the `doorbell` op tells somebody about to hand something over, or to answer. */
type Told = {
  readonly knocks: BoundTold;
  readonly answers: BoundTold;
  readonly bytesMax: number;
  readonly secretMin: number;
};
type Known = "none" | "own" | "make_one";
type Memory = { readonly known: Known; readonly receipt: KnockReceipt | null; readonly answered: string | null };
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
          moment(inEffect.until),
        ),
    layout(
      "note",
      said({ key: says, values: { sender: bounds.perSender, all: bounds.inAll, minutes: bounds.minutes } }),
    ),
  );
}

const told = (reading: Reading<Told>): Told | null => (reading.is === "read" ? reading.value : null);

// canon:hd7czd — Hand material to the team
function handing({ readings, memory, remember }: Doorbell): View {
  const limits = told(readings.told);
  return layout(
    "panel",
    form(
      field({ name: "file", label: "screen.doorbell.file", takes: { file: "" } }),
      layout(
        "note",
        state(readings.told, ({ bytesMax }) =>
          said({ key: "screen.doorbell.file-most", values: { most: Math.floor(bytesMax / MEBIBYTE) } }),
        ),
      ),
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
        name: "known",
        label: "screen.doorbell.known",
        takes: {
          one: [
            { value: "none", words: said("screen.doorbell.known-none"), means: "screen.doorbell.known-none-means" },
            { value: "make_one", words: said("screen.doorbell.known-make"), means: "screen.doorbell.known-make-means" },
            { value: "own", words: said("screen.doorbell.known-own"), means: "screen.doorbell.known-own-means" },
          ],
        },
        atOnce: { stands: memory.known, choose: (known) => remember({ known: known as Known }) },
      }),
      memory.known === "own"
        ? field({ name: "secret", label: "screen.doorbell.secret", takes: "password", autocomplete: "off" })
        : null,
      limits === null ? null : bound(limits.knocks, "screen.doorbell.bound"),
      act(OPS.knock, {
        args: ({ file, typed }) => {
          const [given, words, contact, own] = [file("file"), typed("words"), typed("contact").trim(), typed("secret")];
          if (given === null && words.trim() === "") return { missing: "screen.doorbell.nothing-given" };
          if (given !== null && limits !== null && given.size > limits.bytesMax)
            return {
              missing: { key: "screen.doorbell.file-over", values: { most: Math.floor(limits.bytesMax / MEBIBYTE) } },
            };
          if (memory.known === "own" && own.trim().length < (limits?.secretMin ?? 0))
            return { missing: { key: "screen.doorbell.secret-short", values: { least: limits?.secretMin ?? 0 } } };
          return {
            // The file's own bytes go beside the request (`bytes`), and stand here once it has come.
            material:
              given === null
                ? { text: words }
                : { file: null as never, name: given.name || null, mediaType: given.type || null },
            note: given === null || words.trim() === "" ? null : words,
            contact: contact === "" ? null : contact,
            secret: memory.known === "none" ? null : memory.known === "own" ? { own } : ("make_one" as const),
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
    ),
  );
}

// canon:hd7czd — Hand material to the team
function received(receipt: KnockReceipt): View {
  const { secret, ...kept } = receipt;
  return layout(
    "panel",
    section(
      "screen.doorbell.received",
      together(
        paragraph(said("screen.doorbell.received-says")),
        facts([
          ["screen.doorbell.receipt-id", identifier(receipt.receipt)],
          ["screen.doorbell.receipt-at", moment(receipt.received)],
          ["screen.doorbell.receipt-bytes", figure(receipt.bytes)],
          ["screen.doorbell.receipt-digest", identifier(receipt.sha256)],
          ["screen.doorbell.receipt-fingerprint", identifier(receipt.fingerprint)],
          ...(receipt.pseudonym === null
            ? []
            : [["screen.doorbell.receipt-pseudonym", identifier(receipt.pseudonym)] as const]),
        ]),
        toKeep({ text: JSON.stringify(kept, null, 2), file: "receipt.json", shown: false }),
        secret === null ? null : together(paragraph(said("screen.doorbell.secret-once")), toKeep({ text: secret })),
        layout("note", said("screen.doorbell.more")),
      ),
    ),
  );
}

// canon:e7sb3z — A source with no account consents by presenting their secret
function answering({ readings, memory, remember }: Doorbell): View {
  const limits = told(readings.told);
  return fold(
    "answer",
    "screen.doorbell.asked",
    memory.answered !== null
      ? paragraph(said("screen.doorbell.answer-received"), moment(memory.answered))
      : together(
          paragraph(said("screen.doorbell.asked-says")),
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
                { value: "consent", words: said("screen.doorbell.consent"), means: "screen.doorbell.consent-means" },
                { value: "withdraw", words: said("screen.doorbell.withdraw"), means: "screen.doorbell.withdraw-means" },
              ],
            },
          }),
          limits === null ? null : bound(limits.answers, "screen.doorbell.bound-answers"),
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
            then: ({ written }) => remember({ answered: written.received }),
          }),
        ),
  );
}

// canon:hd7czd — Hand material to the team
export const doorbell: Screen<{ readonly told: Told }, Memory> = {
  id: "doorbell",
  at: AT.doorbell,
  frame: "public",
  title: "screen.doorbell.title",
  memory: { known: "none", receipt: null, answered: null },
  asks: () => ({ told: look(OPS.doorbell, {}) }),
  draw: (view) =>
    together(
      heading("screen.doorbell.purpose", "screen.doorbell.title"),
      view.me !== null
        ? alreadyIn(view.me, "screen.doorbell.signed-in")
        : together(
            section(
              "screen.doorbell.what-happens",
              list([
                said("screen.doorbell.only-here"),
                said("screen.doorbell.member-reads"),
                said("screen.doorbell.address-not-kept"),
                said("screen.doorbell.court"),
              ]),
            ),
            view.memory.receipt === null ? handing(view) : received(view.memory.receipt),
            answering(view),
          ),
      paragraph(toFront),
    ),
};
