// The review copy: a draft as a reader is shown it, what is missing from it as that reader may be told, and its file.
import { canonicalJson, type Instant } from "@civicsmith/kernel-grammar";
import type { DraftHeld, DraftPart, DraftParts } from "@civicsmith/slice-case-drafts";
import type { Credit } from "@civicsmith/slice-case-facts";
import { stampRendering } from "@civicsmith/slice-public-read";
import type * as C from "../contract.ts";
import { COVER_MARK, type Cover, coverOf } from "./cover.ts";
import { type Evidence, standingEvidence } from "./drawing.ts";
import { accept, refuse } from "./outcome.ts";
import { isUnseen, PARTS, SPOKEN, type SpokenPart, sentencesIn } from "./parts.ts";
import { reach } from "./reach.ts";
import { readingsOf } from "./reads.ts";
import type { RunOf } from "./runs.ts";
import { carriedComments } from "./said.ts";
import type { Shelf } from "./state.ts";
import { tells, undrawnTold, whyTold } from "./told.ts";
import { keyOf, plain, utf8 } from "./values.ts";

/** Who reads, from the one who may be told least. */
const TOLD: readonly C.MissingToldTo[] = ["readers", "members", "owners"];

const nowhere = {
  finding: null,
  leg: null,
  material: null,
  calculation: null,
  determination: null,
  outcome: null,
  axis: null,
  exclusion: null,
  contradiction: null,
  hour: null,
} as const;

/** What a publication would refuse the draft's own words for, which no evidence is needed to judge: commentary,
 *  narrative, and framing under a declared bias. */
// canon:j08amc — A draft may carry a non-factual passage only labeled, and a published case only its author's opinion, marked as one
// canon:vkwbhb — Framing under a bias statement stays in drafts and working products
function ownMissing(parts: DraftParts): readonly C.Missing[] {
  return SPOKEN.flatMap((part) =>
    sentencesIn(parts, part).flatMap(({ as, framedBy }, sentence): C.Missing[] => [
      ...(as === "commentary" || as === "narrative"
        ? [{ ...nowhere, check: "not_factual" as const, part, sentence }]
        : []),
      ...(framedBy === null ? [] : [{ ...nowhere, check: "framing_carried" as const, part, sentence }]),
    ]),
  );
}

// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
// canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
function missingFor(parts: DraftParts, { kept }: Evidence, told: C.MissingToldTo, isOutside: boolean): C.MissingShown {
  const own = ownMissing(parts);
  if (kept === null) return { judged: "undetermined", missing: own, more: false };
  const same = new Set(own.map(keyOf));
  const found = kept.missing.map(({ told: to, ...its }) => {
    // Which word it is may be a name or a number that is covered where the reader meets it: for who is outside, anywhere;
    // for anybody, in words that stand in the evidence, where the names of those told of by title are cut.
    const { said: _, ...unsaid } = its;
    const one = (isOutside || its.part === null ? unsaid : its) as typeof its;
    return {
      // Why the published record would refuse a case may tell of a document unlawful to hold or of another project.
      to: one.check === "not_publishable" ? ("owners" as const) : to,
      one,
    };
  });
  const mine = found.filter(({ to }) => TOLD.indexOf(to) <= TOLD.indexOf(told));
  return {
    judged: "whole",
    missing: [...own, ...mine.map(({ one }) => one).filter((one) => !same.has(keyOf(one)))],
    more: mine.length < found.length,
  };
}

/** The parts somebody wrote whose words stand only within evidence that is not drawn. */
function unshownIn(parts: DraftParts, { kept }: Evidence): C.ReviewCopy["unshown"] {
  const isThere = (part: C.EvidencePart): boolean => kept !== null && !kept.evidence.undrawn.includes(part);
  const disclosures = parts.disclosures.words ?? [];
  const areDisclosuresShown = disclosures.every(({ of }) =>
    isThere(!isUnseen(of) && "calculation" in of ? "calculations" : "contradictions"),
  );
  const people = [...(parts.people.words ?? []), ...(parts.person_facts.words ?? [])];
  const arePeopleShown = people.length === 0 || isThere("people");
  const isOpenShown = (parts.rules.words ?? []).every(({ open }) => open === undefined) || isThere("determinations");
  return [
    ...(areDisclosuresShown ? [] : ["disclosures" as const]),
    ...(arePeopleShown ? [] : ["people" as const]),
    ...(isOpenShown ? [] : ["rules" as const]),
  ];
}

