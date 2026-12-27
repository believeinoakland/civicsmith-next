// Preparing the case: how far the project's thinking opens with it, the owner's word on their own ties, and holding it;
// and where a prepared case stands, which may be held as long as the project likes.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  field,
  fold,
  form,
  layout,
  list,
  row,
  said,
  section,
  strong,
  tag,
  thing,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import type { Draft } from "./case-seen.ts";
import { findingHere, isOpenTo } from "./case-seen.ts";
import {
  type CeremonyView,
  type Checked,
  checkedIn,
  isMine,
  type OpenedTo,
  type Prepared,
  preparedIn,
  signingIn,
  which,
} from "./ceremony-seen.ts";
import { OPS } from "./ops.ts";
import {
  asked,
  courtOver,
  formDone,
  formOf,
  isOwner,
  line,
  missing,
  note,
  sentences,
  small,
  told,
  unreadSaid,
  valueIn,
  way,
  whoAndWhen,
} from "./parts.ts";

const OPENS = ["closed", "team", "public"] as const satisfies readonly OpenedTo[];
const OPENS_WORDS = {
  closed: "screen.publish.opens-closed",
  team: "screen.publish.opens-team",
  public: "screen.publish.opens-public",
} as const;

/** How far the rest of the project's thinking opens once the case is published. Nothing is chosen beforehand, and until
 *  something is it stays closed. */
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
const opening = ({ memory, remember, readings: { standing } }: CeremonyView): View | null =>
  valueIn(standing)?.sight !== "hidden"
    ? null
    : field({
        name: "opens",
        label: "screen.publish.opens",
        help: ["screen.publish.opens-help", "screen.publish.opens-source"],
        takes: { one: OPENS.map((value) => ({ value, words: said(OPENS_WORDS[value]) })) },
        choices: "plain",
        atOnce: {
          stands: memory.opens ?? "",
          choose: (value) => remember({ opens: OPENS.find((one) => one === value) ?? null }),
        },
      });

/** Running every check again, by which all that this page shows of the case is read anew: the way on where something was
 *  refused because it changed. `key` tells it from another here. */
// canon:cg6zej — Publication ceremony
export const checkingAgain = (view: CeremonyView, key: string): View =>
  act(OPS.checkCase, {
    key,
    label: "screen.publish.check-again",
    tone: "quiet",
    reason: "none",
    args: () => ({ ...which(view), opens: view.memory.opens ?? "closed" }),
  });

/** Saying so, how far the project's thinking opens, and preparing the case. */
const preparing = (view: CeremonyView, checked: Checked, of: string): View =>
  form(
    opening(view),
    checked.replaces === null ? null : note("screen.publish.prepare-replaces"),
    courtOver(view, OPS.prepareCase),
    field({
      name: of,
      label: "screen.publish.ties-word",
      takes: { any: [{ value: "none", words: said("screen.publish.ties-none-undeclared") }] },
      choices: "plain",
    }),
    small(said("screen.publish.ties-yours")),
    layout(
      "acts",
      act(OPS.prepareCase, {
        reason: "none",
        args: ({ ticked }) =>
          ticked(of).includes("none")
            ? {
                ...which(view),
                opens: view.memory.opens ?? "closed",
                over: checked.over,
                noUndeclaredTie: true,
              }
            : missing("screen.publish.ties-needed"),
        ...told(view, OPS.prepareCase),
        then: () => view.remember(formDone(view, "no-tie")),
      }),
      checkingAgain(view, "prepare"),
    ),
    small(said("screen.publish.prepare-holds")),
  );

