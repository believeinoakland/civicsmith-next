// How the case would name each member behind something in it: the level each chose, choosing one's own, and asking those
// who have chosen none. Whose something is, nobody but its member is told.

import { codeWord } from "@civicsmith/edge-words";
import type { CreditLevel } from "@civicsmith/slice-basis";
import type { CreditedFor } from "@civicsmith/slice-case-evidence";
import {
  act,
  type Choice,
  field,
  fold,
  form,
  layout,
  moment,
  type Phrase,
  row,
  said,
  section,
  state,
  tag,
  thing,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { type CaseView, type Draft, documentHere, draftOf, isOpenTo, projectOf } from "./case-seen.ts";
import { type Answer, OPS, type Taken } from "./ops.ts";
import { asked, courtOver, formDone, formOf, isOwner, line, missing, sentences, small, told } from "./parts.ts";
import { groundOf, removing } from "./removing.ts";

type Credit = Answer<"credits">["credits"]["items"][number];
type On = Taken<"chooseCredit">["on"];

const LEVELS = ["team", "project", "cover", "name"] as const satisfies readonly CreditLevel[];
const MEANS = {
  team: "screen.case.credit-team-means",
  project: "screen.case.credit-project-means",
  cover: "screen.case.credit-cover-means",
  name: "screen.case.credit-name-means",
} as const;
/** What the first two mean of something that is no evidence, such as publishing the case. */
const PLAIN = { ...MEANS, team: "screen.case.credit-team-plain", project: "screen.case.credit-project-plain" } as const;
/** The levels as they are offered to the member themselves. */
const YOURS = {
  team: codeWord("basis", "team"),
  project: codeWord("basis", "project"),
  cover: "screen.case.credit-by-cover",
  name: "screen.case.credit-by-name",
} as const;

/** What a member would be named for. */
export function contribution(view: CaseView, what: CreditedFor): View {
  if (typeof what === "string") return said(codeWord("case-evidence", what));
  if ("attested" in what) return sentences(said("screen.case.credit-word-for"), documentHere(view, what.attested));
  const name = said("screen.find.kind-observation");
  return thing({ kind: "observation", id: what.observation, name, card: [name] });
}

/** How a member is named by the level they chose, with the very name for themselves. */
const levelSaid = (level: CreditLevel, name: string | null): View =>
  line(said(codeWord("basis", level)), name === null ? null : written(name));

/** The four levels as the member chooses among them, each with what it would print of them; a cover only where they have
 *  one. Their cover and their handle are shown before they choose, as they would be published. */
// canon:31kwke — Attribution level
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function levelField(
  { me }: Pick<CaseView, "me">,
  name: string,
  given: { readonly label: Phrase; readonly help: Phrase; readonly evidence: boolean },
): View {
  const cover = me?.cover ?? null;
  const shown = { team: null, project: null, cover, name: me?.member ?? null };
  return field({
    name,
    label: given.label,
    // canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
    help: [given.help, cover === null ? "screen.case.credit-no-cover" : "screen.letter.cover-compared"],
    takes: {
      one: LEVELS.filter((level) => level !== "cover" || cover !== null).map(
        (level): Choice => ({
          value: level,
          words: line(said(YOURS[level]), shown[level] === null ? null : written(shown[level])),
          means: (given.evidence ? MEANS : PLAIN)[level],
        }),
      ),
    },
    choices: "plain",
  });
}
export const levelIn = (chosen: string | null): CreditLevel | null => LEVELS.find((one) => one === chosen) ?? null;

/** A member's own choice of how they are named; no name is typed. */
// canon:9xr2xx — Choose how I am named for my observation in a case
export function choosing(view: CaseView, on: On, key: string, what: CreditedFor): View {
  const name = formOf(view, `credit-${key}`);
  return form(
    levelField(view, name, {
      label: "screen.case.credit-how",
      help: "screen.case.credit-how-help",
      evidence: typeof what !== "string",
    }),
    layout(
      "acts",
      act(OPS.chooseCredit, {
        key,
        warns: ["screen.case.credit-permanent"],
        args: ({ chosen, reason }) => {
          const level = levelIn(chosen(name));
          return level === null ? missing("screen.case.credit-needed") : { on, credit: { level }, reason };
        },
        ...told(view, OPS.chooseCredit),
        then: () => view.remember(formDone(view, `credit-${key}`)),
      }),
    ),
  );
}

/** Removing for good why a member chose as they did, with the name kept beside it. */
export const forgetting = (view: CaseView, on: On, key: string): View =>
  removing(view, `credit-${key}`, {
    says: "screen.case.credit-remove-says",
    act: act(OPS.expungeMyCredit, {
      key,
      reason: "asked",
      args: (given) => {
        const why = groundOf(view, given);
        return "missing" in why ? why : { on, ...why, reason: given.reason };
      },
      then: () => view.remember({ removing: null, ground: null }),
    }),
  });

/** How something is named now, and what of it is still open; `isAskedOfYou`, where the reader is its own member and may
 *  choose, that a level kept from the last edition is to be chosen again. */
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
export const standsNow = (
  { for: what, chosen, asked: when }: Omit<Credit, "mine" | "last">,
  isAskedOfYou = false,
): View =>
  line(
    chosen !== null
      ? levelSaid(chosen.level, chosen.name)
      : said(what === "everything_else" ? "screen.case.credit-to-team" : "screen.case.credit-none"),
    chosen === null
      ? null
      : chosen.kept === null
        ? moment(chosen.at)
        : said({
            // How whoever publishes is named isn't asked again.
            key: isAskedOfYou && typeof what !== "string" ? "screen.case.credit-kept-yours" : "screen.case.credit-kept",
            values: { edition: chosen.kept },
          }),
    when === null ? null : sentences(said("screen.case.credit-asked-on"), moment(when)),
  );

const keyOf = (what: CreditedFor): string =>
  typeof what === "string" ? what : "attested" in what ? what.attested : what.observation;

function creditRow(view: CaseView, draft: Draft, one: Credit): View {
  const key = keyOf(one.for);
  // Whoever publishes is an owner, and each owner says how they would be named if it is they.
  const isMine = one.for === "publishing" ? isOwner(view) : one.mine;
  const on = {
    ...{ project: projectOf(view.address), draft: draftOf(view.address) ?? "", for: one.for },
  } as unknown as On;
  return row({
    key: `credit-${key}`,
    mark: withIcon("subject"),
    words: contribution(view, one.for),
    beneath: line(
      isMine ? tag("screen.case.credit-yours", { as: "strong" }) : null,
      standsNow(one, isMine && isOpenTo(view, draft)),
    ),
    says:
      isMine && isOpenTo(view, draft)
        ? layout(
            "stack",
            one.last === null || one.chosen !== null
              ? null
              : small(sentences(said("screen.case.credit-last"), said(codeWord("basis", one.last)))),
            fold(`credit-choose-${key}`, "screen.case.credit-choose", choosing(view, on, key, one.for)),
            one.chosen === null ? null : forgetting(view, on, key),
          )
        : null,
  });
}

/** Asking those who have chosen nothing for this edition; what the act tells one outside the project stands on it. */
function asking(view: CaseView): View {
  const { askedFor } = view.memory;
  return layout(
    "stack",
    courtOver(view, OPS.askForCredits),
    layout(
      "acts",
      act(OPS.askForCredits, {
        reason: "none",
        args: () => ({ project: projectOf(view.address), draft: draftOf(view.address) ?? "" }),
        ...told(view, OPS.askForCredits),
        then: ({ written: answer }) => view.remember({ askedFor: answer }),
      }),
    ),
    askedFor === null
      ? null
      : small(
          sentences(
            said({ key: "screen.case.credit-asked-for", values: { count: askedFor.asked } }),
            askedFor.withheld ? said("screen.case.credit-asked-withheld") : null,
          ),
        ),
  );
}

// canon:1xppq4 — Case
export function credits(view: CaseView, draft: Draft): View {
  const isOpen = isOpenTo(view, draft);
  return section(
    "screen.case.credits",
    layout(
      "stack",
      layout("note", said("screen.case.credits-say")),
      isOpen ? courtOver(view, OPS.chooseCredit) : null,
      state(asked(view.readings.credits), ({ credits: { items, next }, withheld }) => [
        items.length === 0 ? null : layout("sheet", ...items.map((one) => creditRow(view, draft, one))),
        withheld ? small(said("screen.case.credits-withheld")) : null,
        next === null ? null : small(said("screen.case.credits-more")),
      ]),
      isOpen && isOwner(view) ? asking(view) : null,
    ),
    { means: "screen.case.credits-means" },
  );
}
