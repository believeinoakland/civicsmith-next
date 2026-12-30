// The sources that a project's live objective or published finding rests on: which nobody the project sees watches, and
// so are proposed to its owners; which an owner declined; and the watches that stand for a watched investigation.

import { type DocumentUnknown, documentFacts, type InformationId } from "@civicsmith/intake-capture";
import { keepBrowser } from "@civicsmith/intake-fetch";
import type { CapabilityMissing, NotAnOwner, NotASession, NotJoined } from "@civicsmith/kernel-authority";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  addressKey,
  haltAct,
  type OperationsPage,
  type PositionMalformed,
  type ProjectUnknown,
  projectJoined,
  type ReasonMalformed,
  type SlotFilled,
  type StandingAct,
  type WatchId,
} from "@civicsmith/slice-standing-acts";
import type {
  AlsoWatchedReader,
  InvestigationSource,
  Operating,
  ProposedWatch,
  RestingReader,
  RestsOn,
} from "../contract.ts";
import { isClosed, isPublic } from "./address.ts";
import type { WatchFields } from "./looking.ts";
import { accept, must, refuse } from "./outcome.ts";
import { unfitReason } from "./refusals.ts";
import {
  type Asking,
  fieldsOf,
  heldAct,
  isLimitedFrom,
  isOwner,
  ownSession,
  seenAct,
  seesDocument,
  seesHeldProject,
  seesProject,
  stands,
} from "./sight.ts";
import { add, asked, fill, OperationsState, pauseNow, runIn } from "./state.ts";
import { ADDRESS, DECLINED, DECLINED_WHY, SOURCE } from "./tables.ts";
import { idOf, pageOf, textOrNull } from "./values.ts";
import { isLive, keyWithoutSight, standUp, type Watchable, watchAt, watchable } from "./watching.ts";

const KINDS: readonly RestsOn[] = ["objective", "finding"];

export const registerRestingSources = (
  operating: Operating,
  rests: RestsOn,
  reader: RestingReader,
): Outcome<true, SlotFilled> => fill(operating, rests, reader);

export const registerAlsoWatched = (operating: Operating, reader: AlsoWatchedReader): Outcome<true, SlotFilled> =>
  fill(operating, "also", reader);

const PAGE = 200;

/** Everything that something of one kind rests on now, or `null` where any of it cannot be read. */
function restingOn(state: OperationsState, rests: RestsOn): readonly { document: string; project: string }[] | null {
  const reader = state.slots[rests];
  if (reader === null) return null;
  const all: { document: string; project: string }[] = [];
  for (let after: string | null = null; ; ) {
    const page = asked(() => reader(after, PAGE));
    if (page === null) return null;
    all.push(...page.sources);
    if (page.next === null || page.next === after) return all;
    after = page.next;
  }
}

/** Whether an address is watched for a project, whoever may see by what: by a live watch of its own or of the team's, or
 *  by what another package watches for everyone. */
// canon:m3nb22 — A count is a disclosure
function isWatched(state: OperationsState, project: string, document: string, key: string): boolean {
  const own = [watchAt(state, project, key), watchAt(state, null, key)];
  if (own.some((watch) => watch !== null && isLive(state, watch))) return true;
  return asked(() => state.slots.also?.(document as Id<string>)) === true;
}

const isDeclined = (state: OperationsState, project: string, document: string): boolean =>
  state.row(sql`SELECT 1 AS declined FROM ${DECLINED} WHERE document = ${document} AND project = ${project}`) !== null;

/** The address a document would be watched at for a project, or `null` where it could not be, is already, or an owner
 *  declined it. */
function proposable(state: OperationsState, project: string, document: string): string | null {
  const [facts = null] = documentFacts(state.given.capturing, [document as Id<string>]);
  if (facts === null || facts.address === null || facts.addressCut || !isPublic(facts.address)) return null;
  if (isDeclined(state, project, document) || isLimitedFrom(state, document, project)) return null;
  if (isClosed(state, facts.address) || isWatched(state, project, document, addressKey(facts.address))) return null;
  return facts.address;
}

/** Whether the document is proposed for watching to the project's owners now. */
export const isProposed = (state: OperationsState, project: string, document: string): boolean =>
  proposable(state, project, document) !== null &&
  KINDS.some((rests) => restingOn(state, rests)?.some((one) => one.document === document && one.project === project));

type Resting = { document: string; project: string; rests: RestsOn[] };

/** What something of the projects that the call sees rests on now, or of the one named, each by its place; and the
 *  kinds that could not be read. */
function restingFor(
  state: OperationsState,
  ctx: CallContext,
  project: string | null,
): { readonly found: ReadonlyMap<string, Resting>; readonly unread: readonly RestsOn[] } {
  const unread: RestsOn[] = [];
  const found = new Map<string, Resting>();
  for (const rests of KINDS) {
    const all = restingOn(state, rests);
    if (all === null) unread.push(rests);
    for (const one of all ?? []) {
      if ((project !== null && one.project !== project) || !seesProject(ctx, one.project)) continue;
      const key = placeOf(one);
      const held = found.get(key) ?? { ...one, rests: [] };
      if (!held.rests.includes(rests)) held.rests.push(rests);
      found.set(key, held);
    }
  }
  return { found, unread };
}

