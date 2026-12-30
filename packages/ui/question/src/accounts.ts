// The readings of the question: every account members or a machine gave of what supports it, where each stands, what it is
// worth and which project stands on it; deciding on one, writing one, and two beside each other.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  askedHere,
  called,
  empty,
  event,
  field,
  fold,
  form,
  type Given,
  identifier,
  layout,
  list,
  type Missing,
  moment,
  origin,
  type Phrase,
  press,
  quiet,
  type Reading,
  type RefusalCame,
  said,
  section,
  setAside,
  state,
  strong,
  subsection,
  tag,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { accusesShown, hasGap, hasWords, lessWords, rewordingHead } from "./accusing.ts";
import {
  asideRest,
  changedAs,
  courtOver,
  isWorked,
  keptAside,
  knowingly,
  mayDo,
  nextOf,
  ownWordsField,
  suggestionsUntold,
  told,
  typedIn,
  whyField,
} from "./acting.ts";
import { type Answer, OPS } from "./ops.ts";
import { asked, byWhom, line, projectNamed, space, untold, valueIn, valueOf, wentFrom } from "./parts.ts";
import {
  addressOf,
  claimSides,
  forgetting,
  headKnown,
  isSetAside,
  isUntaken,
  isWaiting,
  knownOfVersion,
  type Listed,
  listedIn,
  type Naming,
  projectName,
  type Question,
  type QuestionView,
  type Shown,
  type Stance,
  type Strength,
  shownOf,
  stanceIn,
  type Version,
  waitingIn,
} from "./seen.ts";
import { legNamed, strengthPlain, structureStated } from "./strength.ts";
import { type Known, saidOf } from "./targets.ts";
import { marksBeside } from "./tension.ts";

type Proposed = Answer<"openSuggestedVersions">[number];
type To = "considering" | "accepted" | "rejected";
const missing = (what: Phrase): Missing => ({ missing: what });

/** What a reading is worth, or what it would be were it accepted, which is a what-if. */
// canon:nkb9cw — A "what if" over a basis is exploration, never a record value
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
const worthOf = (view: QuestionView, question: string, read: Strength, { state: stands }: Listed): View =>
  structureStated(read, { legs: read.axes.capture.legs })
    ? together(
        strengthPlain(
          read,
          said(stands === "accepted" ? "screen.question.its-strength" : "screen.question.strength-if-accepted"),
        ),
        wentFrom(view, question, read.removed),
      )
    : layout("small", said("screen.question.structure-first"));

// ---- deciding on one ----

/** Moving a reading to another state. */
const moving = (view: QuestionView, question: string, version: string, to: To, label: Phrase, why: boolean): View => {
  const known = knowingly(view, `move-${version}`);
  return act(OPS.moveVersion, {
    key: `${version}-${to}`,
    label,
    ...(why && { reason: "asked" as const }),
    args: (given) => ({ question, version, to, reason: why ? given.reason : null, limited: known.said(given) }),
    ...told(view, OPS.moveVersion),
    refused: known.refused,
  });
};

/** Having the project stand on a reading that a member accepted, and on none again. */
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
function standing(view: QuestionView, question: string, version: string | null, stance: Stance["stance"]): View | null {
  const project = view.address.within;
  const name = projectName(view);
  if (project === null || stance.conclusion !== null || stance.state !== "open") return null;
  return act(OPS.standOn, {
    key: valueOf(version),
    label:
      version === null
        ? "screen.question.stand-on-none"
        : name === null
          ? "screen.question.stand-on-this"
          : { key: "screen.question.stand-on-this-for", values: { project: name } },
    reason: "asked",
    ...(version === null && { tone: "quiet" as const }),
    args: ({ reason }) => ({ project, question, version, reason, was: stance.act }),
    ...told(view, OPS.standOn),
  });
}

/** What a member does with a reading, by where it stands: one they or another wrote is accepted, rejected or weighed
 *  again, and out of sight is a matter of display alone. */