/** The owner's word that they have no undeclared tie to anyone the case concerns, and preparing the case by it. */
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
export function ties(view: CeremonyView, draft: Draft): View | null {
  if (!isOwner(view) || !isOpenTo(view, draft)) return null;
  const checked = checkedIn(view);
  const signing = signingIn(view);
  const isUnderWay = valueIn(signing)?.stands.is === "publishing";
  const prepared = valueIn(preparedIn(view));
  const isHeld = prepared?.state.is === "held" && isMine(prepared, view.me);
  const of = formOf(view, "no-tie");
  return section(
    "screen.publish.ties",
    layout(
      "stack",
      checked === null ? unreadSaid(asked(view.readings.check)) : null,
      note("screen.publish.ties-say"),
      checked === null
        ? null
        : checked.concerns.length === 0
          ? note("screen.publish.ties-nobody")
          : layout(
              "sheet",
              ...checked.concerns.map(({ entity, name, declared }) =>
                row({
                  key: entity,
                  mark: withIcon("subject"),
                  words: thing({ kind: "entity", id: entity, name: called(name), card: [called(name)] }),
                  end: declared ? tag("screen.publish.tie-declared", { as: "plain" }) : null,
                }),
              ),
            ),
      layout("links", way("/app/ties", "screen.publish.ties-declare")),
      isUnderWay
        ? note("screen.publish.prepare-under-way")
        : checked === null
          ? null
          : !checked.ready
            ? note("screen.publish.prepare-not-yet")
            : isHeld
              ? fold("prepare-again", "screen.publish.prepare-again", preparing(view, checked, of))
              : preparing(view, checked, of),
    ),
    { means: "screen.publish.ties-means" },
  );
}

/** Ending the hold, by any owner; while the case is being published, that stops it. */
const ending = (view: CeremonyView, { preparation }: Prepared, isUnderWay: boolean): View =>
  act(OPS.endHold, {
    key: preparation,
    label: isUnderWay ? "screen.publish.stop" : "screen.publish.end-hold",
    tone: "quiet",
    args: ({ reason }) => ({ project: which(view).project, preparation, reason }),
    ...told(view, OPS.endHold),
  });

/** Where the case stands once it was prepared: held, with no limit of time; no longer, and why; or that this can't be
 *  told, which whoever prepared it works out. */
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export function held(view: CeremonyView): View | null {
  const read = preparedIn(view);
  if (read.is !== "read") return section("screen.publish.prepared", unreadSaid(read));
  const prepared = read.value;
  if (prepared === null || prepared.state.is === "published") return null;
  const { state, by, at, preparation, opens, draftMoved, unseen } = prepared;
  const isUnderWay = valueIn(signingIn(view))?.stands.is === "publishing";
  const mine = isMine(prepared, view.me);
  const mayEnd = isOwner(view) && state.is !== "void";
  return section(
    "screen.publish.prepared",
    layout(
      "stack",
      layout(
        "sheet",
        row({
          key: preparation,
          mark: withIcon(state.is === "held" ? "accepted" : state.is === "void" ? "sever" : "undetermined"),
          words: strong(said(codeWord("case-preparation", state.is))),
          beneath: line(sentences(said("screen.publish.prepared-by"), whoAndWhen(by, at)), said(OPENS_WORDS[opens])),
          says: layout(
            "stack",
            state.is === "held" ? small(said("screen.publish.held-say")) : null,
            state.is === "void"
              ? layout(
                  "stack",
                  list(state.why.map((one) => said(codeWord("case-preparation", one)))),
                  state.findings.length === 0
                    ? null
                    : list(state.findings.map((finding) => findingHere(view, finding))),
                  small(said("screen.publish.void-say")),
                )
              : null,
            state.is === "undetermined"
              ? small(said(mine ? "screen.publish.untold-mine" : "screen.publish.untold-theirs"))
              : null,
            draftMoved && state.is !== "void" ? note("screen.publish.draft-moved") : null,
            unseen ? small(said("screen.publish.unseen")) : null,
            state.is === "held" && isOwner(view) && !mine ? note("screen.publish.prepared-another") : null,
          ),
        }),
      ),
      mayEnd ? courtOver(view, OPS.endHold) : null,
      layout(
        "acts",
        state.is === "undetermined" && mine && isOwner(view)
          ? act(OPS.settlePrepared, {
              key: preparation,
              tone: "primary",
              args: () => ({ project: which(view).project, preparation }),
              ...told(view, OPS.settlePrepared),
            })
          : null,
        mayEnd ? ending(view, prepared, isUnderWay) : null,
      ),
      mayEnd ? small(said("screen.publish.end-say")) : null,
    ),
    { means: "screen.publish.prepared-means" },
  );
}
