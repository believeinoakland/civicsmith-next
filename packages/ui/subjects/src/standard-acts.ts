// The acts of offices that members set beside a rule, each with the outcome in a word or two and the way to Matter, where
// Civicsmith's statement stands whole, and with the part of the rule it speaks of and what wasn't looked at. No outcome is worded or asked for here.

import { codeWord } from "@civicsmith/edge-words";
import type { DeterminationListed, DeterminationsPage } from "@civicsmith/slice-determinations";
import {
  type Ask,
  called,
  gap,
  layout,
  link,
  look,
  row,
  said,
  screenAddress,
  section,
  state,
  strong,
  together,
  undetermined,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import {
  after,
  atTimes,
  entityNamed,
  inLine,
  type Named,
  type Names,
  named,
  note,
  pager,
  type Turned,
} from "./parts.ts";
import type { StandardView } from "./standard-page.ts";
import { eventSaid } from "./timeline-page.ts";

type Act = DeterminationListed;
export type ActsRead = Named<DeterminationsPage<Act>>;

const LISTED = 20;
export const askActs = (norm: string, turned: Turned): Ask<ActsRead> =>
  named(
    look(OPS.determinations, {
      ...{ project: null, event: null, office: null, norm, finding: null },
      ...{ outcome: null, superseded: false, after: after(turned), limit: LISTED },
    }),
    ({ items }) => ({
      entities: items.map(({ act }) => act.office),
      events: items.flatMap(({ act: { event } }) => (event === null ? [] : [event])),
    }),
  );

/** How the rule reads for one act, in the same manner whichever it is; or that the member can see no
 *  outcome stated. A listing doesn't tell apart one that is withheld from none, so neither does this: Matter says which. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:7kx8wp — A compliant determination is recorded with the same care as a noncompliant one, and may start a plan
// canon:k5yf9r — "Undetermined" never appears without its reason, a mandatory "because…" line
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
function outcomeOf({ standing }: Act, { reads, part }: Pick<Act["norms"][number], "reads" | "part">): View {
  if (standing.is === "undetermined") return undetermined(said("screen.matter.since-fell"));
  if (reads === null) return strong(said("screen.standard.acts-no-outcome"));
  return together(
    reads === "undetermined"
      ? undetermined(said("screen.matter.because-missing"))
      : strong(said(codeWord("rule-questions", reads))),
    called(" "),
    part === null
      ? said("screen.matter.speaks-of-all")
      : said({
          key: "screen.matter.speaks-of",
          values: { part: part.speaksOf, rest: part.notLookedAt.join("; ") },
        }),
  );
}

/** One act: what happened and when, which leads to Matter; whose it was; and how this rule reads for it, by each part of
 *  the rule that it was set beside. Of the other rules it was set beside nothing is told. */
function actRow(norm: string, one: Act, names: Names): View {
  const { determination, act } = one;
  const event = act.event === null ? null : names.event(act.event);
  return row({
    key: `act ${determination}`,
    mark: withIcon("standard"),
    words: strong(
      link(
        screenAddress(["app", "matter", ":subject"], { subject: determination }),
        event === null || typeof event === "string"
          ? said("screen.standard.an-act")
          : eventSaid({ event, names: null }),
      ),
    ),
    beneath: [
      act.event === null ? gap("withheld") : null,
      entityNamed(names, act.office),
      ...one.norms
        .filter((each) => each.norm === norm)
        .map(({ portion, reads, part }) =>
          inLine(
            outcomeOf(one, { reads, part }),
            portion === null ? null : said({ key: "screen.standard.provision", values: { path: portion } }),
          ),
        ),
    ],
  });
}

/** Every act set beside the rule that the member may see, the newest first. How many there are is never said, nor that one
 *  may be there that they can't see. */
// canon:vq682y — The member records the requirement the office had to meet, and Civicsmith states what the evidence shows
// canon:m3nb22 — A count is a disclosure
export function actsBeside({ readings, memory, remember }: StandardView, norm: string): View {
  return section(
    "screen.standard.acts",
    together(
      note("screen.standard.acts-says"),
      state(atTimes(readings.acts) ?? { is: "waiting" }, ({ given: { items, next }, names }) =>
        together(
          items.length === 0 && next === null && memory.turnedActs.length === 0
            ? note("screen.standard.acts-none")
            : layout("sheet", ...items.map((one) => actRow(norm, one, names))),
          pager("acts", memory.turnedActs, next, (turnedActs) => remember({ turnedActs })),
        ),
      ),
    ),
  );
}