// canon:ak61a3 — A version is suggested, considering, accepted or rejected, and only a member moves it
function decidingOn(view: QuestionView, question: string, { name, state: stands, hidden }: Listed): View {
  const own = stanceIn(view)?.stance ?? null;
  const move = (to: To, label: Phrase, why: boolean): View => moving(view, question, name, to, label, why);
  return together(
    knowingly(view, `move-${name}`).box,
    layout(
      "acts",
      ...(stands === "considering"
        ? [
            move("accepted", "screen.question.accept-reading", false),
            move("rejected", "screen.question.reject-reading", true),
          ]
        : stands === "accepted"
          ? [
              own === null || own.stands?.version === name ? null : standing(view, question, name, own),
              move("considering", "screen.question.undo-decision", true),
            ]
          : [move("considering", "screen.question.weigh-again", true)]),
      act(OPS.hideVersion, {
        key: name,
        label: hidden ? "screen.question.show-reading" : "screen.question.hide-reading",
        tone: "quiet",
        args: () => ({ question, version: name, hidden: !hidden }),
      }),
    ),
  );
}

/** Taking up a reading that was suggested, one set aside too: as it is, or with words of the member's own; and setting
 *  aside one that is open.
 *  One that only a hidden project sees is shown to the whole team by it, which is asked for once that is so. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
// canon:3f1ekm — Every journey and screen is designed both ways, with and without the assistant
function takingUp(view: QuestionView, { id, proposal, machine, aside }: Proposed): View {
  const { memory, remember } = view;
  const key = `take-${id}`;
  const known = knowingly(view, key);
  const of = (part: string): string => `${key}-${part}-${memory.done}`;
  const opens = memory.toOpen.includes(id);
  const done = { then: () => remember({ done: memory.done + 1, ...forgetting(memory, id) }) };
  type Taking =
    { readonly uptake: "as_proposed" } | { readonly uptake: "edited" | "own_words"; readonly content: typeof proposal };
  /** A member who cites something limited knowingly says so in what they take up, which is then theirs. */
  const taken = (content: typeof proposal, limited: boolean, changed: "edited" | "own_words" = "edited"): Taking =>
    !limited && content === proposal
      ? { uptake: "as_proposed" }
      : {
          uptake: changed,
          content: limited ? { ...content, legs: content.legs.map((leg) => ({ ...leg, limited: true })) } : content,
        };
  const take = (place: string, label: Phrase, by: (given: Given) => Taking | Missing): View => {
    const shared = {
      key: place,
      label,
      refused: (refusal: RefusalCame) => {
        known.refused(refusal);
        if (refusal.code === "opens_to_team" && !opens) remember({ toOpen: [...memory.toOpen, id] });
      },
      ...done,
    };
    return opens
      ? act(OPS.acceptSuggestedForTeam, {
          ...shared,
          args: (given) => {
            const content = by(given);
            const { reason } = given;
            return "missing" in content ? content : { proposal: id, taken: content, reason };
          },
        })
      : act(OPS.acceptSuggestedVersion, {
          ...shared,
          args: (given) => {
            const content = by(given);
            return "missing" in content ? content : { proposal: id, taken: content };
          },
          ...told(view, OPS.acceptSuggestedVersion),
        });
  };
  if (!mayDo(view, OPS.acceptSuggestedVersion)) return together();
  return layout(
    "stack",
    known.box,
    opens ? layout("note", said("screen.question.opens-to-team")) : null,
    layout(
      "acts",
      take(`${key}-as-is`, "screen.question.accept-reading", (given) => taken(proposal, known.said(given))),
    ),
    fold(
      `${key}-own`,
      "screen.question.accept-in-own-words",
      form(
        ...nameFields(of, proposal),
        ownWordsField(of("own")),
        layout(
          "acts",
          take(`${key}-own`, "screen.question.accept-changed", (given) => {
            const words = wordsIn(given, of);
            return "missing" in words
              ? words
              : taken(
                  isSame(words, proposal) ? proposal : { ...proposal, ...words },
                  known.said(given),
                  changedAs(given, of("own")),
                );
          }),
        ),
      ),
    ),
    aside !== undefined
      ? null
      : fold(
          `${key}-aside`,
          "screen.question.reject-suggestion",
          form(
            // An owner may say of any that an AI made that it speaks against the claim, and the case then names it.
            machine || proposal.legs.some(({ role }) => role === "cuts_against")
              ? layout("note", said("screen.question.reject-published"))
              : null,
            whyField(of("aside")),
            layout(
              "acts",
              act(OPS.setAsideSuggestedVersion, {
                key,
                args: (given) => ({ proposal: id, reason: typedIn(given, of("aside")) }),
                ...done,
              }),
            ),
          ),
        ),
  );
}

