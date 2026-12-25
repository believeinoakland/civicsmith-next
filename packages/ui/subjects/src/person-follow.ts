// Following a register's answer for one number of theirs, or a public body's own records; and what is followed already.

import { codeWord } from "@civicsmith/edge-words";
import type { Follow, FollowSettings } from "@civicsmith/slice-following";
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
  row,
  said,
  state,
  together,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { atTimes, note, sortOf, today } from "./parts.ts";
import type { Part } from "./person-page.ts";

const EVERY = { daily: true, weekly: true, monthly: true } as const satisfies Readonly<
  Record<FollowSettings["every"], true>
>;
const everyField = (name: string): View =>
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
const isEvery = (value: string | null): value is FollowSettings["every"] =>
  value !== null && Object.hasOwn(EVERY, value);
const settings = (every: FollowSettings["every"]): FollowSettings => ({
  every,
  page: "as_served",
  access: "open",
  archiveSave: "team_setting",
});

const followRow = ({ follow, subject, settings: { every }, running }: Follow): View =>
  row({
    key: follow,
    mark: withIcon("changed"),
    words: [
      said(codeWord("following", subject.of)),
      ...(subject.of === "register_query" ? [called(": "), identifier(subject.identifier)] : []),
    ],
    end: said(running.runs ? codeWord("standing", every) : "screen.person.follow-not-read"),
  });

const followed = ({ more }: Part): ViewPart =>
  more.follows === undefined
    ? null
    : state(more.follows, ({ items }) => (items.length === 0 ? null : layout("sheet", ...items.map(followRow))));

/** Following the body's own meetings, votes and seats, from a day on. */
function theBody({ entity, view: { memory, remember, now } }: Part): View {
  const key = `body-${memory.made}`;
  return fold(
    "follow-body",
    "screen.person.follow-body",
    form(
      note("screen.person.follow-body-says"),
      field({ name: `${key}-from`, label: "screen.person.follow-from", takes: "day", starts: today(now).value }),
      everyField(`${key}-every`),
      layout(
        "acts",
        act(OPS.followSubject, {
          key,
          args: ({ typed, chosen }) => {
            const [from, every] = [typed(`${key}-from`), chosen(`${key}-every`)];
            if (from === "") return { missing: "screen.person.follow-from-needed" };
            if (!isEvery(every)) return { missing: "screen.person.follow-every-needed" };
            return {
              subject: { of: "body" as const, body: entity.id, period: { from, until: null } },
              settings: settings(every),
              project: null,
              until: null,
            };
          },
          then: () => remember({ made: memory.made + 1 }),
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
function aRegister({ view: { memory, remember, readings } }: Part): View {
  const key = `register-${memory.made}`;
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
        memory.following === "incomplete" ? note("screen.person.follow-needed") : null,
        toFollow === undefined
          ? null
          : state(toFollow, (subject) =>
              together(
                layout("box", said("screen.person.follow-at"), called(" "), identifier(subject.address)),
                everyField(`${key}-every`),
                layout(
                  "acts",
                  act(OPS.followSubject, {
                    key,
                    args: ({ chosen }) => {
                      const every = chosen(`${key}-every`);
                      return isEvery(every)
                        ? { subject, settings: settings(every), project: null, until: null }
                        : { missing: "screen.person.follow-every-needed" };
                    },
                    label: "screen.person.follow-register",
                    then: () => remember({ made: memory.made + 1, following: null }),
                  }),
                ),
              ),
            ),
      );
    }),
  );
}

// canon:27322k — Person
export const followOn = (part: Part): ViewPart =>
  sortOf(part.entity.kind) === "office" || sortOf(part.entity.kind) === "other"
    ? null
    : together(followed(part), part.entity.kind === "body" ? theBody(part) : null, aRegister(part));
