// Action: what is proposed for it and not decided on, each shown whole and labeled by who proposed it, to be taken up or set
// aside; and asking for a look at something, which the assistant can be given.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  field,
  fold,
  form,
  identifier,
  layout,
  list,
  machineWork,
  type Phrase,
  paragraph,
  said,
  section,
  strong,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { entriesOf, entryInLine, questionNamed } from "./action-letters.ts";
import { asksForRecords } from "./action-recording.ts";
import { type Action, type ActionView, mayHere, PROPOSALS_ASKED, type Proposal } from "./action-seen.ts";
import { takingChanged } from "./action-taking.ts";
import { dayTold, startSaid } from "./due.ts";
import { OPS } from "./ops.ts";
import {
  byAndWhen,
  courtBefore,
  courtBeforeAny,
  isUnread,
  line,
  maybe,
  small,
  space,
  subjectNamed,
  valueOf,
  worded,
  wordsOf,
} from "./parts.ts";
import { removingOne } from "./removing.ts";
import { tierSaid } from "./shown.ts";

type Proposes = Proposal["proposal"]["propose"];
type Of<P extends Proposes> = Extract<Proposal["proposal"], { readonly propose: P }>;

const ofLaw = (action: Action, one: Of<"laws">["laws"][number]): View => {
  if (!("law" in one)) return line(called(one.citation), said(codeWord("action", one.level)));
  const stays = action.laws.find(({ law }) => String(law) === one.law);
  return together(
    stays === undefined ? said("screen.action.law-gone") : wordsOf(stays.citation),
    space,
    said("screen.action.law-stays"),
  );
};
const TELLS = {
  window: "screen.due-date.by-window",
  commitment: "screen.due-date.by-commitment",
  report: "screen.due-date.by-report",
  contract: "screen.due-date.by-contract",
  law: "screen.due-date.by-law",
} as const;
/** Why a proposed date would be due, and the day it states or is counted from. */
function basisSaid(basis: Of<"clock">["basis"]): View {
  if (basis.basis === "dependency")
    return together(said("screen.due-date.by-dependency"), called(": "), written(basis.why));
  if (basis.basis === "other_side")
    return together(said(codeWord("action-dates", "other_side")), called(": "), dayTold(basis.date as never));
  if (basis.basis === "window") return together(said(TELLS.window), called(": "), dayTold(basis.date as never));
  if (basis.basis === "commitment")
    return together(
      said(TELLS["statedBy" in basis ? basis.statedBy : "commitment"]),
      called(": "),
      dayTold(basis.date as never),
    );
  const from = "at" in basis.anchor ? dayTold(basis.anchor.at as never) : said("screen.due-date.from-event");
  return "rule" in basis
    ? together(
        said("screen.action.by-rule"),
        space,
        startSaid(basis.rule),
        called(". "),
        said("screen.action.counted-from"),
        space,
        from,
      )
    : together(said(TELLS.law), called(": "), from);
}

/** All that a proposal would put on the action, so that nobody takes up what they haven't read. */
function whole(view: ActionView, action: Action, given: Proposal["proposal"]): View {
  const labels = maybe(valueOf(view.readings.proposals)?.more.labels);
  switch (given.propose) {
    case "laws":
      return together(
        list(given.laws.map((one) => ofLaw(action, one))),
        ...action.laws
          .filter(({ law }) => !given.laws.some((one) => "law" in one && one.law === String(law)))
          .map(({ citation }) => paragraph(wordsOf(citation), space, said("screen.action.law-goes"))),
        written(given.why),
      );
    case "tier":
      return together(tierSaid(given.tier), written(given.why));
    case "seeks":
      return together(
        list(
          given.seeks.map(({ progression, of, stage }) =>
            together(
              called(`${progression.replaceAll("_", " ")}, ${stage.replaceAll("_", " ")}: `),
              subjectNamed(labels, of),
            ),
          ),
        ),
        written(given.why),
      );
    case "clock": {
      const law = action.laws.find((one) => String(one.law) === given.law);
      return together(
        paragraph(written(given.says)),
        small(said("screen.action.due-from"), space, said(codeWord("action-dates", given.owedBy))),
        paragraph(basisSaid(given.basis)),
        law === undefined ? null : small(wordsOf(law.citation)),
      );
    }
    case "layout": {
      const entry = entriesOf(view).find((one) => String(one.entry) === given.entry);
      return together(
        small(entry === undefined ? said("screen.action.earlier-letter") : entryInLine(entry)),
        list(
          given.claims.map(({ claim, bearing, note }) =>
            together(
              questionNamed(view, claim),
              called(": "),
              said(codeWord("action-keeping", bearing)),
              note === null ? null : together(space, written(note)),
            ),
          ),
        ),
      );
    }
  }
}