// ---- one, as it is listed ----

/** What a suggested reading cites, one under another, before anybody takes it up; and with it what a member does with
 *  the suggestion. Neither stands where what it cites couldn't be read: accepting it would cite, in the member's name,
 *  what they weren't shown. */
// canon:s8y2p6 — A fact is filled in with its source, a judgment is recommended, and nothing is preselected
function suggestedShown(
  view: QuestionView,
  question: string,
  reading: Reading<Naming<Version>> | undefined,
  proposal: Proposed | null,
): View {
  const { memory, readings: read } = view;
  return state(asked(reading), (version) => {
    const key = addressOf(version.given);
    const { basis } = version.given;
    const known = knownOfVersion(version, question, memory.every, view.address.within);
    return [
      layout("small", said({ key: "screen.question.suggestion-rests", values: { count: basis.legs.length } })),
      ...shownOf(basis.legs, memory.every).map((leg) => {
        const { words, from, notes, went = [] } = saidOf(leg, known, question);
        return layout(
          "box",
          words,
          layout("small", line(said(codeWord("basis", leg.role)), ...from)),
          ...notes.map((note) => layout("small", note)),
          wentFrom(view, question, [...went, ...leg.removed]),
          leg.note === null ? null : layout("small", said("screen.question.note"), space, written(`“${leg.note}”`)),
        );
      }),
      basis.withheld ? layout("small", said("screen.question.basis-withheld")) : null,
      shownOf(basis.legs, memory.every).length < basis.legs.length
        ? layout(
            "acts",
            press({
              key: `suggested-${key}`,
              label: "screen.question.write-read-all",
              means: "screen.question.show-rest-means",
              does: () => view.remember({ every: true }),
            }),
          )
        : proposal === null
          ? suggestionsUntold(read.offered, valueIn(read.offered) ?? undefined, {
              view,
              list: "offered",
              key: `offered-${key}`,
            })
          : takingUp(view, proposal),
    ];
  });
}
/** What was read of a suggested reading that is listed. */
function readOfSuggested({ memory, readings }: QuestionView, one: Listed): Reading<Naming<Version>> | undefined {
  const all = valueIn(readings.suggestedVersions);
  const at = waitingIn(memory, all?.given.items ?? []).findIndex((other) => addressOf(other) === addressOf(one));
  return at < 0 ? notYet(readings.suggestedVersions) : all?.each[at];
}
const notYet = (reading: Reading<unknown> | undefined): Reading<never> | undefined =>
  reading === undefined || reading.is === "read" ? undefined : reading;

/** Where an owner last said that a reading an AI suggested doesn't speak against the claim of another: for which project
 *  and claim, who and when. That it does is said where a case is signed, and no act on it stands here. */
// canon:vcecev — Question
function saidNotAgainst({ readings }: QuestionView, one: Listed | undefined): readonly View[] {
  const last = new Map((one?.suggested?.said ?? []).map((word) => [valueOf(word.project, word.version), word]));
  const drawn = valueIn(readings.drawings);
  return [...last.values()]
    .filter(({ against }) => !against)
    .map(({ project, version, by, at }) => {
      const told = valueIn(drawn?.each[drawn.given.items.findIndex((other) => other.project === project)]);
      return layout(
        "small",
        line(
          projectNamed(project, told?.of === "project" ? told.project.name : null),
          said({ key: "screen.question.said-not-against", values: { version } }),
          byWhom(String(by), at),
        ),
      );
    });
}

