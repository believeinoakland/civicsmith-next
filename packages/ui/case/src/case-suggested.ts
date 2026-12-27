// What was suggested for a draft and waits for a member: a drafted account or what changed, labeled, with taking it up as
// it is, changed, or setting it aside; asking for one; sentences that may say more than what they cite; and the versions
// of its parts that a hold keeps.

import { codeWord } from "@civicsmith/edge-words";
import type { Drafting, DraftPart } from "@civicsmith/slice-case-drafts";
import {
  act,
  field,
  form,
  gap,
  layout,
  list,
  machineWork,
  press,
  row,
  said,
  section,
  state,
  strong,
  tag,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { type CiteShown, citesLine } from "./case-citing.ts";
import { type CaseView, type Draft, draftOf, MOST, mayWrite, projectOf } from "./case-seen.ts";
import { SENTENCE_MAX } from "./case-statements.ts";
import { type Answer, OPS, type Taken } from "./ops.ts";
import {
  asked,
  byAndWhen,
  courtOver,
  formDone,
  formOf,
  isUnread,
  line,
  missing,
  orNull,
  small,
  told,
  turning,
  valueIn,
} from "./parts.ts";
import { expunging } from "./review-removing.ts";

type Open = Answer<"openDraftings">[number];
type OfPart = "account" | "what_changed";
const proposalOf = ({ proposal }: Open): Drafting => proposal as unknown as Drafting;
/** The proposals for this draft that wait. */
const openHere = (view: CaseView): readonly Open[] =>
  (valueIn(view.readings.suggested) ?? []).filter((one) => proposalOf(one).draft === draftOf(view.address));

/** Setting one aside, which is for good. */
const settingAside = (view: CaseView, one: Open): View =>
  act(OPS.setDraftingAside, {
    key: `aside-${one.id}`,
    tone: "quiet",
    reason: "asked",
    args: ({ reason }) => ({ project: projectOf(view.address), proposal: one.id, reason: orNull(reason) }),
    ...told(view, OPS.setDraftingAside),
  });

/** Changing what was proposed before it is taken up: each sentence in a field of its own, one left empty taken out. */
function changing(view: CaseView, draft: Draft, part: OfPart, one: Open, all: readonly { text: string }[]): View {
  const of = `take-${one.id}`;
  return form(
    ...all.map(({ text }, at) =>
      field({
        name: `${of}-${at}`,
        label: { key: "screen.case.sentence-at", values: { n: at + 1 } },
        takes: "lines",
        ownWords: true,
        starts: text,
        most: SENTENCE_MAX,
      }),
    ),
    layout(
      "acts",
      act(OPS.takeUpDrafting, {
        key: of,
        label: "screen.case.take-up-changed",
        reason: "none",
        args: ({ typed }) => {
          const sentences = all.flatMap((sentence, at) => {
            const text = orNull(typed(`${of}-${at}`));
            return text === null ? [] : [{ ...sentence, text }];
          });
          return sentences.length === 0
            ? missing("screen.case.sentence-needed")
            : ({
                project: projectOf(view.address),
                proposal: one.id,
                over: draft.parts[part].stamp,
                taken: { uptake: "edited", content: { ...proposalOf(one), sentences } },
              } as unknown as Taken<"takeUpDrafting">);
        },
        ...told(view, OPS.takeUpDrafting),
        then: () => view.remember({ editing: null }),
      }),
    ),
  );
}

/** What was drafted for one part, beside the part it would take the place of. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export function suggested(view: CaseView, draft: Draft, part: OfPart): View | null {
  const { memory, readings, remember } = view;
  const may = mayWrite(view, draft);
  const all = openHere(view).filter((one) => proposalOf(one).is === part);
  const unread = isUnread(readings.suggested)
    ? small(said("screen.case.suggested-unread"))
    : (valueIn(readings.suggested)?.length ?? 0) >= MOST
      ? small(said("screen.case.suggested-more"))
      : null;
  if (all.length === 0) return unread;
  return layout(
    "stack",
    may ? courtOver(view, OPS.takeUpDrafting, OPS.setDraftingAside) : null,
    ...all.map((one) => {
      const proposal = proposalOf(one);
      if (proposal.is === "flags") return null;
      const isOpen = memory.editing === one.id;
      const body = [
        list(
          proposal.sentences.map((each) =>
            line(
              written(each.text),
              each.as === "fact" ? null : tag(codeWord("case-drafts", each.as)),
              citesLine(view, draft, each.cites as unknown as readonly CiteShown[], null),
            ),
          ),
        ),
        proposal.is === "account" ? small(said(codeWord("case-drafts", proposal.framing))) : null,
        !may
          ? null
          : layout(
              "stack",
              draft.parts[part].words === null ? null : small(said("screen.case.take-up-replaces")),
              layout(
                "acts",
                act(OPS.takeUpDrafting, {
                  key: `as-${one.id}`,
                  reason: "none",
                  args: () => ({
                    project: projectOf(view.address),
                    proposal: one.id,
                    over: draft.parts[part].stamp,
                    taken: { uptake: "as_proposed" as const },
                  }),
                  ...told(view, OPS.takeUpDrafting),
                }),
                press({
                  key: `edit-${one.id}`,
                  label: isOpen ? "screen.case.leave-it" : "screen.case.change-first",
                  means: isOpen ? "screen.case.leave-it-means" : "screen.case.change-first-means",
                  tone: "quiet",
                  does: () => remember({ editing: isOpen ? null : one.id }),
                }),
                settingAside(view, one),
              ),
              removingHere(view, { at: "proposal", proposal: one.id }),
              isOpen ? changing(view, draft, part, one, proposal.sentences) : null,
            ),
      ];
      return one.machine
        ? machineWork(byAndWhen(null, one.at), ...body)
        : layout("box", small(said("screen.case.suggested-by-member"), byAndWhen(null, one.at)), ...body);
    }),
    unread,
  );
}

/** What was said of one sentence of the account: that what it cites doesn't bear it out. */
// canon:m115rj — The system may draft a case's account in more than one framing; the member writes the account, and it is published as theirs
export const flagsAt =
  (view: CaseView, draft: Draft) =>
  (at: number): View | null => {
    const all = openHere(view).flatMap((one) => {
      const proposal = proposalOf(one);
      return proposal.is === "flags" && proposal.over === draft.parts.account.stamp
        ? proposal.flags.filter(({ sentence }) => sentence === at).map(({ why }) => ({ one, why }))
        : [];
    });
    return all.length === 0
      ? null
      : layout(
          "stack",
          ...all.map(({ one, why }, place) => {
            const says = [strong(said("screen.case.not-borne-out")), written(why)];
            return layout(
              "stack",
              one.machine ? machineWork(byAndWhen(null, one.at), ...says) : layout("box", ...says),
              mayWrite(view, draft) && place === 0 ? layout("acts", settingAside(view, one)) : null,
            );
          }),
        );
  };

/** Asking for a draft of the account or of what changed, or for the account to be looked over. It isn't there where
 *  nobody is offered it. */
// canon:3f1ekm — Every journey and screen is designed both ways, with and without the assistant
export function asking(view: CaseView, draft: Draft, part: OfPart): View | null {
  if (!mayWrite(view, draft) || !view.offers(OPS.askForDrafting)) return null;
  if (part === "what_changed" && draft.stands.as !== "next_edition") return null;
  const which = { project: projectOf(view.address), draft: draftOf(view.address) ?? "" };
  const of = formOf(view, "framings");
  const ask = (is: "what_changed" | "flags"): View =>
    act(OPS.askForDrafting, {
      key: is,
      label: is === "flags" ? "screen.case.ask-flags" : "screen.case.ask-changed",
      reason: "none",
      args: () => ({ ...which, is }),
      ...told(view, OPS.askForDrafting),
    });
  const court = courtOver(view, OPS.askForDrafting);
  if (part === "what_changed") return layout("stack", court, layout("acts", ask("what_changed")));
  return form(
    court,
    field({
      name: of,
      label: "screen.case.framing",
      takes: {
        any: (["in_time", "by_question", "by_rule"] as const).map((one) => ({
          value: one,
          words: said(codeWord("case-drafts", one)),
        })),
      },
      choices: "plain",
    }),
    layout(
      "acts",
      act(OPS.askForDrafting, {
        key: "account",
        label: "screen.case.ask-account",
        reason: "none",
        args: ({ ticked }) => {
          const framings = ticked(of) as readonly ("in_time" | "by_question" | "by_rule")[];
          return framings.length === 0
            ? missing("screen.case.framing-needed")
            : { ...which, is: "account" as const, framings };
        },
        ...told(view, OPS.askForDrafting),
        then: () => view.remember(formDone(view, "framings")),
      }),
      draft.parts.account.words === null ? null : ask("flags"),
    ),
  );
}

// ---- the versions kept ----

const partNamed = (part: DraftPart): View =>
  said(part === "acknowledgment" ? "screen.case.bias" : codeWord("case-drafts", part));

/** What one kept version said, a part of sentences by its words and any other by what stands in it. */
function versionSays(kept: Answer<"keptVersions">["items"][number]): View {
  const words = kept.words as unknown;
  if (typeof words === "string") return written(words);
  const all = Array.isArray(words)
    ? words
    : Object.values(words as Readonly<Record<string, unknown>>).flatMap((one) => (Array.isArray(one) ? one : [one]));
  const texts = all.flatMap((one): readonly View[] => {
    if (typeof one === "string") return [written(one)];
    const held = one as Readonly<Record<string, unknown>>;
    if (kept.part === "findings")
      return [
        line(
          typeof held.question === "string" ? written(held.question) : gap("withheld"),
          said(codeWord("case-document", held.role as "relied_on" | "supporting")),
        ),
      ];
    return ["text", "what", "why", "says", "name", "title", "team", "address"].flatMap((field) =>
      typeof held[field] === "string" ? [written(held[field])] : [],
    );
  });
  return list(texts);
}

/** Removing for good words of this draft that no other act on this page takes away. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
const removingHere = (view: CaseView, place: Taken<"expungeFromDraft">["places"][number]): View | null =>
  expunging(view, { project: projectOf(view.address), draft: draftOf(view.address) ?? "" }, place, (stillInInbox) =>
    view.remember({ removing: null, ground: null, stillInInbox }),
  );

/** The earlier versions of this draft's parts. They are kept only while a litigation hold covers it, and it says so. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
export function versions(view: CaseView, draft: Draft): View {
  const { memory, readings, remember } = view;
  const { keptOn } = memory;
  return section(
    "screen.case.versions",
    layout(
      "stack",
      layout("note", said(draft.keepsVersions ? "screen.case.versions-kept" : "screen.case.versions-not-kept")),
      layout(
        "acts",
        press({
          label: keptOn === null ? "screen.case.versions-show" : "screen.case.versions-close",
          means: "screen.case.versions-means",
          tone: "quiet",
          does: () => remember({ keptOn: keptOn === null ? [] : null }),
        }),
      ),
      keptOn === null
        ? null
        : state(asked(readings.kept), ({ items, next }) => [
            items.length === 0
              ? layout("note", said("screen.case.versions-none"))
              : layout(
                  "sheet",
                  ...items.map((one, at) =>
                    row({
                      key: `${one.version}-${at}`,
                      mark: withIcon("clock"),
                      words: strong(partNamed(one.part)),
                      beneath: line(
                        byAndWhen(one.by, one.at),
                        one.began === null ? null : said("screen.case.began-machine"),
                      ),
                      says: layout(
                        "stack",
                        versionSays(one),
                        removingHere(view, { at: "kept_version", version: one.version }),
                      ),
                    }),
                  ),
                ),
            turning("kept", keptOn, next, (to) => remember({ keptOn: to })),
          ]),
    ),
  );
}
