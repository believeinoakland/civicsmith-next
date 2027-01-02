// A packet as it is read: its head, and what it holds, each part read anew from its owner under the call's sight; the
// lists of packets; and the file of one.
import { canonicalJson, type Id, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems, type Op } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { sql } from "@civicsmith/kernel-store";
import {
  type DeterminationShown,
  determinationOf,
  determinationWhole,
  findingStands,
  judgeFinding,
  type RestsOn,
  type RestsOnHeld,
} from "@civicsmith/slice-determinations";
import {
  type BlankFilled,
  disclosuresFor,
  exhibitsFor,
  type RuleOtherwise,
  rulesToldOtherwise,
  stampFor,
} from "@civicsmith/slice-filing-facts";
import { FILINGS_PAGE_MAX } from "@civicsmith/slice-filings";
import { type PressureAt, pressureSeen } from "@civicsmith/slice-litigation-holds";
import type { InBandStamp } from "@civicsmith/slice-public-read";
import { timeline } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { accusing, type Said, saidByAction, saidByBlanks } from "./accusing.ts";
import { type Eyes, Eyes as EyesOf, type Pin, pinsOf, type Why } from "./eyes.ts";
import { actsIn, determinationsIn, PACKET_MAX, saidByBriefing } from "./judge.ts";
import { deadlinesOf, organizationsOf } from "./profile.ts";
import { aboutIn, smallIn } from "./small.ts";
import {
  inSession,
  orderAfter,
  type PacketRow,
  positionAt,
  runIn,
  SLOTS,
  type State,
  type VersionRow,
} from "./state.ts";
import { laidFor, statesOf } from "./stated.ts";
import { PACKET, VERSION } from "./tables.ts";
import { accept, keyOf, limitOf, must, refuse, refuseAt, utf8 } from "./values.ts";

type Known = { readonly packet: PacketRow; readonly versions: readonly VersionRow[] };
type Holds = NonNullable<C.PacketShown["holds"]>;
type Head = Omit<C.PacketShown, "holds" | "seen">;
type Words = ReturnType<State["words"]>;
type ExportRefused = typeof C.exportPacket extends Op<infer _A, infer _T, infer K, infer _N> ? K : never;

/** What a member wrote in one place of an act, `null` once it was expunged with it. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
const writtenAt = (act: C.PacketActId, words: Words, slot: string): C.Written => {
  const said = words.get(slot);
  return { act, words: said?.words ?? null, drafted: said?.drafted ?? null };
};

async function headOf(eyes: Eyes, known: Known, one: VersionRow, pins: readonly Pin[], words: Words): Promise<Head> {
  const { packet, versions } = known;
  const made = eyes.made(versions);
  const counsel = words.get(SLOTS.counsel);
  return {
    packet: packet.packet,
    version: one.version,
    action: packet.action,
    project: packet.project,
    for: one.side,
    tier: (packet.action === null ? null : eyes.action(packet.action))?.tier.governs ?? "undetermined",
    counsel: one.counsel ? (counsel === undefined ? "expunged" : (JSON.parse(counsel.words) as C.Counsel)) : null,
    marked: eyes.marks(packet, pins, made),
    why: writtenAt(one.act, words, SLOTS.reason),
    by: one.by,
    at: one.at,
    moved: (await eyes.briefing(packet, one))?.moved === true || (await eyes.moved(pins, made)),
  };
}

/** One version of a packet the call knows of, or `null` where it has none such: its head, and all it holds where the
 *  call may see all of that (rule: who sees a packet). */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export async function shownOf(eyes: Eyes, known: Known, version: number): Promise<C.PacketShown | null> {
  const one = known.versions.find((held) => held.version === version);
  if (one === undefined) return null;
  const pins = pinsOf(eyes.state, known.packet.packet, version);
  const words = eyes.state.words(one.act);
  // Taken with the words it is of, before anything is waited for.
  const seen = eyes.state.readAs(known.packet.packet, version);
  const holds = eyes.whole(pins, eyes.made(known.versions)) ? await holdsOf(eyes, known, one, pins, words) : null;
  return { ...(await headOf(eyes, known, one, pins, words)), seen, holds };
}

/** What a version holds, for a call that sees all it pins. What it must disclose and the call may not see is said to be
 *  withheld. */
