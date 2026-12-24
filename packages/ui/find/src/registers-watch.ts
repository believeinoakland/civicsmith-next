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
  paragraph,
  row,
  said,
  section,
  state,
  strong,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { everyChosen, everyField, oftenAs } from "./keeping.ts";
import { type Answer, OPS } from "./ops.ts";
import { asText, line, orNull, sentences, space } from "./parts.ts";
import { type IdentifierIs, missing, projectOf, type RegistersView, registerIn } from "./registers-seen.ts";

type Followed = Answer<"follows">["items"][number];
type Alert = Answer<"alerts">["items"][number];
const NONE = "none";

const until = (end: { readonly day: string } | null): View | null =>
  end === null ? null : together(said("screen.registers.last-day"), space, day(end.day));
/** Why something is not being looked at now. */
const whyNot = (owner: string, why: readonly string[]): View =>
  sentences(
    ...why.map((code) => {
      const word =
        foreignCodeWord(owner as never, code) ??
        foreignCodeWord("@civicsmith/slice-operations" as never, code) ??
        foreignCodeWord("@civicsmith/slice-registers" as never, code);
      return word === null ? null : said(word);
    }),
  );

function followedRow(one: Followed): View | null {
  const { subject, running, last } = one;
  if (subject.of !== "register_query") return null;
  const id = asText(one.follow);
  const rows = last?.rows ?? null;
  const changes = rows !== null && "added" in rows ? rows.added + rows.changed + rows.removed : null;
  return row({
    key: id,
    mark: withIcon("clock"),
    words: strong(said(codeWord("following", subject.is)), space, identifier(subject.identifier)),
    beneath: line(
      called(URL.canParse(subject.address) ? new URL(subject.address).host : subject.address),
      oftenAs(one.settings.every),
      last === null
        ? said("screen.registers.not-read-yet")
        : together(said("screen.registers.read-on"), space, moment(asText(last.settled ?? last.began))),
      until(one.until),
    ),
    says: together(
      layout(
        "small",
        sentences(
          changes === null
            ? null
            : changes === 0
              ? said("screen.registers.no-change")
              : strong(said({ key: "screen.registers.changes", values: { count: changes } })),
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
      said(codeWord("registers", one.service)),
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
            ? said("screen.registers.no-change")
            : together(
                strong(said({ key: "screen.registers.entries-told", values: { count: told.entries } })),
                space,
                moment(asText(told.at)),
                called(". "),
                said("screen.registers.its-own-word"),
              ),
          running.runs ? null : whyNot("@civicsmith/slice-registers", running.why),
        ),
      ),
      stopped
        ? null
        : layout(
            "acts",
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
      state(readings.followed, ({ items }) =>
        items.length === 0
          ? layout("note", said("screen.registers.watch-none"))
          : layout("sheet", ...items.map(followedRow)),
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
  const { address, readings } = view;
  return section(
    "screen.registers.alerts",
    together(
      layout("small", said("screen.registers.alerts-says")),
      state(readings.alerts, ({ items }) => (items.length === 0 ? null : layout("sheet", ...items.map(alertRow)))),
      state(readings.services, (services) =>
        together(
          ...services.map(({ service, host, connected, most, full }) =>
            layout(
              "box",
              paragraph(strong(said(codeWord("registers", service))), called(" · "), identifier(host)),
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
