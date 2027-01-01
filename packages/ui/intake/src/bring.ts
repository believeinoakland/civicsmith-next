// Adding a file or a photo: where it came from, as the member says; sending it in parts; and uploads broken off.

import type { CaptureLimits, ReceivedLetter } from "@civicsmith/intake-capture";
import type { Arrival, FileStated, UPLOAD_PART_BYTES, UploadOpen } from "@civicsmith/intake-gathering";
import {
  type Arguments,
  act,
  called,
  field,
  form,
  type Given,
  layout,
  type Missing,
  moment,
  type Phrase,
  paragraph,
  row,
  type SendStep,
  said,
  section,
  state,
  strong,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import {
  type Adding,
  another,
  type CameBy,
  forWhich,
  type GaveBy,
  isKept,
  keptToProject,
  named,
  purposeOf,
  weighing,
} from "./adding.ts";
import { broughtIn } from "./came.ts";
import { OPS } from "./ops.ts";
import { earlierMissing, sizeOf } from "./parts.ts";
import { clockTyped, instantOf } from "./when.ts";

/** The size of each part of an upload but its last, as capture takes them. */
const PART: typeof UPLOAD_PART_BYTES = 8_388_608;
const MEBIBYTE = 1_048_576;
/** The longest name of an office, as `isOfficeName` of `kernel/provenance` takes one. */
const OFFICE_MOST = 200;
/** The largest file of each kind that is taken in: `CAPTURE_LIMITS`, to which the test holds these. */
export const LIMITS: Pick<CaptureLimits, "pdf" | "text" | "other" | "sheet" | "image" | "archive" | "documentPages"> = {
  pdf: 100 * MEBIBYTE,
  text: 100 * MEBIBYTE,
  other: 100 * MEBIBYTE,
  sheet: 50 * MEBIBYTE,
  image: 50 * MEBIBYTE,
  archive: 500 * MEBIBYTE,
  documentPages: 5_000,
};

const CAME: readonly { readonly value: CameBy; readonly words: Phrase }[] = [
  { value: "made", words: "screen.add.came-made" },
  { value: "handed", words: "screen.add.came-handed" },
  { value: "sent", words: "screen.add.came-sent" },
  { value: "downloaded", words: "screen.add.came-downloaded" },
];
/** Who gave them what they were handed or sent, or downloaded. */
// canon:170x29 — An upload requires the member's statement of where the file came from
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
const GAVE: readonly { readonly value: GaveBy; readonly words: Phrase }[] = [
  { value: "office", words: "screen.add.gave-office" },
  { value: "person", words: "screen.add.gave-person" },
  { value: "no_one", words: "screen.add.gave-no-one" },
];
export const LETTERS: Readonly<Record<ReceivedLetter, Phrase>> = { B: "screen.add.letter-b", C: "screen.add.letter-c" };

// ---- what the member says of it ----

/** What is asked of each way a member came by a file. */
// canon:170x29 — An upload requires the member's statement of where the file came from
// canon:y8kt8x — A record a member makes or obtains in person is original evidence, with a chain of custody
function whence(view: Adding): View | null {
  const line = (name: string, label: Phrase, help?: Phrase): View =>
    field({ name: named(view, name), label, takes: "line", ownWords: true, ...(help !== undefined && { help }) });
  const from = line("from", "screen.add.from", "screen.add.from-help");
  const { gaveBy } = view.memory;
  const gave = together(
    field({
      name: named(view, "gave-by"),
      label: "screen.add.gave",
      takes: { one: GAVE.map(({ value, words }) => ({ value, words: said(words) })) },
      choices: "plain",
      atOnce: {
        stands: gaveBy ?? "",
        choose: (chosen) => view.remember({ gaveBy: GAVE.find(({ value }) => value === chosen)?.value ?? null }),
      },
    }),
    // canon:yt47r5 — A detail about a source is shown only by consent or if already public
    gaveBy === "person" ? layout("note", said("screen.add.gave-person-says")) : null,
    gaveBy === "office"
      ? field({
          name: named(view, "office"),
          label: "screen.add.office",
          help: "screen.add.office-help",
          takes: "line",
          ownWords: true,
          most: OFFICE_MOST,
        })
      : gaveBy === null
        ? null
        : from,
  );
  switch (view.memory.cameBy) {
    case null:
      return null;
    case "made":
      return together(
        field({ name: named(view, "day"), label: "screen.add.made-day", takes: "day" }),
        field({ name: named(view, "clock"), label: "screen.add.clock", help: "screen.add.clock-help", takes: "line" }),
        line("setting", "screen.add.setting", "screen.add.setting-help"),
        line("custody", "screen.add.custody", "screen.add.custody-help"),
        field({
          name: named(view, "attestation"),
          label: "screen.add.attestation",
          help: "screen.add.attestation-help",
          takes: "lines",
          ownWords: true,
        }),
      );
    case "handed":
      return together(
        earlierMissing(view.readings.parts),
        gave,
        line("custody", "screen.add.custody", "screen.add.custody-help"),
      );
    case "sent":
      return together(earlierMissing(view.readings.parts), gave);
    case "downloaded":
      return together(
        earlierMissing(view.readings.parts),
        layout("note", said("screen.add.downloaded-better")),
        // What was downloaded may have been sent by somebody, as a link to it is.
        gave,
        field({ name: named(view, "at"), label: "screen.add.downloaded-at", takes: "line" }),
      );
  }
}

function arrivalOf(view: Adding, { typed }: Given): Arguments<Arrival> | Missing {
  const given = (name: string): string => typed(named(view, name)).trim();
  const from = given("from");
  if (view.memory.cameBy === null) return { missing: "screen.add.came-needed" };
  if (view.memory.cameBy === "made") {
    const [on, clock] = [given("day"), clockTyped(given("clock"))];
    if (on === "" || clock === null) return { missing: "screen.add.when-needed" };
    const [deviceOrSetting, custody, attestation] = [given("setting"), given("custody"), given("attestation")];
    if (deviceOrSetting === "") return { missing: "screen.add.setting-needed" };
    if (custody === "") return { missing: "screen.add.custody-needed" };
    if (attestation === "") return { missing: "screen.add.attestation-needed" };
    return { came: "in_person", madeAt: instantOf(on, clock), deviceOrSetting, custody, attestation };
  }
  const { gaveBy: gave } = view.memory;
  if (gave === null) return { missing: "screen.add.gave-needed" };
  const whom = gave === "office" ? given("office") : from;
  if (whom === "") return { missing: gave === "office" ? "screen.add.office-needed" : "screen.add.from-needed" };
  if (view.memory.cameBy === "sent") return { came: "given", from: whom, where: null, gave };
  if (view.memory.cameBy === "downloaded") {
    const address = given("at");
    return { came: "given", from: whom, where: address === "" ? null : { address }, gave };
  }
  const custody = given("custody");
  return custody === ""
    ? { missing: "screen.add.custody-needed" }
    : { came: "given", from: whom, where: { custody }, gave };
}

/** Whether a file may be kept to a project: one that says it was published at an address is not. */
const mayBeKept = ({ memory }: Adding): boolean => memory.cameBy !== null && memory.cameBy !== "downloaded";

function statedOf(view: Adding, given: Given): Omit<Arguments<FileStated>, "sha256"> | Missing {
  const file = given.file(named(view, "file"));
  if (file === null) return { missing: "screen.add.file-needed" };
  const arrival = arrivalOf(view, given);
  if ("missing" in arrival) return arrival;
  const letter = given.chosen(named(view, "letter"));
  if (letter === null || !(letter in LETTERS)) return { missing: "screen.add.letter-needed" };
  const purpose = purposeOf(view, given);
  const { classification, criticality, evidence } = view.memory.weighed;
  return {
    bytes: file.size,
    name: file.name || null,
    mediaType: file.type || null,
    arrival,
    evidence,
    letter: letter as ReceivedLetter,
    weighing: { classification, criticality },
    purpose,
    limitedTo: purpose.project !== null && mayBeKept(view) && isKept(view, given) ? [purpose.project] : null,
  };
}

// ---- sending it ----

const hexOf = (bytes: ArrayBuffer): string =>
  [...new Uint8Array(bytes)].map((one) => one.toString(16).padStart(2, "0")).join("");
const digestOf = async (file: Blob): Promise<string> =>
  hexOf(await crypto.subtle.digest("SHA-256", await file.arrayBuffer()));

/** Sends a file's parts from the one after those held, telling how far it has come. */
async function sendParts(
  file: Blob,
  upload: { readonly id: string; readonly parts: number },
  send: SendStep,
  sent: (parts: number, of: number) => void,
): Promise<void> {
  const of = Math.ceil(file.size / PART);
  for (let part = upload.parts; part < of; part += 1) {
    await send(
      OPS.putUploadPart,
      // The part's own bytes go beside the request, and stand here once it has come.
      { upload: upload.id, index: part, bytes: null as never },
      { at: ["bytes"], file: file.slice(part * PART, (part + 1) * PART) },
    );
    sent(part + 1, of);
  }
}

/** One press files a file: it says what the member stated, sends the parts and finishes. A press that failed on the way
 *  goes on where it was, unless something stated has changed since: the program holds what an upload was begun with, so
 *  another is begun. */
function filing(view: Adding): View {
  const { memory, remember } = view;
  return act(OPS.finishUpload, {
    args: (given) => {
      const now = statedOf(view, given);
      return "missing" in now ? now : { upload: memory.upload?.id ?? "" };
    },
    first: async (_, given, send) => {
      const now = statedOf(view, given);
      const file = given.file(named(view, "file"));
      if ("missing" in now) return now;
      if (file === null) return { missing: "screen.add.file-needed" };
      if (file.size === 0) return { missing: "screen.add.file-empty" };
      const whole = { ...now, sha256: await digestOf(file) };
      const stated = JSON.stringify(whole);
      let upload = memory.upload?.stated === stated ? memory.upload : null;
      if (upload === null) {
        const { written } = await send(OPS.beginUpload, whole);
        upload = { id: written.upload, parts: written.partsHeld, stated };
        remember({ upload });
      }
      const begun = upload;
      try {
        await sendParts(file, begun, send, (parts, of) =>
          remember({ upload: { ...begun, parts }, sending: { part: parts, of } }),
        );
      } finally {
        remember({ sending: null });
      }
      return { upload: begun.id };
    },
    label: "screen.add.add-file",
    tone: "primary",
    then: ({ written }) => remember({ filed: written, upload: null }),
  });
}

// canon:y550ez — Add
export function fromFile(view: Adding): View {
  const { memory, remember } = view;
  if (memory.filed !== null) return together(broughtIn(memory.filed, view.readings.safety ?? null), another(view));
  return form(
    field({
      name: named(view, "file"),
      label: "screen.add.file",
      help: "screen.add.file-help",
      takes: { file: "" },
    }),
    layout("small", withIcon("camera", said("screen.add.photo-reminder"))),
    // canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
    layout(
      "small",
      said({
        key: "screen.add.limits",
        values: {
          document: LIMITS.pdf / MEBIBYTE,
          pages: LIMITS.documentPages.toLocaleString("en-US"),
          sheet: LIMITS.sheet / MEBIBYTE,
          image: LIMITS.image / MEBIBYTE,
          archive: LIMITS.archive / MEBIBYTE,
        },
      }),
    ),
    field({
      name: "came-by",
      label: "screen.add.came-by",
      takes: { one: CAME.map(({ value, words }) => ({ value, words: said(words) })) },
      choices: "plain",
      atOnce: {
        stands: memory.cameBy ?? "",
        choose: (chosen) => remember({ cameBy: CAME.find(({ value }) => value === chosen)?.value ?? null }),
      },
    }),
    whence(view),
    // canon:hdyjxk — A received capture's grade is the member's authored letter, bounded by the computed ceiling
    field({
      name: named(view, "letter"),
      label: "screen.add.letter",
      help: "screen.add.letter-help",
      takes: { one: Object.entries(LETTERS).map(([value, words]) => ({ value, words: said(words) })) },
      choices: "plain",
    }),
    ...weighing(view, true),
    forWhich(view),
    mayBeKept(view) ? keptToProject(view, "screen.add.keep-file") : null,
    filing(view),
    memory.sending === null
      ? null
      : paragraph(
          said({
            key: "screen.add.sending",
            values: { part: memory.sending.part, of: memory.sending.of },
          }),
        ),
    layout("note", said("screen.add.file-held")),
  );
}

// ---- uploads broken off ----

/** The member's uploads that were never finished: each is gone on with by giving the same file again, or stopped. */
export function brokenOff({ memory, readings, remember }: Adding): View | null {
  if (readings.uploads === undefined) return null;
  const listed = (all: readonly UploadOpen[]): readonly UploadOpen[] =>
    all.filter(({ upload }) => upload !== memory.upload?.id);
  if (
    readings.uploads.is === "waiting" ||
    (readings.uploads.is === "read" && listed(readings.uploads.value).length === 0)
  )
    return null;
  return section(
    "screen.add.broken-off",
    state(readings.uploads, (all) =>
      layout(
        "sheet",
        ...listed(all).map(({ upload, name, bytes, sha256, partsHeld, until }) => {
          const again = `again-${upload}`;
          return row({
            key: upload,
            mark: withIcon("clock"),
            words: strong(name === null ? said("screen.intake.no-name") : called(name)),
            beneath: [
              sizeOf(bytes),
              said({
                key: "screen.add.parts-held",
                values: { held: partsHeld, of: Math.ceil(bytes / PART) },
              }),
              together(said("screen.add.dropped-on"), called(" "), moment(until)),
            ],
            says: together(
              field({
                name: again,
                label: "screen.add.same-file",
                help: "screen.add.same-file-help",
                takes: { file: "" },
              }),
              layout(
                "acts",
                act(OPS.finishUpload, {
                  key: upload,
                  args: ({ file }) => {
                    const given = file(again);
                    if (given === null) return { missing: "screen.add.file-needed" };
                    return given.size === bytes ? { upload } : { missing: "screen.add.not-same-size" };
                  },
                  first: async (args, { file }, send) => {
                    const given = file(again);
                    if (given === null) return { missing: "screen.add.file-needed" };
                    // Sent, another file would end the upload, and with it what its member had said.
                    if (sha256 !== null && (await digestOf(given)) !== sha256)
                      return { missing: "screen.add.not-same-file" };
                    await sendParts(given, { id: upload, parts: partsHeld }, send, () => {});
                    return args;
                  },
                  label: "screen.add.go-on",
                  then: ({ written }) => remember({ filed: written }),
                }),
                act(OPS.abandonUpload, { key: upload, args: () => ({ upload }), tone: "quiet" }),
              ),
            ),
          });
        }),
      ),
    ),
  );
}