type Watches = { readonly watches: readonly ProposedWatch[]; readonly unread: readonly RestsOn[] };

/** What is proposed for watching, to the call, and the kinds that could not be read. */
// canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
export function proposedTo(state: OperationsState, ctx: CallContext, project: string | null): Watches {
  const { found, unread } = restingFor(state, ctx, project);
  const watches = [...found.keys()].sort().flatMap((key): readonly ProposedWatch[] => {
    const one = found.get(key) as Resting;
    if (!seesDocument(state, ctx, one.document)) return [];
    const address = proposable(state, one.project, one.document);
    return address === null
      ? []
      : [{ document: idOf<"INFO">(one.document), address, project: idOf(one.project), rests: one.rests }];
  });
  return { watches, unread };
}

/** The project's own live watch of an address as one that took up what was declined there: who asked for it and when,
 *  or `null` where there is none; or "unseen" where the call may not see it. */
function takenAt(state: OperationsState, ctx: CallContext, project: string, address: string) {
  const watch = watchAt(state, project, addressKey(address));
  if (watch === null || !isLive(state, watch)) return null;
  const set = seenAct(state, ctx, watch.act.act, "watch")?.set ?? null;
  return set === null ? "unseen" : { by: set.by, at: set.at };
}

/** What an owner declined to have watched, to a call that sees the project and the document, in the order of the open
 *  ones. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function declinedTo(state: OperationsState, ctx: CallContext, project: string | null): Watches {
  const { found, unread } = restingFor(state, ctx, project);
  const rows = state.rows(
    sql`SELECT d.document, d.project, d.by, d.at, w.reason FROM ${DECLINED} d LEFT JOIN ${DECLINED_WHY} w ON w.document = d.document AND w.project = d.project WHERE ${project} IS NULL OR d.project = ${project} ORDER BY d.project, d.document`,
  );
  const watches = rows.flatMap((row): readonly ProposedWatch[] => {
    const one = { document: String(row.document), project: String(row.project) };
    if (!seesProject(ctx, one.project) || !seesDocument(state, ctx, one.document)) return [];
    // One with no address could never be watched, so nothing was proposed.
    const address = documentFacts(state.given.capturing, [one.document as Id<string>])[0]?.address ?? null;
    if (address === null) return [];
    const taken = takenAt(state, ctx, one.project, address);
    // canon:m3nb22 — A count is a disclosure
    if (taken === "unseen") return [];
    return [
      {
        document: idOf<"INFO">(one.document),
        address,
        project: idOf(one.project),
        rests: found.get(placeOf(one))?.rests ?? [],
        declined: { by: String(row.by) as Actor, at: String(row.at) as Instant, reason: textOrNull(row.reason) },
        ...(taken === null ? {} : { taken }),
      },
    ];
  });
  return { watches, unread };
}

const placeOf = ({ project, document }: { readonly project: string; readonly document: string }): string =>
  `${project} ${document}`;

type ProposedAsked = {
  readonly project: string | null;
  readonly aside?: boolean;
  readonly after: string | null;
  readonly limit: number;
};

// canon:prrfbf — Watch the sources a finding rests on
export async function proposedWatches(
  state: OperationsState,
  ctx: CallContext,
  { project, aside = false, after, limit }: ProposedAsked,
): Promise<
  Outcome<OperationsPage<ProposedWatch> & { readonly unread: readonly RestsOn[] }, ProjectUnknown | PositionMalformed>
> {
  if (project !== null && !seesHeldProject(state, ctx, project)) return refuse("project_unknown");
  if (after !== null && !/^PROJ-\S+ INFO-\S+$/.test(after)) return refuse("position_malformed");
  const { watches, unread } = (aside ? declinedTo : proposedTo)(state, ctx, project);
  const page = pageOf(
    watches.filter((one) => after === null || placeOf(one) > after),
    limit,
    (one) => one,
    placeOf,
  );
  return accept({ ...page, paused: pauseNow(state), unread });
}

export async function declineWatch(
  state: OperationsState,
  ctx: CallContext,
  { document, project, reason }: { readonly document: string; readonly project: string; readonly reason: string },
): Promise<
  Outcome<
    { readonly document: InformationId; readonly project: Id<string> },
    DocumentUnknown | ProjectUnknown | NotAnOwner | ReasonMalformed
  >
> {
  if (!seesDocument(state, ctx, document)) return refuse("document_unknown");
  if (!seesHeldProject(state, ctx, project)) return refuse("project_unknown");
  if (!isOwner(state, ctx, project)) return refuse("not_an_owner");
  const wrong = unfitReason(reason);
  if (wrong !== null) return wrong;
  if (!isDeclined(state, project, document))
    state.write(ctx.caller, (tx) => {
      add(tx, DECLINED, { document, project, by: ctx.caller, at: state.instant(), reason: "" });
      runIn(
        tx,
        sql`INSERT INTO ${DECLINED_WHY} (document, project, reason) VALUES (${document}, ${project}, ${reason})`,
      );
    });
  return accept({ document: document as InformationId, project: project as Id<string> });
}

// ---- a watched investigation ----

/** The code a watch is stopped with once its investigation names its document no longer, or is watched no longer. */
const UNNAMED = "no_longer_named" as string as ForeignCode;

