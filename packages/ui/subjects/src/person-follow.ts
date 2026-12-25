// Following a register's answer for one number of theirs, or a public body's own records; and what is followed already.

import { codeWord } from "@civicsmith/edge-words";
import type { FollowSettings } from "@civicsmith/slice-follow-readings";
import type { Follow } from "@civicsmith/slice-following";
import type { Register } from "@civicsmith/slice-registers";
import {
  act,
  type Choice,
  called,
  field,
  fold,
  form,
  identifier,
  layout,
  press,
  type Reading,
  row,
  said,
  state,
  together,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { failingTold, type Looks, notRunTold } from "./followed.ts";
import { OPS } from "./ops.ts";
import { atTimes, entityNamed, gapless, note, pager, sortOf } from "./parts.ts";
import { onceMore, type Part, turning } from "./person-page.ts";

const EVERY = { daily: true, weekly: true, monthly: true } as const satisfies Readonly<
  Record<FollowSettings["every"], true>
>;
export const everyField = (name: string): View =>
  field({
    name,
    label: "screen.person.follow-every",
    takes: {
      one: Object.keys(EVERY).map(
        (value): Choice => ({ value, words: said(codeWord("standing", value as FollowSettings["every"])) }),
      ),
    },
    choices: "plain",
  });
export const isEvery = (value: string | null): value is FollowSettings["every"] =>
  value !== null && Object.hasOwn(EVERY, value);
/** How something is followed, by how often and who may read it. */
export const settings = (every: FollowSettings["every"], access: FollowSettings["access"]): FollowSettings => ({
  every,
  page: "as_served",
  access,
  archiveSave: "team_setting",
});

/** One thing followed, and, where it isn't being read or its looks bring nothing, why. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
function followRow(one: Follow, looks: Reading<Looks> | undefined): View {
  const { follow, subject, settings, running } = one;
  return row({
    key: follow,
    mark: withIcon("changed"),
    words: [
      said(codeWord("following", subject.of)),
      ...(subject.of === "register_query" ? [called(": "), identifier(subject.identifier)] : []),
    ],
    end: said(running.runs ? codeWord("standing", settings.every) : "screen.person.follow-not-read"),
    beneath: notRunTold(one),
    says: failingTold(one, looks),
  });
}

const followed = ({ more, view }: Part): ViewPart =>
  more.follows === undefined
    ? null
    : state(more.follows, ({ given: { items, next }, more: looks }) =>
        items.length === 0 && view.memory.turned.follows.length === 0
          ? null
          : together(
              layout("sheet", ...items.map((one) => followRow(one, looks[one.follow]))),
              pager("follows", view.memory.turned.follows, next, turning(view, "follows")),
            ),
      );

/** Following the body's own meetings, votes and seats, from a day on. */
function theBody({ entity, view: { memory, remember } }: Part): View {
  const key = `body-${memory.made.body}`;
  return fold(
    "follow-body",
    "screen.person.follow-body",
    form(
      note("screen.person.follow-body-says"),
      field({ name: `${key}-from`, label: "screen.person.follow-from", takes: "day" }),
      everyField(`${key}-every`),
      layout(
        "acts",
        act(OPS.followSubject, {
          key: "body",
          args: ({ typed, chosen }) => {
            const [from, every] = [typed(`${key}-from`), chosen(`${key}-every`)];
            if (from === "") return { missing: "screen.person.follow-from-needed" };
            if (!isEvery(every)) return { missing: "screen.person.follow-every-needed" };
            return {
              subject: { of: "body" as const, body: entity.id, period: { from, until: null } },
              settings: settings(every, "open"),
              project: null,
              until: null,
            };
          },
          then: () => remember({ made: onceMore(memory, "body") }),
        }),
      ),
    ),
  );
}

/** The registers that can be asked for one number, with the kinds of number each takes. */
const asked = (registers: readonly Register[]): readonly Register[] =>
  registers.filter(({ asksOne }) => asksOne.length > 0);

/** Following a register for one number: which register, what kind of number and the number; and, once the register's own
 *  address for it is known, how often it is read. */
// canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
// canon:008bcy — There is never an unattended crawl of, or search for, a person
function aRegister({ entity, view: { memory, remember, readings } }: Part): View {
  const key = `register-${memory.made.register}`;
  const { following } = memory;
  const toFollow = atTimes(readings.toFollow);
  return fold(
    "follow-register",
    "screen.person.follow-register",
    state(readings.registers, ({ items }) => {
      const able = asked(items);
      if (able.length === 0) return note("screen.person.follow-register-none");
      const kinds = [...new Set(able.flatMap(({ asksOne }) => asksOne))];
      return form(
        note("screen.registers.watch-says"),
        field({
          name: `${key}-which`,
          label: "screen.registers.which",
          takes: { one: able.map(({ register, name }): Choice => ({ value: register, words: called(name) })) },
          choices: "menu",
        }),
        field({
          name: `${key}-is`,
          label: "screen.registers.which-number",
          takes: { one: kinds.map((value): Choice => ({ value, words: said(codeWord("following", value)) })) },
          choices: "menu",
        }),
        field({ name: `${key}-value`, label: "screen.person.follow-number", takes: "line" }),
        layout(
          "acts",
          press({
            label: "screen.person.follow-look",
            means: "screen.person.follow-look-means",
            key,
            does: ({ chosen, typed }) => {
              const [register, is, value] = [chosen(`${key}-which`), chosen(`${key}-is`), typed(`${key}-value`).trim()];
              remember({ following: register && is && value !== "" ? { register, is, value } : "incomplete" });
            },
          }),
        ),
        following === "incomplete" ? note("screen.person.follow-needed") : null,
        toFollow === undefined || following === null || following === "incomplete"
          ? null
          : state(toFollow, ({ given: subject, names }) => {
              const access = able.find(({ register }) => register === following.register)?.access ?? "account";
              return together(
                layout("box", said("screen.person.follow-at"), called(" "), identifier(subject.address)),
                // canon:r449qm — A register behind a member's account or a fee is read only at that member's act
                access === "open"
                  ? null
                  : layout("note", said(codeWord("following", access)), gapless, said("screen.person.follow-by-hand")),
                subject.entity === entity.id
                  ? null
                  : layout(
                      "note",
                      ...(subject.entity === null
                        ? [said("screen.person.follow-nobody")]
                        : [
                            said("screen.person.follow-somebody"),
                            gapless,
                            entityNamed(names, subject.entity),
                            called(". "),
                            said("screen.person.follow-there"),
                          ]),
                    ),
                everyField(`${key}-every`),
                layout(
                  "acts",
                  act(OPS.followSubject, {
                    // By the number, so that what one press did isn't told beside another number.
                    key: JSON.stringify(following),
                    args: ({ chosen }) => {
                      const every = chosen(`${key}-every`);
                      return isEvery(every)
                        ? { subject, settings: settings(every, access), project: null, until: null }
                        : { missing: "screen.person.follow-every-needed" };
                    },
                    label: "screen.person.follow-register",
                    // The number stays, and with it what the act says it did.
                    then: () => remember({ made: onceMore(memory, "register") }),
                  }),
                ),
              );
            }),
      );
    }),
  );
}

// canon:27322k — Person
export const followOn = (part: Part): ViewPart =>
  sortOf(part.entity.kind) === "office" || sortOf(part.entity.kind) === "other"
    ? null
    : together(followed(part), part.entity.kind === "body" ? theBody(part) : null, aRegister(part));
