// What a draft leaves out: its sentences and each thing left out, by name and with why; who wrote it and who else read
// it; and saying that one read it.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  expunged,
  field,
  fold,
  form,
  layout,
  row,
  said,
  section,
  state,
  strong,
  subsection,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { confirming, sayingAgain } from "./case-confirming.ts";
import {
  type CaseView,
  type Draft,
  draftOf,
  type Evidence,
  evidenceOf,
  findingHere,
  isOpenTo,
  mayWrite,
  projectOf,
} from "./case-seen.ts";
import { adding, SENTENCE_MAX, sentencesOf } from "./case-statements.ts";
import { type Changed, changedIn, opening, overtaken, saving, sentencesBack, writtenBy } from "./case-writing.ts";
import { leftOutStated } from "./left-out-stated.ts";
import { OPS } from "./ops.ts";
import {
  asked,
  byAndWhen,
  courtOver,
  formDone,
  formOf,
  line,
  member,
  missing,
  orNull,
  sentences,
  told,
} from "./parts.ts";

type LeftOut = NonNullable<Draft["parts"]["left_out"]["words"]>;
type Exclusion = LeftOut["exclusions"][number];
const NONE: LeftOut = { sentences: [], exclusions: [] };
const whole = ({ sentences: said, exclusions }: LeftOut, more: { sentences?: unknown; exclusions?: unknown } = {}) => ({
  sentences: sentencesBack(said),
  exclusions,
  ...more,
});

/** Something named as left out, and why, which is another statement: `writes` is which, as the member opened it, or a new
 *  one. */
function naming(view: CaseView, draft: Draft, now: LeftOut, writes: Changed<Exclusion> | null): View {
  const part = draft.parts.left_out;
  const {
    was: one,
    form: name,
    at,
    over,
  } = writes ?? { was: undefined, form: "exclusion", at: null, over: part.stamp };
  const of = formOf(view, name);
  return form(
    writes === null ? null : overtaken(view, part, at),
    field({
      name: `${of}-what`,
      label: "screen.case.exclusion-what",
      help: "screen.case.exclusion-what-help",
      takes: "line",
      ownWords: true,
      most: SENTENCE_MAX,
      ...(one !== undefined && { starts: one.what }),
    }),
    field({
      name: `${of}-why`,
      label: "screen.case.exclusion-why",
      help: "screen.case.exclusion-why-help",
      takes: "lines",
      ownWords: true,
      most: SENTENCE_MAX,
      ...(one !== undefined && { starts: one.why }),
    }),
    layout(
      "acts",
      saving(view, {
        ...{
          part: "left_out",
          over,
          key: of,
          form: name,
          label: at === null ? "screen.case.exclusion-add" : "screen.case.save",
        },
        words: ({ typed }) => {
          const [what, why] = [orNull(typed(`${of}-what`)), orNull(typed(`${of}-why`))];
          if (what === null) return missing("screen.case.exclusion-what-needed");
          if (why === null) return missing("screen.case.exclusion-why-needed");
          return whole(now, {
            exclusions:
              at === null
                ? [...now.exclusions, { key: null, what, why }]
                : now.exclusions.map((each, place) => (place === at ? { ...each, what, why } : each)),
          });
        },
      }),
    ),
  );
}