/** Whether a watch that does not look was put away by the project's members, and not by the system for an
 *  investigation's sake. */
const isTheirStop = ({ act }: Asking): boolean => act.stopped?.code == null;

/** What is answered of a source whose address a watch looks at already, whose id is told to who may see it alone. */
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
const watchedBy = (
  state: OperationsState,
  ctx: CallContext,
  document: Id<string>,
  { act }: StandingAct,
): InvestigationSource => ({
  document,
  watch: seenAct(state, ctx, act, "watch") === null ? null : (act as WatchId),
});

/** What becomes of a source that an investigation names: a watch of it stands, or is to be stood up at an address
 *  judged fit, or none may be; or, of one the call may not see, whatever stands at its address is left as it is. */
type Named = { readonly key: string | null } & (
  | { readonly source: InvestigationSource }
  | { readonly document: Id<string>; readonly fit: Watchable }
);

function named(state: OperationsState, ctx: CallContext, project: Id<string>, document: Id<string>): Named {
  const watched = watchable(state, ctx, document, project);
  if (!watched.ok) {
    // The key keeps a watch from being stopped by a caller who sees less, and the answer is the same without one.
    const key = watched.code === "document_unknown" ? keyWithoutSight(state, document, project) : null;
    return { key, source: { document, why: watched.code } };
  }
  const { key } = watched.value;
  const stood = watchAt(state, project, key);
  if (stood !== null && isLive(state, stood)) return { key, source: watchedBy(state, ctx, document, stood.act) };
  // A stop the call may not see is not told: the caller asks anew, as by `watchDocument`.
  return stood !== null && isTheirStop(stood) && seenAct(state, ctx, stood.act.act, "watch") !== null
    ? { key, source: { document, why: "stopped_by_member" } }
    : { key, document, fit: watched.value };
}

/** Makes a project's watches fit what its investigation names, in the member's own act. */
// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
// canon:0k5j2t — Only a member asks that a document be monitored, or no longer monitored
export function watchInvestigation(
  operating: Operating,
  given: Transaction | null,
  ctx: CallContext,
  project: Id<string>,
  documents: readonly Id<string>[],
): Outcome<readonly InvestigationSource[], NotASession | CapabilityMissing | ProjectUnknown | NotJoined> {
  const state = OperationsState.of(operating);
  if (ctx.away || !ownSession(ctx)) return refuse("not_a_session");
  const joined = projectJoined(state.given.acts, ctx, project);
  if (joined !== null) return refuse(joined);
  const all = documents.map((document) => named(state, ctx, project, document));
  // A stop is never refused for want of it.
  if (all.some((one) => "fit" in one) && !state.given.contribute(ctx)) return refuse("capability_missing");
  if (given === null) keepBrowser(state.given.fetching, ctx);
  const work = (tx: Transaction): readonly InvestigationSource[] => {
    const asked = { project, page: "as_served", archiveSave: "team_setting", until: null } as const;
    const sources = all.map((one): InvestigationSource => {
      if ("source" in one) return one.source;
      const { document, fit } = one;
      // Another of the documents may have been at the same address, whose watch then stands by now.
      const stood = watchAt(state, project, fit.key);
      if (stood !== null && isLive(state, stood)) return watchedBy(state, ctx, document, stood.act);
      const watch = standUp(state, tx, ctx, fit, { ...asked, document, basis: "investigation" }, null);
      return { document, watch: watch as WatchId };
    });
    const keys = new Set(all.map(({ key }) => key));
    for (const { act: name, address_key } of state.rows(
      sql`SELECT s.act, d.address_key FROM ${SOURCE} s JOIN ${ADDRESS} d ON d.act = s.act WHERE s.kind = 'watch' AND s.project = ${project}`,
    )) {
      const act = heldAct(state, String(name));
      if (act === null || !stands(act) || fieldsOf<WatchFields>(act).basis !== "investigation") continue;
      if (!keys.has(String(address_key)))
        must(
          // One the call may not see is stopped all the same, its bundle written by the next run.
          haltAct(
            state.hold("watch"),
            tx,
            seenAct(state, ctx, act.act, "watch") === null ? null : ctx,
            act.act,
            UNNAMED,
          ),
          "the stop of a watch named no longer",
        );
    }
    return sources;
  };
  return accept(given === null ? state.write(ctx.caller, work) : work(state.join(given)));
}