type Rule = NonNullable<NonNullable<C.CopyEvidence["facts"]["determinations"]>[number]["rules"]>[number];
/** A rule with what the draft says of its open words as a reader outside is shown it. */
function openCovered(determination: string, { open, ...rule }: Rule, cover: Cover): Rule {
  if (open === undefined) return rule;
  const its = { determination, norm: String(rule.norm), portion: rule.portion };
  // Which place of the evidence shows a statement would tell what may not be shown.
  const says = open.says.map((one, at) =>
    cover.isOpenTold(its, at) ? { ...one, says: cover.states(one.says) } : { ...one, says: COVER_MARK, shownBy: [] },
  );
  return { ...rule, open: { ...open, words: open.words.map(cover.states), says } };
}
/** The evidence with the case's own words in it, and what the draft says of the things it discloses, as a reader outside
 *  is shown them. */
function coveredEvidence({ facts: whole, undrawn }: C.CopyEvidence, cover: Cover): C.CopyEvidence {
  const { states } = cover;
  const facts = cover.stated(whole);
  const { contradictions, calculations, people, personFacts, determinations } = facts;
  const orNull = (text: string | null) => (text === null ? null : states(text));
  return {
    facts: {
      ...facts,
      contradictions: contradictions?.map((one) => ({ ...one, publisherSays: orNull(one.publisherSays) })) ?? null,
      calculations: calculations?.map((one) => ({ ...one, disclosed: orNull(one.disclosed) })) ?? null,
      determinations:
        determinations?.map(({ rules, ...one }) => ({
          ...one,
          ...(rules === undefined
            ? {}
            : { rules: rules.map((rule) => openCovered(String(one.determination), rule, cover)) }),
        })) ?? null,
      people:
        people?.map((one) => ({
          ...one,
          ...(one.title === undefined ? {} : { title: states(one.title) }),
          ...(one.beside === undefined ? {} : { beside: states(one.beside) }),
        })) ?? null,
      ...(personFacts == null
        ? {}
        : { personFacts: personFacts.map((one) => ({ ...one, fact: states(one.fact), why: states(one.why) })) }),
    },
    undrawn,
  };
}

/** What is covered as a reader outside is told it: of the words on what is disclosed and on a rule's open words, only those
 *  the evidence they are shown states, since what the member who drew it could not see is not told of. */
function coveredOutside(parts: DraftParts, evidence: C.CopyEvidence | null, { covered }: Cover): Cover["covered"] {
  const { contradictions, calculations, determinations } = evidence?.facts ?? {};
  const stated = new Set([
    ...(contradictions ?? []).map(({ publisherSays }) => publisherSays),
    ...(calculations ?? []).map(({ disclosed }) => disclosed),
  ]);
  const opened = new Set(
    determinations?.flatMap(({ determination, rules = [] }) =>
      rules.flatMap(({ norm, portion, open }) => (open === undefined ? [] : [keyOf({ determination, norm, portion })])),
    ),
  );
  return covered.filter(({ part, place }) => {
    if (part !== "disclosures" && part !== "rules") return true;
    const entry = place !== null && "entry" in place ? place.entry : null;
    if (entry === null) return false;
    return part === "rules"
      ? opened.has(keyOf(parts.rules.words?.[entry]?.rule))
      : stated.has(parts.disclosures.words?.[entry]?.says ?? null);
  });
}

/** To whom a copy is shown, and so what is missing as they are told it; to a reader outside, with its words covered. */
type ShownTo = "owners" | "members" | "outside";

/** The copy of a draft, as one of the readers named is shown it. */
// canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
// canon:zds795 — The statement of what was left out leads the review copy
// canon:fef1ad — The outside reviewer
export function copyOf(shelf: Shelf, draft: DraftHeld, to: ShownTo): C.ReviewCopy {
  const { parts, stands } = draft;
  const standing = standingEvidence(shelf, draft);
  const { kept, drawn } = standing;
  const cover = coverOf(shelf.state, draft);
  const isOutside = to === "outside";
  const say: Cover["says"] = (part, place, text) => (isOutside ? cover.says(part, place, text) : text);
  const inEntry = <T extends object>(part: DraftPart, entry: number | null, one: T): T =>
    Object.fromEntries(
      Object.entries(one).map(([field, text]) => [field, say(part, { entry, field }, String(text))]),
    ) as T;
  const shown = (part: SpokenPart): readonly C.CopySentence[] =>
    sentencesIn(parts, part).map(({ text, as, framedBy, cites }, sentence) => {
      // Which place of the evidence it cites would tell what may not be shown.
      const isCiteTold = !isOutside || cover.areCitesTold(part, sentence);
      return {
        text: say(part, { sentence }, text),
        as,
        framed: framedBy !== null,
        cites: cites.map((_, place) => (isCiteTold ? (kept?.cites[part]?.[sentence]?.[place] ?? null) : null)),
      };
    });
  const orNull = (part: SpokenPart) => (parts[part].words === null ? null : shown(part));
  const line = (part: "title" | "area") => {
    const text = parts[part].words;
    return text === null ? null : say(part, null, text);
  };
  const leftOut = parts.left_out.words;
  const addressed = parts.addressed.words;
  const absent = new Set<string>(kept?.absent ?? []);
  const evidence = kept?.evidence ?? null;
  return {
    is: "review_copy",
    published: false,
    signed: false,
    edition: stands.as === "new_case" ? "first" : { case: stands.case, edition: stands.edition },
    statement:
      leftOut === null
        ? null
        : {
            stamp: parts.left_out.stamp,
            sentences: shown("left_out"),
            exclusions: leftOut.exclusions.map(({ what, why }, entry) => inEntry("left_out", entry, { what, why })),
          },
    missing: missingFor(parts, standing, isOutside ? "readers" : to, isOutside),
    words: {
      title: line("title"),
      addressed: addressed === null ? null : inEntry("addressed", null, addressed),
      area: line("area"),
      account: orNull("account"),
      statements: {
        says: orNull("says"),
        why_this_subject: orNull("why_this_subject"),
        scope: orNull("scope"),
        acknowledgment: orNull("acknowledgment"),
        what_changed: orNull("what_changed"),
      },
      relatedWork: parts.related_work.words?.map((work, entry) => inEntry("related_work", entry, work)) ?? null,
    },
    evidence: evidence === null || !isOutside ? evidence : coveredEvidence(evidence, cover),
    drawn,
    absent: (parts.findings.words ?? []).filter(({ key }) => absent.has(key)).map(({ role }) => role),
    began: draft.began,
    removed: PARTS.filter((part) => parts[part].removed !== null),
    unshown: unshownIn(parts, standing),
    covered: isOutside ? coveredOutside(parts, evidence, cover) : cover.covered,
    changed: draft.lastChange.at,
  };
}

