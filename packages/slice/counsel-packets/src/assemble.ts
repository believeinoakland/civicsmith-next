// Assembling a packet: what it states is judged, what it rests on is waited for, and in the transaction that writes
// all of it is judged again. Then its version, what that pins, and its bundle land together.
import { type Id, writeDocument } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { CITES, heldAndVisible, promote, readBundle } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { LegTarget } from "@civicsmith/slice-basis";
import type { PieceNamed } from "@civicsmith/slice-content";
import {
  type FindingAsked,
  type FindingPin,
  type FindingRefused,
  findingStands,
  judgeFinding,
  type RestsOn,
} from "@civicsmith/slice-determinations";
import { citedNow } from "@civicsmith/slice-filing-facts";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import { editionAsSigned } from "@civicsmith/slice-publication";
import { chainOf } from "@civicsmith/slice-question-reading";
import type { NormId } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { PACKET_STATE, PACKET_TYPE, PRODUCED_BY } from "./declare.ts";
import {
  barsOf,
  Eyes,
  isBar,
  type Named,
  namedAsKept,
  type Pin,
  piecesRead,
  projectsOf,
  thingOf,
  type Was,
  type Why,
  wasOf,
} from "./eyes.ts";
import { type Judged, judged, overOf, ownWords, PACKET_MAX, templateRefused } from "./judge.ts";
import { shownOf } from "./show.ts";
import { aboutIn, smallIn } from "./small.ts";
import { runIn, type State } from "./state.ts";
import { laidFor, statesOf } from "./stated.ts";
import { PACKET, PIN, THEORY, VERSION, WORDS } from "./tables.ts";
import { takeProposals } from "./theories.ts";
import { accept, keyOf, must, type Refusal, refuseAt } from "./values.ts";

type Challenged = {
  readonly pin: FindingPin;
  readonly asked: FindingAsked;
  readonly rests: RestsOn;
  /** The edition that the member gave, where it isn't the one it is challenged at. */
  readonly movedFrom?: number;
};

const each = <T>(items: readonly T[]): readonly T[] => [...new Map(items.map((item) => [keyOf(item), item])).values()];

/** The pieces that one version of a question rests on itself, hunches left out: they are no evidence. */
async function piecesUnder(state: State, question: QuestionId, version: string | null): Promise<readonly PieceNamed[]> {
  const { reading, whole } = state.given;
  const asked = { question, version, stands: new Map<Id<string>, string>(), audience: "team", credits: [] } as const;
  const chain = await chainOf(reading, whole(), asked);
  if (!chain.ok) return [];
  const hunches = new Set(
    chain.value.hunches.filter((hunch) => hunch.question === question).map((hunch) => String(hunch.leg)),
  );
  const pieceOf = (target: LegTarget): readonly PieceNamed[] =>
    target.kind === "content" ? [{ document: target.document, address: target.address }] : [];
  const legs = chain.value.findings.get(question)?.legs ?? [];
  return legs.flatMap(({ leg, target }) => (hunches.has(String(leg)) ? [] : pieceOf(target)));
}
/** The version of a finding that an edition of the team's published. */
function versionPublished(state: State, rests: Extract<RestsOn, { readonly from: "published" }>): string | null {
  const signed = editionAsSigned(state.given.publication, rests.at);
  const found = signed.ok ? signed.value.document.chain.find(({ inquiry }) => inquiry === rests.finding) : undefined;
  return found?.version ?? null;
}
/** The pieces a finding rests on. Of another team's there are none: what that rests on is theirs to show. */
// canon:84v8v9 — A defense packet holds each challenged statement with its findings, the pressure received and the defense deadlines
function piecesOfFinding(state: State, rests: RestsOn): Promise<readonly PieceNamed[]> {
  if (rests.from === "held") return piecesUnder(state, rests.finding, rests.version);
  const version = rests.from === "published" ? versionPublished(state, rests) : null;
  return rests.from === "published" && version !== null
    ? piecesUnder(state, rests.finding, version)
    : Promise.resolve([]);
}

/** Everything one version pins: what the packet is about; and the events, norms and pieces of these that the member may
 *  see, each once. */
