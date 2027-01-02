// A hold's locked copies, taken out for a lawyer by two members together: asking, an administrator's agreement with the
// passphrase that their browser draws, the day's wait, each download with its fingerprint, and the stop. And how the file
// is brought to the lawyer, in the order in which it is safe.
//
// It says nowhere that anything stayed out, or how much there is: nobody is told that outside the sealed file.

import { codeWord } from "@civicsmith/edge-words";
import { fingerprintGroups } from "@civicsmith/found-lawyer-file";
import { lockFrom } from "@civicsmith/found-part-locks";
import {
  act,
  called,
  field,
  fileAddress,
  form,
  identifier,
  layout,
  link,
  list,
  moment,
  paragraph,
  press,
  row,
  said,
  screenAddress,
  section,
  state,
  strong,
  subsection,
  tag,
  together,
  toKeep,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import type { HoldView } from "./hold-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import { AT, asked, byAndWhen, courtBefore, line, note, small, space, valueOf } from "./parts.ts";
import { drawPassphrase, isItsEnd } from "./passphrase.ts";

type Taking = Answer<"takingsOf">["takings"][number];
type Download = Taking["downloads"][number];

/** What whoever asks and whoever agrees read alike, before either does. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
const beforeBoth = (): View =>
  together(
    note(said("screen.hold.take-goes-in")),
    note(said("screen.hold.take-may-leave")),
    note(said("screen.hold.take-giver")),
    note(said("screen.hold.take-wait")),
  );

// ---- asking ----

/** Asking for them. Who may is judged by the program, which says so where it is somebody else's to ask. */
function asking(view: HoldView, hold: string): View {
  const before = courtBefore(view.readings.court, OPS.askForLockedCopies.name);
  return together(
    beforeBoth(),
    small(said("screen.hold.take-who-asks")),
    small(said("screen.hold.take-told")),
    before.note,
    act(OPS.askForLockedCopies, {
      key: hold,
      args: ({ reason }) => ({ hold, reason }),
      ...before.after,
    }),
  );
}

// ---- agreeing ----

/** Agreeing, as an administrator: first the passphrase, drawn here and shown until they agreed or left; then, once they
 *  typed the end of what they wrote down, the lock made of it, which alone is sent. */
// canon:y830vm — An administrator's powers beyond membership, and nothing else
function agreeing({ memory, remember }: HoldView, { taking }: Taking): View {
  const id = String(taking);
  const passphrase = memory.passphrase?.taking === id ? memory.passphrase.words : null;
  const last = `take-last-${id}`;
  return subsection(
    "screen.hold.take-agree",
    beforeBoth(),
    passphrase === null
      ? together(
          note(said("screen.hold.take-pass-first")),
          press({
            key: `passphrase-${id}`,
            label: "screen.hold.take-pass-draw",
            means: "screen.hold.take-pass-draw-means",
            opens: [OPS.agreeToLockedCopies],
            does: () => remember({ passphrase: { taking: id, words: drawPassphrase() } }),
          }),
        )
      : form(
          strong(said("screen.hold.take-pass")),
          toKeep({ text: passphrase, once: true }),
          note(said("screen.hold.take-pass-keep")),
          field({
            name: last,
            label: "screen.hold.take-pass-last",
            help: "screen.hold.take-pass-last-help",
            takes: "line",
            most: 20,
            autocomplete: "off",
          }),
          act(OPS.agreeToLockedCopies, {
            key: id,
            // The lock is put in once the browser has made it.
            args: ({ typed }) =>
              isItsEnd(passphrase, typed(last))
                ? { taking: id, lock: "" }
                : { missing: "screen.hold.take-pass-last-needed" },
            first: async (args) => {
              const made = await lockFrom(passphrase, id, "lawyer");
              return made.ok ? { ...args, lock: made.value } : { missing: codeWord("part-locks", made.code) };
            },
            then: () => remember({ passphrase: null }),
          }),
          small(said("screen.hold.take-pass-seconds")),
        ),
  );
}

// ---- the file, and its way to the lawyer ----

/** A fingerprint as it is read aloud: four groups of four to a line, none broken. Its characters stand apart, so that
 *  whoever has the page read to them hears each by itself. */
function fingerprintSaid(fingerprint: string): View {
  const groups = fingerprintGroups(fingerprint).map((one) => identifier([...one].join("\u00a0")));
  const lines = [0, 4, 8, 12].map((from) => groups.slice(from, from + 4));
  return together(...lines.map((all) => paragraph(...all.flatMap((one, nth) => (nth === 0 ? [one] : [GAP, one])))));
}
const GAP = called("\u2003 ");
/** One download: which part, who was given it and when, and the fingerprint by which the lawyer knows it for the same. */
const downloadShown = (one: Download, nth: number): View =>
  row({
    key: `download-${nth}`,
    words: strong(said({ key: "screen.hold.take-part", values: { part: one.part } })),
    beneath: byAndWhen(one),
    says:
      one.fingerprint === null
        ? small(said("screen.hold.take-unfinished"))
        : layout("stack", small(said("screen.hold.take-fingerprint")), fingerprintSaid(one.fingerprint)),
  });
const downloadsShown = (downloads: readonly Download[]): View | null =>
  downloads.length === 0
    ? null
    : together(strong(said("screen.hold.take-downloads")), layout("sheet", ...downloads.map(downloadShown)));

/** The parts that may be asked for: each up to the one after the last that was given whole. How many there are nobody is
 *  told here, and of one that there isn't the program says so. */
const partsOffered = ({ downloads }: Taking): readonly number[] => {
  const whole = downloads.filter(({ fingerprint }) => fingerprint !== null).map(({ part }) => part);
  return Array.from({ length: Math.max(0, ...whole) + 1 }, (_, nth) => nth + 1);
};
const downloading = (one: Taking): View =>
  layout(
    "stack",
    note(said("screen.hold.take-download-says")),
    layout(
      "acts",
      ...partsOffered(one).map((part) =>
        link(
          fileAddress("lawyers_file", { taking: String(one.taking), part }),
          said({ key: "screen.hold.take-download", values: { part } }),
          { as: "button" },
        ),
      ),
    ),
  );

/** How the file is brought to the lawyer, for the two who have part in it: handed over first of all; each download's
 *  fingerprint; read by telephone, with the steps that the file's own page can't be trusted to tell; and the passphrase
 *  only after that. */
const broughtOver = ({ downloads }: Taking): View =>
  together(
    note(said("screen.hold.take-hand")),
    downloadsShown(downloads),
    list(
      [
        said("screen.hold.take-phone"),
        together(
          said("screen.hold.take-how"),
          list([said("screen.hold.take-windows"), said("screen.hold.take-mac")]),
          small(said("screen.hold.take-letters")),
        ),
        said("screen.hold.take-tell-passphrase"),
      ],
      { numbered: true },
    ),
  );

// ---- a taking ----

/** Until when it stands as it does, where that ends by itself. */
function untilSaid({ stands, until }: Taking): View | null {
  if (stands === "suspended") return small(said("screen.hold.take-suspended"));
  if (until === null) return null;
  const says =
    stands === "asked"
      ? "screen.hold.take-by"
      : stands === "agreed"
        ? "screen.hold.take-from"
        : "screen.hold.take-until";
  return small(said(says), space, moment(until));
}

/** One taking whole: how it stands and until when; who asked and why, who agreed, each download, who stopped it; and what
 *  the reader may do with it now, as the program answers it. */
// canon:7vkb7r — Litigation hold
function takingShown(view: HoldView, one: Taking): View {
  const { me, address } = view;
  const id = String(one.taking);
  const { stands, may, reason } = { ...one, reason: one.asked.reason };
  const isGoing = stands === "asked" || stands === "agreed" || stands === "open" || stands === "suspended";
  const isMine = String(one.asked.by) === me?.member;
  const isOfTheTwo = isMine || (one.agreed !== null && String(one.agreed.by) === me?.member);
  return row({
    key: id,
    words: tag(codeWord("held-copies", stands), { as: isGoing ? "strong" : "plain" }),
    beneath: untilSaid(one),
    says: layout(
      "stack",
      one.hold === null
        ? note(said("screen.hold.take-hidden"))
        : one.hold === address.subject
          ? null
          : layout(
              "links",
              link(screenAddress(AT.hold, { subject: one.hold }), withIcon("hold", said("screen.hold.take-go-hold"))),
            ),
      small(line(said("screen.hold.take-asked"), byAndWhen(one.asked))),
      reason === null
        ? small(said("screen.hold.take-reason-gone"))
        : paragraph(said("screen.hold.why"), space, written(reason)),
      one.agreed === null ? null : small(line(said("screen.hold.take-agreed"), byAndWhen(one.agreed))),
      one.stopped === null ? null : small(line(said("screen.hold.take-stopped"), byAndWhen(one.stopped))),
      isGoing ? small(said("screen.hold.take-told")) : null,
      stands === "asked" && isMine ? small(said("screen.hold.take-other")) : null,
      may.agree ? agreeing(view, one) : null,
      may.download ? downloading(one) : null,
      isOfTheTwo && (stands === "open" || one.downloads.length > 0) ? broughtOver(one) : downloadsShown(one.downloads),
      may.stop ? act(OPS.stopLockedCopies, { key: id, args: () => ({ taking: id }) }) : null,
    ),
  });
}

/** The takings of one hold, newest first, and asking for another where none is under way; each once it is asked for, and
 *  at once on the page of that hold alone. Of one that was released it shows what was done and offers nothing. */
export function takingOut(view: HoldView, hold: string, isStanding: boolean): View {
  const { memory, readings, remember, address } = view;
  const isAlone = address.subject === hold;
  const isOpen = isAlone || memory.taking === hold;
  return together(
    isAlone
      ? strong(said("screen.hold.take"))
      : press({
          key: `take-${hold}`,
          label: isOpen ? "screen.hold.take-close" : "screen.hold.take-open",
          means: isOpen ? "screen.hold.take-close-means" : "screen.hold.take-open-means",
          tone: "quiet",
          does: () => remember({ taking: isOpen ? null : hold }),
        }),
    !isOpen
      ? null
      : state(asked(readings.takings), ({ takings }) =>
          layout(
            "stack",
            isStanding ? small(said("screen.hold.take-says")) : null,
            takings.length === 0
              ? small(said("screen.hold.take-none"))
              : layout("sheet", ...takings.map((one) => takingShown(view, one))),
            !isStanding || takings.some(({ stands }) => stands === "asked" || stands === "agreed" || stands === "open")
              ? null
              : asking(view, hold),
          ),
        ),
  );
}

const GONE = (): View =>
  together(
    note(said("screen.hold.take-gone")),
    layout("links", link(screenAddress(AT.hold, {}), said("screen.hold.take-all"))),
  );
/** One taking by itself, as an item about it leads here: whoever has a part in it reads it, though they may not see the
 *  hold. */
export const oneTaking = (view: HoldView): View =>
  section(
    "screen.hold.take",
    state(asked(view.readings.underWay), ({ takings }) => {
      const one = takings.find(({ taking }) => String(taking) === view.address.subject);
      return one === undefined ? GONE() : layout("sheet", takingShown(view, one));
    }),
  );

/** Those under way in which the reader has a part, on the page of every hold; nothing where there is none. */
export function takingsUnderWay(view: HoldView): View | null {
  const { underWay } = view.readings;
  if (underWay === undefined || underWay.is === "waiting") return null;
  if (valueOf(underWay)?.takings.length === 0) return null;
  return section(
    "screen.hold.take-wanted",
    state(asked(underWay), ({ takings }) => layout("sheet", ...takings.map((one) => takingShown(view, one)))),
    { means: "screen.hold.take-wanted-means" },
  );
}
