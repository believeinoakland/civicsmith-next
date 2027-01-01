// A member's own part of a complete copy of the team's record: choosing the passphrase that locks it, while one is asked
// for, and opening it where the copy was put back. A passphrase stays in the browser, which makes of it the lock or what
// opens it; neither it nor that is kept once the act is done.

import { codeWord } from "@civicsmith/edge-words";
import { lockFrom, openerFrom } from "@civicsmith/found-part-locks";
import {
  act,
  due,
  empty,
  field,
  form,
  layout,
  moment,
  paragraph,
  type Reading,
  type ScreenView,
  said,
  section,
  state,
  strong,
  subsection,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { done, space } from "./parts.ts";

type Choice = Answer<"partsAsked">[number];
type Standing = Answer<"sourcePartStanding">;
type PutBack = Standing["copies"][number];
/** What came of opening a part, and how often its member did so on this visit. */
type Came = Pick<Answer<"openMyPart">, "opened" | "unread"> & { readonly times: number };
export type PartReads = {
  readonly choices: Answer<"partsAsked">;
  readonly parts: Standing;
};
export type PartMemory = {
  /** What came of opening a part on this visit, by its copy. */
  readonly came: Readonly<Record<string, Came | undefined>>;
};
type Part = ScreenView<PartReads, PartMemory>;
type Me = NonNullable<Part["me"]>;

const passphrase = (
  name: string,
  label: "screen.team.part-passphrase" | "screen.team.part-passphrase-again" | "screen.team.part-passphrase-open",
): View =>
  field({
    name,
    label,
    ...(label === "screen.team.part-passphrase" && { help: "screen.team.part-passphrase-help" as const }),
    takes: "password",
    autocomplete: "off",
  });

// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
function choosing({ member, administrator }: Me, { copy, until, chosen }: Choice, now: number): View {
  // A copy is still told of until its parts are made, and nobody chooses for it any more.
  if (Date.parse(until) <= now)
    return subsection(
      "screen.team.part-choose",
      chosen === null ? null : done("screen.team.part-chosen", moment(chosen)),
      layout("note", said("screen.team.part-choosing-over")),
    );
  const [once, again] = [`part-${copy}`, `part-again-${copy}`];
  return subsection(
    "screen.team.part-choose",
    form(
      paragraph(said("screen.team.part-choose-by"), space, due({ at: until }, chosen === null ? "ahead" : "met")),
      chosen === null ? null : done("screen.team.part-chosen", moment(chosen), said("screen.team.part-chosen-again")),
      layout("note", said("screen.team.part-locks")),
      // canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
      administrator ? layout("note", said("screen.team.part-locks-covers")) : null,
      layout("note", said("screen.team.part-lost")),
      layout("note", said("screen.team.part-stays")),
      layout("note", said("screen.team.part-nobody")),
      passphrase(once, "screen.team.part-passphrase"),
      passphrase(again, "screen.team.part-passphrase-again"),
      layout(
        "acts",
        act(OPS.lockMyPart, {
          key: copy,
          tone: "primary",
          args: ({ typed }) =>
            typed(once) === ""
              ? { missing: "screen.team.part-passphrase-needed" }
              : // Compared as the lock is made of them, however their characters were composed.
                typed(once).normalize("NFC") !== typed(again).normalize("NFC")
                ? { missing: "screen.account.passphrases-differ" }
                : // The lock is put in once the browser has made it.
                  { copy, lock: "" },
          first: async (args, { typed }) => {
            const made = await lockFrom(typed(once), copy, member);
            return made.ok ? { ...args, lock: made.value } : { missing: codeWord("part-locks", made.code) };
          },
        }),
      ),
      layout("small", said("screen.team.part-seconds")),
    ),
  );
}

/** Which copy a part is of, by when it was taken and put back. */
const ofCopy = ({ taken, putBack }: PutBack): View =>
  paragraph(
    strong(said("screen.team.part-taken")),
    space,
    moment(taken),
    space,
    said("screen.team.part-put-back"),
    space,
    moment(putBack),
  );

/** What a part that was opened, and could not be read whole, still holds. */
const leftUnread = (unread: number): View =>
  layout(
    "box",
    paragraph(strong(said("screen.team.part-rest-back"))),
    paragraph(said({ key: "screen.team.part-unread", values: { count: unread } })),
  );

// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
function opening({ memory, remember }: Part, member: string, one: PutBack): View {
  const { copy } = one;
  const name = `open-${copy}`;
  const came = memory.came[copy];
  if (came !== undefined && came.opened !== null)
    return subsection(
      "screen.team.part-open",
      done("screen.team.part-opened", moment(came.opened)),
      layout("note", said("screen.team.part-sources-answer")),
      layout("note", said("screen.team.part-doubts")),
    );
  const unread = came?.unread ?? one.unread ?? 0;
  return subsection(
    "screen.team.part-open",
    form(
      ofCopy(one),
      ...(unread === 0
        ? [layout("note", said("screen.team.part-open-says")), layout("note", said("screen.team.part-sources"))]
        : [leftUnread(unread)]),
      layout("note", said("screen.team.part-until-open")),
      passphrase(name, "screen.team.part-passphrase-open"),
      layout("note", said("screen.team.part-unopened-why")),
      layout(
        "acts",
        act(OPS.openMyPart, {
          // A part that was opened and couldn't be read whole is opened again.
          key: `${copy} ${came?.times ?? 0}`,
          tone: "primary",
          args: ({ typed }) =>
            typed(name) === "" ? { missing: "screen.team.part-passphrase-needed" } : { copy, opener: "" },
          first: async (args, { typed }) => {
            const made = await openerFrom(typed(name), copy, member);
            return made.ok ? { ...args, opener: made.value } : { missing: codeWord("part-locks", made.code) };
          },
          then: ({ written: { opened, unread: left } }) =>
            remember({ came: { ...memory.came, [copy]: { opened, unread: left, times: (came?.times ?? 0) + 1 } } }),
        }),
      ),
      layout("small", said("screen.team.part-seconds")),
    ),
  );
}

/** Whether a reading gives nothing to say: it is still asked for, or holds none. */
const silent = <T>(reading: Reading<T> | undefined, none: (value: T) => boolean): boolean =>
  reading === undefined || reading.is === "waiting" || (reading.is === "read" && none(reading.value));

/** The member's own part, wherever there is one to choose for or to open. It says of nobody else whether they have one,
 *  chose or opened theirs. For a member whom something in their queue led here, it stands though nothing is left to
 *  do. */
// canon:2qtvrv — Your team
export function yourPart(view: Part): View | null {
  const { me, readings, memory, address } = view;
  if (me === null) return null;
  const { choices, parts } = readings;
  const toOpen = ({ copies }: Standing): readonly PutBack[] =>
    copies.filter(({ copy, kept, opened }) => (kept && opened === null) || memory.came[copy] !== undefined);
  const [unasked, unkept] = [
    silent(choices, (all) => all.length === 0),
    silent(parts, (all) => toOpen(all).length === 0),
  ];
  if (unasked && unkept) {
    if (address.subject === null) return null;
    const known = choices?.is === "read" && parts?.is === "read";
    return known ? section("screen.team.part", empty("screen.team.part-none")) : null;
  }
  return section(
    "screen.team.part",
    layout(
      "stack",
      unasked ? null : state(choices, (all) => together(...all.map((one) => choosing(me, one, view.now())))),
      unkept ? null : state(parts, (all) => together(...toOpen(all).map((one) => opening(view, me.member, one)))),
    ),
  );
}
