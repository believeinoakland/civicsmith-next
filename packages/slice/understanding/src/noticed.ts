// What the system noticed that nobody asked for. `noticedNow` is the only way to whether something is noticed now, and
// `STANDS` says how it stands for one side: a project, or outside any. What each side decided is told to that side
// alone.
import { compareInstants, type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { openFor } from "@civicsmith/slice-citing";
import { type QuestionId, questionOf } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { type ArgsOf, TEXT_MAX, UNDERSTANDING_PAGE_MAX } from "./declare.ts";
import { Look, type NamedAs, namedBy, type Role, writeNamed } from "./named.ts";
import {
  type Dated,
  type Found,
  type Instance,
  type Late,
  lateAs,
  newestFirst,
  type Only,
  readSource,
  sourcesFor,
  toldOverdue,
} from "./sources.ts";
import { actRefused, type Kept, positionRefused, runIn, State, writeAct } from "./state.ts";
import { ACT, ASKED, DECISION, FINDING, HAD, NAMED, SAID } from "./tables.ts";
import { type ActHeld, actIn, wordingJudged, writtenIn } from "./texts.ts";
import { accept, limitOf, refuse, textOrNull } from "./values.ts";

// ---- whether something is noticed now ----

/** What a finding's key is a digest of. */
type Named = Only & { readonly key: string; readonly source: C.NoticedSource; readonly project: string | null };
/** How a finding stands with its source, for this call: noticed, with all of it; no longer, `isClosed` where that is
 *  because it may not be shown at the rate its check is measured at; or not known. */
type Now =
  | { readonly now: "noticed"; readonly found: Found }
  | { readonly now: "no_longer"; readonly isClosed: boolean }
  | { readonly now: "unread" };
async function nowOf(state: State, ctx: CallContext, named: Named): Promise<Now> {
  const { check, key, project, source, version } = named;
  const read = await readSource(state, ctx, source, project, { check, version });
  const found = read.found.find((one) => one.key === key);
  if (found !== undefined) return { now: "noticed", found };
  return read.unread ? { now: "unread" } : { now: "no_longer", isClosed: read.closed.has(key) };
}
const namedOf = (row: Row): Named => ({
  key: String(row.finding),
  source: JSON.parse(String(row.source)) as C.NoticedSource,
  check: String(row.check_name),
  version: row.version === null ? null : Number(row.version),
  project: textOrNull(row.noticed_for),
});
const findingHeld = (state: State, key: string): Named | null => {
  const [row] = state.rows(sql`SELECT * FROM ${FINDING} WHERE finding = ${key}`);
  return row === undefined ? null : namedOf(row);
};
/** The projects the caller takes part in: for the assistant the one its run is over. */
export const joinedBy = (state: State, ctx: CallContext): readonly Id<string>[] =>
  state.given.everyProject().filter((project) => positionRefused(state, ctx, project) === null);

/** Whether something is noticed now, for this call. It is the only way to a finding by its key, and waits for its
 *  source: one noticed for a project is answered only to who takes part in it. Why it isn't answered is told alike
 *  whether or not its key is held, or whoever works a key out would learn that somebody did something with it. */
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
export async function noticedNow(
  state: State,
  ctx: CallContext,
  key: string,
): Promise<Outcome<Found, C.NoticedUnknown | C.NoticedUnread>> {
  const held = findingHeld(state, key);
  if (held !== null && positionRefused(state, ctx, held.project) === null) {
    const stands = await nowOf(state, ctx, held);
    if (stands.now === "noticed") return accept(stands.found);
    if (stands.now === "unread") return refuse("noticed_unread");
  }
  let isUnread = false;
  for (const project of [null, ...joinedBy(state, ctx)]) {
    for (const source of sourcesFor(state, project)) {
      const { closed, found, unread } = await readSource(state, ctx, source, project, null);
      const one = found.find((some) => some.key === key);
      if (one !== undefined) return accept(one);
      if (closed.has(key)) return refuse("noticed_unknown");
      isUnread ||= unread;
    }
  }
  return refuse(isUnread ? "noticed_unread" : "noticed_unknown");
}

// ---- what a finding rests on ----

/** The newest instances that a page or a decision holds. */
const SHOWN = 200;
/** The instances whose every part the call may still see, and what each rests on, as a thing named; `null` where it may
 *  see no instance whole. */
export function restsOf(look: Look, instances: readonly Instance[], roleOf: (place: number) => Role) {
  const kept: Instance[] = [];
  const rests: NamedAs[] = [];
  for (const one of instances.slice(0, SHOWN)) {
    const role = roleOf(kept.length);
    const named = one.rests.map((id): NamedAs | null => {
      const thing = look.rest(id);
      return thing === null ? null : { ...thing, role };
    });
    if (named.includes(null)) continue;
    kept.push(one);
    const subject = one.subject === null ? null : look.rest(one.subject);
    rests.push(...(named as readonly NamedAs[]), ...(subject === null ? [] : [{ ...subject, role }]));
  }
  if (kept.length === 0) return null;
  const seen = new Set<string>();
  const once = rests.filter(({ record: id, role }) => seen.size < seen.add(`${role}\n${id}`).size);
  return { kept, rests: once };
}

/** What each instance is told by, one id for each: what it is about, or the first it rests on, that no other has, so that
 *  many are not taken for one. Where another has all of them it adds none that isn't told already. */
// canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
export function toldApart(instances: readonly Instance[], isTold: (id: string) => boolean = () => true) {
  const all = instances.map(({ rests, subject }) =>
    [...new Set([...(subject === null ? [] : [subject]), ...rests])].filter(isTold),
  );
  const times = new Map<string, number>();
  for (const id of all.flat()) times.set(id, (times.get(id) ?? 0) + 1);
  const told = new Set<string>();
  for (const ids of all) {
    const id = ids.find((one) => times.get(one) === 1) ?? ids.find((one) => !told.has(one));
    if (id !== undefined) told.add(id);
  }
  return [...told];
}

/** Keeps what a finding's key is a digest of, once a member does something with it. */
export function writeFinding(tx: Transaction, { key, source, check, version, project }: Named): void {
  runIn(
    tx,
    sql`INSERT INTO ${FINDING} (finding, source, check_name, version, noticed_for) VALUES (${key}, ${JSON.stringify(source)}, ${check}, ${version}, ${project}) ON CONFLICT (finding) DO NOTHING`,
  );
}

/** Whether the call may be told that something was held from a finding: one noticed for a project, only by who takes
 *  part in it; of something overdue, only whoever held it, since its key can be worked out from the duty's id; and only
 *  while it sees all of one of the instances that were there. */
// canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function findingSeen(look: Look, key: string, rests: readonly NamedAs[], by: Actor): boolean {
  const { ctx, state } = look;
  const held = findingHeld(state, key);
  if (held === null || positionRefused(state, ctx, held.project) !== null) return false;
  if (held.source === "overdue_obligation" && by !== ctx.caller) return false;
  const instances = new Set(rests.map(({ role }) => role));
  return [...instances].some((one) => rests.every((rest) => rest.role !== one || look.sees(rest)));
}

