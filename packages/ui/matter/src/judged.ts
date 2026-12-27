// What a determination says: for each rule what it asks, what was done and the outcome; whom the rule binds and whether
// it was in force; what the judgment rests on; what moved under it; and the finding in its published form.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  changed,
  day,
  expunged,
  facts,
  gap,
  layout,
  link,
  list,
  origin,
  row,
  said,
  screenAddress,
  section,
  strong,
  subsection,
  thing,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { dateShown } from "./dates.ts";
import { figureText } from "./figures.ts";
import { type Judged, type Known, questionOf, showsOf } from "./matter-seen.ts";
import { AT, asText, byWhom, joined, line, matterAt, sentences, small, space, wordsOf } from "./parts.ts";
import {
  entityNamed,
  eventNamed,
  normNamed,
  pieceShown,
  questionNamed,
  shownBy,
  type Things,
  whenIt,
} from "./things.ts";

type NormJudged = Judged["norms"][number];
type Row = NormJudged["rows"][number];

/** A rule by its citation, and the part of it that is meant. */
export const ruleOf = (things: Things, { norm, portion }: Pick<NormJudged, "norm" | "portion">): View =>
  joined([
    normNamed(things, String(norm)),
    portion === null ? null : said({ key: "screen.standard.provision", values: { path: String(portion) } }),
  ]);

// ---- the heading ----

/** The act: what kind of event it was, whose act, and when. */
export const actNamed = ({ judged: { act }, things }: Known): View => {
  const event = act.event === null ? null : things.read("event", String(act.event));
  return line(
    act.event === null ? gap("withheld") : eventNamed(things, String(act.event)),
    entityNamed(things, String(act.office)),
    event?.is === "read" ? whenIt(event.value) : null,
  );
};

/** Each rule with its own outcome as it reads now, and never one for all. */
// canon:c4nwjv — A determination names one act and one or more norms, with an outcome for each norm
export const outcomesInLine = ({ judged: { norms }, things }: Known): View =>
  joined(norms.map((one) => together(outcomeOf(one), called(" – "), ruleOf(things, one))));
/** An outcome as it reads: one that something moved under is undetermined, whatever a member found. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
const outcomeOf = ({ outcome }: NormJudged): View =>
  outcome === "undetermined"
    ? undetermined(said("screen.matter.since-moved"))
    : strong(said(codeWord("determinations", outcome)));

// ---- how it stands ----

/** What moved under it, by which it reads undetermined, or which changes no outcome but is worth a look; or that a later
 *  one took its place. */
// canon:cyhzyr — Matter
export function howItStands({ judged: { standing, stirred } }: Known): View | null {
  if (standing.is === "superseded")
    return layout(
      "note",
      sentences(said("screen.matter.superseded"), link(matterAt(String(standing.by)), said("screen.matter.see-later"))),
    );
  const because = standing.is === "undetermined" ? standing.because : [];
  if (standing.is === "live" && stirred.length === 0) return null;
  return section(
    "screen.matter.what-moved",
    layout(
      "stack",
      standing.is !== "undetermined"
        ? layout("note", said("screen.matter.stirred-says"))
        : layout("note", said("screen.matter.undetermined-says")),
      because.length === 0
        ? standing.is === "undetermined"
          ? small(said("screen.matter.cause-withheld"))
          : null
        : list(because.map((code) => said(codeWord("determinations", code)))),
      stirred.length === 0 ? null : list(stirred.map((code) => changed(codeWord("determinations", code)))),
    ),
  );
}

// ---- each rule ----

