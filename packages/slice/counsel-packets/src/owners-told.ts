// What an owner is told of a packet for counsel that somebody made who doesn't see what it is about in full: that its own
// words say a small number of people, over a count by race or the like that the owner sees. It judges nothing anew: it is what
// would stop that owner from making the packet or taking its file out (`small.ts`). Each owner has an item of their own, by
// their own sight, since what one marks done would else tell another that there was one. An item is derived at each reading,
// and nothing is kept of it, but that the file of a version was taken out.
import type { Id } from "@civicsmith/kernel-grammar";
import { declareItemKind, type Item, type ItemProducerSpec } from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { gate } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import type { Said } from "./accusing.ts";
import { PACKAGE_NAME, PACKET_TYPE } from "./declare.ts";
import { Eyes, pinsOf } from "./eyes.ts";
import { saidByBriefing } from "./judge.ts";
import { aboutIn, smallIn } from "./small.ts";
import { orderAfter, type PacketRow, positionAt, SLOTS, type State, type VersionRow } from "./state.ts";
import { PACKET, VERSION } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

const SMALL = must(
  declareItemKind<C.PacketToldCode>({
    owner: PACKAGE_NAME,
    name: "packet_small_count",
    // Never given to another kind: what members did with items is kept under it.
    id: "counsel-packets-1",
    aboutBody: false,
    machineWork: false,
    says: ["packet_small_count"],
    class: "to_do",
    resolves: "general_resolve",
  }),
  "the kind of item for a packet that says a small number",
);
export const COUNSEL_PACKETS_ITEMS: typeof C.COUNSEL_PACKETS_ITEMS = Object.freeze([SMALL] as const);

/** What a version says in a member's words, as it is held now, by the field each stands in: the same as its file is held to
 *  (`saidIn` of `show.ts`), without all else that the file holds. */
async function saidNow(eyes: Eyes, packet: PacketRow, one: VersionRow): Promise<readonly Said[]> {
  const words = eyes.state.words(one.act);
  const at = (slot: string): string | null => words.get(slot)?.words ?? null;
  const briefing = await eyes.briefing(packet, one);
  return [
    ["reason", at(SLOTS.reason)],
    ...eyes.state.theories(packet.packet, one.version).flatMap(({ n }): readonly Said[] => [
      ["says", at(SLOTS.theory(n))],
      ["remedy", at(SLOTS.remedy(n))],
    ]),
    ["brief", at(SLOTS.brief)],
    ...(briefing === null ? [] : saidByBriefing(briefing)),
  ];
}

/** What an owner is told of the latest version of a packet of their project, or `null`. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
async function toldOf(eyes: Eyes, id: string): Promise<Item | null> {
  const known = eyes.packet(id);
  const one = known?.versions.at(-1);
  const project = known?.packet.project ?? null;
  if (known === null || one === undefined || project === null) return null;
  const { packet } = known;
  const pins = pinsOf(eyes.state, packet.packet, one.version);
  // Of words that they may not read here nothing is told.
  if (!eyes.whole(pins, eyes.made(known.versions))) return null;
  const action = packet.action === null ? null : (eyes.action(packet.action)?.action ?? null);
  const about = aboutIn(pins.map(({ named }) => named));
  // canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
  if ((await smallIn(eyes, action, about, await saidNow(eyes, packet, one))) === null) return null;
  const { caller } = eyes.ctx;
  const says = { code: "packet_small_count", values: {} } as const;
  const subject = { kind: PACKET_TYPE, id: packet.packet };
  return {
    ...{ kind: SMALL, key: `${one.act} ${caller}`, subject: { ...subject, title: null }, instances: [] },
    case: { kind: "project", id: project },
    ...{ summary: says, detail: says, basis: { rests: [subject], derivation: null }, door: null, options: [] },
    ...{ raised: { at: one.at }, deadline: null, addressed: [{ to: "member", member: caller }] },
  };
}

const LIST = "owners";
/** The most packets looked up in one statement. */
const ROWS = 200;
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export const ownersProducer = (state: State): ItemProducerSpec => ({
  name: "counsel_packets_owners",
  raises: [SMALL],
  async read(ctx, after, limit) {
    const from = orderAfter(state, LIST, after, 0);
    if (!from.ok) return refuse(from.code as string as ForeignCode);
    const owned = new Map<string, boolean>();
    // Asked before any packet is looked at, since each that was ever made is passed here.
    const isTheirs = (project: string): boolean => {
      const is = owned.get(project) ?? owns(state, ctx, project as Id<string>);
      owned.set(project, is);
      return is;
    };
    const eyes = new Eyes(state, ctx);
    const found: { readonly n: number; readonly item: Item }[] = [];
    for (let past: number | null = from.value; past !== null && found.length <= limit; ) {
      const rows = state.rows(
        sql`SELECT v.n, v.packet, p.project FROM ${VERSION} v JOIN ${PACKET} p ON p.packet = v.packet WHERE p.project IS NOT NULL AND v.taken_out IS NULL AND v.n > ${past} AND NOT EXISTS (SELECT 1 FROM ${VERSION} w WHERE w.packet = v.packet AND w.version > v.version) ORDER BY v.n LIMIT ${ROWS}`,
      );
      for (const { n, packet, project } of rows) {
        if (found.length > limit) break;
        const item = isTheirs(String(project)) ? await toldOf(eyes, String(packet)) : null;
        if (item !== null) found.push({ n: Number(n), item });
      }
      past = rows.length < ROWS ? null : Number(rows.at(-1)?.n);
    }
    const page = found.slice(0, limit);
    const last = page.at(-1);
    const next = found.length > limit && last !== undefined ? positionAt(state, LIST, last.n) : null;
    return accept({ items: page.map(({ item }) => item), next });
  },
});
/** Whether a call is that of an owner who may act in a project. */
function owns(state: State, ctx: CallContext, project: Id<string>): boolean {
  const place = gate(state.given.stances, ctx, project);
  return place.ok && place.value.acts.may && place.value.acts.owns;
}
