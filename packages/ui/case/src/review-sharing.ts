// Letting somebody outside the team read a draft: who can, ending that, the link of a new one, which is shown once, and
// saving the copy as a file, which nobody can call back.

import { codeWord } from "@civicsmith/edge-words";
import type { CreditLevel } from "@civicsmith/slice-basis";
import {
  act,
  called,
  day,
  expunged,
  field,
  fold,
  form,
  handedAddress,
  layout,
  list,
  outward,
  reviewSecret,
  row,
  said,
  section,
  state,
  strong,
  toKeep,
  undetermined,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { draftNamed } from "./case-drafts.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  asked,
  at,
  byAndWhen,
  contributes,
  courtOver,
  formDone,
  formOf,
  isIn,
  isOwner,
  line,
  missing,
  note,
  orNull,
  sentences,
  small,
  space,
  told,
  turning,
  valueIn,
  way,
} from "./parts.ts";
import { fileOf } from "./review-file.ts";
import { removingFrom } from "./review-removing.ts";
import { DRAFTS, isOpen, type ReviewView, which } from "./review-seen.ts";

type Grant = Answer<"grants">["items"][number];
type Draft = Answer<"readDraft">;
type Read = Answer<"readReviewCopy">;

/** Until when a link works. */
const until = (lastDay: string | null): View =>
  lastDay === null ? said("screen.review-copy.until-ended") : sentences(said("screen.review-copy.until"), day(lastDay));

/** Ending somebody's link, which an owner does. */
// canon:w2wh7f — Anyone with edit permission writes a draft; only the project's owner issues or revokes a grant
const ending = (view: ReviewView, { grant, ended }: Grant): View | null =>
  ended !== null || !isOwner(view)
    ? null
    : act(OPS.revokeReview, {
        key: grant,
        label: "screen.review-copy.stop",
        reason: "none",
        args: () => ({ project: view.address.subject ?? "", grant }),
        ...told(view, OPS.revokeReview),
      });

// canon:y3k3tk — The record says who was granted a read and when each grant was withdrawn, not that a file left
function grantRow(view: ReviewView, one: Grant, more: { readonly says?: View | null } = {}): View {
  const { grant, recipient, removed, by, at: when, lastDay, ended } = one;
  return row({
    key: `grant-${grant}`,
    mark: withIcon("subject"),
    words: line(
      strong(removed !== null || recipient === null ? expunged : called(recipient)),
      ended === null ? until(lastDay) : null,
    ),
    beneath: line(
      line(said("screen.review-copy.shared-on"), byAndWhen(by, when)),
      ended === null
        ? null
        : sentences(said(codeWord("review-copies", ended.how)), byAndWhen("by" in ended ? ended.by : null, ended.at)),
    ),
    says: more.says ?? null,
    end: ending(view, one),
  });
}

/** The links just made, whole, since each is told this once; but none that is known to have ended since. */
// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
function linksMade({ memory, readings }: ReviewView): View | null {
  const ended = (valueIn(readings.grants)?.items ?? []).filter((one) => one.ended !== null).map(({ grant }) => grant);
  const links = memory.links.filter(({ grant }) => !ended.some((one) => one === grant));
  return links.length === 0
    ? null
    : section(
        "screen.review-copy.link",
        layout(
          "stack",
          ...links.map(({ address, recipient, lastDay }) =>
            layout(
              "box",
              toKeep({ text: address, once: true }),
              small(
                recipient === null ? null : sentences(said("screen.review-copy.link-for"), called(recipient)),
                space,
                until(lastDay),
              ),
              small(said("screen.review-copy.link-once")),
            ),
          ),
        ),
        { means: "screen.review-copy.link-means" },
      );
}