/** Whether a rule was in force on the day of the act, and why; and whether it binds the office. An undetermined one says
 *  its reason, and what is withheld says so. */
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
// canon:z17m3g — "In force on this date?" has four answers, each with its reason
function forceOf(things: Things, inForce: NormJudged["inForce"]): View {
  if (inForce === null) return gap("withheld");
  const { answer, reason } = inForce;
  const names = (ids: readonly unknown[]): View => joined(ids.map((id) => normNamed(things, String(id))));
  const because = ((): View => {
    if ("covered" in reason) {
      const { start, end } = reason.covered;
      const bound = (one: typeof start): View | null =>
        !one.stated ? null : "date" in one ? dateShown(asText(one.date.value)) : said("screen.matter.day-of-an-event");
      return line(
        together(said("screen.standard.began"), space, bound(start) ?? said("screen.subject.no-start")),
        bound(end) ?? said("screen.subject.no-end"),
      );
    }
    if ("knownThrough" in reason) return said("screen.matter.known-through");
    if ("excludedBy" in reason)
      return said(reason.excludedBy === "start" ? "screen.standard.before-start" : "screen.standard.after-end");
    if ("overriddenBy" in reason)
      return together(said("screen.standard.overridden-by"), space, names([reason.overriddenBy.norm]));
    if ("boundNotStated" in reason)
      return said(reason.boundNotStated === "start" ? "screen.standard.start-untold" : "screen.standard.end-untold");
    if ("eventUndated" in reason) return said("screen.standard.event-undated");
    if ("versionsCover" in reason)
      return together(said("screen.standard.versions-cover"), space, names(reason.versionsCover));
    if ("noVersionDecides" in reason)
      return together(said("screen.standard.no-version"), space, names(reason.noVersionDecides));
    if ("textNotHeld" in reason) return said("screen.standard.text-not-held");
    return together(said("screen.standard.past-current"), space, dateShown(asText(reason.pastCurrentThrough)));
  })();
  const removed = (inForce.removed ?? []).length > 0 ? small(said("screen.matter.force-removed")) : null;
  return answer === "undetermined"
    ? together(undetermined(because), removed)
    : together(line(said(codeWord("norms.in-force-answer.answer", answer)), because), removed);
}
const bindsOf = (binds: NormJudged["binds"]): View =>
  binds === null
    ? gap("withheld")
    : binds.answer === "undetermined"
      ? undetermined(said(codeWord("norm-binding", binds.why)))
      : said(binds.answer === "binds" ? "screen.matter.binds" : "screen.matter.binds-not");

/** What was done, on one row: a passage; what a calculation came to and out of how many, with what stands behind it; or
 *  that the record doesn't show it. */
// canon:rq3rct — A comparison row for conduct over many acts carries a calculation with its denominator
function didShown(things: Things, did: Row["did"]): View {
  if (did === null) return undetermined(said("screen.matter.because-unshown"));
  if ("piece" in did)
    return pieceShown(things, { document: String(did.piece.document), address: String(did.piece.address) });
  const { calculation, value, outOf, chosen, standings, stale } = did;
  const lead = thing({
    kind: "calculation",
    id: String(calculation),
    name: said("screen.matter.a-calculation"),
    card: [said("screen.matter.a-calculation")],
  });
  return layout(
    "stack",
    value === null || outOf === null
      ? together(lead, space, undetermined(said("screen.money.unread")))
      : line(together(valueShown(value), space, said("screen.matter.out-of"), space, valueShown(outOf)), lead),
    behindIt({ chosen, standings, stale }),
  );
}
type Behind = Pick<Extract<Row["did"], { readonly calculation: unknown }>, "chosen" | "standings" | "stale">;
/** What stands behind a calculation's result: whether it has changed since, and how settled its figures are. */
export const behindIt = ({ chosen, standings, stale }: Behind): View =>
  small(
      stale === true
        ? changed(codeWord("determinations", "stale"))
        : stale === null
          ? undetermined(said("screen.matter.stale-untold"))
          : null,
      chosen === null ? null : said("screen.matter.figures-chosen"),
      standings === null || standings.length === 0
        ? null
        : together(
            said("screen.matter.figures-stand"),
            space,
            joined(standings.map((one) => said(codeWord("calc.standing", one)))),
          ),
    );
type Value = NonNullable<Extract<Row["did"], { readonly value: unknown }>["value"]>;
/** What a calculation came to, or why it came to nothing. */
export function valueShown(value: Value): View {
  if ("figure" in value) return called(figureText(value.figure));
  if ("undetermined" in value) return undetermined(said(codeWord("calc", value.undetermined.why)));
  return "comparison" in value
    ? said(codeWord("analysis", value.comparison))
    : said({ key: "screen.calculation.rows", values: { count: value.rows } });
}
/** One rule: its own words and whether it applied, beside what was done; the outcome; and what is left open. One that
 *  was kept is shown with the same care as one that was broken. */
