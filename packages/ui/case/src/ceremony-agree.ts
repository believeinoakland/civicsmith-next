// The owners' agreement to a prepared case: where each owner stands, and what they object to as far as the reader is told;
// for an owner who didn't prepare it, agreeing or saying what they object to, once they have read it; and preparing the
// case themself in its place. That somebody may not see all of the case is told to nobody but an owner who sees all of it.

import type { CASE_PREPARATION_TEXT_MAX } from "@civicsmith/slice-case-evidence";
import {
  act,
  expunged,
  field,
  form,
  layout,
  moment,
  type Phrase,
  press,
  row,
  said,
  section,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { isDecided } from "./ceremony-against.ts";
import {
  type CeremonyView,
  isAnew,
  isMine,
  isStillOpen,
  type Prepared,
  preparedIn,
  signingIn,
  theirsIn,
  which,
  wholeIn,
} from "./ceremony-seen.ts";
import { OPS } from "./ops.ts";
import {
  asNow,
  courtOver,
  formDone,
  formOf,
  isOwner,
  line,
  member,
  missing,
  note,
  sentences,
  small,
  told,
  valueIn,
  way,
} from "./parts.ts";

/** The most characters of what an owner objects to. */
const OBJECTION_MAX: (typeof CASE_PREPARATION_TEXT_MAX)["reason"] = 2000;
type Stands = Prepared["owners"][number];
const STANDS: Readonly<Record<Stands["stands"], Phrase>> = {
  agreed: "screen.publish.owner-agreed",
  objects: "screen.publish.owner-objects",
  asked: "screen.publish.owner-asked",
};
const MINE: Readonly<Record<Stands["stands"], Phrase>> = {
  agreed: "screen.publish.agree-agreed",
  objects: "screen.publish.agree-objects",
  asked: "screen.publish.agree-asked",
};
const MARKS = { agreed: "accepted", objects: "flagged", asked: "clock" } as const;
/** Where the reader stands to the case, `null` where nothing is asked of them. */
const mineOf = (view: CeremonyView, { owners }: Prepared): Stands | null =>
  owners.find(({ owner }) => owner === view.me?.member) ?? null;
/** Whether every owner who is asked agrees; `false` where nobody is asked. */
export const isAgreed = ({ owners }: Prepared): boolean =>
  owners.length > 0 && owners.every(({ stands }) => stands === "agreed");
/** Whether the reader agrees already. */
export const agrees = (view: CeremonyView, prepared: Prepared): boolean => mineOf(view, prepared)?.stands === "agreed";

// ---- where each owner stands ----

/** Whether an owner may see all that the case rests on, as far as the reader is told: an owner who sees all of it
 *  themself, of another who hasn't agreed. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:8ghvb1 — Undetermined is a first-class answer
function sightSaid(view: CeremonyView, prepared: Prepared, { owner, stands, seesAll }: Stands): View | null {
  if (prepared.unseen || !isOwner(view) || !isStillOpen(prepared) || stands === "agreed") return null;
  if (seesAll === false) return note({ key: "screen.publish.owner-sees-part", values: { owner } });
  return seesAll === null ? small(said("screen.publish.owner-sight-untold")) : null;
}
/** What an owner objects to, in their words, for whoever is given them; removed since, that they were. */
function objected(view: CeremonyView, prepared: Prepared, { owner, stands }: Stands): View | null {
  if (stands !== "objects" || !isStillOpen(prepared)) return null;
  const found = wholeIn(view)?.objections?.find(({ by }) => by === owner);
  if (found !== undefined) return found.words === null ? expunged : written(found.words);
  return owner === view.me?.member ? small(said("screen.publish.agree-read-by")) : null;
}
/** Whether where the owners stand is from before an act of the reader's: they may have agreed since, or taken it back. */
const isBefore = ({ readings: { prepared } }: CeremonyView): boolean =>
  prepared?.is === "read" && prepared.again === true;
/** Where an owner stands; but where the reader does isn't said while what they did since is being read. */
const standsNow = (view: CeremonyView, { owner, stands }: Stands): Phrase =>
  owner === view.me?.member ? asNow(view.readings.prepared, MINE[stands]) : STANDS[stands];
const ownerRow = (view: CeremonyView, prepared: Prepared, one: Stands): View =>
  row({
    key: `owner-${one.owner}`,
    mark: withIcon(one.owner === view.me?.member && isBefore(view) ? "clock" : MARKS[one.stands]),
    words: member(one.owner),
    beneath: line(said(standsNow(view, one)), one.at === null ? null : moment(one.at)),
    says: layout("stack", objected(view, prepared, one), sightSaid(view, prepared, one)),
  });

// ---- agreeing, or not ----

/** What keeps the reader from agreeing now, that they alone are told; `null` for nothing. */
function kept(view: CeremonyView, { unseen, state, by }: Prepared): View | null {
  // What it is that they may not see isn't told, nor how much.
  if (unseen) return note({ key: "screen.publish.agree-unseen", values: { by } });
  // What waits for a decision isn't shown while the draft is set aside, and nobody signs its case then.
  if (valueIn(view.readings.draft)?.aside === true) return note("screen.publish.agree-aside");
  if (state.is === "undetermined") return note({ key: "screen.publish.agree-untold", values: { by } });
  // Nobody agrees to what this page couldn't show them.
  const whole = wholeIn(view);
  if (whole === null || whole.text === null || whole.notices === null) return note("screen.publish.agree-unread");
  return isDecided(view) === false ? note("screen.publish.agree-decide-first") : null;
}
const agreeing = (view: CeremonyView, { preparation }: Prepared): View =>
  layout(
    "acts",
    act(OPS.agreeToCase, {
      key: preparation,
      tone: "primary",
      reason: "none",
      args: () => ({ project: which(view).project, preparation }),
      ...told(view, OPS.agreeToCase),
    }),
  );
/** Not agreeing, and taking an agreement back, by the words that say what the reader objects to. */
function objecting(view: CeremonyView, { preparation }: Prepared, stands: Stands["stands"]): View {
  const name = formOf(view, "objection");
  return form(
    field({
      name,
      label: "screen.publish.objection",
      help: "screen.publish.objection-help",
      takes: "lines",
      ownWords: true,
      most: OBJECTION_MAX,
    }),
    layout(
      "acts",
      act(OPS.withholdAgreement, {
        key: preparation,
        tone: "quiet",
        reason: "own",
        ...(stands !== "asked" && {
          label: stands === "agreed" ? "screen.publish.agree-take-back" : "screen.publish.objection-anew",
        }),
        args: ({ typed }) =>
          typed(name).trim() === ""
            ? missing("screen.publish.objection-needed")
            : { project: which(view).project, preparation, objection: typed(name) },
        ...told(view, OPS.withholdAgreement),
        then: () => view.remember(formDone(view, "objection")),
      }),
    ),
  );
}
function answering(view: CeremonyView, prepared: Prepared): View {
  const stands = mineOf(view, prepared)?.stands ?? "asked";
  const isUnderWay = valueIn(signingIn(view))?.stands.is === "publishing";
  const why = stands === "agreed" ? null : kept(view, prepared);
  return layout(
    "stack",
    why,
    stands === "agreed" || why !== null
      ? null
      : layout(
          "stack",
          prepared.draftMoved ? note("screen.publish.agree-draft-moved") : null,
          small(sentences(said("screen.publish.agree-ties"), way("/app/ties", "screen.publish.ties-declare"))),
          courtOver(view, OPS.agreeToCase),
          agreeing(view, prepared),
        ),
    isUnderWay ? note("screen.publish.agree-stops") : null,
    courtOver(view, OPS.withholdAgreement),
    objecting(view, prepared, stands),
  );
}

// ---- the sections ----

/** Above the page of a case that another owner prepared: who asks, and what of it isn't the reader's to see. */
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
export function askedToAgree(view: CeremonyView, prepared: Prepared): View {
  const { by, unseen, draftMoved } = prepared;
  const stands = mineOf(view, prepared)?.stands ?? "asked";
  const isAsked = stands === "asked";
  return together(
    note(
      unseen
        ? stands === "agreed"
          ? "screen.publish.agree-unseen-since"
          : { key: "screen.publish.agree-unseen", values: { by } }
        : { key: isAsked ? "screen.publish.agree-top" : "screen.publish.agree-top-answered", values: { by } },
    ),
    !unseen && draftMoved ? note("screen.publish.agree-draft-moved") : null,
  );
}

/** Where every owner stands who is asked, or who had answered of a case that is void or published; and answering, for the
 *  one who reads another's case. */
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
// canon:cg6zej — Publication ceremony
// canon:ben2x2 — A case is committed only under an owner's signature
export function agreement(view: CeremonyView): View | null {
  const prepared = valueIn(preparedIn(view));
  if (prepared === null || isAnew(view)) return null;
  const theirs = theirsIn(view);
  const { owners } = prepared;
  if (theirs === null && owners.length === 0) return null;
  const isOpen = isStillOpen(prepared);
  const isUnderWay = valueIn(signingIn(view))?.stands.is === "publishing";
  return section(
    "screen.publish.agreement",
    layout(
      "stack",
      isOpen ? null : small(said("screen.publish.agreement-was")),
      owners.length === 0 ? null : layout("sheet", ...owners.map((one) => ownerRow(view, prepared, one))),
      isOpen && isAgreed(prepared) && !isBefore(view)
        ? small(said(isMine(prepared, view.me) ? "screen.publish.agreement-all-mine" : "screen.publish.agreement-all"))
        : null,
      theirs === null ? null : answering(view, theirs),
      theirs === null || isUnderWay
        ? null
        : layout(
            "acts",
            press({
              key: "anew",
              label: "screen.publish.anew",
              means: "screen.publish.anew-means",
              tone: "quiet",
              does: () => view.remember({ anew: true }),
            }),
          ),
    ),
    { means: "screen.publish.agreement-means" },
  );
}

/** Said while an owner looks at the draft as they would prepare it, though another's case stands, and the way back. */
export function insteadOfTheirs(view: CeremonyView): View | null {
  const prepared = valueIn(preparedIn(view));
  if (prepared === null || !isAnew(view)) return null;
  return together(
    note({ key: "screen.publish.anew-say", values: { by: prepared.by } }),
    layout(
      "acts",
      press({
        key: "theirs",
        label: "screen.publish.anew-back",
        means: "screen.publish.anew-back-means",
        tone: "quiet",
        does: () => view.remember({ anew: false }),
      }),
    ),
  );
}

/** What preparing the case asks of the project's other owners, where there are any. */
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
export function othersAsked(view: CeremonyView): View | null {
  const others = (valueIn(view.readings.people) ?? []).filter(
    (one) => one.owner && one.joined && String(one.member) !== view.me?.member,
  );
  if (others.length === 0) return null;
  const isAnswered = (valueIn(preparedIn(view))?.owners ?? []).some(({ stands }) => stands !== "asked");
  return note(isAnswered ? "screen.publish.prepare-asks-anew" : "screen.publish.prepare-asks");
}
