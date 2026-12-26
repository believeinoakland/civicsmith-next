// Watching a filer, a license or a docket by its number, and the outside services that tell of new entries.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  day,
  field,
  form,
  identifier,
  layout,
  list,
  moment,
  type Phrase,
  paragraph,
  row,
  said,
  section,
  state,
  strong,
  tag,
  together,
  undetermined,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { everyChosen, everyField, oftenAs } from "./keeping.ts";
import { type Answer, OPS } from "./ops.ts";
import { asText, line, orNull, sentences, space, turning } from "./parts.ts";
import { type IdentifierIs, missing, projectOf, type RegistersView, registerIn } from "./registers-seen.ts";

type Followed = Answer<"follows">["items"][number];
type Nothing = NonNullable<NonNullable<Followed["failing"]>["other"]>;
type Alert = Answer<"alerts">["items"][number];
const NONE = "none";

const until = (end: { readonly day: string } | null): View | null =>
  end === null ? null : together(said("screen.registers.last-day"), space, day(end.day));
/** Why something is not being looked at now. */
const whyNot = (owner: string, why: readonly string[]): View =>
  sentences(
    ...why.map((code) => {
      // A reason that a watched address can have too is said in the same words as there.
      const word =
        foreignCodeWord("@civicsmith/slice-operations" as never, code) ?? foreignCodeWord(owner as never, code);
      return word === null ? said("screen.watched.not-running") : said(word);
    }),
  );

/** Why the last reading brought nothing, and where its address led. */
const whyNothing = ({ why, leadsTo }: Nothing): View =>
  together(
    space,
    said(codeWord("following", why)),
    leadsTo === null ? null : together(space, said("screen.watched.moved-to"), space, identifier(leadsTo)),
  );