/** One reading: its name and what it is, who wrote it, where it stands and who decided so, what it is worth, and which
 *  projects stand on it. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:m3mcvj — The assistant is not an author
function readingShown(view: QuestionView, question: Question, one: Listed, worth: View | null, on: readonly View[]) {
  const claims = valueIn(view.readings.claimMarks);
  const address = addressOf(one);
  const marks =
    claims === null
      ? null
      : marksBeside(
          { view, question: question.question },
          claimSides(question.question, view.memory, claims.given.items),
          claims.each[0],
          [{ claim: { question: question.question, version: address } }],
          `reading-${address}`,
        );
  const { name, description, claim, by, at, moved, suggested, hidden, state: stands, derivedFrom, drafted } = one;
  const own = stanceIn(view)?.stance.stands?.version === address;
  const waits = isWaiting(one);
  const proposal = waits
    ? (valueIn(view.readings.offered)?.find(({ id }) => id === suggested?.proposal) ?? null)
    : null;
  return event({
    key: address,
    ours: own,
    what: strong(called(name)),
    says: [
      layout("small", written(description)),
      claim === null ? null : layout("small", said("screen.question.claims"), space, written(`“${claim}”`)),
      accusesShown(view, question, one),
      layout(
        "small",
        line(
          tag(codeWord("inquiry", stands), { as: stands === "accepted" ? "good" : "plain" }),
          by.by === "machine"
            ? origin({
                by: "machine",
                facts: together(
                  said("screen.question.reading-by-machine"),
                  suggested?.run == null
                    ? null
                    : together(space, said("screen.question.run"), space, identifier(suggested.run)),
                ),
              })
            : together(said("screen.question.written-by"), space, byWhom(by.member, at)),
          waits ? said("screen.question.not-weighed") : null,
          by.by === "machine" ? moment(at) : null,
          hidden ? said("screen.question.out-of-sight") : null,
          derivedFrom === null ? null : together(said("screen.question.made-from"), space, called(derivedFrom)),
          drafted === null ? null : said("screen.question.drafted"),
        ),
      ),
      moved === null
        ? null
        : layout(
            "small",
            said("screen.question.decided-by"),
            space,
            byWhom(moved.by, moved.at),
            moved.reason === null ? null : together(called(": "), written(`“${moved.reason}”`)),
          ),
      marks,
      ...saidNotAgainst(view, one),
      ...on,
      worth,
      !isWorked(question)
        ? null
        : waits
          ? suggestedShown(view, question.question, readOfSuggested(view, one), proposal)
          : isUntaken(one)
            ? null
            : decidingOn(view, question.question, one),
    ],
  });
}

/** The readings that were suggested and set aside, apart from all others. What one rests on is read once a member looks at
 *  it again, and the act that takes it up stands beside that. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function asideReadings(view: QuestionView, question: Question): View | null {
  const { memory, readings: read, remember } = view;
  const all = valueIn(read.offeredAside) ?? [];
  const listed = valueIn(read.versions)?.given.items ?? [];
  return setAside(
    "readings",
    all.map((one) => {
      const { name, description, claim, legs } = one.proposal;
      const { suggestedBy, ...kept } = keptAside(one, "screen.question.reading-by-machine");
      const isOpen = memory.again === one.id && one.taken === undefined;
      return {
        ...kept,
        words: strong(called(name)),
        says: [
          suggestedBy,
          layout("small", written(description)),
          claim === null ? null : layout("small", said("screen.question.claims"), space, written(`“${claim}”`)),
          ...saidNotAgainst(
            view,
            listed.find(({ suggested }) => suggested?.proposal === one.id),
          ),
          isOpen
            ? null
            : layout("small", said({ key: "screen.question.suggestion-rests", values: { count: legs.length } })),
        ].flatMap((part) => part ?? []),
        ...(isWorked(question) && {
          act: layout(
            "stack",
            layout(
              "acts",
              press({
                key: `again-${one.id}`,
                label: "screen.question.aside-look",
                means: mayDo(view, OPS.acceptSuggestedVersion)
                  ? "screen.question.aside-look-means"
                  : { key: "screen.question.suggestion-rests", values: { count: legs.length } },
                tone: "quiet",
                on: isOpen,
                does: () => remember({ again: isOpen ? null : one.id }),
              }),
            ),
            isOpen ? suggestedShown(view, question.question, read.again, one) : null,
          ),
        }),
      };
    }),
    { rest: asideRest(view, read.offeredAside, "offeredAside", nextOf(all)) },
  );
}

// ---- writing one ----

type Words = { readonly name: string; readonly description: string; readonly claim: string | null };
/** What a member calls a reading, what it is and what it says the answer is. */
const nameFields = (of: (part: string) => string, starts: Words | null): readonly View[] => [
  field({
    name: of("name"),
    label: "screen.question.reading-name",
    takes: "line",
    ...(starts !== null && { starts: starts.name }),
  }),
  field({
    name: of("is"),
    label: "screen.question.beside-is",
    takes: "lines",
    ownWords: true,
    ...(starts !== null && { starts: starts.description }),
  }),
  field({
    name: of("claim"),
    label: "screen.question.reading-claim",
    help: "screen.question.reading-claim-help",
    takes: "lines",
    ownWords: true,
    ...(starts?.claim != null && { starts: starts.claim }),
  }),
];
const isSame = (one: Words, other: Words): boolean =>
  one.name === other.name.trim() &&
  one.description === other.description.trim() &&
  one.claim === (other.claim?.trim() || null);
