// What a file for a lawyer needs in the browser, whether two members make it of a hold's locked copies or one member of what
// they alone may see: the passphrase, drawn here, of which the lock alone is sent; its parts; each download with its
// fingerprint; and the steps by which the lawyer makes sure that it is the same file.

import { codeWord } from "@civicsmith/edge-words";
import { fingerprintGroups } from "@civicsmith/found-lawyer-file";
import { lockFrom } from "@civicsmith/found-part-locks";
import {
  called,
  field,
  form,
  type Given,
  identifier,
  layout,
  link,
  list,
  type Missing,
  type Phrase,
  paragraph,
  press,
  row,
  said,
  strong,
  together,
  toKeep,
  type View,
} from "@civicsmith/ui-shell";
import type { HoldView } from "./hold-seen.ts";
import type { Answer } from "./ops.ts";
import { byAndWhen, note, small } from "./parts.ts";
import { drawPassphrase, isItsEnd } from "./passphrase.ts";

// ---- the passphrase ----

/** What an act does with the passphrase: what is still owed before it, the lock put in its place, and letting go of it. */
type Lock = {
  readonly owed: (given: Given) => Missing | null;
  readonly put: <A extends { readonly lock: string }>(args: A) => Promise<A | Missing>;
  readonly forget: () => void;
};
/** The passphrase of one file (`id`), drawn here and shown until the act was done or its member left; then, once they
 *  typed the end of what they wrote down, the act, which is given the lock made of it and never the passphrase. */
export function withPassphrase(
  { memory, remember }: HoldView,
  id: string,
  { op, keep }: { readonly op: { readonly name: string }; readonly keep: Phrase },
  acts: (lock: Lock) => View,
): View {
  const passphrase = memory.passphrase?.of === id ? memory.passphrase.words : null;
  const last = `take-last-${id}`;
  if (passphrase === null)
    return together(
      note(said("screen.hold.take-pass-first")),
      press({
        key: `passphrase-${id}`,
        label: "screen.hold.take-pass-draw",
        means: "screen.hold.take-pass-draw-means",
        opens: [op],
        does: () => remember({ passphrase: { of: id, words: drawPassphrase() } }),
      }),
    );
  return form(
    strong(said("screen.hold.take-pass")),
    toKeep({ text: passphrase, once: true }),
    note(said(keep)),
    field({
      name: last,
      label: "screen.hold.take-pass-last",
      help: "screen.hold.take-pass-last-help",
      takes: "line",
      most: 20,
      autocomplete: "off",
    }),
    acts({
      owed: ({ typed }) =>
        isItsEnd(passphrase, typed(last)) ? null : { missing: "screen.hold.take-pass-last-needed" },
      put: async (args) => {
        const made = await lockFrom(passphrase, id, "lawyer");
        return made.ok ? { ...args, lock: made.value } : { missing: codeWord("part-locks", made.code) };
      },
      forget: () => remember({ passphrase: null }),
    }),
    small(said("screen.hold.take-pass-seconds")),
  );
}

// ---- its parts, and each download ----

type Download = Answer<"takingsOf">["takings"][number]["downloads"][number];
/** The parts that may be asked for: each up to the one after the last that was given whole. How many there are nobody is
 *  told here, and of one that there isn't the program says so. */
function partsOffered(downloads: readonly Download[]): readonly number[] {
  const whole = downloads.flatMap(({ fingerprint, part }) => (fingerprint === null || part === null ? [] : [part]));
  return Array.from({ length: Math.max(0, ...whole) + 1 }, (_, nth) => nth + 1);
}
export const partsToTake = (downloads: readonly Download[], address: (part: number) => string): View =>
  layout(
    "acts",
    ...partsOffered(downloads).map((part) =>
      link(address(part), said({ key: "screen.hold.take-download", values: { part } }), { as: "button" }),
    ),
  );

/** A fingerprint as it is read aloud: four groups of four to a line, none broken. Its characters stand apart, so that
 *  whoever has the page read to them hears each by itself. */
function fingerprintSaid(fingerprint: string): View {
  const groups = fingerprintGroups(fingerprint).map((one) => identifier([...one].join("\u00a0")));
  const lines = [0, 4, 8, 12].map((from) => groups.slice(from, from + 4));
  return together(...lines.map((all) => paragraph(...all.flatMap((one, nth) => (nth === 0 ? [one] : [GAP, one])))));
}
const GAP = called("\u2003 ");
/** One download: which part, where the reader is told that, who was given it and when, and the fingerprint by which the
 *  lawyer knows it for the same. */
const downloadShown = (one: Download, nth: number): View =>
  row({
    key: `download-${nth}`,
    words: strong(
      said(
        one.part === null
          ? "screen.hold.take-a-download"
          : { key: "screen.hold.take-part", values: { part: one.part } },
      ),
    ),
    beneath: byAndWhen(one),
    says:
      one.fingerprint === null
        ? small(said("screen.hold.take-unfinished"))
        : layout("stack", small(said("screen.hold.take-fingerprint")), fingerprintSaid(one.fingerprint)),
  });
export const downloadsShown = (downloads: readonly Download[]): View | null =>
  downloads.length === 0
    ? null
    : together(strong(said("screen.hold.take-downloads")), layout("sheet", ...downloads.map(downloadShown)));

// ---- to the lawyer ----

/** What is done with a fingerprint, in this order: it is read by telephone (`phone`); with the steps that the file's own
 *  page can't be trusted to tell; and the passphrase comes only after that. */
export const stepsSaid = (phone: View): View =>
  list(
    [
      phone,
      together(
        said("screen.hold.take-how"),
        list([said("screen.hold.take-windows"), said("screen.hold.take-mac")]),
        small(said("screen.hold.take-letters")),
      ),
      said("screen.hold.take-tell-passphrase"),
    ],
    { numbered: true },
  );