// ---- what a side decided ----

/** One decision, as it is held. */
type Decided = {
  readonly act: ActHeld;
  readonly finding: string;
  readonly project: string | null;
  readonly did: C.NoticedDecision["did"];
  readonly question: string | null;
};
/** What a finding said as a decision was made, as it was kept; `null` once it is gone. */
function keptOf(state: State, act: string): C.NoticedDecided["said"] {
  const [row] = state.rows(sql`SELECT said FROM ${SAID} WHERE act = ${act}`);
  return row === undefined ? null : (JSON.parse(String(row.said)) as C.NoticedDecided["said"]);
}
const decidedIn = (row: Row): Decided => ({
  act: actIn({ ...row, did: "decided" }),
  finding: String(row.finding),
  project: textOrNull(row.project),
  did: String(row.decided) as Decided["did"],
  question: textOrNull(row.question),
});
/** What a side decided of one finding, or of any, before a place among the acts, the newest first. */
function* decisionsOf(state: State, side: string | null, finding: string | null, before = Number.MAX_SAFE_INTEGER) {
  for (let from = before; ; ) {
    const some = sql`SELECT a.*, d.finding, d.project, d.did AS decided, d.question FROM ${DECISION} d JOIN ${ACT} a ON a.act = d.act WHERE d.project IS ${side} AND a.n < ${from} ORDER BY a.n DESC LIMIT ${SHOWN}`;
    const rows = state.rows(
      finding === null
        ? some
        : sql`SELECT a.*, d.finding, d.project, d.did AS decided, d.question FROM ${DECISION} d JOIN ${ACT} a ON a.act = d.act WHERE d.project IS ${side} AND d.finding = ${finding} AND a.n < ${from} ORDER BY a.n DESC LIMIT ${SHOWN}`,
    );
    for (const row of rows) yield decidedIn(row);
    if (rows.length < SHOWN) return;
    from = Number(rows.at(-1)?.n);
  }
}
/** The last thing a side decided of a finding, or that it undid what it had: the one place that says it. */
// canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
const lastOf = (state: State, side: string | null, finding: string): Decided | null => {
  for (const one of decisionsOf(state, side, finding)) return one;
  return null;
};
/** One call's reading of what was decided: each finding is asked of its source once, and each duty of its recorded changes
 *  once, however many decisions are of it. */