const wordsIn = (given: Given, of: (part: string) => string): Words | Missing => {
  const [name, description] = [typedIn(given, of("name")), typedIn(given, of("is"))];
  return name === null || description === null
    ? missing("screen.question.beside-needed")
    : { name, description, claim: typedIn(given, of("claim")) };
};

/** Writing another reading from the one shown: with which of the things it cites, and what it says. What belongs together
 *  there stays together here. Until somebody has said how the one shown belongs together none is written from it, since a
 *  written one says so by being written. */
// canon:0rkcjg — A basis may hold several versions, each a complete alternative account
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
function writing(view: QuestionView, question: Question, shown: Shown): View | null {
  const { memory, remember } = view;
  const { legs, grounds } = shown.basis;
  const read = valueIn(shown.strength);
  if (!isWorked(question) || !mayDo(view, OPS.writeVersion) || legs.length === 0) return null;
  if (shown.account !== null && isUntaken(shown.account)) return null;
  const id = question.question;
  const of = (part: string): string => `reading-${part}-${shown.version ?? ""}-${memory.done}`;
  const known = knowingly(view, `reading-${shown.version ?? ""}`);
  // What accuses in the reading shown is left out of what the form begins with, for the member to say there what happened.
  const accuses = shown.account?.accuses ?? [];
  const inClaim = accuses.filter((one) => one.in === "claim");
  const inReasons = accuses.filter((one) => one.in === "reasons");
  const isReworded = ({ label, statement }: (typeof grounds)[number]): boolean =>
    hasWords(label, inReasons) || hasWords(statement ?? "", inReasons);
  const ofSet = (part: string, label: string): string =>
    of(`${part}-${grounds.findIndex((one) => one.label === label)}`);
  const starts =
    accuses.length === 0 || shown.account === null
      ? null
      : { ...shown.account, name: "", claim: lessWords(shown.account.claim ?? "", inClaim) || null };
  /** A set of reasons as the new reading has it: one that accuses, in the member's other words. */
  const setSaid = (given: Given, set: (typeof grounds)[number]) =>
    isReworded(set)
      ? {
          label: hasWords(set.label, inReasons) ? typedIn(given, ofSet("set-name", set.label)) : set.label,
          statement: typedIn(given, ofSet("set-why", set.label)),
          drafted: null,
        }
      : set;
  const body =
    read === null || !structureStated(read, shown.basis)
      ? layout("small", said("screen.question.structure-first"))
      : legs.length > shownOf(legs, memory.every).length
        ? layout(
            "acts",
            press({
              key: "reading-all",
              label: "screen.question.write-read-all",
              means: "screen.question.show-rest-means",
              does: () => remember({ every: true }),
            }),
          )
        : form(
            layout("small", said("screen.question.write-reading-says")),
            field({
              name: of("legs"),
              label: "screen.question.reading-takes",
              takes: {
                any: legs.map(({ leg, role }) => ({
                  value: leg,
                  words: line(legNamed(shown, leg, id), said(codeWord("basis", role))),
                })),
              },
              held: legs.map(({ leg }) => leg),
            }),
            ...nameFields(of, starts),
            ...grounds.filter(isReworded).flatMap(({ label, statement }) => [
              hasWords(label, inReasons)
                ? field({
                    name: ofSet("set-name", label),
                    label: "screen.question.set-name",
                    help: "screen.question.set-name-help",
                    takes: "line",
                  })
                : null,
              field({
                name: ofSet("set-why", label),
                label: "screen.question.set-why",
                takes: "lines",
                ownWords: true,
                ...(statement !== null && { starts: lessWords(statement, inReasons) }),
              }),
            ]),
            grounds.length === 0
              ? null
              : field({
                  name: of("regrouped"),
                  label: "screen.question.reading-regrouped",
                  help: "screen.question.reading-regrouped-help",
                  takes: "lines",
                  ownWords: true,
                }),
            known.box,
            layout(
              "acts",
              act(OPS.writeVersion, {
                label: "screen.question.write-reading-save",
                args: (given) => {
                  const words = wordsIn(given, of);
                  const taken = given.ticked(of("legs"));
                  if ("missing" in words) return words;
                  if (taken.length === 0) return missing("screen.question.reading-takes-needed");
                  const sets = grounds.flatMap((set) => {
                    const here = legs.filter(({ leg, ground }) => ground === set.label && taken.includes(leg));
                    return here.length === 0 ? [] : [{ ...setSaid(given, set), was: set.statement, cites: here }];
                  });
                  const hasLeft =
                    starts !== null &&
                    (hasGap(words.claim, shown.account?.claim ?? null) ||
                      sets.some(({ statement, was }) => hasGap(statement, was)));
                  if (hasLeft) return missing("screen.question.reword-needed");
                  const named = sets.flatMap(({ label, statement, drafted, cites }) =>
                    label === null ? [] : [{ label, legs: cites.map(({ leg }) => leg), statement, drafted }],
                  );
                  if (named.length < sets.length) return missing("screen.question.set-name-needed");
                  return {
                    question: id,
                    seen: question.seen,
                    derivedFrom: shown.version,
                    ...words,
                    legs: taken,
                    grounds: named,
                    regroupedWhy: typedIn(given, of("regrouped")),
                    drafted: null,
                    limited: known.said(given),
                  };
                },
                ...told(view, OPS.writeVersion),
                refused: known.refused,
                then: ({ written: { version } }) =>
                  remember({
                    reading: { version: version.name },
                    without: null,
                    ...{ rewording: null, lit: null },
                    done: memory.done + 1,
                  }),
              }),
            ),
          );
  // The form stands open for a member who pressed for it.
  return shown.version !== null && memory.rewording === shown.version
    ? subsection("screen.question.reword", rewordingHead(view, shown.version, accuses), body)
    : fold("write-reading", accuses.length === 0 ? "screen.question.write-reading" : "screen.question.reword", body);
}

