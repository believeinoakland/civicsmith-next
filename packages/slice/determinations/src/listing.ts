// The list of determinations, by what they name.

import { canonicalJson } from "@civicsmith/kernel-grammar";
import { type CallContext, shapes } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { spokenOf } from "./answers.ts";
import { type ArgsOf, DETERMINATIONS_PAGE_MAX, look, type RunOf } from "./declare.ts";
import type { Eyes } from "./eyes.ts";
import { determinationSeen, type Seen } from "./eyes.ts";
import { type DeterminationKept, latestLook, restsAt } from "./kept.ts";
import { pageOf } from "./pages.ts";
import { type CausesRead, causesRead } from "./questions.ts";
import { heldShown, normsListed } from "./reading.ts";
import { eventTold, isOurs, officeNow } from "./spelling.ts";
import { isActSeen, isActTold, isWithdrawnFor, readTold, standingShown, standingTold } from "./standing.ts";
import type { State } from "./state.ts";
import { questionsSeen, stirredShown, underPins } from "./stirred.ts";
import { DETERMINATION } from "./tables.ts";
import { accept, flag, number, oneOf, orNull, parser, text } from "./values.ts";
import { actKept } from "./words.ts";

type Asked = ArgsOf<typeof C.determinations>;
const READS = ["followed", "not_followed", "asked_nothing", "undetermined", "no_measure", "not_stated"] as const;
const isReads = orNull(oneOf(...READS));
const LISTING = parser<Asked>({
  project: orNull(text),
  event: orNull(text),
  office: orNull(text),
  norm: orNull(text),
  finding: orNull(text),
  outcome: orNull(oneOf("compliant", "noncompliant", "unclear")),
  reads: isReads,
  superseded: flag,
  after: orNull(text),
  limit: number,
});
/** What asks nothing of how a norm reads may leave that out. */
export const PARSE_LISTING = (input: unknown): ReturnType<typeof LISTING> =>
  LISTING(typeof input === "object" && input !== null ? { reads: null, ...input } : input);
const said = (what: string) => shapes.orNull(shapes.text(what));
export const determinations: typeof C.determinations = look("determinations", PARSE_LISTING, {
  purpose:
    "Lists the determinations the caller may see, newest first: which act each is of, what the evidence shows of each norm, and how it stands now. An outcome speaks of the `part` of the norm that is named beside it, or of all of it where that is null: never tell one without its part and what wasn't looked at. Each filter may be null for any.",
  args: shapes.record("What to list by, and which page.", {
    project: said("A project's id, or null."),
    event: said("The id of the event that was judged, or null."),
    office: said("The id of the office that was judged, or null."),
    norm: said("The id of a norm it was judged against, or null."),
    finding: said("The id of the question whose finding it rests on, or null."),
    outcome: shapes.orNull(
      shapes.word("What a determination is called for a norm.", ["compliant", "noncompliant", "unclear"]),
    ),
    reads: shapes.orNull(
      shapes.word("How a norm reads now, not_stated where Civicsmith states no outcome; or null for any.", [...READS]),
    ),
    superseded: shapes.flag("Whether those another one took the place of are listed too."),
    after: said("The position a page before this one gave, or null for the first."),
    limit: shapes.number("The most to answer, up to 200."),
  }),
});

/** Whether one of these norms reads as is asked for: by how it reads now, or by what it is called. One whose outcome is
 *  withheld from the call is found by neither. */