class Decisions {
  readonly #state: State;
  readonly #ctx: CallContext;
  readonly #named = new Map<string, Named | null>();
  readonly #nows = new Map<string, Now>();
  readonly #recorded = new Map<string, readonly Late[]>();
  constructor(state: State, ctx: CallContext) {
    this.#state = state;
    this.#ctx = ctx;
  }
  named(finding: string): Named | null {
    const known = this.#named.get(finding);
    if (known !== undefined) return known;
    const named = findingHeld(this.#state, finding);
    this.#named.set(finding, named);
    return named;
  }
  async now(named: Named): Promise<Now> {
    const known = this.#nows.get(named.key);
    if (known !== undefined) return known;
    const now = await nowOf(this.#state, this.#ctx, named);
    this.#nows.set(named.key, now);
    return now;
  }
  /** What was recorded as overdue of a duty and told to the call then. */
  async #told({ check, key }: Named): Promise<readonly Late[]> {
    const known = this.#recorded.get(key);
    if (known !== undefined) return known;
    const told = await toldOverdue(this.#state, this.#ctx, check);
    this.#recorded.set(key, told);
    return told;
  }
  /** Whether the call may hear of a decision at all: of something overdue only whoever made it, was told of one of the
   *  occurrences decided on as it came overdue, or reads the duty as overdue now. Of one whose words are gone, no
   *  occurrence is known, and any does. Asked before a page is cut, or its length would tell of what was left out. */
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  async tells({ act, finding }: Decided): Promise<boolean> {
    const named = this.named(finding);
    if (act.by === this.#ctx.caller || named?.source !== "overdue_obligation") return true;
    const told = await this.#told(named);
    const said = told.length === 0 ? null : keptOf(this.#state, act.act);
    const isTold = told.some((one) => said === null || said.instances.some(({ subject }) => subject === one.subject));
    return isTold || (await this.now(named)).now === "noticed";
  }
  /** Whether it is the last that the call may hear of from its side on that finding: one made after it, and kept from the
   *  call, isn't told by this either. */
  async isLast({ act, finding, project }: Decided): Promise<boolean> {
    for (const one of decisionsOf(this.#state, project, finding))
      if (await this.tells(one)) return one.act.act === act.act;
    return false;
  }
  /** What the call was told, or reads now, of what is late under a decision that another made: `null` where nothing of it
   *  turns on that. */
  async late({ act }: Decided, named: Named): Promise<ReadonlySet<string> | null> {
    if (act.by === this.#ctx.caller || named.source !== "overdue_obligation") return null;
    const now = await this.now(named);
    const instances = now.now === "noticed" ? now.found.instances : [];
    return new Set([...(await this.#told(named)), ...instances].map(lateAs));
  }
}
/** Whether the check has now an instance that it didn't have for the member who decided, or one that its source found
 *  anew since, as where it came back or answers otherwise over the same things. */
function isFoundSince(state: State, { act }: Decided, instances: readonly Instance[]): boolean {
  const had = new Set(state.rows(sql`SELECT instance FROM ${HAD} WHERE act = ${act.act}`).map((row) => row.instance));
  return instances.some(
    ({ foundBy, key }) => !had.has(key) || (foundBy !== null && compareInstants(foundBy, act.at) > 0),
  );
}
function decisionShown(look: Look, one: Decided, found: Found | null): C.NoticedDecision {
  const { ctx, state } = look;
  const { act, did, question } = one;
  const isSeen = question !== null && questionOf(state.given.inquiries, ctx, question).ok;
  return {
    did,
    by: act.by,
    at: act.at,
    why: writtenIn(state, act, "why", look.withholdsNoticed(act.at, namedBy(state, NAMED, act.act))),
    question: isSeen ? (question as QuestionId) : null,
    foundSince: found !== null && isFoundSince(state, one, found.instances),
  };
}

// ---- how a noticed finding stands ----

/** How what is noticed now stands for one side: the table in `contract.ts`. What is not noticed now, or not known,
 *  stands nowhere here: it is in no list and no item, and its decisions stay. An act is open from every state and
 *  leads to "decided"; what is found since leads out of it, and nothing else does. */
type Standing = "undecided" | "decided" | "decided, and more found since";
const STANDS: Readonly<Record<Standing, { readonly isOpen: boolean }>> = {
  undecided: { isOpen: true },
  decided: { isOpen: false },
  "decided, and more found since": { isOpen: true },
};
/** `last` is `null` too for a side that undid its last decision: it has none then, here and wherever it is asked. */
type Side = { readonly last: Decided | null; readonly isOpen: boolean };
function sideOf(state: State, side: string | null, { instances, key }: Found): Side {
  const held = lastOf(state, side, key);
  const last = held?.did === "reopened" ? null : held;
  const standing =
    last === null ? "undecided" : isFoundSince(state, last, instances) ? "decided, and more found since" : "decided";
  return { last, isOpen: STANDS[standing].isOpen };
}
/** What the caller has yet to be told of: of a finding noticed for a project, what that project left open; of one of no
 *  project, one that no project of theirs has decided on, or, where none did, nobody outside any. */
// canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
export function isPut(state: State, joined: readonly string[], found: Found): boolean {
  if (found.project !== null) return sideOf(state, found.project, found).isOpen;
  const theirs = joined.map((project) => sideOf(state, project, found)).filter(({ last }) => last !== null);
  return theirs.length > 0 ? theirs.every(({ isOpen }) => isOpen) : sideOf(state, null, found).isOpen;
}

// ---- reads ----

/** Everything noticed for a project, or for none, by its newest instance, with the sources that could not be read. */
export async function allNoticed(state: State, ctx: CallContext, project: string | null) {
  const found: Found[] = [];
  const unread: C.NoticedSource[] = [];
  for (const source of sourcesFor(state, project)) {
    const read = await readSource(state, ctx, source, project, null);
    found.push(...read.found);
    if (read.unread) unread.push(source);
  }
  return { found, unread };
}
export const datedOf = ({ instances, key }: Found): Dated => ({ at: instances[0]?.at ?? null, key });
const byNewest = (a: Found, b: Found): number => newestFirst(datedOf(a), datedOf(b));
/** A page of what is dated, after a place in its order. */
export function pageAfter<T>(
  state: State,
  list: string,
  all: readonly T[],
  dated: (one: T) => Dated,
  asked: { readonly after: string | null; readonly limit: number },
): Outcome<C.UnderstandingPage<T>, C.PositionMalformed> {
  const after = state.placeAfter(list, asked.after);
  if (!after.ok) return after;
  const place = after.value === null ? null : (JSON.parse(after.value) as Dated);
  const left = place === null ? all : all.filter((one) => newestFirst(dated(one), place) > 0);
  const items = left.slice(0, limitOf(asked.limit, UNDERSTANDING_PAGE_MAX));
  const last = items.at(-1);
  if (left.length === items.length || last === undefined) return accept({ items, next: null });
  const { at, key } = dated(last);
  return accept({ items, next: state.positionAt(list, JSON.stringify({ at, key })) });
}
const instanceShown = ({ at, rests, removed, subject }: Instance): C.NoticedInstance => ({
  ...{ subject, rests, at, removed },
});
/** What a finding says, as it is told now and kept with a decision; but for its instances. */
const saidBy = (found: Found) => ({
  more: found.instances.length > SHOWN,
  derivation: found.derivation,
  denominator: found.denominator,
  falseAlarms: found.falseAlarms,
  grade: found.grade,
  level: found.level,
});
/** What is kept of it with a decision: nothing of what went since, which each call is told anew. */
const saidKept = (found: Found, instances: readonly Instance[]): NonNullable<C.NoticedDecided["said"]> => ({
  instances: instances.slice(0, SHOWN).map(({ at, rests, subject }) => ({ subject, rests, at })),
  ...saidBy(found),
});
const identified = ({ check, key, project, source, version }: Named) => ({
  finding: key as C.NoticedKey,
  source,
  check,
  version,
  project: project as Id<string> | null,
});
function findingShown(look: Look, found: Found, last: Decided | null): C.NoticedFinding {
  const decision = last === null ? null : decisionShown(look, last, found);
  const instances = found.instances.slice(0, SHOWN).map(instanceShown);
  return { ...identified(found), instances, ...saidBy(found), decision };
}

// canon:a3vyxk — A finding nobody asked for is first-class, and arrives as a proposal with its grade and basis
// canon:srb8az — A finding that cuts against a goal takes the same path, with the same prominence, as one that supports it
export async function findingsRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.noticedFindings>) {
  const { project, states } = args;
  const refused = positionRefused(state, ctx, project);
  if (refused !== null) return refuse(refused);
  const { found, unread } = await allNoticed(state, ctx, project);
  // Of what belongs to no project, a project is shown what it decided on.
  const decisions = new Decisions(state, ctx);
  const decided = new Set<string>();
  for (const one of project === null ? [] : decisionsOf(state, project, null))
    if (!decided.has(one.finding) && (await decisions.tells(one))) decided.add(one.finding);
  for (const key of decided) {
    const named = decisions.named(key);
    if (named === null || named.project !== null) continue;
    const stands = await decisions.now(named);
    if (stands.now === "noticed") found.push(stands.found);
    if (stands.now === "unread") unread.push(named.source);
  }
  const look = new Look(state, ctx);
  const asked = found
    .map((one) => ({ found: one, side: sideOf(state, project, one) }))
    .filter(
      ({ side }) => states === null || states.some((one) => (one === "open" ? side.isOpen : side.last?.did === one)),
    )
    .sort((a, b) => byNewest(a.found, b.found));
  const list = `noticed/${JSON.stringify([project, states])}`;
  const page = pageAfter(state, list, asked, (one) => datedOf(one.found), args);
  if (!page.ok) return page;
  return accept({
    items: page.value.items.map((one) => findingShown(look, one.found, one.side.last)),
    next: page.value.next,
    unread: [...new Map(unread.map((one) => [JSON.stringify(one), one])).values()],
  });
}

export async function readNoticedRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.readNoticed>) {
  const refused = positionRefused(state, ctx, args.project);
  if (refused !== null) return refuse(refused);
  const [name] = state.rows(sql`SELECT finding FROM ${ASKED} WHERE name = ${args.finding}`);
  const found = await noticedNow(state, ctx, name === undefined ? args.finding : String(name.finding));
  if (!found.ok) return found;
  const { instances, key } = found.value;
  const page = pageAfter(state, `instances/${key}`, instances, (one) => one, args);
  if (!page.ok) return page;
  const finding = findingShown(new Look(state, ctx), found.value, sideOf(state, args.project, found.value).last);
  return accept({ finding, instances: { items: page.value.items.map(instanceShown), next: page.value.next } });
}

/** What was kept of what a finding said, as it may be shown: `null` once a document it rested on is gone, while its
 *  check may not be shown, and where the call may not see all that rested under it, or was told nothing of something that it
 *  says was overdue, and since when. */
// canon:4ehffh — A detector version's results are shown only where its measured false-alarm rate is at most 20%
// canon:m3nb22 — A count is a disclosure
function saidOf(look: Look, { act }: Decided, now: Now, late: ReadonlySet<string> | null): C.NoticedDecided["said"] {
  const { state } = look;
  const said = keptOf(state, act.act);
  if (said === null) return null;
  const rests = namedBy(state, NAMED, act.act);
  if (look.withholdsNoticed(act.at, rests) || !rests.every((one) => look.sees(one))) return null;
  if (late !== null && !said.instances.every((one) => late.has(lateAs(one)))) return null;
  const isKept = now.now === "unread" || (now.now === "no_longer" && now.isClosed);
  return said.falseAlarms !== null && isKept ? null : said;
}
/** Decisions as they are answered. */
async function shownAll(
  state: State,
  ctx: CallContext,
  some: readonly Decided[],
  decisions: Decisions,
): Promise<C.NoticedDecided[]> {
  const read = [];
  for (const one of some) {
    const named = decisions.named(one.finding);
    if (named === null) continue;
    const now = await decisions.now(named);
    read.push({ one, named, now, late: await decisions.late(one, named), last: await decisions.isLast(one) });
  }
  const look = new Look(state, ctx);
  return read.map(({ last, late, named, now, one }) => ({
    ...identified(named),
    said: saidOf(look, one, now, late),
    now: now.now,
    decision: decisionShown(look, one, now.now === "noticed" ? now.found : null),
    last,
  }));
}
/** A page of a side's decisions that the call may hear of and that hold something, the newest first. */
async function decisionsPage(
  state: State,
  ctx: CallContext,
  asked: {
    readonly list: string;
    readonly project: string | null;
    readonly finding: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  holds: (one: Decided, decisions: Decisions) => boolean | Promise<boolean>,
) {
  const { finding, list, project } = asked;
  const refused = positionRefused(state, ctx, project);
  if (refused !== null) return refuse(refused);
  const after = state.placeAfter(list, asked.after);
  if (!after.ok) return after;
  const limit = limitOf(asked.limit, UNDERSTANDING_PAGE_MAX);
  const decisions = new Decisions(state, ctx);
  const some: Decided[] = [];
  for (const one of decisionsOf(state, project, finding, after.value === null ? undefined : Number(after.value))) {
    if ((await holds(one, decisions)) && (await decisions.tells(one))) some.push(one);
    if (some.length > limit) break;
  }
  const page = some.slice(0, limit);
  const last = page.at(-1);
  const next = some.length > limit && last !== undefined ? state.positionAt(list, last.act.n) : null;
  return accept({ items: await shownAll(state, ctx, page, decisions), next });
}
// canon:bwp4zd — Setting a finding aside is recorded with its reason
export async function decisionsRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.noticedDecisions>) {
  const list = `decisions/${JSON.stringify([args.project, args.finding])}`;
  return decisionsPage(state, ctx, { ...args, list }, () => true);
}
/** What was adopted into a project's objective and stands so, for the package that keeps objectives. */
// canon:t2phg0 — From aspiration to finding
export const adoptedInto: typeof C.adoptedInto = async (handle, ctx, asked, after, limit) => {
  const state = State.of(handle);
  const project = typeof asked === "string" ? asked : "";
  return decisionsPage(
    state,
    ctx,
    { list: `adopted/${project}`, project, finding: null, after, limit },
    (one, decisions) => one.did === "adopted" && decisions.isLast(one),
  );
};

/** What projects decided of what was noticed, for the record of a pursuit. */
// canon:z0917b — Pursuit record
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const decisionsBy: typeof C.decisionsBy = async (handle, ctx, projects, before, limit) => {
  const state = State.of(handle);
  const decisions = new Decisions(state, ctx);
  const { projects: sight } = ctx.sight;
  const read = [...new Set(projects)].filter((one) => sight === "all" || sight.includes(one));
  const until = before === null ? null : instantAt(Date.parse(before), "millisecond");
  const most = limitOf(limit, UNDERSTANDING_PAGE_MAX);
  const all: Decided[] = [];
  for (const project of read) {
    const own: Decided[] = [];
    for (const one of decisionsOf(state, project, null)) {
      if (one.did === "asked" || one.did === "reopened" || (until !== null && one.act.at >= until)) continue;
      // Those of the instant the page ends with come too, so that none of them is parted from the rest.
      if (own.length >= most && own.at(-1)?.act.at !== one.act.at) break;
      if (await decisions.tells(one)) own.push(one);
    }
    all.push(...own);
  }
  all.sort((a, b) => (a.act.at === b.act.at ? b.act.n - a.act.n : a.act.at > b.act.at ? -1 : 1));
  const end = all[most - 1]?.act.at;
  return all
    .filter(({ act }, i) => i < most || act.at === end)
    .map(({ act, did, finding, project }) => ({
      finding: finding as C.NoticedKey,
      project: project as Id<string>,
      did: did as C.DecisionOf["did"],
      by: act.by,
      at: act.at as Instant,
    }));
};

// ---- deciding ----

/** Records what a side decided, whole: who, when and why; what the finding said to them; every instance it had; and
 *  what those rested on. It is the only place where a decision is written. */
// canon:xby15b — Only a member adopts, defers or sets aside a proposed finding; a machine may open a question from it
function writeDecision(
  state: State,
  tx: Transaction,
  by: Actor,
  found: Found,
  { kept, rests }: NonNullable<ReturnType<typeof restsOf>>,
  decided: {
    readonly project: string | null;
    readonly did: Decided["did"];
    readonly why: Kept | null;
    readonly question: string | null;
  },
): void {
  const { did, project, question, why } = decided;
  writeFinding(tx, found);
  const { act } = writeAct(state, tx, by, { did: "decided", project, question, hypothesis: null, texts: { why } });
  runIn(
    tx,
    sql`INSERT INTO ${DECISION} (act, finding, project, did, question) VALUES (${act}, ${found.key}, ${project}, ${did}, ${question})`,
  );
  runIn(
    tx,
    sql`INSERT INTO ${SAID} (act, said, project) VALUES (${act}, ${JSON.stringify(saidKept(found, kept))}, ${project})`,
  );
  for (const key of new Set(found.instances.map((one) => one.key)))
    runIn(tx, sql`INSERT INTO ${HAD} (act, instance, project) VALUES (${act}, ${key}, ${project})`);
  writeNamed(state, tx, NAMED, act, project, rests);
}
/** What a finding rests on as the caller sees it now, in the transaction of an act on it; `null` where they left the
 *  project it was noticed for meanwhile, or see no instance whole any more. */
const restsNow = (state: State, ctx: CallContext, found: Found) =>
  positionRefused(state, ctx, found.project) === null
    ? restsOf(new Look(state, ctx), found.instances, () => "rests")
    : null;

export async function decideRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.decideNoticed>) {
  const { decide, project, reason } = args;
  const judge = () => {
    const refused = actRefused(state, ctx) ?? positionRefused(state, ctx, project);
    if (refused !== null) return refuse(refused);
    if (decide === "adopted" && project === null) return refuse("project_missing");
    if ((decide === "deferred" || decide === "set_aside") && reason === null) return refuse("reason_missing");
    return wordingJudged(reason, TEXT_MAX.reason, "reason");
  };
  const first = judge();
  if (!first.ok) return first;
  const noticed = await noticedNow(state, ctx, args.finding);
  if (!noticed.ok) return noticed;
  const found = noticed.value;
  if (found.project !== null && found.project !== project) return refuse("for_another_project");
  return state.act(ctx, (tx) => {
    const why = judge();
    if (!why.ok) return why;
    const rests = restsNow(state, ctx, found);
    if (rests === null) return refuse("noticed_unknown");
    const held = sideOf(state, project, found).last;
    if (decide === "open" && (held === null || held.did === "asked")) return refuse("noticed_undecided");
    const did = decide === "open" ? "reopened" : decide;
    writeDecision(state, tx, ctx.caller, found, rests, { project, did, why: why.value, question: null });
    const last = lastOf(state, project, found.key) as Decided;
    return accept({ decision: decisionShown(new Look(state, ctx), last, found) });
  });
}

// ---- making a question of it ----

/** The name by which a question made of a finding for one side tells it: drawn at random once, and found again after,
 *  since one worked out from the finding or the project could be worked out by others too. */
// canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
function askedAs(state: State, tx: Transaction, found: Found, side: string | null): string {
  writeFinding(tx, found);
  const [held] = runIn(tx, sql`SELECT name FROM ${ASKED} WHERE finding = ${found.key} AND project IS ${side}`);
  if (held !== undefined) return String(held.name);
  const name = state.drawn();
  runIn(tx, sql`INSERT INTO ${ASKED} (name, finding, project) VALUES (${name}, ${found.key}, ${side})`);
  return name;
}
type Opening = Omit<Parameters<typeof openFor>[3], "of" | "legs" | "concludesItself">;
type OpenRefusal = Extract<ReturnType<typeof openFor>, { readonly ok: false }>["code"];
/** Why no question is opened by a member's act, and by the machine's. No leg is given, and every instance was named as
 *  the call sees it, so what else could be refused is a defect here. */
const BY_MEMBER = [
  "not_a_session",
  "capability_missing",
  "project_absent",
  "not_a_participant",
  "not_joined",
  "subject_unknown",
  "person_unacknowledged",
  "text_malformed",
] as const;
const BY_MACHINE = ["subject_unknown", "text_malformed"] as const;
/** Opens the question made of a finding for one side, or answers the one the call may see already; what is refused of
 *  it is passed on whole. */
// canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
function openOf<K extends OpenRefusal>(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  found: Found,
  asked: Opening,
  refusals: readonly K[],
): Outcome<{ readonly question: QuestionId; readonly already: boolean }, K, OffendingItems> {
  const of = askedAs(state, tx, found, asked.project);
  const opened = openFor(state.given.opener, tx, ctx, { ...asked, of, legs: null, concludesItself: false });
  if (opened.ok) return opened;
  const code = refusals.find((one) => one === opened.code);
  if (code === undefined) throw new TypeError(`understanding: a question of what was noticed is ${opened.code}`);
  return { ...opened, code };
}

// canon:19phqh — Discovery loop
export async function askRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.askOfNoticed>) {
  const { about, acknowledged, project, words } = args;
  const judge = () => actRefused(state, ctx) ?? positionRefused(state, ctx, project);
  const first = judge();
  if (first !== null) return refuse(first);
  const noticed = await noticedNow(state, ctx, args.finding);
  if (!noticed.ok) return noticed;
  const found = noticed.value;
  if (found.project !== null && found.project !== project) return refuse("for_another_project");
  return state.act(ctx, (tx) => {
    const refused = judge();
    if (refused !== null) return refuse(refused);
    const rests = restsNow(state, ctx, found);
    if (rests === null) return refuse("noticed_unknown");
    const opened = openOf(
      state,
      tx,
      ctx,
      found,
      {
        words: words.words,
        drafted: words.drafted,
        project: project as Id<string> | null,
        about: about as Opening["about"],
        acknowledged,
        surfaced: null,
      },
      BY_MEMBER,
    );
    if (!opened.ok) return opened;
    const { already, question } = opened.value;
    const { isOpen, last } = sideOf(state, project, found);
    if (isOpen || last?.did !== "asked" || last.question !== question)
      writeDecision(state, tx, ctx.caller, found, rests, { project, did: "asked", why: null, question });
    return accept({ question, already });
  });
}

// canon:xby15b — Only a member adopts, defers or sets aside a proposed finding; a machine may open a question from it
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
export async function surfaceRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.surfaceNoticed>) {
  if (ctx.run === null) return refuse("outside_a_run");
  const { context } = ctx.run;
  const project = context.kind === "project" ? context.item : null;
  const noticed = await noticedNow(state, ctx, args.finding);
  if (!noticed.ok) return noticed;
  const found = noticed.value;
  return state.act(ctx, (tx) => {
    const look = new Look(state, ctx);
    const rests = restsNow(state, ctx, found);
    const instances = toldApart(rests?.kept ?? [], (id) => look.rest(id) !== null);
    if (instances.length === 0) return refuse("noticed_unknown");
    const opened = openOf(
      state,
      tx,
      ctx,
      found,
      {
        words: args.words,
        drafted: null,
        project,
        about: args.about as Opening["about"],
        acknowledged: [],
        surfaced: { instances, why: sourceCode(found.source) },
      },
      BY_MACHINE,
    );
    return opened;
  });
}
/** The code by which a source is told, where only its kind is. */
export const sourceCode = (source: C.NoticedSource): C.NoticedCode =>
  typeof source === "object" ? "registered" : source;