// ---- two beside each other ----

/** The reading shown beside another: the things only one of them cites, what both cite otherwise, what each says, and
 *  what each is worth. It says which differ, and never which is better. */
// canon:0rkcjg — A basis may hold several versions, each a complete alternative account
function comparing(view: QuestionView, question: Naming<Question>, shown: Shown, all: readonly Listed[]): View | null {
  const { memory, readings, remember } = view;
  const id = question.given.question;
  /** A reading by its name, or as the question stands now. */
  const readingNamed = (version: string | null): View => {
    const named = [shown.account, ...all].find((one) => one !== null && addressOf(one) === version)?.name ?? version;
    return named === null ? said("screen.question.reading-now") : called(named);
  };
  const others = [null, ...all.map(addressOf)].filter((address) => address !== shown.version);
  if (all.length === 0 || others.length === 0) return null;
  const chosen = memory.compare?.second === shown.version ? memory.compare : null;
  const other = chosen === null || chosen.first === null ? null : valueIn(readings.comparedWith);
  const otherLegs = chosen?.first === null ? question.given.basis.legs : (other?.given.basis.legs ?? []);
  const otherKnown: Known =
    other === null ? headKnown(view, question) : knownOfVersion(other, id, memory.every, view.address.within);
  const named = (key: string): View => {
    const leg = otherLegs.find((one) => one.leg === key);
    return shown.basis.legs.some((one) => one.leg === key) || leg === undefined
      ? legNamed(shown, key, id)
      : saidOf(leg, otherKnown, id).name;
  };
  const things = (title: Phrase, keys: readonly string[]): readonly [Phrase, View] => [
    title,
    keys.length === 0 ? quiet(said("screen.question.none-of-them")) : list(keys.map(named)),
  ];
  const says = (
    title: Phrase,
    one: string | null | undefined,
    two: string | null | undefined,
  ): readonly [Phrase, View] => {
    const words = (text: string | null | undefined): View =>
      text == null ? said("screen.question.says-nothing") : written(`“${text}”`);
    return [
      title,
      layout(
        "stack",
        layout("small", line(readingNamed(chosen?.first ?? null), words(one))),
        layout("small", line(readingNamed(shown.version), words(two))),
      ),
    ];
  };
  return fold(
    "compare",
    "screen.question.compare",
    layout(
      "stack",
      field({
        name: "compare-with",
        label: "screen.question.compare-with",
        takes: { one: others.map((address) => ({ value: valueOf(address), words: readingNamed(address) })) },
        choices: "menu",
        atOnce: {
          stands: chosen === null ? "" : valueOf(chosen.first),
          choose: (value) => {
            const first = others.find((address) => valueOf(address) === value);
            if (first !== undefined) remember({ compare: { first, second: shown.version } });
          },
        },
      }),
      chosen === null
        ? null
        : state(asked(readings.compared), ({ fields, onlyFirst, onlySecond, moved, strength: worth, withheld }) => {
            const [one, two] = worth;
            const rows = [
              things("screen.question.only-in-other", onlyFirst),
              things("screen.question.only-in-shown", onlySecond),
              ...(moved.length === 0 ? [] : [things("screen.question.cited-otherwise", moved)]),
              ...(fields.includes("description")
                ? [says("screen.question.beside-is", other?.given.description, shown.account?.description)]
                : []),
              ...(fields.includes("claim")
                ? [says("screen.question.reading-claim", other?.given.claim, shown.account?.claim)]
                : []),
              ...(fields.includes("grounds")
                ? [["screen.question.grouping" as Phrase, said("screen.question.grouped-otherwise")] as const]
                : []),
            ];
            const graded = (read: Strength, version: string | null): View | null =>
              structureStated(read, { legs: read.axes.capture.legs })
                ? strengthPlain(read, readingNamed(version))
                : layout("small", line(readingNamed(version), said("screen.question.structure-first")));
            return [
              ...rows.map(([title, body]) => layout("stack", layout("small", strong(said(title))), body)),
              graded(one, chosen.first),
              graded(two, chosen.second),
              wentFrom(view, id, [...one.removed, ...two.removed]),
              withheld ? layout("small", said("screen.question.compared-withheld")) : null,
            ];
          }),
    ),
  );
}