/** Making a link for one named person. What can't be called back is told in the act's own dialog. */
// canon:v97yv2 — At the export and the grant, the member is told what leaves cannot be revoked, and the grant can
function sharing(view: ReviewView): View {
  const of = formOf(view, "share");
  return form(
    courtOver(view, OPS.grantReview),
    field({
      name: `${of}-name`,
      label: "screen.review-copy.reader",
      help: "screen.review-copy.reader-help",
      takes: "line",
    }),
    field({
      name: `${of}-day`,
      label: "screen.review-copy.last-day",
      help: "screen.review-copy.last-day-help",
      takes: "day",
    }),
    layout(
      "acts",
      act(OPS.grantReview, {
        label: "screen.review-copy.share",
        tone: "primary",
        reason: "none",
        args: ({ typed }) => {
          const recipient = orNull(typed(`${of}-name`));
          return recipient === null
            ? missing("screen.review-copy.reader-needed")
            : { ...which(view), recipient, lastDay: orNull(typed(`${of}-day`)) };
        },
        ...told(view, OPS.grantReview),
        then: ({ written: { grant, secret } }) => {
          const opens = handedAddress(
            "review_copy",
            reviewSecret({ project: view.address.subject ?? "", grant: grant.grant, secret }),
          );
          view.remember({
            links: [
              {
                grant: grant.grant,
                address: `${globalThis.location?.origin ?? ""}${opens}`,
                recipient: grant.recipient,
                lastDay: grant.lastDay,
              },
              ...view.memory.links,
            ],
            ...formDone(view, "share"),
          });
        },
      }),
    ),
  );
}

/** Whether the copy says that its project is a counsel matter, which nobody outside is shown anything of. */
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
const isCounsel = (read: Read | null): boolean =>
  read?.copy.missing.missing.some(({ check }) => check === "counsel_matter") ?? false;

/** Who outside the team can read this draft, and letting somebody. */
export function shared(view: ReviewView, draft: Draft | null, read: Read | null): View {
  const { memory, readings, remember } = view;
  const may = draft !== null && isOwner(view) && isOpen(view, draft) && !isCounsel(read);
  return section(
    "screen.review-copy.readers",
    layout(
      "stack",
      isCounsel(read) ? note("screen.review-copy.counsel") : null,
      state(asked(readings.grants), ({ items, next }) => {
        const [live, ended] = [items.filter((one) => one.ended === null), items.filter((one) => one.ended !== null)];
        const isWhole = next === null && memory.grantsOn.length === 0;
        return [
          live.length > 0
            ? layout("sheet", ...live.map((one) => grantRow(view, one)))
            : note(isWhole ? "screen.review-copy.readers-none" : "screen.review-copy.readers-none-here"),
          ended.length === 0
            ? null
            : fold(
                "ended",
                "screen.review-copy.ended",
                layout("sheet", ...ended.map((one) => grantRow(view, one, { says: nameRemoved(view, one) }))),
              ),
          turning("grants", memory.grantsOn, next, (grantsOn) => remember({ grantsOn })),
        ];
      }),
      isOwner(view) || !isIn(view) ? null : small(said("screen.review-copy.owner-shares")),
      may ? sharing(view) : null,
      linksMade(view),
      draft !== null && isIn(view) && !isCounsel(read) ? asFile(view, read, draft) : null,
      elsewhere(view),
    ),
    { means: "screen.review-copy.readers-means" },
  );
}
/** Removing for good the name of a reader whose link has ended; the link itself stays in the list. */
const nameRemoved = (view: ReviewView, { grant, removed }: Grant): View | null =>
  removed === null ? removingFrom(view, { at: "recipient", grant }) : null;