// canon:g4s4a6 — A counsel packet holds the facts, chronology, exhibits, norms and candidate theories, and never asserts a claim
async function pinsFor(
  eyes: Eyes,
  given: Judged,
  challenged: readonly (readonly Challenged[])[],
): Promise<readonly Pin[]> {
  const { state, ctx } = eyes;
  const named: { readonly why: Why; readonly under: string | null; readonly named: Named }[] = [];
  const add = (why: Why, one: Named, under: string | null = null) => named.push({ why, under, named: one });
  if (given.action !== null)
    add("action", { is: "action", action: given.action.action, project: given.action.project });
  for (const matter of given.about) add("matter", matter);
  for (const [n, findings] of challenged.entries())
    for (const { rests: _rests, ...finding } of findings) add("challenged", { is: "finding", ...finding }, String(n));
  for (const { from, project } of given.pressure) add("pressure", { is: "pressure", from, project });

  const exhibits: PieceNamed[] = [];
  const relied: { readonly norm: NormId; readonly piece: PieceNamed }[] = [];
  const norms: NormId[] = [];
  for (const matter of given.about) {
    if (matter.is === "question") {
      const version = eyes.question(matter.question)?.conclusion?.version ?? null;
      exhibits.push(...(await piecesUnder(state, matter.question, version)));
      continue;
    }
    const held = eyes.determination(matter.determination);
    if (held === null) continue;
    if (held.act.event !== null) add("event", { is: "event", event: held.act.event });
    exhibits.push(...held.act.shownBy);
    for (const { norm, rows } of held.norms) {
      norms.push(norm);
      for (const { requires, did } of rows) {
        relied.push({ norm, piece: requires });
        if (did !== null && "piece" in did) exhibits.push(did.piece);
      }
    }
    for (const shown of held.cause?.shownBy ?? []) if ("piece" in shown) exhibits.push(shown.piece);
  }
  for (const findings of challenged)
    for (const { rests } of findings) exhibits.push(...(await piecesOfFinding(state, rests)));
  norms.push(...given.theories.flatMap((theory) => theory.norms));

  const readable = (pieces: readonly PieceNamed[]) =>
    new Set(
      piecesRead(state, ctx, each(pieces)).flatMap(({ piece, content }) => (content === null ? [] : [keyOf(piece)])),
    );
  const seen = readable([...exhibits, ...relied.map(({ piece }) => piece)]);
  for (const norm of new Set(norms)) add("norm", { is: "norm", norm });
  for (const { norm, piece } of each(relied)) if (seen.has(keyOf(piece))) add("relied", { is: "piece", piece }, norm);
  for (const piece of each(exhibits)) if (seen.has(keyOf(piece))) add("exhibit", { is: "piece", piece });

  const pins: Pin[] = [];
  const pin = async (one: (typeof named)[number]) => {
    const was = wasOf(state, one.named);
    // What the member may not see of a determination is no part of what they make.
    if (eyes.sees({ named: one.named, was }, false) !== "seen") return;
    pins.push({ ...one, thing: thingOf(one.named), was, stood: await eyes.stood(one.named) });
  };
  for (const one of named) await pin(one);
  // Read last and anew, after how each determination stood: of a statement that came to rest on another passage meanwhile
  // the packet then reads as moved, and never as whole without it.
  const now = new Eyes(state, ctx);
  const shown = new Set(exhibits.map(keyOf));
  const laid = given.about.flatMap((matter) => {
    const held = matter.is === "determination" ? now.determination(matter.determination) : null;
    if (held === null) return [];
    const more = each(laidFor(held, statesOf(state, ctx, held)).flat()).filter((piece) => !shown.has(keyOf(piece)));
    return more.map((piece) => ({ piece, under: held.determination }));
  });
  const more = readable(laid.map(({ piece }) => piece));
  for (const { piece, under } of laid)
    if (more.has(keyOf(piece))) await pin({ why: "exhibit", under, named: { is: "piece", piece } });
  return pins;
}

/** Why a finding judged a moment ago is none to rest on any more, in the words of `determine`. */
const fallen = ({ rests }: Challenged): FindingRefused =>
  (({ published: "edition_not_standing", held: "not_held", accepted: "not_accepted" }) as const)[rests.from];

