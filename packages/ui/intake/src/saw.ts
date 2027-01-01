// Adding what a member saw or heard: their own account, in their words.

import {
  act,
  called,
  empty,
  field,
  form,
  type Given,
  grade,
  layout,
  link,
  type Missing,
  moment,
  type Phrase,
  paragraph,
  press,
  row,
  said,
  screenAddress,
  section,
  state,
  strong,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { type Adding, another, isKept, keptToProject, type Memory, named, openedFrom } from "./adding.ts";
import { OPS } from "./ops.ts";
import { AT, projectNamed, turning } from "./parts.ts";
import { groundOf, grounds } from "./removing.ts";
import { clockTyped, deviceZone } from "./when.ts";

const RELAYS: readonly { readonly value: Memory["relays"]; readonly words: Phrase }[] = [
  { value: "none", words: "screen.add.relays-none" },
  { value: "named", words: "screen.add.relays-named" },
  { value: "unnamed", words: "screen.add.relays-unnamed" },
];

/** When it was, to the precision the member knows: the day, or the minute too. */
function seenAt(view: Adding, { typed }: Given): { readonly at: Readonly<Record<string, string>> } | Missing {
  const day = typed(named(view, "seen-day"));
  const clock = typed(named(view, "seen-clock")).trim();
  if (day === "") return { missing: "screen.add.seen-day-needed" };
  if (clock === "") return { at: { value: day, precision: "day", zone: deviceZone() } };
  const minute = clockTyped(clock);
  if (minute === null) return { missing: "screen.add.clock-unread" };
  return { at: { value: `${day}T${minute}`, precision: "minute", zone: deviceZone() } };
}

// canon:zqz560 — A member's firsthand observation is evidence, graded as testimony at D
const recorded = (view: Adding): View =>
  together(
    layout(
      "sheet",
      row({
        mark: withIcon("accepted"),
        words: strong(said("screen.add.recorded")),
        beneath: grade({ scale: "testimony", letter: "D" }),
        says: said("screen.add.recorded-says"),
      }),
    ),
    another(view),
  );

/** What the member recorded before, with taking one back and opening one to the team, which are theirs alone. */
// canon:zqz560 — A member's firsthand observation is evidence, graded as testimony at D
export const accounts = (view: Adding): View => {
  const { readings, memory, remember } = view;
  return section(
    "screen.add.accounts",
    state(
      readings.accounts,
      ({ items, next, standings }) =>
        together(
          layout(
            "sheet",
            ...items.map(({ observation, words, at, keptTo, withdrawn }) =>
              row({
                key: observation,
                mark: withIcon(withdrawn === null ? "accepted" : "sever"),
                words: written(words),
                beneath: [
                  moment(at),
                  keptTo === null
                    ? said("screen.add.account-open")
                    : together(said("screen.add.account-kept"), called(" "), projectNamed(keptTo, standings)),
                ],
                says: together(
                  withdrawn === null
                    ? layout(
                        "acts",
                        act(OPS.withdrawObservation, {
                          key: observation,
                          tone: "quiet",
                          reason: "asked",
                          args: ({ reason }) => ({ observation, reason }),
                        }),
                        keptTo === null
                          ? null
                          : act(OPS.openObservation, {
                              key: observation,
                              tone: "quiet",
                              reason: "asked",
                              args: ({ reason }) => ({ observation, reason }),
                            }),
                      )
                    : paragraph(
                        said("screen.add.account-taken-back"),
                        called(" "),
                        moment(withdrawn.at),
                        called(": "),
                        written(withdrawn.reason),
                      ),
                  removing(view, observation),
                ),
              }),
            ),
          ),
          turning("accounts", memory.turnedAccounts, next, (turnedAccounts) => remember({ turnedAccounts })),
        ),
      {
        none: ({ items }) => items.length === 0 && memory.turnedAccounts.length === 0,
        empty: empty("screen.add.accounts-none"),
      },
    ),
  );
};

/** Removing an account for good, which taking it back doesn't do: its words stay readable then. The fields stand once they
 *  are asked for, on one account at a time. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function removing({ memory, remember }: Adding, observation: string): View {
  if (memory.removing !== observation)
    return layout(
      "acts",
      press({
        key: `remove-${observation}`,
        label: "screen.add.remove-account",
        means: "screen.add.remove-account-means",
        tone: "quiet",
        does: () => remember({ removing: observation, ground: null }),
      }),
    );
  return layout(
    "box",
    ...grounds(observation, memory.ground, (ground) => remember({ ground })),
    layout(
      "acts",
      act(OPS.expungeObservation, {
        on: observation,
        args: (given) => {
          const ground = groundOf(observation, memory.ground, given);
          return "missing" in ground ? ground : { observation, ground, reason: given.reason };
        },
        reason: "asked",
        then: () => remember({ removing: null, ground: null }),
      }),
      press({
        key: `leave-${observation}`,
        label: "screen.case.leave-it",
        means: "screen.add.leave-account-means",
        tone: "quiet",
        does: () => remember({ removing: null, ground: null }),
      }),
    ),
  );
}

// canon:y550ez — Add
export function whatISaw(view: Adding): View {
  const { memory, remember, address } = view;
  if (memory.recorded) return recorded(view);
  return form(
    layout("note", said("screen.add.saw-only")),
    layout(
      "sheet",
      row({
        mark: withIcon("hint"),
        words: said("screen.add.only-told"),
        end: link(screenAddress(AT.leads), said("screen.add.to-leads")),
      }),
    ),
    field({ name: named(view, "account"), label: "screen.add.account", takes: "lines", ownWords: true }),
    field({ name: named(view, "seen-day"), label: "screen.add.seen-day", takes: "day" }),
    field({
      name: named(view, "seen-clock"),
      label: "screen.add.seen-clock",
      help: "screen.add.clock-help",
      takes: "line",
    }),
    field({ name: named(view, "where"), label: "screen.add.where", takes: "line", ownWords: true }),
    field({
      name: named(view, "basis"),
      label: "screen.add.basis",
      help: "screen.add.basis-help",
      takes: "line",
      ownWords: true,
    }),
    field({
      name: "relays",
      label: "screen.add.relays",
      takes: { one: RELAYS.map(({ value, words }) => ({ value, words: said(words) })) },
      choices: "plain",
      atOnce: {
        stands: memory.relays,
        choose: (chosen) => remember({ relays: RELAYS.find(({ value }) => value === chosen)?.value ?? "none" }),
      },
    }),
    memory.relays === "named" ? field({ name: named(view, "whose"), label: "screen.add.whose", takes: "line" }) : null,
    keptToProject(view, "screen.add.keep-account"),
    layout("small", withIcon("camera", said("screen.add.photo-too")), called(" "), said("screen.add.photo-reminder")),
    act(OPS.recordObservation, {
      args: (given) => {
        const typed = (name: string): string => given.typed(named(view, name)).trim();
        if (typed("account") === "") return { missing: "screen.add.account-needed" };
        const seen = seenAt(view, given);
        if ("missing" in seen) return seen;
        if (typed("basis") === "") return { missing: "screen.add.basis-needed" };
        if (memory.relays === "named" && typed("whose") === "") return { missing: "screen.add.whose-needed" };
        return {
          words: given.typed(named(view, "account")),
          observedAt: seen.at,
          where: typed("where") || null,
          basis: typed("basis"),
          relays:
            memory.relays === "named"
              ? { named: typed("whose") }
              : memory.relays === "unnamed"
                ? ("unnamed" as const)
                : null,
          project: isKept(view, given) ? openedFrom(address).project : null,
          draft: null,
        };
      },
      label: "screen.add.record",
      tone: "primary",
      then: () => remember({ recorded: true }),
    }),
    layout("note", said("screen.add.account-is")),
  );
}