/** The links that somebody outside can read the project's other drafts by. */
function elsewhere(view: ReviewView): View {
  const project = view.address.subject ?? "";
  return section(
    "screen.review-copy.elsewhere",
    state(view.readings.others, ({ given, each }) => {
      const read = given.items.filter(({ draft, readers }) => draft !== view.address.within && readers > 0);
      const isWhole = given.next === null && read.length <= DRAFTS && each.every((one) => one.is === "read");
      const links = each.flatMap((one, place) =>
        (valueIn(one)?.items ?? []).filter(({ ended }) => ended === null).map((grant) => ({ grant, of: read[place] })),
      );
      return [
        links.length === 0
          ? null
          : layout(
              "sheet",
              ...links.map(({ grant, of }) =>
                grantRow(view, grant, {
                  says:
                    of === undefined
                      ? null
                      : small(
                          sentences(
                            said("screen.review-copy.of-draft"),
                            strong(draftNamed(of)),
                            way(at("review-copy", project, of.draft), "screen.review-copy.open-it"),
                          ),
                        ),
                }),
              ),
            ),
        links.length === 0 && isWhole ? note("screen.review-copy.elsewhere-none") : null,
        isWhole
          ? null
          : each.some(({ is }) => is === "waiting")
            ? null
            : small(said("screen.review-copy.elsewhere-part")),
      ];
    }),
    { means: "screen.review-copy.elsewhere-means" },
  );
}

const LEVELS = ["team", "cover", "name"] as const satisfies readonly CreditLevel[];
/** Saving the copy as a file: what it holds and what it leaves out, that it can't be recalled, and, for its author, how
 *  they are named in it. */
// canon:5fbtte — Only a member may export a review copy to a file, stamped on every page, without the recipients or their comments
// canon:s51j82 — Anything leaving the copy addressed to someone carries the in-band stamp
function asFile(view: ReviewView, read: Read | null, draft: Draft): View | null {
  if (read === null) return null;
  const { memory, me } = view;
  const { drawn } = read.copy;
  const isAuthor = read.author === me?.member;
  const cover = me?.cover ?? null;
  const name = "file-credit";
  return fold(
    "file",
    "screen.review-copy.file",
    form(
      layout("note", said("screen.review-copy.file-say")),
      list([
        said("screen.review-copy.file-mark"),
        said("screen.review-copy.file-date"),
        said("screen.review-copy.file-author"),
        said("screen.review-copy.file-bar"),
      ]),
      small(said("screen.review-copy.file-leaves")),
      drawn.drawn
        ? null
        : layout(
            "note",
            undetermined(said("screen.case.strength-not-drawn")),
            space,
            said(
              contributes(view) && isOpen(view, draft)
                ? "screen.review-copy.file-draw"
                : "screen.review-copy.file-undrawn",
            ),
          ),
      drawn.drawn && isAuthor
        ? field({
            name,
            label: "screen.review-copy.file-credit",
            help: [
              "screen.review-copy.file-credit-help",
              ...(cover === null ? [] : ["screen.letter.cover-compared" as const]),
            ],
            takes: {
              one: LEVELS.filter((level) => level !== "cover" || cover !== null).map((level) => ({
                value: level,
                words: line(
                  said(codeWord("basis", level)),
                  level === "team" ? null : called((level === "cover" ? cover : me?.member) ?? ""),
                ),
              })),
            },
            choices: "plain",
          })
        : null,
      drawn.drawn
        ? layout(
            "acts",
            act(OPS.exportReviewCopy, {
              label: "screen.review-copy.file-save",
              icon: "outward",
              reason: "none",
              forGood: () => [
                codeWord("review-copies", "what_leaves_cannot_be_revoked"),
                "screen.review-copy.file-for-good",
              ],
              args: ({ chosen }) => {
                const level = LEVELS.find((one) => one === chosen(name)) ?? null;
                return isAuthor && level === null
                  ? missing("screen.review-copy.file-credit-needed")
                  : { ...which(view), credit: level, told: "what_leaves_cannot_be_revoked" as const };
              },
              then: (answer) => view.remember({ file: fileOf(answer) }),
            }),
          )
        : null,
      memory.file === null
        ? null
        : layout(
            "box",
            outward,
            said("screen.review-copy.file-ready"),
            toKeep({ text: memory.file.text, file: memory.file.name, shown: false }),
          ),
    ),
  );
}
