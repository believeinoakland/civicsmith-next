// What a member does with a determination that stands: looking at it again after something moved, recording another in
// its place, and removing for good words that may not be held.

import { codeWord } from "@civicsmith/edge-words";
import { act, field, fold, form, layout, press, said, section, together, type View } from "@civicsmith/ui-shell";
import { findingsTicked, findingsToChoose } from "./making-rests.ts";
import { type Making, NOTHING_YET, type Rested, restedKey, WHOLE } from "./making-seen.ts";
import type { Judged, Known, MatterView } from "./matter-seen.ts";
import { wording } from "./matter-seen.ts";
import { OPS } from "./ops.ts";
import { asText, choosingAtOnce, courtBefore, line, small, space, wordsOf } from "./parts.ts";
import { groundOf, grounds } from "./removing.ts";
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
 *  the findings, the rules and their passages. No outcome, reading, note or cause is taken over. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function inItsPlace({ judged, things }: Known): Making {
  const { act: judgedAct, rests, norms, comparison, determination, project } = judged;
  const picked = (piece: { readonly document: unknown; readonly address: unknown }) => {
    const plain = { document: String(piece.document), address: String(piece.address) };
    return { ...plain, shown: pieceShown(things, plain) };
  };
  return {
    ...NOTHING_YET,
    inPlaceOf: String(determination),
    project: String(project),
    office: { id: String(judgedAct.office), shown: entityNamed(things, String(judgedAct.office)) },
    event:
      judgedAct.event === null
        ? null
        : { id: String(judgedAct.event), shown: eventInLine(things, String(judgedAct.event)) },
    shownBy: judgedAct.shownBy.map(picked),
    rested: rests.map((one) => restedKey(askedAs(one))),
    comparison: comparison === null ? null : String(comparison.proposal),
    rules: norms.map(({ norm, portion, rows }, at) => ({
      key: `n${at}`,
      norm: String(norm),
      shown: normNamed(things, String(norm)),
      texts: textsOf(things, String(norm)),
      portion: portion === null ? WHOLE : String(portion),
      outcome: null,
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
const eventInLine = (things: Things, id: string): View => {
  const read = things.read("event", id);
  return read.is === "read"
    ? line(said(codeWord("time", read.value.kind)), whenIt(read.value))
    : eventNamed(things, id);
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
    does: () => view.remember({ making: inItsPlace(known), naming: null, telling: null }),
  });

const AGAIN = "again";
/** Saying, after something moved, that every outcome stands, on the same findings as they are now or on others. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export function lookingAgain(view: MatterView, { judged }: Known): View | null {
  const { standing, stirred, determination, seen, rests, project } = judged;
  if (standing.is === "superseded" || (standing.is === "live" && stirred.length === 0)) return null;
  const others = view.memory.others;
  const court = courtBefore(view.readings.court, "reevaluate_determination");
  return section(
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
        choose: (value) => view.remember({ others: value === "others" ? String(project) : false }),
      }),
      others !== null && others !== false
        ? findingsToChoose(
            view,
            AGAIN,
            rests.map((one) => restedKey(askedAs(one))),
          )
        : null,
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
            const findings = others !== false ? findingsTicked(view, AGAIN, given) : null;
            if (findings !== null && findings.length === 0) return { missing: "screen.matter.finding-needed" };
            if (reason === null) return { missing: "screen.matter.again-why-needed" };
            return { determination: String(determination), seen: asText(seen), findings, reason };
          },
          then: () => view.remember({ others: null }),
        }),
      ),
    ),
  );
}

// ---- removing words for good ----

const TEXTS = "texts";
/** What members wrote on a determination, each by the act that wrote it. */
const textsWritten = ({ norms, cause, supersedes, lookedAgain }: Judged) =>
  [
    ...(cause === null ? [] : [{ is: cause.says, of: "screen.matter.cause" as const }]),
    ...(supersedes === null ? [] : [{ is: supersedes.why, of: "screen.matter.replaced-because" as const }]),
    ...lookedAgain.map(({ why }) => ({ is: why, of: "screen.matter.looked-again" as const })),
    ...norms.flatMap(({ rows }) =>
      rows.flatMap(({ note }) => (note === null ? [] : [{ is: note, of: "screen.matter.note" as const }])),
    ),
  ].filter(({ is }) => is.words !== null);

/** Removing for good what may not be held. An act's words go together, so each act is listed once. */
// canon:2fvj3r — Expunging
export function removingWords(view: MatterView, { judged }: Known): View | null {
  const byAct = new Map<
    string,
    { readonly words: View; readonly of: ReturnType<typeof textsWritten>[number]["of"] }[]
  >();
  for (const { is, of } of textsWritten(judged)) {
    const act = String(is.act);
    byAct.set(act, [...(byAct.get(act) ?? []), { words: wordsOf(is), of }]);
  }
  if (byAct.size === 0) return null;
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
          any: [...byAct].map(([value, all]) => ({
            value,
            words: together(...all.flatMap(({ of, words }) => [said(of), space, words, space])),
          })),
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