function isReadAs(eyes: Eyes, kept: DeterminationKept, norms: DeterminationKept["norms"], asked: Asked): boolean {
  const reads = asked.reads ?? null;
  if (reads === null && asked.outcome === null) return true;
  const isUndetermined = standingTold(eyes, kept).is === "undetermined";
  return readTold(eyes, kept, norms).some((read) => {
    if (read === null || ("none" in read.shows && read.shows.none === "withheld")) return false;
    const now = spokenOf(read.reads, isUndetermined);
    return (
      (reads ?? now.reads ?? "not_stated") === (now.reads ?? "not_stated") &&
      (asked.outcome ?? now.called) === now.called
    );
  });
}
/** Whether one is of what is asked for, as far as the call sees it: by a thing that is kept from the call, it is not
 *  listed, as nothing is by an id that names nothing. A finding of ours is named by its question; those of another team
 *  by the edition as it is held here, since their own ids are never compared with ours. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:7kx8wp — A compliant determination is recorded with the same care as a noncompliant one, and may start a plan
function isAsked(state: State, { kept, eyes }: Seen<DeterminationKept>, asked: Asked): boolean {
  const { project, event, office, norms } = kept;
  if (asked.project !== null && asked.project !== project) return false;
  if (!asked.superseded && standingTold(eyes, kept).is === "superseded") return false;
  if (asked.office !== null && officeNow(state, asked.office) !== officeNow(state, office)) return false;
  const [sought, judged] = [eventTold(eyes, asked.event ?? event), eventTold(eyes, event)];
  if (asked.event !== null && (sought !== judged || !isActSeen(eyes, kept) || !isActTold(eyes, kept))) return false;
  const named = norms.filter(({ norm }) => (asked.norm ?? norm) === norm && eyes.sees(norm));
  if (asked.norm !== null && named.length === 0) return false;
  if (!isReadAs(eyes, kept, named, asked)) return false;
  if (asked.finding === null) return true;
  return (
    eyes.sees(asked.finding) &&
    restsAt(state, latestLook(state, kept.determination).act).some(
      (one) => (isOurs(one) ? one.finding : one.work) === asked.finding,
    )
  );
}

/** One that a page is to list, with the findings of ours it rests on that the call sees, whose causes are to be read. */
type ToList = { readonly id: string; readonly questions: readonly string[] };
/** Whether a page may list one more: the causes under a finding are worked out from all it rests on, at each reading. */
const fits = (items: readonly ToList[], shown: ToList): boolean =>
  new Set([...items, shown].flatMap(({ questions }) => questions)).size <= DETERMINATIONS_PAGE_MAX;

/** One as it is listed, by what was waited for of the whole page; `null` where the call came to see it no more
 *  meanwhile. */
function listed(state: State, ctx: CallContext, id: string, causes: CausesRead): C.DeterminationListed | null {
  const seen = determinationSeen(state, ctx, id);
  const made = seen === null ? null : actKept(state, seen.kept.act);
  if (seen === null || made === null) return null;
  const { kept, eyes } = seen;
  const showing = eyes.showing();
  const read = {
    act: {
      event:
        isActTold(eyes, kept) && isActSeen(eyes, kept)
          ? showing.thing(eventTold(eyes, kept.event))
          : showing.leaveOut(),
      office: officeNow(state, kept.office),
      ...(isActTold(eyes, kept) && isWithdrawnFor(eyes, kept) && { withdrawn: true as const }),
    },
    norms: normsListed(showing, kept),
    standing: standingShown(showing, kept),
  };
  // A part kept back in what the list leaves out, as a finding or a row, is said to be all the same.
  if (heldShown(eyes, kept).withheld) showing.leaveOut();
  const { determination, project } = kept;
  const stirred = stirredShown(eyes, kept, underPins(eyes, kept, causes));
  return { determination, project, ...read, stirred, withheld: showing.withheld, by: made.by, at: made.at };
}
// canon:m3nb22 — A count is a disclosure
export const runDeterminations: RunOf<typeof C.determinations> = async (state, ctx, { after, limit, ...asked }) => {
  const page = pageOf(
    state,
    canonicalJson(["determinations", asked]),
    { after, limit, start: Number.MAX_SAFE_INTEGER },
    (past, most) =>
      state
        .rows(
          sql`SELECT n, determination FROM ${DETERMINATION} WHERE n < ${past} AND (${asked.project} IS NULL OR project = ${asked.project}) ORDER BY n DESC LIMIT ${most}`,
        )
        .map((row) => ({ n: Number(row.n), determination: String(row.determination) })),
    ({ determination }) => {
      const seen = determinationSeen(state, ctx, determination);
      return seen !== null && isAsked(state, seen, { after, limit, ...asked })
        ? { id: determination, questions: questionsSeen(seen.eyes, seen.kept) }
        : null;
    },
    fits,
  );
  if (!page.ok) return page;
  // All that has to be waited for is asked at once; the page is then read as it stands at one moment.
  const causes = await causesRead(
    state,
    ctx,
    page.value.items.flatMap(({ questions }) => questions),
  );
  const items = page.value.items.flatMap(({ id }) => listed(state, ctx, id, causes) ?? []);
  return accept({ items, next: page.value.next });
};
