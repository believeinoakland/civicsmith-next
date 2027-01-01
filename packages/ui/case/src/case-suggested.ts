// What was suggested for a draft and waits for a member: a drafted account or what changed, labeled, with taking it up as
// it is, changed, or setting it aside; what was set aside, apart; asking for one; sentences that may say more than what
// they cite; and the versions of its parts that a hold keeps.

import { codeWord } from "@civicsmith/edge-words";
import type { Drafting, DraftPart } from "@civicsmith/slice-case-drafts";
import {
  act,
  explained,
  field,
  form,
  gap,
  layout,
  list,
  machineWork,
  origin,
  press,
  row,
  said,
  section,
  setAside,
  state,
  strong,
  tag,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { type CiteShown, citesLine } from "./case-citing.ts";
import { type CaseView, checkToo, type Draft, draftOf, MOST, mayWrite, projectOf } from "./case-seen.ts";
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
  member,
  missing,
  orNull,
  small,
  space,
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

/** Setting one aside. */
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
        ...checkToo(view),
        then: () => view.remember({ editing: null }),
      }),
    ),
  );
}

type Worded = Exclude<Drafting, { readonly is: "flags" }>;
/** The sentences proposed, each with what it cites, and of an account in which framing. */
const sentencesSaid = (view: CaseView, draft: Draft, proposal: Worded): View =>
  together(
    list(
      proposal.sentences.map((each) =>
        line(
          written(each.text),
          each.as === "fact" ? null : tag(codeWord("case-drafts", each.as)),
          citesLine(
            ...([view, draft, each.cites as unknown as readonly CiteShown[], null] as const),
            each.as === "fact" ? undefined : "screen.published.speaks-of",
          ),
        ),
      ),
    ),
    proposal.is === "account" ? small(said(codeWord("case-drafts", proposal.framing))) : null,
  );
/** Taking one up as it is or changed, whether it is open or was set aside; and setting aside one that is open. */
function deciding(view: CaseView, draft: Draft, one: Open, proposal: Worded): View {
  const { memory, remember } = view;
  const part: OfPart = proposal.is;
  const isOpen = memory.editing === one.id;
  return layout(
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
        ...checkToo(view),
      }),
      press({
        key: `edit-${one.id}`,
        label: isOpen ? "screen.case.leave-it" : "screen.case.change-first",
        means: isOpen ? "screen.case.leave-it-means" : "screen.case.change-first-means",
        tone: "quiet",
        does: () => remember({ editing: isOpen ? null : one.id }),
      }),
      one.aside === undefined ? settingAside(view, one) : null,
    ),
    isOpen ? changing(view, draft, part, one, proposal.sentences) : null,
  );
}

/** What somebody said of sentences of the account that aren't borne out. Which sentence it was is told only while the
 *  account stands as it did then. */
const flagsSaid = (draft: Draft, { over, flags }: Extract<Drafting, { readonly is: "flags" }>): View =>
  list(
    flags.map(({ sentence, why }) =>
      line(
        over === draft.parts.account.stamp
          ? said({ key: "screen.case.sentence-at", values: { n: sentence + 1 } })
          : null,
        explained(why),
      ),
    ),
  );
