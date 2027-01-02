// How a determination stands: the act, each rule with its outcome in a word or two, who set them beside each other, what
// moved under it, what it rests on, and what came before.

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
  moment,
  origin,
  type Phrase,
  row,
  said,
  section,
  strong,
  thing,
  together,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { daysOf } from "./dates.ts";
import { type Judged, type Known, type MatterView, questionOf, whoseOn } from "./matter-seen.ts";
import { asText, byWhom, dateOf, joined, line, matterAt, sentences, small, space, wentFrom, wordsOf } from "./parts.ts";
import { isWithheld, partOf, type Rule } from "./rule-seen.ts";
import { entityNamed, eventNamed, normNamed, pieceShown, questionNamed, type Things, whenIt } from "./things.ts";
import { besideChosen } from "./told-apart.ts";

/** A rule by its citation, and the part of it that is meant. */
export const ruleOf = (things: Things, { norm, portion }: Pick<Rule, "norm" | "portion">): View =>
  joined([
    normNamed(things, String(norm)),
    portion === null ? null : said({ key: "screen.standard.provision", values: { path: String(portion) } }),
  ]);

// ---- the heading ----

/** What stands in the place of something that a withdrawal keeps from the reader, how a rule reads, its day, whom it binds,
 *  an ending, and the event itself once another was joined into it: that it is withheld; or, of an act whose event was withdrawn for them, that. Whether something else is
 *  hidden as well is told by neither: it goes by what the call is told of the event alone. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const untoldOf = ({ withdrawn }: Pick<Judged["act"], "withdrawn">): View =>
  withdrawn === true ? said("screen.matter.since-withdrawn") : gap("withheld");
const eventAt = (id: string, name: Phrase): View => thing({ kind: "event", id, name: said(name), card: [] });
/** That the act's event was withdrawn, as recorded by mistake, with the way to its page, where it can be brought back. */
export const eventWithdrawn = (event: Judged["act"]["event"]): View =>
  sentences(
    said("screen.matter.event-withdrawn"),
    event === null ? null : eventAt(String(event), "screen.matter.open-event"),
  );

/** The act: what kind of event it was, whose act, and when. */
export const actNamed = ({ judged: { act }, things }: Known): View => {
  const event = act.event === null ? null : things.read("event", String(act.event));
  return line(
    act.event === null
      ? untoldOf(act)
      : act.withdrawn === true
        ? eventAt(String(act.event), "screen.explore.an-event")
        : eventNamed(things, String(act.event), String(act.office)),
    entityNamed(things, String(act.office)),
    act.withdrawn !== true && event?.is === "read" ? whenIt(event.value) : null,
  );
};

/** The part of a rule that an outcome speaks of, none for all of it. */
export type Part = Extract<Rule["shows"], { readonly by: unknown }>["part"];
/** What an outcome speaks of, and what wasn't looked at. */
export const speaksOf = (part: Part): View =>
  part === null
    ? said("screen.matter.speaks-of-all")
    : said({
        key: "screen.matter.speaks-of",
        values: { part: part.speaksOf, rest: part.notLookedAt.join("; ") },
      });