// canon:7kx8wp — A compliant determination is recorded with the same care as a noncompliant one, and may start a plan
export function ruleJudged({ things }: Known, one: NormJudged, extra: ViewPart = null): View {
  const { rows, disagrees, questions, changed: isChanged, determined, outcome, inForce, binds } = one;
  return section(
    { thing: ruleOf(things, one) },
    layout(
      "stack",
      facts([
        ["screen.matter.outcome-is", outcomeOf(one)],
        ...(outcome === "undetermined"
          ? [["screen.matter.found-before", said(codeWord("determinations", determined))] as const]
          : []),
        ["screen.matter.in-force-then", forceOf(things, inForce)],
        ["screen.matter.whom-it-binds", bindsOf(binds)],
      ]),
      isChanged ? small(changed("screen.matter.rule-changed")) : null,
      ...rows.map((each, at) => rowShown(things, each, `${String(one.norm)}-${at}`)),
      disagrees ? small(said("screen.matter.disagrees")) : null,
      questions.length === 0
        ? null
        : together(
            strong(said("screen.matter.left-open")),
            list(questions.map((question) => questionNamed(things, String(question)))),
          ),
      extra,
    ),
  );
}
const rowShown = (things: Things, { requires, did, reading, note }: Row, _key: string): View =>
  layout(
    "box",
    strong(said("screen.matter.asks")),
    pieceShown(things, { document: String(requires.document), address: String(requires.address) }),
    strong(said("screen.matter.did")),
    didShown(things, did),
    said(codeWord("determinations", reading)),
    note === null ? null : small(together(said("screen.matter.note"), space, wordsOf(note))),
  );

/** That the rules came out otherwise from one another, said quietly. */
export const differ = ({ norms }: Judged): View | null =>
  new Set(norms.map(({ outcome }) => outcome)).size > 1 ? small(said("screen.matter.outcomes-differ")) : null;

// ---- the act, and what it rests on ----

/** The act: whose duty, who took part in it as the record names them, and the pieces that show it. */
export function theActShown({ judged: { act }, things }: Known): View {
  const { office, event, actors, shownBy: pieces } = act;
  return section(
    "screen.matter.the-act",
    layout(
      "stack",
      facts([
        ["screen.matter.whose-duty", entityNamed(things, String(office))],
        ["screen.matter.which-event", event === null ? gap("withheld") : whenAndWhat(things, String(event))],
        ...(actors.length === 0
          ? []
          : [
              [
                "screen.matter.who-took-part",
                joined(
                  actors.map(({ entity, role }) =>
                    together(entityNamed(things, String(entity)), called(" – "), said(codeWord("time.role", role))),
                  ),
                ),
              ] as const,
            ]),
      ]),
      strong(said("screen.matter.act-shown-by")),
      pieces.length === 0
        ? small(gap("withheld"))
        : layout(
            "stack",
            ...pieces.map(({ document, address }) =>
              pieceShown(things, { document: String(document), address: String(address) }),
            ),
          ),
    ),
  );
}
const whenAndWhat = (things: Things, event: string): View => {
  const read = things.read("event", event);
  return read.is !== "read" ? eventNamed(things, event) : line(eventNamed(things, event), whenIt(read.value));
};

/** Each finding as it stood when a member last looked: of a published edition, checked and not yet published, or another
 *  team's with whose it is, who accepted it and what it lacks. */