// canon:bf2v5e — Read and comment on a review copy
export const readCopyRun: RunOf<typeof C.readReviewCopy> = async (state, ctx, args) => {
  const reached = reach(state, ctx, args.project, args.draft, ["session"]);
  if (!reached.ok) return reached;
  const { shelf, draft, isOwner } = reached.value;
  return accept({
    draft: draft.draft,
    copy: copyOf(shelf, draft, isOwner ? "owners" : "members"),
    author: draft.author,
    lastChange: draft.lastChange,
    readings: readingsOf(shelf, draft),
    carried: carriedComments(shelf, draft),
  });
};

// ---- the file ----

/** The project's bar, as a stamp states it. */
type Bar = NonNullable<Parameters<typeof stampRendering>[1]["bar"]>;
/** A stake's day as an instant, for the stamp: where a case gives the day alone, its first moment. */
const sinceOf = (since: string): Instant => (since.length === 10 ? `${since}T00:00:00Z` : since) as Instant;

// canon:5fbtte — Only a member may export a review copy to a file, stamped on every page, without the recipients or their comments
// canon:s51j82 — Anything leaving the copy addressed to someone carries the in-band stamp
export const exportRun: RunOf<typeof C.exportReviewCopy> = async (state, ctx, args) => {
  const reached = reach(state, ctx, args.project, args.draft, ["session", "shared"]);
  if (!reached.ok) return reached;
  const { shelf, draft } = reached.value;
  const copy = copyOf(shelf, draft, "outside");
  const { evidence, drawn } = copy;
  if (!drawn.drawn || evidence === null)
    return refuse("copy_not_drawn", tells(whyTold(drawn.drawn ? "not_drawn" : drawn.why)));
  // What the stamp says of the bar and of the team's stake is read from the evidence, and never guessed.
  const undrawn = evidence.undrawn.filter((part) => part === "bar" || part === "stakes");
  if (undrawn.length > 0) return refuse("copy_not_drawn", tells(...undrawn.map(undrawnTold)));
  if (args.credit !== null && draft.author !== ctx.caller) return refuse("credit_not_yours");
  const author = creditOf(args.credit, ctx.caller, state.given.cover(ctx.caller));
  if (author === null) return refuse("cover_absent");
  const file: C.ReviewCopyFile = {
    format: "civicsmith-review-copy/2",
    copy,
    leftOut: "readers_and_what_was_said",
  };
  const text = canonicalJson(plain(file));
  const { bar, stakes } = evidence.facts;
  const matter = stakes?.matter ?? null;
  const stamp = stampRendering(state.given.publicRead, {
    bytes: utf8(text),
    date: copy.changed,
    author,
    bar: bar === null ? null : ({ capture: bar.capture, connection: bar.connection } as Bar),
    matterStake: matter === null ? null : { says: matter.says, since: sinceOf(String(matter.since)) },
  });
  return accept({ file, text, stamp });
};

/** The author's credit at the level they chose, the team's where they chose none; or `null` where they chose their
 *  cover and the roster has none. */
// canon:31kwke — Attribution level
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
function creditOf(level: Credit["level"] | null, handle: string, cover: string | null): Credit | null {
  if (level === "name") return { level, name: handle };
  if (level === "cover") return cover === null ? null : { level, name: cover };
  return { level: level ?? "team" };
}
