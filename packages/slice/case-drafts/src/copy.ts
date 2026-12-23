// The review copy: a draft as a reader is shown it, what is missing from it as that reader may be told, and its file.
import { canonicalJson, type Instant } from "@civicsmith/kernel-grammar";
import type { Credit } from "@civicsmith/slice-case-document";
import { stampRendering } from "@civicsmith/slice-public-read";
import type * as C from "../contract.ts";
import { type Draft, reach } from "./drafts.ts";
import { carriedComments, type Standing, standingEvidence } from "./drawing.ts";
import { accept, refuse } from "./outcome.ts";
import { isUnseen, machineDrafts, PARTS, partsOf, type SentencePart, sentencesIn } from "./parts.ts";
import { readingsOf } from "./reads.ts";
import type { RunOf } from "./runs.ts";
import type { Shelf } from "./state.ts";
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
  hour: null,
} as const;

/** What a publication would refuse the draft's own words for, which no evidence is needed to judge: commentary,
 *  narrative, and framing under a declared bias. */
// canon:j08amc — Only a draft may carry a non-factual passage, and only labeled
// canon:vkwbhb — Framing under a bias statement stays in drafts and working products
function ownMissing(parts: C.DraftParts): readonly C.Missing[] {
  const named: readonly (SentencePart | "left_out")[] = [
    "left_out",
    "account",
    "says",
    "why_this_subject",
    "scope",
    "acknowledgment",
    "what_changed",
  ];
  return named.flatMap((part) =>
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
function missingFor(parts: C.DraftParts, { kept }: Standing, told: C.MissingToldTo): C.MissingShown {
  const own = ownMissing(parts);
  if (kept === null) return { judged: "undetermined", missing: own, more: false };
  const same = new Set(own.map(keyOf));
  const found = kept.missing.map(({ told: to, ...one }) => ({ to, one }));
  const mine = found.filter(({ to }) => TOLD.indexOf(to) <= TOLD.indexOf(told));
  return {
    judged: "whole",
    missing: [...own, ...mine.map(({ one }) => one).filter((one) => !same.has(keyOf(one)))],
    more: mine.length < found.length,
  };
}

/** The parts somebody wrote whose words stand only within evidence that is not drawn. */
function unshownIn(parts: C.DraftParts, { kept }: Standing): C.ReviewCopy["unshown"] {
  const isThere = (part: C.EvidencePart): boolean => kept !== null && !kept.evidence.undrawn.includes(part);
  const disclosures = parts.disclosures.words ?? [];
  const areDisclosuresShown = disclosures.every(({ of }) =>
    isThere(!isUnseen(of) && "calculation" in of ? "calculations" : "contradictions"),
  );
  const arePeopleShown = (parts.people.words ?? []).length === 0 || isThere("people");
  return [...(areDisclosuresShown ? [] : ["disclosures" as const]), ...(arePeopleShown ? [] : ["people" as const])];
}

/** The copy of a draft, with what is missing as one of the readers named is told it. */
// canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
// canon:zds795 — The statement of what was left out leads the review copy
export function copyOf(shelf: Shelf, draft: Draft, told: C.MissingToldTo): C.ReviewCopy {
  const parts = partsOf(shelf, draft.id);
  const standing = standingEvidence(shelf, draft);
  const { kept, drawn } = standing;
  const shown = (part: SentencePart | "left_out"): readonly C.CopySentence[] =>
    sentencesIn(parts, part).map(({ text, as, framedBy, cites }, at) => ({
      text,
      as,
      framed: framedBy !== null,
      cites: cites.map((_, place) => kept?.cites[part]?.[at]?.[place] ?? null),
    }));
  const orNull = (part: SentencePart) => (parts[part].words === null ? null : shown(part));
  const leftOut = parts.left_out.words;
  const absent = new Set<string>(kept?.absent ?? []);
  const { stands } = draft;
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
            exclusions: leftOut.exclusions.map(({ what, why }) => ({ what, why })),
          },
    missing: missingFor(parts, standing, told),
    words: {
      title: parts.title.words,
      addressed: parts.addressed.words,
      area: parts.area.words,
      account: orNull("account"),
      statements: {
        says: orNull("says"),
        why_this_subject: orNull("why_this_subject"),
        scope: orNull("scope"),
        acknowledgment: orNull("acknowledgment"),
        what_changed: orNull("what_changed"),
      },
      relatedWork: parts.related_work.words,
    },
    evidence: kept?.evidence ?? null,
    drawn,
    absent: (parts.findings.words ?? []).filter(({ key }) => absent.has(key)).map(({ role }) => role),
    began: machineDrafts(parts),
    removed: PARTS.filter((part) => parts[part].removed !== null),
    unshown: unshownIn(parts, standing),
    changed: draft.lastChange.at,
  };
}

// canon:bf2v5e — Read and comment on a review copy
export const readCopyRun: RunOf<typeof C.readReviewCopy> = async (state, ctx, args) => {
  const reached = reach(state, ctx, args.project, args.draft, ["session"]);
  if (!reached.ok) return reached;
  const { shelf, draft, isOwner } = reached.value;
  const parts = partsOf(shelf, draft.id);
  return accept({
    draft: draft.id,
    copy: copyOf(shelf, draft, isOwner ? "owners" : "members"),
    author: draft.author,
    lastChange: draft.lastChange,
    readings: readingsOf(shelf, draft.id, parts.left_out),
    carried: carriedComments(shelf, draft.id, parts),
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
  const copy = copyOf(shelf, draft, "readers");
  const { evidence } = copy;
  // What the stamp says of the bar and of the team's stake is read from the evidence, and never guessed.
  if (evidence === null || evidence.undrawn.some((part) => part === "bar" || part === "stakes"))
    return refuse("copy_not_drawn");
  if (args.credit !== null && draft.author !== ctx.caller) return refuse("credit_not_yours");
  const author = creditOf(args.credit, ctx.caller, state.given.cover(ctx.caller));
  if (author === null) return refuse("cover_absent");
  const file: C.ReviewCopyFile = {
    format: "civicsmith-review-copy/1",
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
