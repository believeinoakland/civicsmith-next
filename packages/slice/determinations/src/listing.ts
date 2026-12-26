// The list of determinations, by what they name.
import { canonicalJson } from "@civicsmith/kernel-grammar";
import { type CallContext, shapes } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type ArgsOf, look, type RunOf } from "./declare.ts";
import { determinationSeen, type Seen } from "./eyes.ts";
import { type DeterminationKept, latestLook, restsAt, supersededBy } from "./kept.ts";
import { pageOf } from "./pages.ts";
import { type CausesRead, causesOnce } from "./questions.ts";
import { heldShown, normsListed } from "./reading.ts";
import { eventNow, isOurs, officeNow } from "./spelling.ts";
import { standingShown } from "./standing.ts";
import type { State } from "./state.ts";
import { stirredShown, underPins } from "./stirred.ts";
import { DETERMINATION } from "./tables.ts";
import { accept, flag, number, oneOf, orNull, parser, text } from "./values.ts";
import { actKept } from "./words.ts";

type Asked = ArgsOf<typeof C.determinations>;
export const PARSE_LISTING = parser<Asked>({
  project: orNull(text),
  event: orNull(text),
  office: orNull(text),
  norm: orNull(text),
  finding: orNull(text),
  outcome: orNull(oneOf("compliant", "noncompliant", "unclear")),
  superseded: flag,
  after: orNull(text),
  limit: number,
});
const said = (what: string) => shapes.orNull(shapes.text(what));
export const determinations: typeof C.determinations = look("determinations", PARSE_LISTING, {
  purpose:
    "Lists the determinations the caller may see, newest first: which act each judges, how it was found against each norm, and how it stands now. Each filter may be null for any.",
  args: shapes.record("What to list by, and which page.", {
    project: said("A project's id, or null."),
    event: said("The id of the event that was judged, or null."),
    office: said("The id of the office that was judged, or null."),
    norm: said("The id of a norm it was judged against, or null."),
    finding: said("The id of the question whose finding it rests on, or null."),
    outcome: shapes.orNull(
      shapes.word("The outcome the member found for a norm.", ["compliant", "noncompliant", "unclear"]),
    ),
    superseded: shapes.flag("Whether those another one took the place of are listed too."),
    after: said("The position a page before this one gave, or null for the first."),
    limit: shapes.number("The most to answer, up to 200."),
  }),
});

/** Whether one is of what is asked for, as far as the call sees it: by a thing that is kept from the call, it is not
 *  listed, as nothing is by an id that names nothing. A finding of ours is named by its question; those of another team
 *  by the edition as it is held here, since their own ids are never compared with ours. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:7kx8wp — A compliant determination is recorded with the same care as a noncompliant one, and may start a plan
function isAsked(state: State, { kept, eyes }: Seen<DeterminationKept>, asked: Asked): boolean {
  const { determination, project, event, office, norms } = kept;
  if (asked.project !== null && asked.project !== project) return false;
  if (!asked.superseded && supersededBy(state, determination) !== null) return false;
  if (asked.office !== null && officeNow(state, asked.office) !== officeNow(state, office)) return false;
  const [named, judged] = [eventNow(state, asked.event ?? event), eventNow(state, event)];
  if (asked.event !== null && (named !== judged || !eyes.sees(judged))) return false;
  const isNamed = norms.some(
    ({ norm, outcome }) => (asked.norm ?? norm) === norm && (asked.outcome ?? outcome) === outcome && eyes.sees(norm),
  );
  if ((asked.norm !== null || asked.outcome !== null) && !isNamed) return false;
  if (asked.finding === null) return true;
  return (
    eyes.sees(asked.finding) &&
    restsAt(state, latestLook(state, determination).act).some(
      (one) => (isOurs(one) ? one.finding : one.work) === asked.finding,
    )
  );
}

/** One as it is listed. What stirred has to be waited for, and all the rest is then read as it stands at one moment;
 *  `null` where the call came to see it no more meanwhile. */
async function listed(
  state: State,
  ctx: CallContext,
  id: string,
  once: CausesRead,
): Promise<C.DeterminationListed | null> {
  const first = determinationSeen(state, ctx, id);
  if (first === null) return null;
  const under = await underPins(first.eyes, first.kept, once);
  const seen = determinationSeen(state, ctx, id);
  const made = seen === null ? null : actKept(state, seen.kept.act);
  if (seen === null || made === null) return null;
  const { kept, eyes } = seen;
  const showing = eyes.showing();
  const read = {
    act: { event: showing.thing(eventNow(state, kept.event)), office: officeNow(state, kept.office) },
    norms: normsListed(showing, kept),
    standing: standingShown(showing, kept),
  };
  // A part kept back in what the list leaves out, as a finding or a row, is said to be all the same.
  if (heldShown(eyes, kept).withheld) showing.leaveOut();
  const { determination, project } = kept;
  const stirred = stirredShown(eyes, kept, under);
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
      return seen !== null && isAsked(state, seen, { after, limit, ...asked }) ? determination : null;
    },
  );
  if (!page.ok) return page;
  const items: C.DeterminationListed[] = [];
  const once = causesOnce();
  for (const id of page.value.items) {
    const one = await listed(state, ctx, id, once);
    if (one !== null) items.push(one);
  }
  return accept({ items, next: page.value.next });
};
