// An action as these screens show it, wherever one stands: what it is called and of what kind, whom it speaks to, how much
// harm a wrong filing could do, whose move it is, and its next date as a sentence.

import { codeWord } from "@civicsmith/edge-words";
import type { Addressee, KindShown, TierShown } from "@civicsmith/slice-action";
import type { ClockShown } from "@civicsmith/slice-action-dates";
import {
  called,
  day,
  layout,
  type Reading,
  said,
  tag,
  thing,
  together,
  undetermined,
  type View,
} from "@civicsmith/ui-shell";
import { basisSaid, type DueTold, dueInLine, endedSaid } from "./due.ts";
import type { Answer } from "./ops.ts";
import {
  type InLanguage,
  type Labels,
  line,
  sentences,
  small,
  space,
  subjectNamed,
  valueOf,
  wentFrom,
  withheldSaid,
  wordsOf,
} from "./parts.ts";

export type Listed = Answer<"actions">["items"][number];
export type Tier = TierShown["governs"];
export const TIERS: readonly Tier[] = ["file_freely", "file_with_caution", "not_without_counsel", "undetermined"];

export const isTier = (given: string | null): given is Tier => (TIERS as readonly (string | null)[]).includes(given);

/** The kinds that are the product's own, by their words. */
// canon:d8jx0s — The product's own kinds of action are only records request, request for comment and other
const OWN = {
  records_request: "screen.action.kind-records-request",
  request_for_comment: "screen.action.kind-request-for-comment",
  other: "screen.action.kind-other",
} as const;
/** A kind by its name: what the team's places call it; where they call it nothing, or not the same, the product's own word
 *  for its own; and else its key, as words. */
export const kindSaid = ({ kind, label }: Pick<KindShown, "label"> & { readonly kind: string }): View => {
  const own = OWN[kind as keyof typeof OWN];
  return label !== null ? called(label) : own === undefined ? called(kind.replaceAll("_", " ")) : said(own);
};

/** A kind that something names by its key alone, by what the kinds asked for call it. */
export const kindAmong = (kinds: Reading<Answer<"actionKinds">> | undefined, kind: string): View =>
  kindSaid({ kind, label: valueOf(kinds)?.kinds.find((one) => String(one.kind) === kind)?.label ?? null });

/** An action by its name, which leads to its page. */
export const actionNamed = ({ action, name, kind, label }: Pick<Listed, "action" | "name" | "kind" | "label">): View =>
  thing({
    kind: "action",
    id: String(action),
    name: wordsOf(name),
    card: [wordsOf(name), kindSaid({ kind, label }), said("screen.action.card")],
  });

// ---- whom it speaks to ----

/** Everybody of the registry that an addressee names. */
export const subjectsOf = (to: Addressee): readonly string[] =>
  to.is === "office"
    ? [to.office, ...(to.heldBy === null ? [] : [to.heldBy])].map(String)
    : to.is === "press"
      ? [String(to.outlet)]
      : to.is === "organization" || to.is === "civic_team"
        ? [String(to.of)]
        : [];

/** Whom an action speaks to: a role in a body, never a person by themself; who holds the office stands beside it. */
// canon:01a54q — An action is addressed to a role, never to a private individual
// canon:dw24zk — The addressee comes from the record's register of offices, never from a typed name
export function addresseeSaid(to: Addressee, labels: Reading<Labels> | undefined): View {
  switch (to.is) {
    case "office":
      return subjectNamed(labels, String(to.office));
    case "press":
      return together(wordsOf(to.role), called(", "), subjectNamed(labels, String(to.outlet)));
    case "organization":
    case "civic_team":
      return together(wordsOf(to.role), called(", "), subjectNamed(labels, String(to.of)));
    case "audience":
      return wordsOf(to.described);
    case "undetermined":
      return undetermined(wordsOf(to.why));
  }
}
/** Who holds the office an action speaks to, where the record names somebody; and that something went by which it may have
 *  named another, whoever is named now. */
export const heldBySaid = (view: InLanguage, to: Addressee, labels: Reading<Labels> | undefined): View | null =>
  to.is !== "office"
    ? null
    : together(
        to.heldBy === null || labels?.is !== "read"
          ? null
          : small(said("screen.action.held-by"), space, subjectNamed(labels, String(to.heldBy))),
        wentFrom(view, to.holderRemoved),
      );

// ---- how much harm a wrong filing could do ----