/** An outcome in a word or two, with the part of the rule it speaks of and what wasn't looked at. Whichever it is, it is
 *  drawn in one manner; only "undetermined" says why with it. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
// canon:7kx8wp — A compliant determination is recorded with the same care as a noncompliant one, and may start a plan
// canon:k5yf9r — "Undetermined" never appears without its reason, a mandatory "because…" line
export const outcomeWord = (reads: NonNullable<Rule["reads"]>, part: Part, isPast = false): View =>
  together(
    reads === "undetermined"
      ? undetermined(said(isPast ? "screen.matter.because-missing-then" : "screen.matter.because-missing"))
      : strong(said(codeWord("rule-questions", reads))),
    space,
    speaksOf(part),
  );
/** A rule's outcome in a word or two, or why there is none. It is worded in one place alone, the statement
 *  beneath, so where that can't be read no outcome is given here either. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
export const outcomeOf = (judged: Pick<Judged, "act" | "standing">, one: Rule): View =>
  whereStated(judged, one, (reads) => outcomeWord(reads, partOf(one)));
/** What `told` says of how a rule reads; or, where no outcome can be given here, why. */
function whereStated(
  { act, standing }: Pick<Judged, "act" | "standing">,
  one: Rule,
  told: (reads: NonNullable<Rule["reads"]>) => View,
): View {
  if (isWithheld(one)) return untoldOf(act);
  if (standing.is === "undetermined") return undetermined(said("screen.matter.since-fell"));
  if (one.reads === null) return strong(said("screen.matter.none-stated"));
  if (one.says === null) return strong(said("screen.matter.says-unread"));
  return told(one.reads);
}
/** The days of the act that an outcome goes by, where the page shows others for its event: the outcome goes by every
 *  document that counts and gives the day, in the time of the place whose list it is. Nothing while the event isn't read;
 *  where it gives no days, or a time that tells no place, or can't be read, no others are spoken of. That no document
 *  settles the day is said of the act, for all its rules at once. */
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
// canon:exh7c2 — Every world date-time is held with its precision and its zone
export function otherDays(things: Things, event: string | null, { dated }: Pick<Rule, "dated">): View | null {
  const days = dated?.days ?? null;
  if (event === null || dated === null || days === null) return null;
  const read = things.read("event", event);
  if (read.is === "waiting") return null;
  const { first, last } = days;
  const when = read.is === "read" && !read.value.putOff ? read.value.when : null;
  const date = when === null ? null : dateOf(when);
  const own = date === null ? null : daysOf(date);
  if (own?.first === first && own.last === last) return null;
  const label = first === last ? "screen.matter.goes-by-day" : "screen.matter.goes-by-days";
  const goesBy = said(own === null ? `${label}-alone` : label);
  return small(
    together(goesBy, space, joined([day(first), first === last ? null : day(last)], " – "), called(".")),
    said({ key: "screen.matter.goes-by-means", values: { zone: dated.zone } }),
  );
}
/** Each rule, and whether an outcome of it is stated, never one for all. A line has no room for the part that an outcome
 *  speaks of and for what wasn't looked at, so it says only that there is one, alike for each of the five. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
// canon:c4nwjv — A determination names one act and one or more norms, with one of five outcomes for each norm
export const outcomesInLine = ({ judged, things }: Known): View =>
  joined(
    judged.norms.map((one) =>
      together(
        whereStated(judged, one, () => strong(said("screen.matter.an-outcome"))),
        called(" – "),
        ruleOf(things, one),
      ),
    ),
    "; ",
  );

/** Who set the act beside these rules and when; and that nobody chose an outcome. */
// canon:cyhzyr — Matter
export const whoSet = ({ judged: { by, at, comparison } }: Known): View =>
  layout(
    "stack",
    small(
      line(
        together(said("screen.matter.set-by"), space, byWhom(String(by), at)),
        comparison?.machine === true ? said("screen.matter.machine-compared") : null,
      ),
    ),
    small(said("screen.matter.nobody-chose"), said("screen.matter.no-significance")),
  );

// ---- how it stands ----

/** What left it undetermined, or what moved and leaves it as it stands; or that a later one took its place. */
// canon:cyhzyr — Matter
export function howItStands({ judged: { standing, stirred } }: Known): View | null {
  if (standing.is === "superseded")
    return layout(
      "note",
      sentences(said("screen.matter.superseded"), link(matterAt(String(standing.by)), said("screen.matter.see-later"))),
    );
  if (standing.is === "live" && stirred.length === 0) return null;
  return section(
    "screen.matter.what-moved",
    layout(
      "stack",
      ...(standing.is !== "undetermined"
        ? []
        : [
            layout("note", said("screen.matter.finding-fell")),
            standing.because.length === 0
              ? small(said("screen.matter.cause-withheld"))
              : list(standing.because.map((code) => said(codeWord("determinations", code)))),
          ]),
      ...(stirred.length === 0
        ? []
        : [
            layout("note", said("screen.matter.stirred-says")),
            list(stirred.map((code) => changed(codeWord("determinations", code)))),
          ]),
    ),
  );
}

// ---- the act, and what it rests on ----

