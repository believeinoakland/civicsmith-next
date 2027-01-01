// The case as its owner looks it over before signing: what becomes permanent, each finding against the bar, what it
// leaves out, whom it names, its documents with what confirms each, its declared bias, and the page itself.

import { codeWord } from "@civicsmith/edge-words";
import type { CaseWant } from "@civicsmith/slice-case-check-forms";
import type { DraftSentence } from "@civicsmith/slice-case-drafts";
import {
  act,
  called,
  fold,
  grade,
  layout,
  list,
  paragraph,
  row,
  said,
  section,
  state,
  strong,
  subsection,
  toKeep,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { besideIt, readers } from "./case-left-out.ts";
import { mending } from "./case-mending.ts";
import { toldSaid } from "./case-people.ts";
import { searched } from "./case-record.ts";
import { type Draft, type Evidence, findingHere, isObservation } from "./case-seen.ts";
import { statedAs } from "./case-statements.ts";
import { timeline } from "./case-timeline.ts";
import { writtenBy } from "./case-writing.ts";
import { leftOutTold } from "./ceremony-left-out.ts";
import {
  type CeremonyView,
  checkedIn,
  documentsShown,
  materialNamed,
  preparedIn,
  theirsIn,
  which,
  wholeIn,
} from "./ceremony-seen.ts";
import { OPS, type Taken } from "./ops.ts";
import {
  asked,
  at,
  biasOf,
  byAndWhen,
  factsIn,
  isOwner,
  joined,
  line,
  note,
  pairOf,
  sentences,
  small,
  unreadSaid,
  valueIn,
  way,
} from "./parts.ts";
import { groundOf, removing } from "./removing.ts";

const toCase = (view: CeremonyView): View => {
  const { project, draft } = which(view);
  return layout("links", way(at("case", project, draft), "screen.publish.change-on-case"));
};

/** What can't be taken back once it is signed, and how little a fingerprint claims. */
// canon:aws2cd — A published fingerprint claims these bytes, this address, this date, this chain of custody, and no more
// canon:17htym — Publication is one-way
export function permanent(view: CeremonyView, draft: Draft): View {
  const { stands } = draft;
  const documents = documentsShown(view)?.filter(({ document }) => !isObservation(document)) ?? null;
  const count = (draft.parts.findings.words ?? []).length;
  return section(
    "screen.publish.permanent",
    layout(
      "stack",
      layout(
        "sheet",
        row({
          mark: withIcon("case"),
          words: strong(
            said({ key: "screen.published.edition", values: { edition: "edition" in stands ? stands.edition : 1 } }),
          ),
          beneath: line(
            said({ key: "screen.publish.findings-count", values: { count } }),
            documents === null
              ? null
              : said({ key: "screen.publish.documents-count", values: { count: documents.length } }),
          ),
          says: said(stands.as === "next_edition" ? "screen.publish.follows" : "screen.publish.first"),
        }),
      ),
      list([
        said("screen.publish.claims"),
        said("screen.publish.claims-not"),
        said("screen.publish.forward"),
        said("screen.publish.two-facts"),
      ]),
    ),
    { means: "screen.publish.permanent-means" },
  );
}

/** Each finding of the case beside the project's bar, by its question; the case has no strength. */
// canon:k1dpv8 — Every load-bearing finding of a case meets the project's bar
export function strengths(view: CeremonyView): View {
  return section(
    "screen.publish.strength",
    state(asked(view.readings.check), ({ given: { findings, bar } }) => [
      findings.length === 0
        ? note("screen.publish.strength-untold")
        : layout(
            "sheet",
            ...findings.map((one) =>
              row({
                key: one.finding,
                mark: withIcon("finding"),
                words: strong(findingHere(view, one.finding)),
                beneath: said(codeWord("case-document", one.role)),
                says: pairOf({ ...one, bar }),
              }),
            ),
          ),
      small(said("screen.case.no-strength")),
    ]),
    { means: "screen.publish.strength-means" },
  );
}

/** Sentences of the case, each with how it is stated where that is no fact. */
// canon:j08amc — A draft may carry a non-factual passage only labeled, and a published case only its author's opinion, marked as one
const words = (all: readonly DraftSentence[]): View =>
  list(all.map((one) => line(written(one.text), ...statedAs(one))));

/** What the case leaves out and who read that; what was searched, and the timeline, as they are computed. */
// canon:tngehn — The publishing ceremony, from a concluded finding to a published edition
export function leaves(view: CeremonyView, draft: Draft): View {
  const held = draft.parts.left_out.words;
  // Once the case is prepared, by the very text that would be signed.
  const text = wholeIn(view)?.text ?? null;
  return section(
    codeWord("case-document", "left_out"),
    layout(
      "stack",
      writtenBy(draft.parts.left_out),
      held === null || (held.sentences.length === 0 && held.exclusions.length === 0)
        ? draft.parts.left_out.removed === null
          ? note("screen.publish.leaves-unsaid")
          : null
        : layout(
            "stack",
            held.sentences.length === 0 ? null : words(held.sentences),
            held.exclusions.length === 0
              ? null
              : layout(
                  "sheet",
                  ...held.exclusions.map(({ key, what, why }) =>
                    row({ key, mark: withIcon("sever"), words: written(what), beneath: written(why) }),
                  ),
                ),
          ),
      // Who read the statement is told of the draft's as it now stands, which is another once the draft changed.
      theirsIn(view)?.draftMoved === true ? null : readers(view, draft),
      toCase(view),
      text === null ? besideIt(view) : besideIt(view, factsIn(text)),
      leftOutTold(view),
    ),
    { means: "screen.case.left-out-means" },
  );
}
/** By the draft's copy; or by the facts of the text that was prepared, where they are given. */
export const computed = (
  view: CeremonyView,
  draft: Draft,
  facts: Pick<Evidence, "searched" | "timeline"> | null = null,
): readonly View[] =>
  facts === null
    ? [searched(view), timeline(view, draft, false)]
    : [searched(view, facts.searched ?? null), timeline(view, draft, false, facts.timeline ?? null)];

/** Whom the case names, each with why it may. */
export function named(view: CeremonyView, draft: Draft): View {
  const all = draft.parts.people.words ?? [];
  const facts = draft.parts.person_facts.words ?? [];
  return section(
    codeWord("case-document", "people"),
    layout(
      "stack",
      writtenBy(draft.parts.people),
      all.length === 0
        ? draft.parts.people.removed === null
          ? note("screen.case.people-none")
          : null
        : layout(
            "sheet",
            ...all.map(({ key, name, told, basis, beside }) =>
              row({
                key,
                mark: withIcon("subject"),
                words: strong(called(name)),
                beneath: line(
                  toldSaid(told),
                  said(codeWord("case-document", basis)),
                  beside === null ? null : sentences(said("screen.case.person-beside-is"), written(beside)),
                ),
              }),
            ),
          ),
      facts.length === 0
        ? null
        : subsection(
            codeWord("case-drafts", "person_facts"),
            list(facts.map(({ fact, why }) => line(strong(called(fact)), written(why)))),
          ),
      toCase(view),
    ),
    { means: "screen.case.people-means" },
  );
}

const isUnconfirmed = (want: CaseWant): want is Extract<CaseWant, { want: "self_attested_acknowledged" }> =>
  want.want === "self_attested_acknowledged";

/** Removing for good the reason somebody gave for relying on a document that nothing outside confirms. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
const reasonRemoved = (view: CeremonyView, document: string): View =>
  removing(view, `relied-${document}`, {
    says: "screen.publish.reason-removed-says",
    act: act(OPS.expungeFromChecks, {
      key: document,
      reason: "asked",
      args: (given) => {
        const ground = groundOf(view, given);
        const { project, draft } = which(view);
        return "missing" in ground
          ? ground
          : ({ project, places: [{ draft, document }], ...ground, reason: given.reason } as Taken<"expungeFromChecks">);
      },
      then: () => view.remember({ removing: null, ground: null }),
    }),
  });

/** Each document with its grade and whether something outside the team confirms its capture; one that nothing does is
 *  asked for again, and then an owner says why the case relies on it. */
// canon:jnt858 — A co-attested Grade B is sufficient to publish
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
export function documents(view: CeremonyView, draft: Draft): View {
  const all = documentsShown(view);
  const lacking = (checkedIn(view)?.wants ?? []).filter(isUnconfirmed);
  const others = lacking.filter(({ document }) => !all?.some((one) => one.document === document));
  return section(
    "screen.publish.documents",
    layout(
      "stack",
      note("screen.publish.documents-say"),
      all === null ? unreadSaid(asked(view.readings.check)) : null,
      all !== null && all.length === 0 ? note("screen.publish.documents-none") : null,
      (all ?? []).length + others.length === 0
        ? null
        : layout(
            "sheet",
            ...(all ?? []).map((one) => {
              const want = lacking.find(({ document }) => document === one.document);
              return row({
                key: `document-${one.document}`,
                mark: withIcon(isObservation(one.document) ? "testimony" : "document"),
                words: strong(materialNamed(view, one.document)),
                end: one.grade === null ? null : grade({ scale: "capture", letter: one.grade }),
                // An observation is its member's word, which nothing outside the team confirms as it does a capture.
                beneath: isObservation(one.document)
                  ? null
                  : line(
                      said(one.coAttested ? "screen.publish.confirmed" : "screen.publish.unconfirmed"),
                      one.lacking.length === 0
                        ? null
                        : sentences(
                            said("screen.case.ready-lacking"),
                            joined(one.lacking.map((what) => said(codeWord("case-evidence", what)))),
                          ),
                    ),
                says: layout(
                  "stack",
                  one.acknowledged === null
                    ? null
                    : layout(
                        "stack",
                        paragraph(said("screen.publish.relied-on-by"), called(" "), written(one.acknowledged.reason)),
                        small(byAndWhen(one.acknowledged.by, one.acknowledged.at)),
                        isOwner(view) ? reasonRemoved(view, one.document) : null,
                      ),
                  ...one.accounts.map((account) =>
                    small(
                      line(
                        sentences(said("screen.publish.account"), written(account.words)),
                        byAndWhen(null, account.at),
                        account.inTheCase ? null : said("screen.publish.account-not-shown"),
                      ),
                    ),
                  ),
                  want === undefined ? null : mending(view, draft, want),
                ),
              });
            }),
            ...others.map((want) =>
              row({
                key: `document-${want.document}`,
                mark: withIcon("document"),
                words: strong(materialNamed(view, want.document)),
                beneath: said("screen.publish.unconfirmed"),
                says: mending(view, draft, want),
              }),
            ),
          ),
      small(said("screen.publish.account-how")),
    ),
    { means: "screen.publish.documents-means" },
  );
}

/** The bias in force, and what the publisher says of it for this edition. */
// canon:r61a2m — The acknowledgment is given anew for each edition, and may say the same as the last
export function declaredBias(view: CeremonyView, draft: Draft): View {
  const held = draft.parts.acknowledgment.words ?? [];
  return section(
    "screen.case.bias",
    layout(
      "stack",
      state(asked(view.readings.lens), ({ lens }) =>
        lens.inForce === true
          ? small(sentences(said("screen.case.bias-in-force"), joined(lens.sets.map(({ title }) => called(title)))))
          : small(said("undetermined" in lens ? "screen.case.bias-untold" : "screen.case.bias-none")),
      ),
      writtenBy(draft.parts.acknowledgment),
      held.length > 0
        ? words(held)
        : draft.parts.acknowledgment.removed === null
          ? note("screen.publish.bias-unsaid")
          : null,
      small(said("screen.publish.bias-fixed")),
      small(said("screen.case.bias-never-blocks")),
      layout(
        "links",
        way(biasOf(which(view).project), "screen.case.to-bias"),
        way(at("case", which(view).project, which(view).draft), "screen.publish.change-on-case"),
      ),
    ),
    { means: "screen.publish.bias-means" },
  );
}

/** The page as a stranger will read it: the prepared text, whole, its last line apart, which holds the same facts for a
 *  program. */
export function preview(view: CeremonyView): View {
  const read = preparedIn(view);
  const text = wholeIn(view)?.text ?? null;
  const lines = text === null ? [] : text.split("\n");
  const last = lines.findLastIndex((one) => one !== "");
  return section(
    "screen.publish.preview",
    layout(
      "stack",
      text === null
        ? (unreadSaid(read) ??
            note(valueIn(read)?.unseen === true ? "screen.publish.preview-unseen" : "screen.publish.preview-none"))
        : layout(
            "stack",
            note(theirsIn(view) === null ? "screen.publish.preview-say" : "screen.publish.preview-say-agree"),
            fold(
              "preview",
              "screen.publish.preview-open",
              layout(
                "stack",
                layout(
                  "passage",
                  ...lines
                    .slice(0, last)
                    .filter((one) => one.trim() !== "")
                    .map((one) => paragraph(written(one))),
                ),
                subsection("screen.publish.preview-facts", toKeep({ text, file: "case.txt", shown: false })),
              ),
            ),
          ),
    ),
    { means: "screen.publish.preview-means" },
  );
}
