// Start an action: what starting it would come to, before anything is written: each thing it would be refused for, with the
// ways on; what everything prepared from it would say of what it rests on; and what is open with the same office already.

import { codeWord } from "@civicsmith/edge-words";
import type { Disclosure } from "@civicsmith/slice-action-dates";
import {
  called,
  field,
  layout,
  link,
  list,
  loading,
  moment,
  press,
  type RefusalShown,
  refusal,
  row,
  said,
  section,
  state,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { proposedSaid, wantedBy } from "./dating.ts";
import { startSaid } from "./due.ts";
import { OPS } from "./ops.ts";
import { asked, maybe, note, small, space, valueOf, whenDay, wordsOf } from "./parts.ts";
import { actionNamed, kindSaid } from "./shown.ts";
import { type Memory, MOST, projectOf, type StartView } from "./start-seen.ts";

/** What stands on every text prepared from the action, as it would be started. */
// canon:mdja54 — The ground and the reason are disclosed on the action and on everything prepared from it
export const discloses = (one: Disclosure): View =>
  one.discloses === "override"
    ? together(
        said("screen.action.discloses-override"),
        space,
        said(codeWord("action", one.ground.ground)),
        called(": "),
        wordsOf(one.reason),
      )
    : one.discloses === "checked_not_published"
      ? together(said("screen.action.discloses-unpublished"), space, moment(one.checkedAt))
      : said("screen.action.discloses-another-team");

/** A screen that keeps what stands in its fields as the typing pauses. */
export type Texted = {
  readonly memory: Pick<Memory, "texts">;
  readonly remember: (some: Partial<Pick<Memory, "texts" | "ground">>) => void;
};
/** The two grounds on which a claim goes on with no determination, and what each has to name; with the member's reason
 *  where the act that takes them asks for none itself. */
// canon:5b700g — Without a determination, an act asserting a breach proceeds only on one of two grounds, with the member's reason
export function groundFields(view: Texted & { readonly memory: Pick<Memory, "ground"> }, withReason: boolean): View {
  const { memory, remember } = view;
  const text = (name: "cites" | "what" | "when", label: Parameters<typeof field>[0]["label"], most: number): View =>
    field({ name, label, takes: "line", most, ownWords: true, paused: (words) => paused(view, name, words) });
  return together(
    field({
      name: "ground",
      label: "screen.start-action.ground",
      help: "screen.start-action.ground-help",
      takes: {
        one: (["legal_deadline", "irreversible_act"] as const).map((value) => ({
          value,
          words: said(
            value === "legal_deadline" ? "screen.start-action.ground-deadline" : "screen.start-action.ground-act",
          ),
        })),
      },
      atOnce: { stands: memory.ground, choose: (ground) => remember({ ground }) },
    }),
    memory.ground === "legal_deadline"
      ? layout(
          "columns",
          text("cites", codeWord("action", "cites"), MOST.name),
          field({
            name: "ground-day",
            label: "screen.start-action.ground-day",
            takes: "day",
            paused: (words) => paused(view, "ground-day", words),
          }),
        )
      : memory.ground === "irreversible_act"
        ? layout(
            "columns",
            text("what", codeWord("action", "what"), MOST.name),
            text("when", codeWord("action", "when"), MOST.name),
          )
        : null,
    !withReason || memory.ground === ""
      ? null
      : field({
          name: "ground-reason",
          label: "screen.start-action.ground-reason",
          help: "screen.start-action.ground-reason-help",
          takes: "lines",
          most: MOST.reason,
          ownWords: true,
          paused: (words) => paused(view, "ground-reason", words),
        }),
  );
}

/** The ways on where the text would say that a rule was broken and no determination says so: leave that out, have it
 *  determined, or go on by one of two grounds, with the member's reason. */
// canon:5b700g — Without a determination, an act asserting a breach proceeds only on one of two grounds, with the member's reason
// canon:c1m51v — Where the law's window is short, the refusal shows the window and a quick route to a determination
export function breachWays(view: StartView): View {
  const { memory, remember } = view;
  const project = projectOf(view);
  return layout(
    "box",
    said("screen.start-action.breach-ways"),
    layout(
      "acts",
      press({
        label: "screen.start-action.breach-leave",
        means: "screen.start-action.breach-leave-means",
        does: () => remember({ claims: false, ground: "" }),
      }),
    ),
    project === null
      ? null
      : layout(
          "links",
          link(
            `/app/project/${encodeURIComponent(project)}`,
            withIcon("next", said("screen.start-action.breach-determine")),
          ),
        ),
    small(said("screen.start-action.breach-determine-says")),
    groundFields(view, true),
  );
}
/** Remembers what stands in a field as its typing pauses, so that what starting would do is asked of it. */
export const paused = ({ memory, remember }: Texted, name: string, words: string): void => {
  if ((memory.texts[name] ?? "") !== words) remember({ texts: { ...memory.texts, [name]: words } });
};

const START = {
  name: OPS.createAction.name,
  owner: "@civicsmith/slice-action",
} as unknown as NonNullable<RefusalShown["op"]>;
const WAYS = {
  breach_ungrounded: null,
  breach_needs_office: "screen.start-action.way-office",
  addressee_refused: "screen.start-action.way-addressee",
  kind_unknown: "screen.start-action.way-kind",
} as const;

/** What it would be refused for, every one, or that nothing found would stop it. */
export function judged(view: StartView): View {
  const { readings, memory } = view;
  const reading = maybe(readings.judged);
  return section(
    "screen.start-action.judged",
    reading === undefined
      ? note(said("screen.start-action.judged-later"))
      : state(reading, ({ given, each }) => {
          const { refusedFor, discloses: all, openWithOffice } = given;
          const listed = each[0];
          const names = valueOf(listed)?.items ?? [];
          return layout(
            "stack",
            refusedFor.length === 0
              ? note(said("screen.start-action.judged-nothing"))
              : together(
                  said("screen.start-action.judged-refused"),
                  ...refusedFor.map((code) => {
                    const way = WAYS[code as keyof typeof WAYS] ?? null;
                    return refusal({
                      refusal: { code },
                      op: START,
                      ...(way !== null && { also: said(way) }),
                    });
                  }),
                ),
            refusedFor.includes("breach_ungrounded") || memory.ground !== "" ? breachWays(view) : null,
            all.length === 0 ? null : together(said("screen.start-action.discloses"), list(all.map(discloses))),
            openWithOffice.length === 0
              ? null
              : layout(
                  "stack",
                  said("screen.start-action.open-with"),
                  listed === undefined || listed.is === "waiting"
                    ? loading
                    : layout(
                        "sheet",
                        ...openWithOffice.map((id) => {
                          const one = names.find(({ action }) => action === id);
                          return row({
                            key: String(id),
                            words:
                              one === undefined
                                ? link(`/app/action/${encodeURIComponent(String(id))}`, said("screen.find.kind-action"))
                                : actionNamed(one),
                            beneath: one === undefined ? null : kindSaid(one.kind),
                          });
                        }),
                      ),
                ),
          );
        }),
  );
}

/** The dates a rule would give it, each counted from the day the member tries, where one is wanted. */
// canon:x7ct7b — A clock entry computed from a profile is a proposal kept apart, and a member states every entry
export function datesBefore(view: StartView): View {
  const { readings, memory, remember } = view;
  return section(
    "screen.start-action.dates",
    layout(
      "stack",
      note(said("screen.start-action.dates-says")),
      readings.judged === undefined
        ? null
        : state(asked(readings.judged), ({ given: { dates, refusedFor } }) => {
            if (dates.length === 0)
              return small(
                said(
                  refusedFor.includes("kind_unknown")
                    ? "screen.start-action.dates-untold"
                    : "screen.start-action.dates-none",
                ),
              );
            const starts = [
              ...new Set([
                ...dates.map(wantedBy).filter((one) => one !== null),
                ...(memory.from === null ? [] : [memory.from.starts]),
              ]),
            ];
            return together(
              layout(
                "sheet",
                ...dates.map((one) => row({ key: one.proposed, words: proposedSaid(one.proposed, one) })),
              ),
              ...starts.map((from) => {
                const name = `from-${from}`;
                const zone = whenDay(view.readings.zone, "");
                if ("missing" in zone) return small(said(zone.missing));
                return layout(
                  "columns",
                  field({
                    name,
                    label: "screen.start-action.try-day",
                    help: "screen.start-action.try-day-help",
                    takes: "day",
                  }),
                  layout(
                    "stack",
                    small(said("screen.action.starts"), space, startSaid(from)),
                    press({
                      key: from,
                      label: "screen.start-action.try",
                      means: "screen.start-action.try-means",
                      does: ({ typed }) =>
                        remember({
                          from: typed(name) === "" ? null : { starts: from, at: { ...zone.at, value: typed(name) } },
                        }),
                    }),
                  ),
                );
              }),
            );
          }),
    ),
  );
}