/** Who else read the statement as it now stands: each, in their own words; or that nobody but its author did. */
// canon:jwzyms — The document states the acknowledgments of the statement, or that only its author acknowledged it
export function readers(view: CaseView, draft: Draft): View {
  const { stamp, words } = draft.parts.left_out;
  const read = asked(view.readings.copy);
  return subsection(
    "screen.case.readers",
    layout(
      "stack",
      layout("small", said("screen.case.readers-say")),
      state(
        read,
        ({ readings: { read: all, writer } }) => {
          const mine = all.some(({ by }) => "member" in by && by.member === view.me?.member);
          const may = isOpenTo(view, draft) && writer !== null && writer !== view.me?.member && !mine;
          const of = formOf(view, "acknowledge");
          return [
            all.length === 0
              ? layout("note", said("screen.case.readers-none"))
              : layout(
                  "sheet",
                  ...all.map(({ by, words: theirs, at }, place) =>
                    row({
                      key: `reader-${place}`,
                      mark: withIcon("accepted"),
                      words:
                        "member" in by
                          ? member(by.member)
                          : by.recipient === null
                            ? expunged
                            : line(called(by.recipient), said("screen.case.outside-reader")),
                      beneath: byAndWhen(null, at),
                      says: theirs === null ? expunged : written(theirs),
                    }),
                  ),
                ),
            !may
              ? null
              : form(
                  courtOver(view, OPS.acknowledgeStatement),
                  field({
                    name: of,
                    label: "screen.case.acknowledge-words",
                    help: "screen.case.acknowledge-help",
                    takes: "lines",
                    ownWords: true,
                    most: SENTENCE_MAX,
                  }),
                  layout(
                    "acts",
                    act(OPS.acknowledgeStatement, {
                      reason: "own",
                      args: ({ typed }) => {
                        const mineSaid = orNull(typed(of));
                        return mineSaid === null
                          ? missing("screen.case.acknowledge-needed")
                          : {
                              project: projectOf(view.address),
                              draft: draftOf(view.address) ?? "",
                              statement: stamp,
                              words: mineSaid,
                            };
                      },
                      ...told(view, OPS.acknowledgeStatement),
                      then: () => view.remember(formDone(view, "acknowledge")),
                    }),
                  ),
                ),
          ];
        },
        { none: () => words === null, empty: layout("note", said("screen.case.readers-nothing-yet")) },
      ),
    ),
  );
}

/** What Civicsmith states beside it: by the evidence of the draft's copy, or by the facts given, as of a prepared text, whose
 *  findings have the keys of that text. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
export const besideIt = (
  view: CaseView,
  facts: Pick<Evidence, "leftOut" | "determinations" | "chain" | "findings" | "materials"> | null = evidenceOf(view),
) =>
  leftOutStated(facts, (key) => {
    const question = facts?.chain?.find((one) => one.key === key)?.inquiry;
    return question === undefined ? said("screen.case.a-finding") : findingHere(view, String(question));
  });

// canon:23zjx3 — A case cannot be signed before its statement of what was left out is authored, and confirmed anew for each edition
// canon:ac84h9 — The statement's writer and the case's publisher are two acts and two names
export function leftOut(view: CaseView, draft: Draft): View {
  const part = draft.parts.left_out;
  const now = part.words ?? NONE;
  const may = mayWrite(view, draft);
  const writes = may ? changedIn(view, "left_out", part, now.exclusions, ({ key }) => key) : null;
  const isEmpty = now.sentences.length === 0 && now.exclusions.length === 0;
  return section(
    codeWord("case-document", "left_out"),
    layout(
      "stack",
      isEmpty && part.removed === null ? layout("note", said("screen.case.left-out-none")) : null,
      confirming(view, draft, "left_out", () => whole(now)),
      sentencesOf(view, draft, "left_out", now.sentences, (all) => whole(now, { sentences: all })),
      now.exclusions.length === 0
        ? null
        : layout(
            "sheet",
            ...now.exclusions.map((one, at) =>
              row({
                key: one.key,
                mark: withIcon("finding"),
                words: sentences(said("screen.case.left-out"), strong(written(one.what))),
                beneath: sentences(said("screen.case.why"), written(one.why)),
                says: writes?.at === at ? naming(view, draft, now, writes) : null,
                end: may
                  ? layout(
                      "acts",
                      opening(
                        view,
                        { part: "left_out", stamp: part.stamp, key: one.key, was: one },
                        "screen.case.change",
                        "screen.case.change-means",
                      ),
                      saving(view, {
                        ...{ part: "left_out", over: part.stamp, key: `out-${one.key}`, tone: "quiet" },
                        label: "screen.case.take-out",
                        words: () => whole(now, { exclusions: now.exclusions.filter((_, place) => place !== at) }),
                      }),
                    )
                  : null,
              }),
            ),
          ),
      writes?.at === null ? naming(view, draft, now, writes) : null,
      writtenBy(part),
      isEmpty ? sayingAgain(view, draft, "left_out") : null,
      may
        ? adding(view, draft, "left_out", now.sentences, {
            label: "screen.case.left-out-write",
            help: "screen.case.left-out-help",
            wrap: (all) => whole(now, { sentences: all }),
          })
        : null,
      !may
        ? null
        : now.exclusions.length === 0
          ? naming(view, draft, now, null)
          : fold("exclusion-more", "screen.case.exclusion-more", naming(view, draft, now, null)),
      may ? layout("note", said("screen.case.left-out-silence")) : null,
      readers(view, draft),
      besideIt(view),
    ),
    { means: "screen.case.left-out-means" },
  );
}