// canon:g4s4a6 — A counsel packet holds the facts, chronology, exhibits, norms and candidate theories, and never asserts a claim
// canon:svd9p8 — A packet never says "you have a claim", nor whether a protection applies
async function holdsOf(
  eyes: Eyes,
  known: Known,
  one: VersionRow,
  pins: readonly Pin[],
  words: Words,
): Promise<Holds | null> {
  const { state, ctx } = eyes;
  const { given } = state;
  const { packet } = known;
  const made = eyes.made(known.versions);
  const held = pins.filter((pin) => eyes.sees(pin, made) === "seen");
  let isGone = held.length < pins.length;
  const of = (why: Why) => held.filter((pin) => pin.why === why).map(({ named, under }) => ({ named, under }));
  const action = packet.action === null ? null : eyes.action(packet.action);

  const determinations: DeterminationShown[] = [];
  const went: (readonly RemovedNote[] | undefined)[] = [];
  const matters: C.PacketMatter[] = [];
  const statedBy = new Set<string>();
  for (const { named } of of("matter")) {
    if (named.is === "determination") {
      const shown = await determinationWhole(given.determinations, ctx, named.determination);
      if (!shown.ok) return null;
      determinations.push(shown.value);
      const { determination, standing, rests, norms, act } = shown.value;
      went.push(act.removed);
      for (const { inForce, binds, rows } of norms)
        went.push(inForce?.removed, binds?.removed, ...rows.map(({ removed }) => removed));
      const states = statesOf(state, ctx, shown.value);
      for (const piece of laidFor(shown.value, states).flat()) statedBy.add(keyOf([determination, piece]));
      matters.push({ determination, standing, rests, norms: norms.map(({ norm }) => norm), states });
    } else if (named.is === "question") {
      const question = eyes.question(named.question);
      if (question === null) return null;
      const isOpen = question.state === "open" || question.state === "surfaced";
      const { letters, removed } = await eyes.strength(question.id);
      went.push(removed);
      matters.push({ question: question.id, open: isOpen, strength: letters });
    }
  }

  const challenged: Holds["challenged"][number][] = [];
  for (let n = 0; n < one.challenged; n += 1) {
    const findings: Holds["challenged"][number]["findings"][number][] = [];
    for (const { named, under } of of("challenged")) {
      if (named.is !== "finding" || under !== String(n)) continue;
      const now = findingStands(given.determinations, named.pin).rests;
      const { movedFrom } = named;
      const shown = await findingShown(state, ctx, packet, named.asked, now);
      findings.push(movedFrom === undefined ? shown : { ...shown, movedFrom });
    }
    challenged.push({ statement: writtenAt(one.act, words, SLOTS.statement(n)), findings });
  }
  const pressure: PressureAt[] = [];
  for (const { named } of of("pressure")) {
    const came = named.is === "pressure" ? pressureSeen(given.holds, ctx, named.from) : null;
    if (came?.ok === true) pressure.push(came.value.came);
  }

  const { removed: wentThere, ...chronology } = await chronologyOf(eyes, determinations, matters, action);
  went.push(wentThere);
  // A passage that is there for Civicsmith's statement alone goes with it.
  const pieces = of("exhibit").flatMap(({ named, under }) =>
    named.is === "piece" && (under === null || statedBy.has(keyOf([under, named.piece]))) ? [named.piece] : [],
  );
  // canon:bwetvc — Every filing and counsel packet shows each exhibit's grade beside the venue's standard, and says where a grade could be contested
  const {
    exhibits,
    standard,
    withheld: isExhibitWithheld,
  } = exhibitsFor(given.facts, ctx, action?.action ?? null, pieces);
  const { discloses, withheld, isGone: isUnderGone } = disclosedBy(eyes, packet, held);
  if (isUnderGone) isGone = true;

  const relied = of("relied");
  const norms = of("norm").flatMap(({ named }) => (named.is === "norm" ? [named.norm] : []));
  const theories = state.theories(packet.packet, one.version).map((theory) => ({
    says: writtenAt(one.act, words, SLOTS.theory(theory.n)),
    remedy: theory.remedy ? writtenAt(one.act, words, SLOTS.remedy(theory.n)) : null,
    norms: theory.norms.filter((norm) => norms.includes(norm)),
    by: theory.by,
    machine: theory.machine,
    proposal: theory.proposal,
  }));

  let brief: Holds["brief"] = one.brief === "own" ? writtenAt(one.act, words, SLOTS.brief) : null;
  let isBlankWithheld = false;
  const briefing = await eyes.briefing(packet, one);
  if (briefing !== null) {
    const { template, version, words: says, blanks } = briefing;
    if (briefing.isGone) isGone = true;
    isBlankWithheld = blanks.some((blank) => blank.value === null && blank.why === "withheld");
    brief = { template, version, words: says, blanks };
  }

  const isStatementWithheld = matters.some(
    (one) => "states" in one && one.states.some(({ why }) => why === "withheld"),
  );
  return {
    ...{ matters, challenged, pressure, chronology, exhibits, standard },
    norms: norms.map((norm) => ({
      norm,
      pieces: relied.flatMap(({ named, under }) => (named.is === "piece" && under === norm ? [named.piece] : [])),
    })),
    ...{ theories, deadlines: deadlinesOf(state, ctx, one.side, action?.kind ?? null, determinations) },
    ...{ stake: action?.stake ?? null, discloses, brief },
    organizations: organizationsOf(state, one.side, action?.kind ?? null),
    ...{ removed: notesOf(went), gone: isGone },
    withheld: withheld || isExhibitWithheld || isBlankWithheld || isStatementWithheld,
  } as Holds;
}