export async function assembleRun(state: State, ctx: CallContext, asked: C.PacketAsked) {
  const before = new Eyes(state, ctx);
  const first = judged(before, asked);
  if (!first.ok) return first;
  const challenged: (readonly Challenged[])[] = [];
  for (const { findings } of asked.challenged) {
    const judgedHere: Challenged[] = [];
    for (const given of findings) {
      // At the newest edition of its case that says the same, by which alone it may be challenged now.
      // canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
      const one = citedNow(state.given.facts, given).asked;
      const found = await judgeFinding(state.given.determinations, ctx, first.value.project, one);
      if (!found.ok) return found as Refusal<FindingRefused>;
      // canon:t5sg25 — A citation names an edition, and is never silently redirected
      const isMoved = given.from === "published" && one.from === "published" && given.edition !== one.edition;
      judgedHere.push({ ...found.value, asked: one, ...(isMoved ? { movedFrom: given.edition } : {}) });
    }
    // Two spellings of one finding are that finding twice.
    const twice = overOf(
      "findings",
      judgedHere.map(({ rests }) => keyOf(sameFinding(rests))),
      PACKET_MAX.named,
    );
    if (twice !== null) return twice;
    challenged.push(judgedHere);
  }
  const pins = await pinsFor(before, first.value, challenged);
  const briefed = await templateRefused(before, first.value);
  if (!briefed.ok) return briefed;
  const small = await smallIn(before, first.value.action?.action ?? null, aboutIn(pins.map(({ named }) => named)), [
    ...ownWords(first.value.words),
    ...briefed.value,
  ]);
  if (small !== null) return small;

  const written = state.transact(ctx, (tx) => {
    const now = new Eyes(state, ctx);
    const again = judged(now, asked);
    if (!again.ok) return again;
    const moved = challenged
      .flat()
      .find(
        ({ pin, asked: finding }) =>
          findingStands(state.given.determinations, pin).because.length > 0 ||
          now.sees({ named: { is: "finding", pin, asked: finding }, was: "untold" }, false) !== "seen",
      );
    if (moved !== undefined) return refuseAt(fallen(moved), moved.asked.finding);
    // What the member may no longer see since it was gathered is left out.
    return accept(
      write(
        state,
        tx,
        ctx,
        asked,
        again.value,
        pins.filter((pin) => now.sees(pin, false) === "seen"),
      ),
    );
  });
  if (!written.ok) return written;
  const eyes = new Eyes(state, ctx);
  const { packet, version } = written.value;
  const known = eyes.packet(packet);
  const shown = known === null ? null : await shownOf(eyes, known, version);
  return shown === null ? refuseAt("packet_unknown", packet) : accept({ packet: shown });
}
const sameFinding = (rests: RestsOn) =>
  rests.from === "published"
    ? ["published", rests.at, rests.finding]
    : rests.from === "held"
      ? ["held", rests.preparation, rests.finding]
      : ["accepted", rests.finding];

function write(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  asked: C.PacketAsked,
  given: Judged,
  pins: readonly Pin[],
): { readonly packet: C.PacketId; readonly version: number } {
  const at = state.instant();
  const act = state.drawAct();
  const version = (given.latest?.version ?? 0) + 1;
  const packet = given.packet?.packet ?? create(state, tx, ctx, given, at, pins);
  if (given.packet === null)
    runIn(
      tx,
      sql`INSERT INTO ${PACKET} (packet, project, action) VALUES (${packet}, ${given.project}, ${given.action?.action ?? null})`,
    );
  else revise(state, tx, ctx, given, packet, at, pins);
  const brief = given.template !== null ? "template" : given.own ? "own" : null;
  runIn(
    tx,
    sql`INSERT INTO ${VERSION} (packet, version, act, side, counsel, challenged, brief, template, template_version, by_actor, at) VALUES (${packet}, ${version}, ${act}, ${asked.for}, ${asked.counsel === null ? 0 : 1}, ${asked.challenged.length}, ${brief}, ${given.template?.template ?? null}, ${given.template?.version ?? null}, ${ctx.caller}, ${at})`,
  );
  for (const [n, { why, under, thing, named, was, stood }] of pins.entries())
    runIn(
      tx,
      sql`INSERT INTO ${PIN} (packet, version, n, why, under, thing, named, was, stood) VALUES (${packet}, ${version}, ${n}, ${why}, ${under}, ${thing}, ${namedAsKept(state, named)}, ${keyOf(was)}, ${keyOf(stood)})`,
    );
  for (const [n, { by, machine, proposal, uptake, norms }] of given.theories.entries())
    runIn(
      tx,
      sql`INSERT INTO ${THEORY} (packet, version, n, by_actor, machine, proposal, uptake, remedy, norms) VALUES (${packet}, ${version}, ${n}, ${by}, ${machine ? 1 : 0}, ${proposal}, ${uptake}, ${asked.theories[n]?.remedy == null ? 0 : 1}, ${keyOf(norms)})`,
    );
  for (const [slot, { words, drafted }] of given.words)
    runIn(
      tx,
      sql`INSERT INTO ${WORDS} (act, slot, packet, words, drafted) VALUES (${act}, ${slot}, ${packet}, ${words}, ${drafted === null ? null : keyOf(drafted)})`,
    );
  takeProposals(
    state,
    tx,
    { packet, by: ctx.caller, at },
    given.theories.map(({ proposal }) => proposal),
  );
  return { packet, version };
}