/** One proposal, with taking it up as it stands or with changes, and setting it aside. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function proposal(view: ActionView, action: Action, one: Proposal): View {
  const { proposal: given, id, by, machine, at } = one;
  const key = String(id);
  const { court } = view.readings;
  const taking = courtBefore(court, OPS.acceptForAction.name);
  const needsReason = given.propose === "laws" || given.propose === "tier";
  const body = together(
    strong(said(codeWord("action-dates", given.propose))),
    whole(view, action, given),
    small(said("screen.action.proposal-not-yet")),
    !mayHere(view, action)
      ? null
      : form(
          courtBeforeAny(court, OPS.acceptForAction.name, OPS.setActionProposalAside.name),
          layout(
            "acts",
            act(OPS.acceptForAction, {
              key,
              reason: needsReason ? "asked" : "none",
              args: ({ reason }) => ({
                ...{ proposal: key, taken: { uptake: "as_proposed" as const }, seen: action.seen },
                reason: needsReason ? worded(reason) : null,
              }),
              ...taking.after,
            }),
          ),
          fold(`changed-${key}`, "screen.action.taking", takingChanged(view, action, one, needsReason)),
          fold(
            `aside-${key}`,
            "screen.action.set-aside",
            form(
              field({
                name: `aside-${key}`,
                label: "screen.action.set-aside-why",
                help: "screen.action.blank-none",
                takes: "lines",
                most: 2_000,
                ownWords: true,
              }),
              act(OPS.setActionProposalAside, {
                key,
                reason: "none",
                args: ({ typed }) => ({ proposal: key, reason: typed(`aside-${key}`).trim() || null }),
                ...courtBefore(court, OPS.setActionProposalAside.name).after,
              }),
            ),
          ),
          removingOne(view, `proposal-${key}`, { proposal: key }),
        ),
  );
  const who = byAndWhen({ by: machine ? null : String(by), at });
  return machine
    ? machineWork(line(said("screen.action.proposed-machine"), who), body)
    : layout("box", small(line(said("screen.action.proposed-member"), who)), body);
}

const proposalsOf = ({ readings }: ActionView, action: Action): readonly Proposal[] =>
  (valueOf(readings.proposals)?.given ?? []).filter(({ proposal: given }) => given.action === String(action.action));
/** The proposals of some kinds, beside the part of the page they would change. */
export function proposed(view: ActionView, action: Action, ...kinds: readonly Proposes[]): View | null {
  const all = proposalsOf(view, action).filter(({ proposal: given }) => kinds.includes(given.propose));
  return all.length === 0 ? null : layout("stack", ...all.map((one) => layout("stack", proposal(view, action, one))));
}
/** That the proposals couldn't be read, or that there may be more than were. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export const proposalsUntold = ({ readings }: ActionView): View | null =>
  isUnread(readings.proposals)
    ? small(said("screen.action.proposals-unread"))
    : (valueOf(readings.proposals)?.given.length ?? 0) >= PROPOSALS_ASKED
      ? small(said("screen.action.proposals-more"))
      : null;

/** What can be looked at, and what asking for it says. */
const ABOUT = {
  laws: "screen.action.look-laws",
  tier: "screen.action.look-tier",
  clock: "screen.action.look-clock",
  seeks: "screen.action.look-seeks",
  layout: "screen.action.look-layout",
} as const satisfies Readonly<Record<Proposes, Phrase>>;
/** Asking for a look at the action, which goes to the members' work, where one can hand it to the assistant. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:3f1ekm — Every journey and screen is designed both ways, with and without the assistant
export function askingForALook(view: ActionView, action: Action): View | null {
  if (!mayHere(view, action) || !view.offers(OPS.askAboutAction)) return null;
  const before = courtBefore(view.readings.court, OPS.askAboutAction.name);
  const about = (["laws", "tier", "clock", "seeks", "layout"] as const).filter(
    (one) =>
      (one !== "seeks" || asksForRecords(view, action) === true) &&
      (one !== "layout" ||
        (String(action.kind) === "request_for_comment" &&
          entriesOf(view).some(({ is, stands }) => stands && is === "received"))),
  );
  const { memory, remember } = view;
  const isAsked = memory.open?.startsWith("look-asked:") === true;
  return section(
    "screen.action.look",
    form(
      small(said("screen.action.look-says")),
      field({
        name: "look-about",
        label: "screen.action.look-about",
        takes: { one: about.map((value) => ({ value, words: said(ABOUT[value]) })) },
        choices: "plain",
      }),
      before.note,
      act(OPS.askAboutAction, {
        args: ({ chosen }) => {
          const chose = about.find((one) => one === chosen("look-about"));
          return chose === undefined
            ? { missing: "screen.action.look-needed" }
            : { action: String(action.action), about: chose };
        },
        ...before.after,
        then: ({ written: { request } }) => remember({ open: `look-asked:${request}` }),
      }),
      isAsked
        ? small(said("screen.action.look-asked"), space, identifier(memory.open?.slice("look-asked:".length) ?? ""))
        : null,
    ),
  );
}