/** A tier, written out. One that nobody has stated is said to be undetermined, with why, and never read as the first. */
// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
export const tierSaid = (tier: Tier, why: "nobody" | "profile" = "nobody"): View =>
  tier === "undetermined"
    ? undetermined(said(why === "nobody" ? "screen.action.tier-nobody" : "screen.action.tier-profile"))
    : said(codeWord("case-facts", tier));
/** What governs a filing, with what the profile and a member each say where they differ. */
export const tiersSaid = ({ ofKind, stated, governs }: TierShown): View =>
  layout(
    "stack",
    tierSaid(governs),
    ofKind === governs ? null : small(said("screen.action.tier-of-kind"), space, tierSaid(ofKind, "profile")),
    stated === governs ? null : small(said("screen.action.tier-of-action"), space, tierSaid(stated)),
  );

// ---- whose move it is, and by when ----

/** Whose move it is; or, once it has ended, how. */
export const moveSaid = ({ move, state, resolution }: Pick<Listed, "move" | "state" | "resolution">): View =>
  move === "nobody"
    ? tag(resolution === null ? codeWord("action", state) : codeWord("action", resolution), { as: "plain" })
    : tag(move === "ours" ? "screen.action.our-move" : "screen.action.their-move", {
        as: move === "ours" ? "strong" : "faint",
        means: codeWord("action", move),
      });

/** How a date stands, in a sentence: one that passed is told as a question the record leaves open, and never as a breach. */
// canon:4vgeqc — A missed date is shown as a question with its derivation until a determination shows that the norm was not followed
const PASSED = {
  them: "screen.action.passed-them",
  us: "screen.action.passed-us",
  undetermined: "screen.action.passed-nobody",
} as const;
const COMES = {
  them: "screen.action.comes-them",
  us: "screen.action.comes-us",
  undetermined: "screen.action.comes-nobody",
} as const;

/** The law a date is counted by. Of one that a rule gives it is the rule's own: the law of the action that a member put
 *  beside it sets no such day, and stands nowhere as what does. */
function lawOf({ law, due }: ClockShown): View | null {
  if (due === null || "statedBy" in due || due.basisKind !== "rule") return law === null ? null : wordsOf(law.citation);
  const cites = "trace" in due ? (due.trace as { readonly citation?: unknown }).citation : null;
  return typeof cites === "string" && cites.trim() !== "" ? called(cites) : null;
}

/** A date that passed with a reply recorded: when it was due, the day of the last reply where that can be told, and that
 *  the date is open. Whether the reply brought what was due is a member's word. */
// canon:4vgeqc — A missed date is shown as a question with its derivation until a determination shows that the norm was not followed
const repliedSaid = ({ owedBy }: ClockShown, { on }: NonNullable<ClockShown["replied"]>, when: View): View =>
  together(
    said(owedBy === "them" ? "screen.action.passed-them-replied" : "screen.action.passed-nobody-replied"),
    space,
    when,
    called(". "),
    on === null
      ? said("screen.action.replied-undated")
      : together(said("screen.action.replied-last"), space, day(on), called(".")),
    space,
    said("screen.action.date-open"),
  );

/** A dated entry as a sentence: what is due, by whom and when; how that stands; where the date comes from; that its
 *  day isn't in the words cited for it; and that something went of what it is counted from. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:9egx2d — The Action dashboard
// canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
export function clockSaid(view: InLanguage, clock: ClockShown): View {
  const { says, due, owedBy, stands, ended, metOn, removed, replied, withheld } = clock;
  const when = due === null ? withheldSaid() : dueInLine(due as DueTold);
  const law = lawOf(clock);
  const stated =
    replied !== null
      ? repliedSaid(clock, replied, when)
      : stands === "overdue" || stands === "possibly_overdue"
        ? together(said(stands === "overdue" ? PASSED[owedBy] : "screen.action.may-be-past"), space, when)
        : stands === "pending"
          ? together(said(COMES[owedBy]), space, when)
          : line(
              said(codeWord("action-dates", stands)),
              metOn === null ? null : day(metOn),
              stands === "undetermined" ? when : null,
            );
  return together(
    wordsOf(says),
    called(": "),
    stated,
    layout(
      "small",
      sentences(
        // A day that isn't in the words cited for it is told as nobody's.
        due === null || (clock.isDueUnfound === true && "statedBy" in due) ? null : basisSaid(due as DueTold),
        law,
        clock.lawSets || law === null ? null : said("screen.action.not-by-law"),
        endedSaid(ended),
        clock.isDueUnfound === true ? said("screen.action.day-not-found") : null,
        withheld ? withheldSaid() : null,
      ),
    ),
    wentFrom(view, removed),
  );
}