// canon:pqeqn9 — A held finding is one checked for publication and not yet published, and everything resting on it says so
export function restsShown({ judged: { rests }, things }: Known): View {
  return section(
    "screen.matter.rests-on",
    rests.length === 0
      ? small(gap("withheld"))
      : layout(
          "sheet",
          ...rests.map((one, at) => {
            const question = questionOf(one);
            return row({
              key: String(at),
              mark: withIcon("finding"),
              words:
                question === null
                  ? together(origin({ by: "accepted" }), space, said("screen.matter.of-another-team"))
                  : questionNamed(things, question),
              beneath:
                one.from === "published"
                  ? line(
                      said({ key: "screen.matter.of-edition", values: { edition: one.at.edition } }),
                      one.checkedAt === null
                        ? null
                        : together(said("screen.matter.checked-first"), space, day(one.checkedAt.slice(0, 10))),
                    )
                  : one.from === "held"
                    ? line(
                        said("screen.matter.checked-unpublished"),
                        together(said("screen.matter.checked-on"), space, day(one.checkedAt.slice(0, 10))),
                      )
                    : acceptedSaid(one.work),
            });
          }),
        ),
  );
}
type Accepted = Extract<Judged["rests"][number], { readonly from: "accepted" }>["work"];
/** What is said of another team's work wherever something rests on it. */
// canon:hy2tqr — A determination on another team's accepted finding names that team and says what the acceptance rests on
function acceptedSaid(work: Accepted): View {
  if (work === null) return undetermined(said("screen.money.unread"));
  const { accepted, missing, caveats, openIssues } = work;
  return layout(
    "stack",
    line(
      said("screen.matter.accepted-by"),
      byWhom(asText(accepted.by), asText(accepted.at)),
      typeof accepted.reason === "string" ? written(accepted.reason) : expunged,
    ),
    missing.length + caveats.length === 0 ? null : small(said("screen.matter.accepted-lacks")),
    openIssues.length === 0 ? null : small(said("screen.matter.accepted-flagged")),
  );
}

// ---- the published form ----

/** The finding against the office in the form a case publishes it: what it had to do, what it did, why, what came of it
 *  and what is proposed. The first two are the record's; the cause is a member's, and stands only where something shows
 *  it. `effect` is what is said of what the breach did. */
// canon:nh6ewp — The published form of an obligation-against-act finding
export function publishedForm({ judged, things }: Known, effect: ViewPart): View | null {
  const broken = judged.norms.filter(({ outcome }) => outcome === "noncompliant");
  if (broken.length === 0) return null;
  const { cause, project } = judged;
  return section(
    "screen.matter.published-form",
    layout(
      "stack",
      layout("note", said("screen.matter.published-form-says")),
      ...broken.map((one) =>
        layout(
          "box",
          strong(ruleOf(things, one)),
          subsection(
            "screen.matter.criteria",
            layout(
              "stack",
              ...one.rows.map(({ requires }) =>
                pieceShown(things, { document: String(requires.document), address: String(requires.address) }),
              ),
            ),
          ),
          subsection("screen.matter.condition", layout("stack", ...one.rows.map(({ did }) => didShown(things, did)))),
        ),
      ),
      subsection(
        "screen.matter.cause",
        cause === null
          ? said("screen.matter.cause-not-established")
          : layout("stack", wordsOf(cause.says), ...shownBy(things, showsOf(cause.shownBy))),
      ),
      subsection("screen.matter.effect", effect),
      subsection(
        "screen.matter.recommendation",
        layout(
          "stack",
          small(said("screen.matter.recommendation-says")),
          layout(
            "links",
            link(
              screenAddress(AT.startAction, { subject: String(project) }),
              withIcon("plan", said("screen.matter.start-action")),
            ),
          ),
        ),
      ),
    ),
  );
}

// ---- what came before ----

/** The determination it took the place of, with why; and each time a member looked at it again. */
export function before({ judged: { supersedes, lookedAgain } }: Known): View | null {
  if (supersedes === null && lookedAgain.length === 0) return null;
  return section(
    "screen.matter.before",
    layout(
      "sheet",
      supersedes === null
        ? null
        : row({
            key: "supersedes",
            words: link(matterAt(String(supersedes.determination)), said("screen.matter.see-earlier")),
            beneath: together(said("screen.matter.replaced-because"), space, wordsOf(supersedes.why)),
          }),
      ...lookedAgain.map(({ by, at, why }, nth) =>
        row({
          key: `again-${nth}`,
          words: together(said("screen.matter.looked-again"), space, byWhom(String(by), at)),
          beneath: wordsOf(why),
        }),
      ),
    ),
  );
}