/** What the call is told went, each document once, with the last day of it. */
// canon:tnxf4b — The removal of cited material is never silent
function notesOf(went: readonly (readonly RemovedNote[] | undefined)[]): readonly RemovedNote[] {
  const last = new Map<string, RemovedNote>();
  for (const note of went.flatMap((notes) => notes ?? [])) {
    const held = last.get(note.document);
    if (held === undefined || held.on < note.on) last.set(note.document, note);
  }
  return [...last.values()].sort((one, other) => (one.document < other.document ? -1 : 1));
}

/** What a version must disclose by what it still pins, and whether any of that is withheld from the call. All that a
 *  determination rests on is judged for it, whoever may see it, so that what the call may not see of it is not left out
 *  unsaid; and it is told whether something it names is held no longer, which its owner withholds from every reader
 *  alike. At once, so that whoever makes the file can ask it last. */
// canon:tytt9b — Everything prepared from an action resting on held findings says so
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
function disclosedBy({ state, ctx }: Eyes, packet: PacketRow, held: readonly Pin[]) {
  const { determinations, facts, whole } = state.given;
  let isGone = false;
  const rests: RestsOnHeld[] = [];
  for (const { named, why } of held) {
    if (why === "challenged" && named.is === "finding") rests.push(findingStands(determinations, named.pin).rests);
    if (why !== "matter" || named.is !== "determination") continue;
    const under = determinationOf(determinations, whole(), named.determination);
    if (under.ok) rests.push(...under.value.rests);
    if (!under.ok || under.value.withheld) isGone = true;
  }
  return { ...disclosuresFor(facts, ctx, packet.action, rests), isGone };
}

/** A finding challenged, as it is now: of another team's, with whose it is where it is still one to rest on. */
async function findingShown(
  state: State,
  ctx: CallContext,
  packet: PacketRow,
  asked: Parameters<typeof judgeFinding>[3],
  now: RestsOnHeld,
): Promise<RestsOn> {
  if (now.from !== "accepted") return now;
  const judged = await judgeFinding(state.given.determinations, ctx, packet.project, asked);
  return judged.ok ? judged.value.rests : { ...now, work: null };
}

/** What others did and what the team did, over the offices and events of the matters, what the questions are about, and
 *  whom the action speaks to. The read answers a full lane alike whether more follows or not, so the last item of a
 *  full one is left out, and the lane said to be cut. */