/** Whether the reason is the team's own doing, and says nothing of the source. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
const isOurs = ({ why }: Nothing): boolean => why === "held_by_our_pacing" || why === "stopped_here";

/** How many readings in a row brought nothing that can be read, and since when; those the team's own Civicsmith held
 *  back or broke off are counted apart, and beside each count stands why the latest of them did. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
function failingTold(failing: Followed["failing"]): View | null {
  if (failing === null || (failing.times === 0 && failing.heldBack === 0)) return null;
  const { times, since, heldBack } = failing;
  const from = together(space, moment(asText(since)), called("."));
  const held = together(space, said("screen.watched.failing-held-means"));
  const why = (ours: boolean): readonly View[] =>
    [failing, failing.other].flatMap((one) => (one !== null && isOurs(one) === ours ? [whyNothing(one)] : []));
  if (times === 0)
    return together(
      said({ key: "screen.watched.failing-held-alone", values: { count: heldBack } }),
      from,
      held,
      ...why(true),
    );
  return together(
    said({ key: "screen.watched.failing", values: { count: times } }),
    from,
    ...why(false),
    heldBack === 0
      ? null
      : together(space, said({ key: "screen.watched.failing-held", values: { count: heldBack } }), held),
    ...why(true),
  );
}

/** What the last reading found changed. That nothing did is said only where every row could be set against the one
 *  before. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
// canon:8ghvb1 — Undetermined is a first-class answer
function changesOf(last: Followed["last"]): View | null {
  if (last === null || last.rows === null) return null;
  if ("why" in last.rows) return undetermined(said(UNREAD[last.rows.why]));
  const { added, changed, removed, undetermined: unmatched } = last.rows;
  const changes = added + changed + removed;
  return sentences(
    changes > 0
      ? strong(said({ key: "screen.registers.changes", values: { count: changes } }))
      : unmatched === 0 && last.whole
        ? said("screen.registers.no-change-last")
        : null,
    unmatched === 0 ? null : said({ key: "screen.registers.rows-unmatched", values: { count: unmatched } }),
  );
}
type Unread = Extract<NonNullable<NonNullable<Followed["last"]>["rows"]>, { readonly why: unknown }>["why"];
const UNREAD: Readonly<Record<Unread, Phrase>> = {
  no_rows: "screen.registers.unread-no-rows",
  over_limit: "screen.registers.unread-over-limit",
  words_lacking: "screen.registers.unread-words-lacking",
  not_readable: "screen.registers.unread-not-readable",
  not_the_same_list: "screen.registers.unread-other-list",
};

// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
function followedRow(one: Followed): View | null {
  const { subject, running, last } = one;
  if (subject.of !== "register_query") return null;
  const id = asText(one.follow);
  const { lastReached, failing } = one;
  return row({
    key: id,
    mark: withIcon(running.runs ? "clock" : "hold"),
    words: strong(said(codeWord("following", subject.is)), space, identifier(subject.identifier)),
    beneath: line(
      called(URL.canParse(subject.address) ? new URL(subject.address).host : subject.address),
      oftenAs(one.settings.every),
      last === null
        ? said("screen.watched.never")
        : lastReached === null
          ? said("screen.watched.not-reached")
          : together(said("screen.watched.reached"), space, moment(asText(lastReached))),
      running.overdue
        ? tag("screen.watched.overdue", { as: "attention", means: "screen.watched.overdue-means" })
        : null,
      until(one.until),
    ),
    says: together(
      layout(
        "small",
        sentences(
          failingTold(failing),
          changesOf(last),
          running.runs ? null : whyNot("@civicsmith/slice-following", running.why),
          one.reliedOn ? said("screen.registers.relied-on") : null,
        ),
      ),
      one.reliedOn || (!running.runs && running.why.some((why) => why === "stopped" || why === "ended"))
        ? null
        : layout(
            "acts",
            act(OPS.stopFollow, {
              on: id,
              label: "screen.registers.stop-watching",
              reason: "none",
              args: () => ({ follow: id, reason: null }),
            }),
          ),
    ),
  });
}

function alertRow(one: Alert): View {
  const id = asText(one.alert);
  const { running, told } = one;
  const stopped = !running.runs && running.why.some((why) => why === "stopped" || why === "ended");
  return row({
    key: id,
    mark: withIcon("clock"),
    words: strong(said(codeWord("following", "docket")), space, identifier(one.identifier)),
    beneath: line(
      said(codeWord("register-imports", one.service)),
      one.asked === null
        ? said("screen.registers.not-read-yet")
        : together(said("screen.registers.asked-on"), space, moment(asText(one.asked))),
      until(one.until),
    ),
    says: together(
      layout(
        "small",
        sentences(
          told === null
            ? // Until the service has answered once, nothing is known of any change.
              one.asked === null
              ? null
              : said("screen.registers.no-change")
            : together(
                strong(said({ key: "screen.registers.entries-told", values: { count: told.entries } })),
                space,
                moment(asText(told.at)),
                called(". "),
                said("screen.registers.its-own-word"),
              ),
          running.runs ? null : whyNot("@civicsmith/slice-register-imports", running.why),
        ),
      ),
      stopped
        ? null
        : layout(
            "acts",
            !running.runs && running.why.some((why) => why === "member_gone")
              ? act(OPS.takeOverStanding, { on: id, args: () => ({ standing: id }) })
              : null,
            act(OPS.stopAlert, { on: id, label: "screen.registers.stop-watching", args: () => ({ alert: id }) }),
          ),
    ),
  });
}

/** What is watched by its number: always one the member named, never a search for a person. */
// canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
export function watched(view: RegistersView): View {
  const { address, memory, readings, remember } = view;
  const project = projectOf(address);
  return section(
    "screen.registers.watch",
    together(
      layout("small", said("screen.registers.watch-says")),
      memory.stood === "number" ? layout("note", said("screen.registers.stood-number")) : null,
      state(readings.followed, ({ items, next }) =>
        together(
          items.length === 0
            ? layout("note", said("screen.registers.watch-none"))
            : layout("sheet", ...items.map(followedRow)),
          turning("followed", memory.followedOn, next, (followedOn) => remember({ followedOn })),
        ),
      ),
      state(readings.all, ({ items }) => {
        const can = items.filter(({ asksOne }) => asksOne.length > 0);
        if (can.length === 0) return layout("note", said("screen.registers.none-by-number"));
        const register = registerIn(readings, memory.watching);
        return form(
          field({
            name: "watching",
            label: "screen.registers.in-which",
            takes: {
              one: [
                { value: NONE, words: said("screen.registers.choose-one") },
                ...can.map((one) => ({ value: asText(one.register), words: called(one.name) })),
              ],
            },
            choices: "menu",
            atOnce: {
              stands: memory.watching ?? NONE,
              choose: (value) => remember({ watching: value === NONE ? null : value }),
            },
          }),
          register === null
            ? null
            : together(
                field({
                  name: "watch-is",
                  label: "screen.registers.which-number",
                  takes: {
                    one: register.asksOne.map((is) => ({ value: is, words: said(codeWord("following", is)) })),
                  },
                  choices: "plain",
                }),
                field({
                  name: "watch-number",
                  label: "screen.registers.the-number",
                  help: "screen.registers.the-number-help",
                  takes: "line",
                }),
                everyField("watch-every"),
                field({
                  name: "watch-until",
                  label: "screen.registers.watch-until",
                  help: "screen.registers.watch-until-help",
                  takes: "day",
                }),
                layout(
                  "acts",
                  act(OPS.followSubject, {
                    label: "screen.registers.watch-it",
                    tone: "primary",
                    reason: "none",
                    args: (given) => {
                      const is = register.asksOne.find((one) => one === given.chosen("watch-is"));
                      const value = orNull(given.typed("watch-number"));
                      const every = everyChosen(given, "watch-every");
                      if (is === undefined) return missing("screen.registers.which-number-needed");
                      if (value === null) return missing("screen.registers.the-number-needed");
                      if (every === null) return missing("screen.find-in.keep-every-needed");
                      return {
                        // The register itself says at which address it answers for that number, before this is sent.
                        subject: numbered(register.address, is, value),
                        settings: {
                          every,
                          page: "as_served" as const,
                          access: register.access,
                          archiveSave: "team_setting" as const,
                        },
                        project,
                        until: orNull(given.typed("watch-until")),
                      };
                    },
                    first: async (args, _given, send) => ({
                      ...args,
                      subject: await send(OPS.identifierSubject, {
                        register: asText(register.register),
                        ...asNumbered(args.subject),
                      }),
                    }),
                    then: ({ written: { stood } }) => remember({ stood: stood ? "number" : null }),
                  }),
                ),
              ),
        );
      }),
      layout("small", said("screen.registers.told-once")),
    ),
  );
}
const numbered = (address: string, is: IdentifierIs, value: string) => ({
  of: "register_query" as const,
  address,
  identifier: value,
  is,
  entity: null,
});
const asNumbered = (subject: object): { readonly is: IdentifierIs; readonly value: string } => {
  const { is, identifier: value } = subject as ReturnType<typeof numbered>;
  return { is, value };
};

