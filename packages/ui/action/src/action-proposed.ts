// Action: what is proposed for it and not decided on, each shown whole and labeled by who proposed it, to be taken up or set
// aside; what was set aside, apart, to be taken up still; and asking for a look at something, which the assistant can be given.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  askedHere,
  called,
  explained,
  field,
  fold,
  form,
  layout,
  list,
  machineWork,
  origin,
  type Phrase,
  paragraph,
  said,
  section,
  setAside,
  strong,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { entriesOf, entryInLine, questionNamed } from "./action-letters.ts";
import { asksForRecords } from "./action-recording.ts";
import { type Action, type ActionView, asideOf, mayHere, PROPOSALS_ASKED, type Proposal } from "./action-seen.ts";
import { soughtSaid, takingChanged } from "./action-taking.ts";
import { dayTold, startSaid } from "./due.ts";
import { OPS } from "./ops.ts";
import {
  byAndWhen,
  courtBefore,
  courtBeforeAny,
  isUnread,
  line,
  small,
  space,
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
    return together(said("screen.due-date.by-dependency"), called(": "), explained(basis.why));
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
  switch (given.propose) {
    case "laws":
      return together(
        list(given.laws.map((one) => ofLaw(action, one))),
        ...action.laws
          .filter(({ law }) => !given.laws.some((one) => "law" in one && one.law === String(law)))
          .map(({ citation }) => paragraph(wordsOf(citation), space, said("screen.action.law-goes"))),
        explained(given.why),
      );
    case "tier":
      return together(tierSaid(given.tier), explained(given.why));
    case "seeks":
      return together(list(given.seeks.map((one) => soughtSaid(view, one))), explained(given.why));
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

/** Removing for good what was proposed and why it was set aside, where the reader is told any word of either. */
// canon:2fvj3r — Expunging
function removingWords(view: ActionView, { id, proposal: given, aside }: Proposal): View | null {
  const said = [
    aside?.reason,
    ...("why" in given ? [given.why] : []),
    ...(given.propose === "clock" ? [given.says] : []),
    ...(given.propose === "laws" ? given.laws.map((one) => ("citation" in one ? one.citation : null)) : []),
    ...(given.propose === "layout" ? given.claims.map(({ note }) => note) : []),
  ];
  const key = String(id);
  return said.some((words) => (words ?? "") !== "") ? removingOne(view, `proposal-${key}`, { proposal: key }) : null;
}

/** Taking a proposal up, as it stands or with changes, and removing its words for good, set aside or not; and, of one that
 *  is open, setting it aside. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function deciding(view: ActionView, action: Action, one: Proposal): View | null {
  const { proposal: given, id, aside } = one;
  const key = String(id);
  const { court } = view.readings;
  if (!mayHere(view, action)) return null;
  const needsReason = given.propose === "laws" || given.propose === "tier";
  return form(
    aside === undefined
      ? courtBeforeAny(court, OPS.acceptForAction.name, OPS.setActionProposalAside.name)
      : courtBefore(court, OPS.acceptForAction.name).note,
    layout(
      "acts",
      act(OPS.acceptForAction, {
        key,
        reason: needsReason ? "asked" : "none",
        args: ({ reason }) => ({
          ...{ proposal: key, taken: { uptake: "as_proposed" as const }, seen: action.seen },
          reason: needsReason ? worded(reason) : null,
        }),
        ...courtBefore(court, OPS.acceptForAction.name).after,
      }),
    ),
    fold(`changed-${key}`, "screen.action.taking", takingChanged(view, action, one, needsReason)),
    aside !== undefined
      ? null
      : fold(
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
    removingWords(view, one),
  );
}

/** One proposal that waits for a member, whole. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function proposal(view: ActionView, action: Action, one: Proposal): View {
  const { proposal: given, by, machine, at } = one;
  const body = together(
    strong(said(codeWord("action-dates", given.propose))),
    whole(view, action, given),
    small(said("screen.action.proposal-not-yet")),
    deciding(view, action, one),
  );
  const who = byAndWhen({ by: machine ? null : String(by), at });
  return machine
    ? machineWork(line(said("screen.action.proposed-machine"), who), body)
    : layout("box", small(line(said("screen.action.proposed-member"), who)), body);
}

type Read = NonNullable<ReturnType<typeof asideOf>>;
const isCut = (read: Read | undefined): boolean => (valueOf(read)?.given.length ?? 0) >= PROPOSALS_ASKED;
/** The proposals of an action that were read, of some kinds. */
const ofKinds = (read: Read | undefined, { action }: Action, kinds: readonly Proposes[]): readonly Proposal[] =>
  (valueOf(read)?.given ?? []).filter(
    ({ proposal: given }) => given.action === String(action) && kinds.includes(given.propose),
  );
/** Those that members set aside, apart, each still to be taken up, whose words can go for good even once it was. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function setAsideHere(view: ActionView, action: Action, kinds: readonly Proposes[]): View | null {
  const read = asideOf(view);
  const all = ofKinds(read, action, kinds);
  if (all.length === 0) return null;
  return setAside(
    kinds.join("-"),
    all.map((one) => {
      const { id, proposal: given, machine, by, at, aside, taken } = one;
      const key = String(id);
      return {
        key,
        ...(machine && { mark: origin({ by: "machine" }) }),
        words: strong(said(codeWord("action-dates", given.propose))),
        by: aside === undefined ? null : { who: called(String(aside.by)), at: aside.at },
        reason: aside?.reason ?? null,
        says: together(
          whole(view, action, given),
          small(
            line(
              said(machine ? "screen.action.proposed-machine" : "screen.action.proposed-member"),
              byAndWhen({ by: machine ? null : String(by), at }),
            ),
          ),
          taken === undefined || !mayHere(view, action) ? null : removingWords(view, one),
        ),
        ...(taken !== undefined && { taken: { by: called(String(taken.by)), at: taken.at } }),
        act: deciding(view, action, one),
      };
    }),
    { rest: isCut(read) ? small(said("screen.shell.aside-more")) : null },
  );
}

/** The proposals of some kinds, beside the part of the page they would change, and at their foot those set aside. */
export function proposed(view: ActionView, action: Action, ...kinds: readonly Proposes[]): View | null {
  const all = ofKinds(view.readings.proposals, action, kinds);
  const aside = setAsideHere(view, action, kinds);
  return all.length === 0 && aside === null
    ? null
    : layout("stack", ...all.map((one) => layout("stack", proposal(view, action, one))), aside);
}
/** That the proposals couldn't be read, or those set aside, or that there may be more than were. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function proposalsUntold(view: ActionView): View | null {
  const { proposals } = view.readings;
  const aside = asideOf(view);
  return together(
    isUnread(proposals)
      ? small(said("screen.action.proposals-unread"))
      : isCut(proposals)
        ? small(said("screen.action.proposals-more"))
        : null,
    isUnread(aside)
      ? small(said("screen.action.aside-unread"))
      : isCut(aside)
        ? small(said("screen.action.aside-more"))
        : null,
  );
}

/** What can be looked at, and what asking for it says. */
const ABOUT = {
  laws: "screen.action.look-laws",
  tier: "screen.action.look-tier",
  clock: "screen.action.look-clock",
  seeks: "screen.action.look-seeks",
  layout: "screen.action.look-layout",
} as const satisfies Readonly<Record<Proposes, Phrase>>;
const mayAskForALook = (view: ActionView, action: Action): boolean =>
  mayHere(view, action) && view.offers(OPS.askAboutAction);
/** Asking for a look at the action, which goes to the members' work, where one can hand it to the assistant; and what was
 *  asked so and isn't done. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:3f1ekm — Every journey and screen is designed both ways, with and without the assistant
export function askingForALook(view: ActionView, action: Action): View | null {
  if (!mayAskForALook(view, action)) return null;
  const before = courtBefore(view.readings.court, OPS.askAboutAction.name);
  const about = (["laws", "tier", "clock", "seeks", "layout"] as const).filter(
    (one) =>
      (one !== "seeks" || asksForRecords(view, action) === true) &&
      (one !== "layout" ||
        (String(action.kind) === "request_for_comment" &&
          entriesOf(view).some(({ is, stands }) => stands && is === "received"))),
  );
  return section(
    "screen.action.look",
    together(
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
        }),
      ),
      askedHere(view, ["action"]),
    ),
  );
}
/** What else was asked about the action or a letter of it, and, where no look can be asked for here, those asked for. */
export function askedBesides(view: ActionView, action: Action): View | null {
  const besides = askedHere(view, { but: mayAskForALook(view, action) ? ["action"] : [] });
  return besides === null ? null : section("screen.shell.asked-besides", besides);
}
