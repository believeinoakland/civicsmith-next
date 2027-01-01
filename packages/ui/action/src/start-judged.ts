// Start an action: what starting it would come to, before anything is written: each thing it would be refused for, with the
// ways on; what everything prepared from it would say of what it rests on; and what is open with the same office already.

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
import { documentNamed } from "./holding.ts";
import { OPS } from "./ops.ts";
import { lineShown, theirWork } from "./outgoing.ts";
import { asked, asNow, maybe, note, small, space, valueOf, whenDay } from "./parts.ts";
import { actionNamed, kindSaid } from "./shown.ts";
import { type Judged, type Memory, projectOf, type Refused, type StartView, statementOf } from "./start-seen.ts";
import { carriedKey, caseOfTeam, statedIn, statementSaid } from "./stating.ts";

/** What stands on every text prepared from the action, as it would be started: of another team's work, whose it is and
 *  what that team has at stake, before anything is started. Whose it is can't be read too where the team no longer accepts
 *  the finding, though the case may still be held, so that nothing is said of which of the two it is. */
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
export const discloses = (one: Disclosure): View =>
  one.discloses === "checked_not_published"
    ? together(said("screen.action.discloses-unpublished"), space, moment(one.checkedAt))
    : one.discloses === "another_teams_case"
      ? together(said("screen.action.discloses-another-case"), space, caseOfTeam(one))
      : one.rests.work === null
        ? said("screen.action.discloses-another-team-untold")
        : together(
            said("screen.action.discloses-another-team"),
            space,
            lineShown(theirWork({ ...one.rests.work, acceptedAt: one.rests.work.accepted.at })),
          );

/** A screen that keeps what stands in its fields as the typing pauses. */
export type Texted = {
  readonly memory: Pick<Memory, "texts">;
  readonly remember: (some: Partial<Pick<Memory, "texts">>) => void;
};
/** Remembers what stands in a field as its typing pauses, so that what starting would do is asked of it. */
export const paused = ({ memory, remember }: Texted, name: string, words: string): void => {
  if ((memory.texts[name] ?? "") !== words) remember({ texts: { ...memory.texts, [name]: words } });
};

const START = {
  name: OPS.createAction.name,
  owner: "@civicsmith/slice-action",
} as unknown as NonNullable<RefusalShown["op"]>;
const WAYS = {
  breach_needs_office: "screen.start-action.way-office",
  addressee_refused: "screen.start-action.way-addressee",
  kind_unknown: "screen.start-action.way-kind",
} as const;

type StatementRefused = NonNullable<ReturnType<typeof statementOf>>;

/** One thing it would be refused for, with why, what it is about by the name it has here, and the way on. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
function refused({ memory: { rests, to } }: StartView, { items = [], ...one }: Refused): View {
  const way = WAYS[one.code as keyof typeof WAYS] ?? null;
  const nameOf = (id: string): string =>
    [...rests, ...(to === null ? [] : [to])].find((held) => held.id === id)?.name ?? "";
  return refusal({
    refusal: { ...one, items: items.filter((id) => nameOf(id) !== "") },
    op: START,
    names: (id) => called(nameOf(id)),
    ...(way !== null && { also: together(space, said(way)) }),
  });
}

/** A statement of Civicsmith's that can't go on it, whole, with why and the documents in its way; and the ways on from that:
 *  the facts and what is asked for without it, or first what it lacks. */
// canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
function statementRefused(view: StartView, more: Judged["more"], one: Refused, of: StatementRefused): View {
  const { is, why, documents } = of;
  const project = projectOf(view);
  const key = carriedKey(is);
  return layout(
    "box",
    statementSaid(statedIn(view.readings, is.determination), is),
    refusal({
      // The statement itself stands above, so that no fact has to say that it is of one.
      refusal: { code: one.code, facts: (one.facts ?? []).filter(({ name }) => name !== "field") },
      op: START,
    }),
    documents.length === 0
      ? null
      : together(
          small(said("screen.start-action.statement-documents")),
          list(documents.map((id) => documentNamed(id, more[`document:${id}`]))),
        ),
    layout(
      "acts",
      press({
        key: `state-leave-${key}`,
        label: "screen.start-action.state-off",
        means: "screen.start-action.state-off-means",
        does: () => view.remember({ states: view.memory.states.filter((held) => carriedKey(held) !== key) }),
      }),
    ),
    layout(
      "links",
      link(
        `/app/matter/${encodeURIComponent(is.determination)}`,
        withIcon("next", said("screen.start-action.statement-matter")),
      ),
      why !== "no_case" || project === null
        ? null
        : link(
            `/app/case/${encodeURIComponent(project)}`,
            withIcon("next", said("screen.start-action.statement-case")),
          ),
    ),
  );
}

/** What it would be refused for, every one, or that nothing found would stop it. */
export function judged(view: StartView): View {
  const reading = maybe(view.readings.judged);
  return section(
    "screen.start-action.judged",
    reading === undefined
      ? note(said("screen.start-action.judged-later"))
      : state(reading, ({ given, more }) => {
          const { refusedFor, discloses: all, openWithOffice } = given;
          const listed = more.open;
          const names = valueOf(listed)?.items ?? [];
          return layout(
            "stack",
            refusedFor.length === 0
              ? note(said(asNow(reading, "screen.start-action.judged-nothing")))
              : together(
                  said("screen.start-action.judged-refused"),
                  ...refusedFor.map((one) => {
                    const of = statementOf(one);
                    return of === null ? refused(view, one) : statementRefused(view, more, one, of);
                  }),
                ),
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
                            beneath: one === undefined ? null : kindSaid(one),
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
        ? small(said("screen.start-action.dates-later"))
        : state(asked(readings.judged), ({ given: { dates, refusedFor } }) => {
            if (dates.length === 0)
              return small(
                said(
                  refusedFor.some(({ code }) => code === "kind_unknown")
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
              layout("sheet", ...dates.map((one) => row({ key: one.proposed, words: proposedSaid(view, one) }))),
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