async function chronologyOf(
  eyes: Eyes,
  determinations: readonly DeterminationShown[],
  matters: readonly C.PacketMatter[],
  action: ReturnType<Eyes["action"]>,
): Promise<Holds["chronology"] & { readonly removed: readonly RemovedNote[] }> {
  const over = new Set<string>();
  for (const { act } of determinations) {
    over.add(act.office);
    if (act.event !== null) over.add(act.event);
  }
  if (action !== null) {
    const { to } = action;
    if ("office" in to) over.add(to.office);
    if ("outlet" in to) over.add(to.outlet);
    if ("of" in to) over.add(to.of);
  }
  for (const matter of matters)
    if ("question" in matter)
      for (const subject of eyes.question(matter.question)?.about ?? [])
        if ("entity" in subject) over.add(subject.entity);
  if (over.size === 0) return { whatTheyDid: [], whatWeDid: [], refused: [], cut: false, removed: [] };
  const limit = PACKET_MAX.chronology;
  const things = [...over].slice(0, limit);
  const read = await call(eyes.state.given.ops, eyes.ctx, timeline, { over: things, from: null, to: null, limit });
  const { whatTheyDid, whatWeDid, refused, removed } = must(read, "a chronology");
  const laneOf = <T>(items: readonly T[]) => (items.length < limit ? items : items.slice(0, limit - 1));
  return {
    ...{ whatTheyDid: laneOf(whatTheyDid), whatWeDid: laneOf(whatWeDid), refused },
    removed,
    cut: things.length < over.size || whatTheyDid.length >= limit || whatWeDid.length >= limit,
  };
}