/** The act: whose duty, who took part in it as the record names them, and the pieces that show it; and what went of when
 *  it was and who took part. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:b2hfhj — There is one entity per person across every role and every source
export function theActShown(view: MatterView, { judged: { act, norms }, things }: Known): View {
  const { office, event, actors, shownBy: pieces, removed, withdrawn } = act;
  const read = event === null ? null : things.read("event", String(event));
  // A document may give a day and settle none, as one that a machine alone read: a rule with a list then goes by no day.
  // While one rule goes by a day it isn't said of the act that it has none: what is missing stands at the other's questions.
  // An attestation that the reader may not see is no entry here, so nothing is said where anything of a rule is withheld,
  // or every rule is.
  const isUndated =
    read?.is === "read" &&
    (!read.value.attestations.some(({ by }) => "datedFact" in by) ||
      (norms.some(({ dated }) => dated !== null) && !norms.some(({ dated }) => (dated?.days ?? null) !== null))) &&
    norms.length > 0 &&
    !norms.some(({ withheld }) => withheld);
  const isCanceled = read?.is === "read" && read.value.status === "canceled";
  return section(
    "screen.matter.the-act",
    layout(
      "stack",
      facts([
        ["screen.matter.whose-duty", layout("stack", entityNamed(things, String(office)), besideChosen(whoseOn(view)))],
        [
          "screen.matter.which-event",
          event === null
            ? untoldOf(act)
            : withdrawn === true
              ? sentences(eventAt(String(event), "screen.explore.an-event"), said("screen.matter.event-withdrawn"))
              : line(
                  eventNamed(things, String(event), String(office)),
                  read?.is === "read" ? whenIt(read.value) : null,
                ),
        ],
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
      isUndated && event !== null
        ? small(
            said(isCanceled ? "screen.matter.act-canceled" : "screen.matter.act-undated"),
            eventNamed(things, String(event), String(office)),
          )
        : null,
      wentFrom(view, removed),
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

/** Each finding that it rests on now: of a published edition, the newest that stands with its claim once its own was
 *  withdrawn; checked and not yet published, by the newest check once its case was prepared again with it; or another
 *  team's, with whose it is, who accepted it and what it lacks. */
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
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
                        : together(said("screen.matter.checked-first"), space, moment(one.checkedAt)),
                    )
                  : one.from === "held"
                    ? line(
                        said("screen.matter.checked-unpublished"),
                        together(said("screen.matter.checked-on"), space, moment(one.checkedAt)),
                      )
                    : acceptedSaid(one.work),
            });
          }),
        ),
  );
}
type Accepted = Extract<Judged["rests"][number], { readonly from: "accepted" }>["work"];
/** What another team says it has at stake, of itself and in the case's matter: its words, that they were removed, that it
 *  declares nothing, or that this wasn't found. */
function theirStake(says: NonNullable<Accepted>["says"]): View {
  const { identity, matterStake } = says ?? { identity: null, matterStake: "stake_untold" as const };
  const all = [identity === null || "expungedBy" in identity ? identity : identity.stake, matterStake];
  const told = all.flatMap((one) =>
    one === null || typeof one === "string" ? [] : ["expungedBy" in one ? expunged : written(one.says)],
  );
  return told.length > 0
    ? sentences(said("screen.letter.their-stake"), ...told)
    : said(matterStake === "stake_untold" ? "screen.letter.no-stake-read" : "screen.letter.their-no-stake");
}
/** Whether an edition is shown to be that team's, which is said wherever it is named. */
// canon:bdshj6 — A package from another team proves integrity, not authorship
const shownTheirs = (shown: NonNullable<Accepted>["shown"]): View =>
  shown === "publisher_unread" || shown === "publisher_other_team"
    ? together(said("screen.letter.not-shown-theirs"), space, said(codeWord("import-keeping", shown)), called("."))
    : said(codeWord("import-keeping", shown));
/** What is said of another team's work wherever something rests on it: whose it is, which case and edition, with what that
 *  team says it has at stake; who accepted it; and what it lacks. */
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
function acceptedSaid(work: Accepted): View {
  if (work === null) return undetermined(said("screen.money.unread"));
  const { team, case: id, edition, shown, says, accepted, missing, caveats, openIssues } = work;
  return layout(
    "stack",
    small(called(`${team},`), said({ key: "screen.action.case-edition", values: { case: id, edition } })),
    small(theirStake(says), shownTheirs(shown)),
    small(
      said("screen.matter.accepted-by"),
      byWhom(asText(accepted.by), asText(accepted.at)),
      typeof accepted.reason === "string" ? written(accepted.reason) : expunged,
    ),
    missing.length + caveats.length === 0 ? null : small(said("screen.matter.accepted-lacks")),
    openIssues.length === 0 ? null : small(said("screen.matter.accepted-flagged")),
  );
}

// ---- what came before ----

/** The determination it took the place of, with why; each time it read undetermined, by what; and each time a member
 *  looked at it again. */
export function before({ judged: { supersedes, lookedAgain, fell } }: Known): View | null {
  if (supersedes === null && lookedAgain.length + fell.length === 0) return null;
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
      ...fell.map(({ from, until, because }, nth) =>
        row({
          key: `fell-${nth}`,
          words: joined([
            together(said("screen.matter.fell-from"), space, moment(from)),
            until === null ? null : together(said("screen.matter.fell-until"), space, moment(until)),
          ]),
          beneath:
            because.length === 0
              ? said("screen.matter.cause-withheld")
              : sentences(...because.map((code) => said(codeWord("determinations", code)))),
        }),
      ),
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