// ---- the bundle ----

/** What a packet's bundle has an edge to: of what it is about, its norms and its action, whatever is of its own project
 *  or open to the team. The record tells of an edge to whoever sees the packet's project, so of anything else there is
 *  none; and none at all once any version is about something that is neither, since some who see the project then may
 *  not know of the packet. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
function edgesOf(state: State, ctx: CallContext, given: Judged, pins: readonly Pin[]) {
  const isTold = (was: Was) =>
    was === "open" || (was !== "untold" && was.every((project) => project === given.project));
  const isOwn = ({ named, was }: Pick<Pin, "named" | "was">) => isTold(projectsOf(state, named) ?? was);
  if (![...barsOf(state, given.packet?.packet ?? null), ...pins.filter(({ why }) => isBar(why))].every(isOwn))
    return [];
  const targets = pins
    .filter(({ why }) => why === "action" || why === "matter" || why === "norm")
    .filter(isOwn)
    .map(({ thing }) => thing);
  return [...new Set(targets)]
    .filter((target) => heldAndVisible(state.given.record, ctx, target).ok)
    .map((target) => ({ kind: CITES, target, status: "confirmed", note: "" }));
}
/** The bundle's document: what it is and what it has an edge to. No word a member wrote is in it, nor any count. */
const documentOf = (packet: string, at: string, given: Judged, state: State, ctx: CallContext, pins: readonly Pin[]) =>
  writeDocument(
    {
      id: packet,
      object_type: PACKET_TYPE,
      schema: `${PACKET_TYPE}@1`,
      title: PACKET_TYPE,
      current_state: PACKET_STATE,
      prior_state: null,
      created: at,
      last_updated: at,
      produced_by: `${PRODUCED_BY.component}@${PRODUCED_BY.version}`,
      group: "",
      references: edgesOf(state, ctx, given, pins),
      state_history: [],
      annotations_open: 0,
      reeval_pending: null,
      visuals: [],
    },
    "",
  );
const fileOf = (text: string) => [{ held: "inline", path: "bundle.md", text, sha256: null } as const];

function create(state: State, tx: Transaction, ctx: CallContext, given: Judged, at: string, pins: readonly Pin[]) {
  const landed = must(
    promote(state.given.record, tx, ctx, {
      target: {
        create: PACKET_TYPE,
        year: new Date(state.given.clock.now()).getUTCFullYear(),
        slug: null,
        ...(given.project === null ? {} : { restrictedTo: [given.project] }),
      },
      writer: { writer: "authored" },
      files: fileOf(documentOf("", at, given, state, ctx, pins)),
      resolves: [],
    }),
    "a packet's bundle",
  );
  return landed.bundle as C.PacketId;
}
function revise(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  given: Judged,
  packet: C.PacketId,
  at: string,
  pins: readonly Pin[],
) {
  const { version: base } = must(readBundle(state.given.record, ctx, packet), "a packet's bundle");
  const files = fileOf(documentOf(packet, at, given, state, ctx, pins));
  const target = { bundle: packet, base };
  must(
    promote(state.given.record, tx, ctx, { target, writer: { writer: "authored" }, files, resolves: [] }),
    "a packet's next bundle",
  );
}
