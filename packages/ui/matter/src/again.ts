// What a member does with a determination that stands: looking again at the findings it rests on, setting it out anew in
// its place, and removing for good words that may not be held. None of these gives or changes an outcome.

import { act, field, fold, form, layout, type Phrase, press, said, together, type View } from "@civicsmith/ui-shell";
import { findingsTicked, findingsToChoose } from "./making-rests.ts";
import { type Making, NOTHING_YET, type Rested, restedKey, WHOLE } from "./making-seen.ts";
import { alsoKnown, type Harm, harmOn, type Judged, type Known, type MatterView, wording } from "./matter-seen.ts";
import { OPS } from "./ops.ts";
import { asText, choosingAtOnce, courtBefore, line, type Said, small, space, valueIn, wordsOf } from "./parts.ts";
import { groundOf, grounds } from "./removing.ts";
import { isTold } from "./rule-seen.ts";
import { entityNamed, eventNamed, normNamed, pieceShown, type Things, whenIt } from "./things.ts";

/** A finding a determination rests on, as an op is given it. */
const askedAs = (one: Judged["rests"][number]): Rested =>
  one.from === "published"
    ? { from: "published", case: String(one.at.case), edition: one.at.edition, finding: String(one.finding) }
    : one.from === "held"
      ? { from: "held", preparation: String(one.preparation), finding: String(one.finding) }
      : {
          from: "accepted",
          imported: String(one.finding.imported),
          edition: one.finding.edition,
          finding: String(one.finding.finding),
        };

/** The form for one in its place begins with the facts the earlier one names, each to be changed: the act, what shows it,
 *  the findings, the rules and their passages. No note is taken over. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function inItsPlace({ judged, things }: Known): Making {
  const { act: theAct, rests, norms, comparison, determination, project } = judged;
  const picked = (piece: { readonly document: unknown; readonly address: unknown }) => {
    const plain = { document: String(piece.document), address: String(piece.address) };
    return { ...plain, shown: pieceShown(things, plain) };
  };
  return {
    ...NOTHING_YET,
    inPlaceOf: String(determination),
    project: String(project),
    office: { id: String(theAct.office), shown: entityNamed(things, String(theAct.office)) },
    event:
      theAct.event === null
        ? null
        : { id: String(theAct.event), shown: eventInLine(things, String(theAct.event), String(theAct.office)) },
    shownBy: theAct.shownBy.map(picked),
    rested: rests.map((one) => restedKey(askedAs(one))),
    comparison: comparison === null ? null : String(comparison.proposal),
    rules: norms.map(({ norm, portion, rows }, at) => ({
      key: `n${at}`,
      norm: String(norm),
      shown: normNamed(things, String(norm)),
      texts: textsOf(things, String(norm)),
      portion: portion === null ? WHOLE : String(portion),
      found: [],
      rows: rows.map(({ requires, did }, nth) => ({
        key: `n${at}-${nth}`,
        requires: picked(requires),
        how: did === null ? ("none" as const) : "piece" in did ? ("piece" as const) : ("calculation" as const),
        did: did !== null && "piece" in did ? picked(did.piece) : null,
        calculation: did !== null && "calculation" in did ? String(did.calculation) : null,
      })),
    })),
  };
}
const eventInLine = (things: Things, id: string, office: string): View => {
  const read = things.read("event", id);
  return line(eventNamed(things, id, office), read.is === "read" ? whenIt(read.value) : null);
};
const textsOf = (things: Things, norm: string): readonly string[] => {
  const read = things.read("norm", norm);
  return read.is === "read" && read.value.norm.held.state === "text"
    ? [...new Set(read.value.norm.held.text.map(({ document }) => String(document)))]
    : [];
};

/** Replacing it, which one that a later one replaced isn't offered. */
export const replacing = (view: MatterView, known: Known): View =>
  press({
    key: "replace",
    label: "screen.matter.replace",
    means: "screen.matter.replace-means",
    does: () => view.remember({ making: inItsPlace(known), causing: null, open: null }),
  });

/** The same form, from a rule of which there is no list, where a member sets its words beside what was done. */
// canon:qqqxdc — A norm without a published list gets no outcome: its words stand beside the facts
export const besideDone = (view: MatterView, known: Known): View =>
  press({
    key: "beside-done",
    label: "screen.matter.set-beside-done",
    means: "screen.matter.replace-means",
    does: () => view.remember({ making: inItsPlace(known), causing: null, open: null }),
  });