/** What was suggested for a part and set aside, apart: still to be taken up, but for what was said of a sentence, which is
 *  answered by changing the sentence. Its words can go for good. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function asideHere(view: CaseView, draft: Draft, part: OfPart): View | null {
  const read = valueIn(view.readings.suggestedAside) ?? [];
  const isCut = read.length >= MOST;
  const all = read.filter((one) => {
    const { draft: of, is } = proposalOf(one);
    return of === draftOf(view.address) && (is === "flags" ? "account" : is) === part;
  });
  if (all.length === 0) return null;
  return setAside(
    `suggested-${part}`,
    all.map((one) => {
      const proposal = proposalOf(one);
      const { aside, taken } = one;
      // Of a sentence flagged with no word that the reader is told, there is none to remove.
      const hasWords =
        proposal.is !== "flags" || proposal.flags.some(({ why }) => why !== "") || (aside?.reason ?? "") !== "";
      const removes = hasWords ? removingHere(view, { at: "proposal", proposal: one.id }) : null;
      const act =
        proposal.is === "flags" || taken !== undefined || !mayWrite(view, draft)
          ? null
          : layout("stack", deciding(view, draft, one, proposal), removes);
      return {
        key: one.id,
        ...(one.machine && { mark: origin({ by: "machine" }) }),
        words: strong(said(codeWord("case-drafts", proposal.is))),
        by: aside === undefined ? null : { who: member(String(aside.by)), at: aside.at },
        reason: aside?.reason ?? null,
        says: together(
          proposal.is === "flags" ? flagsSaid(draft, proposal) : sentencesSaid(view, draft, proposal),
          one.machine ? null : small(said("screen.case.suggested-by-member"), space, byAndWhen(String(one.by), one.at)),
          act === null ? removes : null,
        ),
        ...(taken !== undefined && { taken: { by: member(String(taken.by)), at: taken.at } }),
        act,
      };
    }),
    { rest: isCut ? small(said("screen.shell.aside-more")) : null },
  );
}

/** What was drafted for one part, beside the part it would take the place of; at its foot what was set aside; and, with
 *  the account, removing what nobody can be shown any more. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export function suggested(view: CaseView, draft: Draft, part: OfPart): View | null {
  const { suggested: open, suggestedAside: apart } = view.readings;
  const may = mayWrite(view, draft);
  const all = openHere(view).flatMap((one) => {
    const proposal = proposalOf(one);
    return proposal.is === part ? [{ one, proposal }] : [];
  });
  const unread = isUnread(open)
    ? small(said("screen.case.suggested-unread"))
    : (valueIn(open)?.length ?? 0) >= MOST
      ? small(said("screen.case.suggested-more"))
      : null;
  const asideUnread = isUnread(apart)
    ? small(said("screen.case.aside-unread"))
    : (valueIn(apart)?.length ?? 0) >= MOST
      ? small(said("screen.case.aside-more"))
      : null;
  const aside = asideHere(view, draft, part);
  return layout(
    "stack",
    may && (all.length > 0 || aside !== null) ? courtOver(view, OPS.takeUpDrafting, OPS.setDraftingAside) : null,
    ...all.map(({ one, proposal }) => {
      const body = [
        sentencesSaid(view, draft, proposal),
        may ? deciding(view, draft, one, proposal) : null,
        may ? removingHere(view, { at: "proposal", proposal: one.id }) : null,
      ];
      return one.machine
        ? machineWork(byAndWhen(null, one.at), ...body)
        : layout("box", small(said("screen.case.suggested-by-member"), byAndWhen(null, one.at)), ...body);
    }),
    unread,
    aside,
    part === "account" ? together(asideUnread, removingGone(view)) : null,
  );
}

/** What was said of one sentence of the account: that what it cites doesn't bear it out, and why, where that is told. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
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
            const says = [strong(said("screen.case.not-borne-out")), explained(why)];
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
const removingHere = (
  view: CaseView,
  place: Taken<"expungeFromDraft">["places"][number],
  given: Parameters<typeof expunging>[4] = {},
): View | null =>
  expunging(
    view,
    { project: projectOf(view.address), draft: draftOf(view.address) ?? "" },
    place,
    (stillInInbox) => view.remember({ removing: null, ground: null, stillInInbox }),
    given,
  );
/** The same for every suggestion for this draft that names something since gone. Nobody can be shown one, so that is
 *  said, and never whether there is any. */
const removingGone = (view: CaseView): View | null =>
  removingHere(
    view,
    { at: "proposals_of_gone" },
    { label: "screen.project.remove-gone", says: "screen.case.remove-gone-says" },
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