// ---- all of them ----

/** The readings of the question, the newest first. Those rejected or put out of sight are counted, and shown once asked. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export function readings(view: QuestionView, question: Naming<Question>, shown: Shown): View {
  const { memory, readings: read, remember } = view;
  const { given } = question;
  const own = stanceIn(view)?.stance ?? null;
  const drawn = valueIn(read.drawings);
  const isOffered =
    waitingIn(memory, valueIn(read.versions)?.given.items ?? []).length > 0 ||
    (valueIn(read.offeredAside) ?? []).some(({ taken }) => taken === undefined);
  const stands = (address: string): readonly View[] =>
    (drawn?.given.items ?? []).flatMap(({ project, drawing }, at) => {
      if (drawing?.stands?.version !== address) return [];
      const told = valueIn(drawn?.each[at]);
      return [
        layout(
          "small",
          projectNamed(project, told?.of === "project" ? told.project.name : null),
          space,
          said("screen.question.stands-on-this"),
        ),
      ];
    });
  return section(
    "screen.question.readings",
    together(
      isWorked(given)
        ? courtOver(
            view,
            OPS.moveVersion,
            OPS.writeVersion,
            ...(isOffered ? [OPS.acceptSuggestedVersion] : []),
            ...(own === null ? [] : [OPS.standOn]),
          )
        : null,
      state(read.versions, ({ given: { items: all, next }, each }) => {
        const items = all.filter((one) => !isSetAside(one));
        const listed = listedIn(memory, items);
        const unmarked = valueIn(read.claimMarks)?.each.find(({ is }) => is === "refused" || is === "unreached");
        const left = items.filter(({ hidden, state: at }) => hidden || at === "rejected").length;
        const more = next !== null || listedIn({ ...memory, everyReading: true }, items).length < items.length;
        const isRestBelow = listedIn({ ...memory, moreReadings: items.length }, items).length > listed.length;
        return together(
          items.length === 0
            ? empty("screen.question.readings-none")
            : layout(
                "versions",
                ...listed.map((one, at) => {
                  const worth = each[at];
                  return readingShown(
                    view,
                    given,
                    one,
                    worth === undefined || worth.is === "waiting"
                      ? null
                      : worth.is === "read"
                        ? worthOf(view, given.question, worth.value, one)
                        : layout("small", said("screen.question.strength-unread"), space, untold(worth)),
                    stands(addressOf(one)),
                  );
                }),
              ),
          more ? layout("small", said("screen.question.readings-more")) : null,
          isRestBelow
            ? layout(
                "acts",
                press({
                  key: "more-readings",
                  label: "screen.question.more-readings",
                  means: "screen.question.more-readings-means",
                  tone: "quiet",
                  does: () => remember({ moreReadings: memory.moreReadings + 1 }),
                }),
              )
            : null,
          unmarked === undefined
            ? null
            : layout("small", said("screen.question.claim-marks-unread"), space, untold(unmarked)),
          left === 0
            ? null
            : layout(
                "acts",
                press({
                  key: "every-reading",
                  label: memory.everyReading
                    ? "screen.question.readings-fewer"
                    : { key: "screen.question.readings-left", values: { count: left } },
                  means: "screen.question.readings-left-means",
                  tone: "quiet",
                  does: () => remember({ everyReading: !memory.everyReading }),
                }),
              ),
          comparing(view, question, shown, items),
        );
      }),
      own?.stands == null || !isWorked(given) ? null : layout("acts", standing(view, given.question, null, own)),
      own?.conclusion == null ? null : layout("small", said("screen.question.concluded-so-stands")),
      writing(view, given, shown),
      isWorked(given)
        ? layout("acts", act(OPS.askForVersions, { tone: "quiet", args: () => ({ question: given.question }) }))
        : null,
      askedHere(view, ["versions"]),
      asideReadings(view, given),
    ),
    { means: "screen.question.readings-means" },
  );
}