/** The rules that a version speaks of of which something that the member at hand may see tells otherwise how they stood:
 *  each of the determinations it is about, with a statement or without; and those of its action that a blank of its
 *  briefing gave this very call. Nothing to a call that could neither take the file out nor make the next version. It is
 *  asked last, by what the call may still see, and stands beside the packet, never in it. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function toldOtherwise(state: State, ctx: CallContext, shown: C.PacketShown): readonly RuleOtherwise[] {
  const { action, project, holds } = shown;
  if (holds === null || !inSession(ctx) || actsIn(state, ctx, project) !== null) return [];
  const { matters, brief } = holds;
  const rules = matters.flatMap((one) =>
    "states" in one ? one.states.map(({ norm, portion }) => ({ determination: one.determination, norm, portion })) : [],
  );
  const blanks = brief !== null && "blanks" in brief ? brief.blanks.filter(({ value }) => value !== null) : [];
  const given = blanks.map(({ name }) => name);
  return rulesToldOtherwise(state.given.facts, ctx, rules, action, given);
}

// ---- the reads ----

export async function readRun(
  state: State,
  ctx: CallContext,
  asked: { readonly packet: string; readonly version: number | null },
) {
  const eyes = new EyesOf(state, ctx);
  const known = eyes.packet(asked.packet);
  const shown = known === null ? null : await shownOf(eyes, known, asked.version ?? known.versions.length);
  return known === null || shown === null
    ? refuseAt("packet_unknown", asked.packet)
    : accept({ packet: shown, versions: known.versions.length, otherwise: toldOtherwise(state, ctx, shown) });
}

/** A page is filled past what the call may not know of, so that its length tells nothing of that. */
// canon:m3nb22 — A count is a disclosure
export async function packetsRun(
  state: State,
  ctx: CallContext,
  asked: {
    readonly action: string | null;
    readonly project: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
) {
  const list = `packets\n${asked.action ?? ""}\n${asked.project ?? ""}`;
  const from = orderAfter(state, list, asked.after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const eyes = new EyesOf(state, ctx);
  const limit = limitOf(asked.limit, FILINGS_PAGE_MAX);
  const isListed =
    (asked.project === null || eyes.project(asked.project as Id<string>)) &&
    (asked.action === null || eyes.action(asked.action as never) !== null);
  const found: { readonly n: number; readonly known: Known }[] = [];
  let before = isListed ? from.value : 0;
  while (before > 0 && found.length <= limit) {
    const rows = state.rows(
      sql`SELECT max(v.n) AS n, v.packet FROM ${VERSION} v JOIN ${PACKET} p ON p.packet = v.packet WHERE (${asked.action} IS NULL OR p.action = ${asked.action}) AND (${asked.project} IS NULL OR p.project = ${asked.project}) GROUP BY v.packet HAVING max(v.n) < ${before} ORDER BY 1 DESC LIMIT 200`,
    );
    for (const { n, packet } of rows) {
      const known = found.length > limit ? null : eyes.packet(String(packet));
      if (known !== null) found.push({ n: Number(n), known });
    }
    before = rows.length < 200 ? 0 : Number(rows.at(-1)?.n ?? 0);
  }
  const page = found.slice(0, limit);
  const items: Head[] = [];
  for (const { known } of page) {
    const one = known.versions.at(-1);
    if (one === undefined) continue;
    const pins = pinsOf(state, known.packet.packet, one.version);
    items.push(await headOf(eyes, known, one, pins, state.words(one.act)));
  }
  const last = page.at(-1);
  return accept({ items, next: found.length > limit && last !== undefined ? positionAt(state, list, last.n) : null });
}

/** What a file says of a finding of another team's that a packet rests on: whose it is, and nothing of who accepted it
 *  here, why, or what they found missing or open, which stays inside. */
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
const restsOutside = (rests: RestsOn): object => {
  if (rests.from !== "accepted" || rests.work === null) return rests;
  const { team, case: of, edition, shown, says, accepted } = rests.work;
  return { ...rests, work: { team, case: of, edition, shown, says, acceptedAt: accepted.at } };
};
/** What the file of a version says: all that is read of it, but how it read, which is for an act over it; whether
 *  something moved, what is told of removals and why a blank has no value or a norm no statement, which are that call's,
 *  and would tell others of what they may not see; the proposals; and any member: who takes it out says how they are
 *  credited, and nobody else was asked. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function outsideOf(shown: C.PacketShown, holds: Holds): object {
  const { brief } = holds;
  const { seen: _seen, moved: _moved, by: _by, holds: _holds, ...head } = shown;
  const { removed: _removed, ...said } = holds;
  return {
    ...head,
    holds: {
      ...said,
      matters: said.matters.map((one) =>
        "rests" in one
          ? {
              ...one,
              rests: one.rests.map(restsOutside),
              states: one.states.map(({ why: _why, ...stated }) => stated),
            }
          : one,
      ),
      challenged: said.challenged.map((one) => ({ ...one, findings: one.findings.map(restsOutside) })),
      theories: said.theories.map(({ by: _wrote, proposal: _from, ...theory }) => theory),
      brief:
        brief !== null && "blanks" in brief
          ? {
              ...brief,
              blanks: brief.blanks.map((one) => (one.value === null ? { name: one.name, value: null } : one)),
            }
          : brief,
    },
  };
}
/** What a version says in a member's words, by the field each stands in: why it was made, its theories and their remedies,
 *  and its briefing. */
const saidIn = ({ why }: C.PacketShown, { theories, brief }: Holds): readonly Said[] => [
  ["reason", why.words],
  ...theories.flatMap(({ says, remedy }): readonly Said[] => [
    ["says", says.words],
    ["remedy", remedy?.words],
  ]),
  ...(brief === null ? [] : "blanks" in brief ? saidByBriefing(brief) : ([["brief", brief.words]] as const)),
];
/** What a version must disclose as it stands now, by what the call sees of its pins. */
function owedBy(eyes: Eyes, known: Known, version: number) {
  const made = eyes.made(known.versions);
  const held = pinsOf(eyes.state, known.packet.packet, version).filter((pin) => eyes.sees(pin, made) === "seen");
  return disclosedBy(eyes, known.packet, held);
}
type Owed = ReturnType<typeof owedBy>;
/** Whether the call may still see all that a version pins, all it must disclose and every document its chronology cites,
 *  asked at once, after whatever was waited for. */
function stillWhole(
  eyes: Eyes,
  known: Known,
  version: number,
  owed: Owed,
  { whatTheyDid, whatWeDid }: Holds["chronology"],
) {
  return (
    eyes.whole(pinsOf(eyes.state, known.packet.packet, version), eyes.made(known.versions)) &&
    !owed.withheld &&
    [...whatTheyDid, ...whatWeDid].every(({ cites }) => cites.every(({ document }) => eyes.couldSee(document)))
  );
}

/** Whether what a version was read from has changed while that was waited for: words of the packet expunged, its action
 *  written anew, a thing it pins gone, Civicsmith's statement another, or its briefing filled otherwise. `late` is the
 *  briefing as it is now. */
function isRewritten(before: Eyes, now: Eyes, known: Known, shown: C.PacketShown, late: Briefing) {
  const { packet } = known;
  const made = before.made(known.versions);
  const { action } = packet;
  const brief = shown.holds?.brief ?? null;
  const filled = (one: { readonly words: string | null; readonly blanks: readonly BlankFilled[] }) =>
    keyOf([one.words, one.blanks]);
  return (
    now.state.readAs(packet.packet, shown.version) !== shown.seen ||
    (action !== null && JSON.stringify(before.action(action)) !== JSON.stringify(now.action(action))) ||
    (late !== null && brief !== null && "blanks" in brief && filled(late) !== filled(brief)) ||
    (shown.holds?.matters ?? []).some((matter) => {
      if (!("states" in matter)) return false;
      const [was, held] = [before, now].map((one) => one.determination(matter.determination));
      if (was == null || held == null || keyOf(statesOf(now.state, now.ctx, held)) !== keyOf(matter.states))
        return true;
      return keyOf(laidFor(was, matter.states)) !== keyOf(laidFor(held, matter.states));
    }) ||
    pinsOf(now.state, packet.packet, shown.version).some((pin) => before.sees(pin, made) !== now.sees(pin, made))
  );
}
type Briefing = Awaited<ReturnType<Eyes["briefing"]>>;

/** The file of one version: the canonical text of what it says outside, its marks within, and the stamp over its bytes. It
 *  is kept nowhere, but that it was taken out (`VERSION`). */
// canon:s51j82 — Anything leaving the copy addressed to someone carries the in-band stamp
// canon:7616x2 — A plan is never published, and a counsel packet is never published or fileable as it stands
export async function exportRun(
  state: State,
  ctx: CallContext,
  asked: { readonly packet: string; readonly version: number; readonly credit: Parameters<typeof stampFor>[4] },
): Promise<Outcome<{ readonly text: string; readonly stamp: InBandStamp }, ExportRefused, OffendingItems>> {
  if (!inSession(ctx)) return refuse("not_a_session");
  const eyes = new EyesOf(state, ctx);
  const known = eyes.packet(asked.packet);
  const one = known?.versions.find(({ version }) => version === asked.version);
  if (known === null || one === undefined) return refuseAt("packet_unknown", asked.packet);
  const joined = actsIn(state, ctx, known.packet.project);
  if (joined !== null) return refuse(joined);
  // Taken before anything is waited for, since it holds what other teams say of themselves, which may be expunged here.
  const owedFirst = owedBy(eyes, known, asked.version);
  const shown = await shownOf(eyes, known, asked.version);
  if (shown === null) return refuseAt("packet_unknown", asked.packet);
  const { holds } = shown;
  if (holds === null || holds.withheld) return refuseAt("packet_withheld", asked.packet);
  // Asked of a file anew, since its maker may not have seen a count that whoever takes it out sees.
  const names = pinsOf(state, known.packet.packet, asked.version).map(({ named }) => named);
  const small = await smallIn(eyes, shown.action, aboutIn(names), saidIn(shown, holds));
  if (small !== null) return small;
  // What was waited for may have let the caller's place change, or what they may see, or what is written. All is asked
  // again at once, once the briefing was read a last time.
  const late = await new EyesOf(state, ctx).briefing(known.packet, one);
  const still = new EyesOf(state, ctx);
  const now = still.packet(asked.packet);
  if (now === null) return refuseAt("packet_unknown", asked.packet);
  const owed = owedBy(still, now, asked.version);
  if (!stillWhole(still, now, asked.version, owed, holds.chronology)) return refuseAt("packet_withheld", asked.packet);
  const place = actsIn(state, ctx, known.packet.project);
  if (place !== null) return refuse(place);
  // No file carries words that went while it was made: it is made again.
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  if (JSON.stringify(owedFirst) !== JSON.stringify(owed) || isRewritten(eyes, still, now, shown, late))
    return exportRun(state, ctx, asked);
  // What the action says of itself may have been written anew since the version was made.
  const action = shown.action === null ? null : still.action(shown.action);
  const about = pinsOf(state, now.packet.packet, asked.version).map(({ named }) => named);
  const accuses = accusing(still, action?.action ?? null, determinationsIn(about), [
    ...saidByAction(action),
    ...saidByBlanks(late?.blanks ?? []),
  ]);
  if (accuses !== null) return accuses;
  const text = canonicalJson(outsideOf(shown, holds) as unknown as JsonValue);
  const stamp = stampFor(state.given.facts, ctx, known.packet.project, utf8(text), asked.credit);
  if (!stamp.ok) return stamp;
  // What an owner was told of the version ends with that, and who took it out is kept nowhere.
  state.transact(null, (tx) =>
    accept(
      void runIn(
        tx,
        sql`UPDATE ${VERSION} SET taken_out = 1 WHERE packet = ${known.packet.packet} AND version = ${asked.version} AND taken_out IS NULL`,
      ),
    ),
  );
  return accept({ text, stamp: stamp.value });
}
