// A hold's locked copies, taken out for a lawyer by two members together: asking, an administrator's agreement with the
// passphrase that their browser draws, the day's wait, each download with its fingerprint, and the stop. And how the file
// is brought to the lawyer, in the order in which it is safe.
//
// It says nowhere that anything stayed out, or how much there is: nobody is told that outside the sealed file.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  fileAddress,
  form,
  layout,
  link,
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
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { ownFileAlone } from "./hold-own-file.ts";
import type { HoldView } from "./hold-seen.ts";
import { toldFileAlone } from "./hold-team-told.ts";
import { downloadsShown, partsToTake, stepsSaid, withPassphrase } from "./lawyers-file.ts";
import { type Answer, OPS } from "./ops.ts";
import { AT, asked, byAndWhen, courtBefore, line, note, small, space, valueOf } from "./parts.ts";
import { groundOf, grounds } from "./removing.ts";

type Taking = Answer<"takingsOf">["takings"][number];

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

/** Agreeing, as an administrator, with the lock of a passphrase that this browser draws (`withPassphrase`). */
// canon:y830vm — An administrator's powers beyond membership, and nothing else
function agreeing(view: HoldView, { taking }: Taking): View {
  const id = String(taking);
  return subsection(
    "screen.hold.take-agree",
    beforeBoth(),
    withPassphrase(view, id, { op: OPS.agreeToLockedCopies, keep: "screen.hold.take-pass-keep" }, (lock) =>
      act(OPS.agreeToLockedCopies, {
        key: id,
        args: (given) => lock.owed(given) ?? { taking: id, lock: "" },
        first: lock.put,
        then: lock.forget,
      }),
    ),
  );
}

// ---- the file, and its way to the lawyer ----

const downloading = (one: Taking): View =>
  layout(
    "stack",
    note(said("screen.hold.take-download-says")),
    partsToTake(one.downloads, (part) => fileAddress("lawyers_file", { taking: String(one.taking), part })),
  );

/** How the file is brought to the lawyer, for the two who have part in it: handed over first of all; each download's
 *  fingerprint; read by telephone, with the steps that the file's own page can't be trusted to tell; and the passphrase
 *  only after that. */
const broughtOver = ({ downloads }: Taking): View =>
  together(note(said("screen.hold.take-hand")), downloadsShown(downloads), stepsSaid(said("screen.hold.take-phone")));

// ---- a taking ----

/** Removing for good why it was asked for, behind a press. The program judges who may, and says so. */
// canon:2fvj3r — Expunging
function reasonGoing(view: HoldView, id: string): View | null {
  const { me, memory, remember } = view;
  if (me?.active !== true) return null;
  const isOpen = memory.reasonGoing === id;
  const of = `take-reason-${id}`;
  return together(
    press({
      key: of,
      label: isOpen ? "screen.hold.take-reason-stays" : "screen.hold.take-reason-remove",
      means: isOpen ? "screen.hold.take-close-means" : "screen.hold.take-reason-remove-means",
      tone: "quiet",
      does: () => remember({ reasonGoing: isOpen ? null : id, ground: null }),
    }),
    !isOpen
      ? null
      : form(
          grounds(view, of),
          act(OPS.expungeFromTaking, {
            key: id,
            args: (given) => {
              const why = groundOf(view, of, given);
              return "missing" in why ? why : { taking: id, ...why };
            },
            then: () => remember({ reasonGoing: null, ground: null }),
          }),
        ),
  );
}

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
        : together(paragraph(said("screen.hold.why"), space, written(reason)), reasonGoing(view, id)),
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
/** One taking by itself, or the reader's own file, or one that every member is told of, as an item about it leads here: whoever has
 *  a part in it reads it, though they may not see the hold. */
export function oneTaking(view: HoldView): View {
  const { readings, address } = view;
  const own = valueOf(readings.ownFiles)?.files.find(({ file }) => String(file) === address.subject);
  if (own !== undefined) return section("screen.hold.take-own", ownFileAlone(view, own));
  const told = valueOf(readings.toldFiles)?.files.find(({ file }) => file === address.subject);
  if (told !== undefined) return section("screen.hold.take-team", toldFileAlone(told));
  return section(
    "screen.hold.take",
    state(asked(readings.underWay), ({ takings }) => {
      const one = takings.find(({ taking }) => String(taking) === address.subject);
      return one !== undefined
        ? layout("sheet", takingShown(view, one))
        : // It may be a file of their own, or one that every member is told of, while those aren't read.
          state(asked(readings.ownFiles), () => state(asked(readings.toldFiles), GONE));
    }),
  );
}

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