/** The outside services that tell of new entries on a docket, each on the team's own free key. */
export function outsideAlerts(view: RegistersView): View {
  const { address, memory, readings, remember } = view;
  return section(
    "screen.registers.alerts",
    together(
      layout("small", said("screen.registers.alerts-says")),
      memory.stood === "docket" ? layout("note", said("screen.registers.stood-docket")) : null,
      state(readings.alerts, ({ items, next }) =>
        together(
          items.length === 0 ? null : layout("sheet", ...items.map(alertRow)),
          turning("alerts", memory.alertsOn, next, (alertsOn) => remember({ alertsOn })),
        ),
      ),
      state(readings.services, (services) =>
        together(
          ...services.map(({ service, host, connected, most, full }) =>
            layout(
              "box",
              paragraph(strong(said(codeWord("register-imports", service))), called(" · "), identifier(host)),
              connected === null
                ? form(
                    layout("small", said("screen.registers.connect-says")),
                    field({
                      name: `key-${service}`,
                      label: "screen.registers.service-key",
                      help: "screen.registers.service-key-help",
                      takes: "password",
                      autocomplete: "off",
                    }),
                    layout(
                      "acts",
                      act(OPS.connectAlerts, {
                        key: service,
                        label: "screen.registers.connect",
                        args: ({ typed }) =>
                          typed(`key-${service}`) === ""
                            ? missing("screen.registers.service-key-needed")
                            : { service, key: typed(`key-${service}`).trim() },
                      }),
                    ),
                  )
                : together(
                    paragraph(
                      said("screen.registers.connected"),
                      space,
                      called(asText(connected.by)),
                      called(", "),
                      moment(asText(connected.at)),
                      called(". "),
                      said({ key: "screen.registers.serves", values: { count: most } }),
                    ),
                    full
                      ? layout("note", said("screen.registers.alerts-full"))
                      : form(
                          field({
                            name: `docket-${service}`,
                            label: "screen.registers.docket",
                            help: "screen.registers.docket-help",
                            takes: "line",
                          }),
                          field({
                            name: `docket-until-${service}`,
                            label: "screen.registers.watch-until",
                            help: "screen.registers.watch-until-help",
                            takes: "day",
                          }),
                          layout(
                            "acts",
                            act(OPS.askForAlert, {
                              key: service,
                              label: "screen.registers.watch-docket",
                              args: ({ typed }) => {
                                const number = orNull(typed(`docket-${service}`));
                                return number === null
                                  ? missing("screen.registers.the-number-needed")
                                  : {
                                      service,
                                      identifier: number,
                                      project: projectOf(address),
                                      until: orNull(typed(`docket-until-${service}`)),
                                    };
                              },
                              then: ({ written: { stood } }) => remember({ stood: stood ? "docket" : null }),
                            }),
                          ),
                        ),
                    layout(
                      "acts",
                      act(OPS.disconnectAlerts, {
                        key: service,
                        label: "screen.registers.disconnect",
                        tone: "quiet",
                        args: () => ({ service }),
                      }),
                    ),
                  ),
            ),
          ),
        ),
      ),
      layout("small", said("screen.registers.county-courts")),
    ),
  );
}

/** What these registers are never used for. */
// canon:008bcy — There is never an unattended crawl of, or search for, a person
export const neverDone: View = section(
  "screen.registers.never",
  list([
    said("screen.registers.never-people"),
    said("screen.registers.never-contacts"),
    said("screen.registers.never-solicit"),
  ]),
);
