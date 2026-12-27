// Start an action, once it is started: how careful to be with it, the laws it goes under and the dates it is due with, each
// an act of its own on the action that now stands; and the ways on.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  field,
  form,
  layout,
  link,
  row,
  said,
  screenAddress,
  section,
  state,
  strong,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { datesStanding, proposals, statingDate } from "./dating.ts";
import { type Answer, OPS } from "./ops.ts";
import { AT, asked, courtBefore, isUnread, line, maybe, note, small, valueOf, worded, wordsOf } from "./parts.ts";
import { actionNamed, addresseeSaid, isTier, kindSaid, TIERS, tiersSaid } from "./shown.ts";
import type { StartView } from "./start-seen.ts";

type Action = Answer<"readAction">["action"];

/** Stating how much harm a wrong filing of this action could do, with why. Nothing is chosen for the member, and that it
 *  can't be told is one of the choices, the last. */
// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
export function statingTier(
  { action, seen, tier }: Pick<Action, "action" | "seen" | "tier">,
  court: StartView["readings"]["court"],
): View {
  const before = courtBefore(court, OPS.changeWithReason.name);
  return form(
    field({
      name: "tier",
      label: "screen.action.tier",
      help: "screen.action.tier-help",
      takes: {
        one: TIERS.filter((value) => value !== tier.stated).map((value) => ({
          value,
          words: said(value === "undetermined" ? "screen.action.tier-untold" : codeWord("case-facts", value)),
          means: `screen.action.tier-${value.replaceAll("_", "-")}-means` as never,
        })),
      },
    }),
    before.note,
    act(OPS.changeWithReason, {
      key: "tier",
      label: tier.stated === "undetermined" ? "screen.action.tier-state" : "screen.action.tier-revise",
      args: ({ chosen, reason }) => {
        const chose = chosen("tier");
        return !isTier(chose)
          ? { missing: "screen.action.tier-needed" }
          : { action: String(action), seen, change: { set: "tier" as const, tier: chose }, reason: worded(reason) };
      },
      ...before.after,
    }),
  );
}

/** The laws that the kind is said to go under for this office, each put on the action by the member's own act; one that is
 *  there already is left out. One that can't be told to bind this office says why. */
// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
function laws(view: StartView, action: Action): View | null {
  const { kinds, court } = view.readings;
  const offered = valueOf(kinds)?.kinds.find(({ kind }) => kind === action.kind)?.laws ?? [];
  const left = offered.filter(({ level, citation }) =>
    action.laws.every((one) => one.level !== level || one.citation.words !== citation),
  );
  if (left.length === 0 && action.laws.length === 0 && !isUnread(kinds)) return null;
  const before = courtBefore(court, OPS.changeWithReason.name);
  return section(
    "screen.start-action.laws",
    layout(
      "stack",
      isUnread(kinds) ? small(said("screen.project.choices-unread")) : null,
      action.laws.length === 0
        ? null
        : layout(
            "sheet",
            ...action.laws.map((one) =>
              row({
                key: String(one.law),
                words: wordsOf(one.citation),
                beneath: said(codeWord("action", one.level)),
              }),
            ),
          ),
      left.length === 0
        ? null
        : form(
            field({
              name: "laws",
              label: "screen.start-action.laws-offered",
              takes: {
                any: left.map(({ name, citation, level, binds, untold }) => ({
                  value: citation,
                  words: line(
                    strong(called(name)),
                    called(citation),
                    said(codeWord("action", level)),
                    binds === null ? null : called(binds),
                    untold === null ? null : said(codeWord("action", untold)),
                  ),
                })),
              },
            }),
            before.note,
            act(OPS.changeWithReason, {
              key: "laws",
              label: "screen.start-action.laws-state",
              args: ({ ticked, reason }) => {
                const chosen = left.filter(({ citation }) => ticked("laws").includes(citation));
                return chosen.length === 0
                  ? { missing: "screen.start-action.laws-needed" }
                  : {
                      action: String(action.action),
                      seen: action.seen,
                      change: {
                        set: "laws" as const,
                        laws: [
                          ...action.laws.map(({ law }) => ({ law: String(law) })),
                          ...chosen.map(({ level, citation }) => ({ level, citation: worded(citation), norm: null })),
                        ],
                      },
                      reason: worded(reason),
                    };
              },
              ...before.after,
            }),
          ),
    ),
  );
}

export function started(view: StartView): View {
  const { readings, memory, remember } = view;
  const { court, proposed, clocks, zone } = readings;
  return state(asked(readings.started), ({ given: { action }, each }) => {
    const subject = String(action.action);
    const dates = valueOf(asked(clocks));
    return together(
      layout(
        "box",
        strong(said("screen.start-action.is-started")),
        actionNamed(action),
        small(line(kindSaid(action.kind), addresseeSaid(action.to, each[0]))),
        said("screen.start-action.nothing-sent"),
      ),
      section("screen.start-action.careful", layout("stack", tiersSaid(action.tier), statingTier(action, court))),
      laws(view, action),
      section(
        "screen.start-action.dates",
        layout(
          "stack",
          note(said("screen.start-action.dates-basis")),
          state(asked(clocks), ({ items }) => (items.length === 0 ? null : datesStanding(items))),
          dates?.next == null ? null : small(said("screen.start-action.dates-more")),
          state(asked(proposed), (told) =>
            proposals({ action: subject, dates: told.dates, laws: action.laws, needsLaw: false, court, zone }),
          ),
          statingDate({
            ...{ action: subject, laws: action.laws, court, zone, remember },
            ...{ basis: memory.basis, cites: memory.cites, looking: memory.looking, found: maybe(readings.held) },
          }),
        ),
      ),
      note(said("screen.start-action.templates")),
      layout(
        "acts",
        link(screenAddress(AT.startAndSend, { subject }), withIcon("next", said("screen.start-action.go-prepare")), {
          as: "primary",
        }),
        link(screenAddress(AT.action, { subject }), said("screen.start-action.go-action"), { as: "button" }),
      ),
    );
  });
}