const AGAIN = "again";
/** Saying, after something moved, on which findings it rests: the same ones as they are now, or others. It says nothing of
 *  an outcome. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export function lookingAgain(view: MatterView, { judged }: Known): View | null {
  const { standing, stirred, determination, seen, rests } = judged;
  if (standing.is === "superseded" || (standing.is === "live" && stirred.length === 0)) return null;
  const others = view.memory.others;
  const court = courtBefore(view.readings.court, "reevaluate_determination");
  return fold(
    "look-again",
    "screen.matter.look-again",
    form(
      layout("note", said("screen.matter.look-again-says")),
      choosingAtOnce({
        name: "findings-now",
        label: "screen.matter.findings-now",
        all: [
          { value: "same", words: said("screen.matter.same-findings") },
          { value: "others", words: said("screen.matter.other-findings") },
        ],
        stands: others === null ? null : others === false ? "same" : "others",
        choose: (value) => view.remember({ others: value === "others" && String(judged.project) }),
      }),
      others === null || others === false
        ? null
        : findingsToChoose(
            view,
            AGAIN,
            rests.map((one) => restedKey(askedAs(one))),
          ),
      field({ name: "again-why", label: "screen.matter.again-why", takes: "lines", ownWords: true, most: 2000 }),
      court.note,
      layout(
        "acts",
        act(OPS.reevaluate, {
          reason: "own",
          ...court.after,
          args: (given) => {
            const reason = wording(given, "again-why");
            if (others === null) return { missing: "screen.matter.findings-now-needed" };
            const findings = others === false ? null : findingsTicked(view, AGAIN, given);
            if (findings !== null && findings.length === 0) return { missing: "screen.matter.finding-needed" };
            if (reason === null) return { missing: "screen.matter.again-why-needed" };
            return { determination: String(determination), seen: asText(seen), findings, reason };
          },
          then: ({ written: { determination: now } }) => view.remember({ others: null, opened: alsoKnown(view, now) }),
        }),
      ),
    ),
  );
}

// ---- removing words for good ----

const TEXTS = "texts";
type Title = { readonly is: Said & { readonly act: unknown }; readonly of: Phrase };
/** What members wrote on one part of what came of the act. */
const textsOfPart = ({ affected, measure, extent, addressed, replaces }: Harm["parts"][number]): readonly Title[] => [
  ...("says" in affected ? [{ is: affected.says, of: "screen.matter.harm-who" as const }] : []),
  ...("each" in measure ? [{ is: measure.each, of: "screen.matter.harm-each" as const }] : []),
  ...(extent.state === "assessed" ? [{ is: extent.how, of: "screen.matter.assessed-how" as const }] : []),
  ...(extent.state === "undetermined" ? [{ is: extent.why, of: "screen.matter.harm-unknown" as const }] : []),
  ...addressed.map(({ why }) => ({ is: why, of: "screen.matter.righted-why" as const })),
  ...(replaces === null ? [] : [{ is: replaces.why, of: "screen.matter.revised-because" as const }]),
];
/** What members wrote on a determination, on what came of it and on what cured it, each by the act that wrote it: also why something was left out of a question,
 *  and what a sum of money is. */
const textsWritten = (
  { norms, cause, supersedes, lookedAgain, curedBy }: Judged,
  harm: Harm | null,
): readonly Title[] =>
  [
    ...(harm?.parts ?? []).filter((part) => isTold({ norms }, part)).flatMap(textsOfPart),
    ...curedBy
      .filter((cure) => isTold({ norms }, cure))
      .flatMap(({ why, ended }) => [
        ...(why === null ? [] : [{ is: why, of: "screen.matter.cure-why" as const }]),
        ...(ended === null ? [] : [{ is: ended.why, of: "screen.matter.cure-ended" as const }]),
      ]),
    ...(cause === null ? [] : [{ is: cause.says, of: "screen.matter.cause" as const }]),
    ...(supersedes === null ? [] : [{ is: supersedes.why, of: "screen.matter.replaced-because" as const }]),
    ...lookedAgain.map(({ why }) => ({ is: why, of: "screen.matter.looked-again" as const })),
    ...norms.flatMap(({ rows }) =>
      rows.flatMap(({ note }) => (note === null ? [] : [{ is: note, of: "screen.matter.note" as const }])),
    ),
    ...norms.flatMap(({ answers }) =>
      answers.flatMap(({ laid, leftOut, sums }) => [
        ...laid.flatMap(({ handed }) =>
          handed === null || handed.said === null
            ? []
            : [{ is: handed.said.from, of: "screen.matter.handed-by" as const }],
        ),
        ...leftOut.map(({ says }) => ({ is: says, of: "screen.matter.why-left-out" as const })),
        ...sums.flatMap(({ said: is }) => (is === null ? [] : [{ is, of: "screen.matter.sum-said" as const }])),
      ]),
    ),
  ].filter(({ is }) => is.words !== null);

/** Removing for good what may not be held. An act's words go together, so each act is listed once. What was once said of
 *  the cause can go too, though the page gives it no more: it is told by which it was, the oldest first. */
// canon:2fvj3r — Expunging
export function removingWords(view: MatterView, { judged }: Known): View | null {
  const byAct = new Map<string, readonly Title[]>();
  for (const one of textsWritten(judged, valueIn(harmOn(view))?.harm ?? null)) {
    const act = String(one.is.act);
    const before = byAct.get(act) ?? [];
    // One text may stand in several places, as what several sums are.
    if (!before.some(({ is, of }) => is.words === one.is.words && of === one.of)) byAct.set(act, [...before, one]);
  }
  const earlier = judged.causesSaid
    .map((act, at) => ({ act: String(act), nth: at + 1 }))
    .filter(({ act }) => !byAct.has(act));
  if (byAct.size + earlier.length === 0) return null;
  const { ground } = view.memory;
  return fold(
    "removing",
    "screen.project.remove-words",
    form(
      layout("note", said("screen.matter.removing-says")),
      field({
        name: TEXTS,
        label: "screen.matter.which-words",
        takes: {
          any: [
            ...[...byAct].map(([value, all]) => ({
              value,
              words: together(...all.flatMap(({ of, is }) => [said(of), space, wordsOf(is), space])),
            })),
            ...earlier.map(({ act: value, nth }) => ({
              value,
              words: said({ key: "screen.matter.cause-said-before", values: { nth } }),
            })),
          ],
        },
      }),
      grounds(ground, TEXTS, (to) => view.remember({ ground: to })),
      small(said("screen.intake.reason-stays")),
      layout(
        "acts",
        act(OPS.expungeFromDeterminations, {
          reason: "asked",
          args: (given) => {
            const what = given.ticked(TEXTS).map((one) => ({ act: one }));
            if (what.length === 0) return { missing: "screen.project.texts-needed" };
            const why = groundOf(ground, TEXTS, given);
            return "missing" in why ? why : { what, ...why, reason: given.reason };
          },
          then: () => view.remember({ ground: null }),
        }),
      ),
    ),
  );
}
