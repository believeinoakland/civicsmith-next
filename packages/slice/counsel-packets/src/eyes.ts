// What a packet pins, and what one call may know of it. Every read, list, act and refusal asks `Eyes`, made once for a
// call, and judges nothing again: it asks the owner of each thing, and keeps each answer for as long as the call lasts.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { wholeRestriction } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import { proposalsTold } from "@civicsmith/kernel-work";
import { type ActionHeld, type ActionId, actionOf, sightOf } from "@civicsmith/slice-action";
import type { FrozenStrength } from "@civicsmith/slice-basis";
import { CONTENT_PAGE_MAX, type Content, contentNamed, type PieceNamed } from "@civicsmith/slice-content";
import {
  type DeterminationHeld,
  type DeterminationId,
  determinationOf,
  type FindingAsked,
  type FindingPin,
  findingStands,
} from "@civicsmith/slice-determinations";
import { briefingOf } from "@civicsmith/slice-filings";
import { type Question, type QuestionId, questionOf } from "@civicsmith/slice-inquiry";
import { type HoldFromAsked, pressureSeen } from "@civicsmith/slice-litigation-holds";
import { gate, openToAll, thingsSeen } from "@civicsmith/slice-project-stances";
import { strengthOf } from "@civicsmith/slice-question-reading";
import { type NormId, normOf } from "@civicsmith/substrate-norms";
import { eventDocuments, eventLost, eventOf, eventWithdrawn, knownBy } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { THEORY_FREE_WORDS } from "./declare.ts";
import type { PacketRow, State, VersionRow } from "./state.ts";
import { hasMoved, type Part, standingOf } from "./stood.ts";
import { PIN } from "./tables.ts";
import { accept, keyOf, must, opened, sealed } from "./values.ts";

/** A thing a version pins, as it is named to its owner. */
export type Named =
  | { readonly is: "action"; readonly action: ActionId; readonly project: Id<string> | null }
  | { readonly is: "determination"; readonly determination: DeterminationId; readonly project: Id<string> }
  | { readonly is: "question"; readonly question: QuestionId }
  // With the edition that the member gave, where the finding is challenged at a newer one.
  | {
      readonly is: "finding";
      readonly pin: FindingPin;
      readonly asked: FindingAsked;
      readonly movedFrom?: number;
    }
  | { readonly is: "pressure"; readonly from: HoldFromAsked; readonly project: Id<string> | null }
  | { readonly is: "event"; readonly event: Id<string> }
  | { readonly is: "norm"; readonly norm: NormId }
  | { readonly is: "piece"; readonly piece: PieceNamed };
/** Why a version pins it. The first four are what it is about, and whoever may not see one of them knows nothing of the
 *  packet; the rest it draws on, and whoever may not see one of those has its head alone. */
export type Why = "action" | "matter" | "challenged" | "pressure" | "event" | "norm" | "relied" | "exhibit";
const BARS = ["action", "matter", "challenged", "pressure"] as const satisfies readonly Why[];
export const isBar = (why: Why): boolean => (BARS as readonly Why[]).includes(why);
/** Who could see a thing as it was pinned: everybody, whoever sees one of some projects, or nobody can say. */
export type Was = "open" | "untold" | readonly Id<string>[];
export type Pin = {
  readonly why: Why;
  /** The statement a finding is challenged under, by its place; the norm a piece is relied on for; or the determination
   *  of which an exhibit is there only since Civicsmith's statement was worked out from it. */
  readonly under: string | null;
  readonly thing: Id<string>;
  readonly named: Named;
  readonly was: Was;
  /** When the version was made that pins it; none of what every version is about. */
  readonly at?: Instant;
  /** How it stood, whoever may see it (`stood.ts`). */
  readonly stood: readonly Part[];
};
export type Stands = "seen" | "gone" | "withheld";

/** What names a pinned thing, as its row holds it. A piece's address is a digest of the capture and the place, which
 *  whoever has the document could make again, so it is sealed. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const namedAsKept = (state: State, named: Named): string =>
  keyOf(
    named.is === "piece"
      ? { is: "piece", piece: { ...named.piece, address: sealed(state.markSecret(), named.piece.address) } }
      : named,
  );
function namedIn(state: State, kept: string): Named {
  const named = JSON.parse(kept) as Named;
  if (named.is !== "piece") return named;
  const address = opened(state.markSecret(), named.piece.address) as PieceNamed["address"];
  return { is: "piece", piece: { ...named.piece, address } };
}
const pinOf =
  (state: State) =>
  (row: Row): Pin =>
    ({
      why: String(row.why),
      under: row.under === null ? null : String(row.under),
      thing: String(row.thing),
      named: namedIn(state, String(row.named)),
      was: JSON.parse(String(row.was)),
      stood: JSON.parse(String(row.stood)),
    }) as Pin;
/** What one version pins, in its order. */
export const pinsOf = (state: State, packet: C.PacketId, version: number): readonly Pin[] => {
  const at = state.versions(packet).find((one) => one.version === version)?.at;
  return state.pins(packet, version).map((row) => ({ ...pinOf(state)(row), ...(at === undefined ? {} : { at }) }));
};

/** What any version of a packet is about, each once: of a packet not made yet, nothing. */
export const barsOf = (state: State, packet: C.PacketId | null): readonly Pin[] =>
  state
    .rows(
      sql`SELECT DISTINCT why, NULL AS under, thing, named, was, '[]' AS stood FROM ${PIN} WHERE packet = ${packet} AND why IN (${BARS[0]}, ${BARS[1]}, ${BARS[2]}, ${BARS[3]})`,
    )
    .map(pinOf(state));

/** The id by which the record is asked of a thing. */
export function thingOf(named: Named): Id<string> {
  switch (named.is) {
    case "action":
      return named.action;
    case "determination":
      return named.determination;
    case "question":
      return named.question;
    case "finding":
      return named.asked.finding as Id<string>;
    case "pressure":
      return Object.values(named.from)[0] as Id<string>;
    case "event":
      return named.event;
    case "norm":
      return named.norm;
    case "piece":
      return named.piece.document;
  }
}
/** The projects whose thinking a thing is, by its owner or by the record's word; `null` where neither limits it. */
export function projectsOf(state: State, named: Named): readonly Id<string>[] | null {
  if (named.is === "determination") return [named.project];
  if (named.is === "action" || named.is === "pressure") return named.project === null ? null : [named.project];
  return wholeRestriction(state.given.record, thingOf(named));
}
/** Whose a thing is now, to be kept with its pin. */
export function wasOf(state: State, named: Named): Was {
  const projects = projectsOf(state, named);
  if (projects !== null) return projects;
  const isOpen = named.is === "action" || named.is === "pressure";
  // A finding published, or another team's, is every member's to read; one held is as open as its question.
  if (isOpen || (named.is === "finding" && named.asked.from !== "held")) return "open";
  const { stances, time, whole } = state.given;
  if (named.is !== "event") return openToAll(stances, thingOf(named)) ? "open" : "untold";
  // An event is a row, seen by the documents that attest it.
  const documents = eventDocuments(time, whole(), named.event);
  return documents.ok && documents.value.every((document) => openToAll(stances, document)) ? "open" : "untold";
}

/** Each piece with what a call may read of it, `null` for nothing, asked page by page. */
export function piecesRead(
  state: State,
  ctx: CallContext,
  pieces: readonly PieceNamed[],
): readonly { readonly piece: PieceNamed; readonly content: Content | null }[] {
  const read: { piece: PieceNamed; content: Content | null }[] = [];
  for (let from = 0; from < pieces.length; from += CONTENT_PAGE_MAX) {
    const page = pieces.slice(from, from + CONTENT_PAGE_MAX);
    const contents = contentNamed(state.given.contents, ctx, page);
    read.push(...page.map((piece, n) => ({ piece, content: contents[n] ?? null })));
  }
  return read;
}

export class Eyes {
  readonly state: State;
  readonly ctx: CallContext;
  readonly #kept = new Map<string, unknown>();
  constructor(state: State, ctx: CallContext) {
    this.state = state;
    this.ctx = ctx;
  }
  #once<T>(key: string, make: () => T): T {
    if (!this.#kept.has(key)) this.#kept.set(key, make());
    return this.#kept.get(key) as T;
  }

  /** What tells the call the theories proposed: an AI's own words only where it may see all that their run had read. */
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  get tells(): ReturnType<typeof proposalsTold> {
    return this.#once("tells", () => proposalsTold(this.state.given.work, this.ctx, THEORY_FREE_WORDS));
  }
  /** Whether the call sees a project by its own sight. A published case opens no packet, nor anything by one. */
  // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
  project(project: Id<string>): boolean {
    return this.#once(`project ${project}`, () => {
      const seen = gate(this.state.given.stances, this.ctx, project);
      return seen.ok && seen.value.reads !== "opened";
    });
  }
  /** Whether a project is still held, whoever sees it. */
  #stillThere(project: Id<string>): boolean {
    const { stances, whole } = this.state.given;
    return this.#once(`there ${project}`, () => gate(stances, whole(), project).ok);
  }
  action(action: ActionId): ActionHeld | null {
    return this.#once(`action ${action}`, () => {
      const { actions } = this.state.given;
      if (sightOf(actions, this.ctx, action) !== "sees") return null;
      const held = actionOf(actions, this.ctx, action);
      return held.ok ? held.value : null;
    });
  }
  determination(determination: unknown): DeterminationHeld | null {
    return this.#once(`determination ${keyOf(determination)}`, () => {
      const held = determinationOf(this.state.given.determinations, this.ctx, determination);
      return held.ok ? held.value : null;
    });
  }
  question(question: unknown): Question | null {
    return this.#once(`question ${keyOf(question)}`, () => {
      const held = questionOf(this.state.given.inquiries, this.ctx, question);
      return held.ok ? held.value : null;
    });
  }

  /** What the owner of a thing says of it to the call; `null` where it is not theirs to say, as of one held no longer. */
  #owner(named: Named, at?: Instant): Stands | null {
    const { given } = this.state;
    switch (named.is) {
      case "action":
        return this.action(named.action) === null ? null : "seen";
      case "determination":
        return this.determination(named.determination) === null ? null : "seen";
      case "question":
        return this.question(named.question) === null ? null : "seen";
      // One published or another team's is every member's to read; one held is seen by whoever sees its question.
      case "finding": {
        const isHeld =
          named.asked.from === "held" && findingStands(given.determinations, named.pin).rests.from === "held";
        return isHeld && this.question(named.asked.finding) === null ? null : "seen";
      }
      case "pressure": {
        if (pressureSeen(given.holds, this.ctx, named.from).ok) return "seen";
        // The reply is there and nobody calls it pressure any more.
        return "entry" in named.from && sightOf(given.actions, this.ctx, named.from.entry) === "sees" ? "gone" : null;
      }
      case "event": {
        const event = eventOf(given.time, this.ctx, named.event);
        // One joined since to another that the call sees is as withheld from it as before, where it didn't know it by then.
        const knew = () => knownBy(given.time, this.ctx, named.event, at ?? null).length > 0;
        const isRead = event.ok || event.code === "when_stale";
        if (isRead && knew()) return "seen";
        // One withdrawn for the call is so still where that other was joined into it, whose id it reads the other by since.
        const isLost = isRead && eventLost(given.time, this.ctx, named.event, at ?? null) === "withdrawn";
        if (isRead && !isLost) return "withheld";
        // Of one withdrawn for the call nothing is withheld from it, whatever a paper that it may not see still holds; but
        // of a version made since, which only who sees such a paper can make.
        const withdrawn = eventWithdrawn(given.time, this.ctx, named.event, isLost);
        if (withdrawn.length === 0) return null;
        if (!isLost && !knew()) return "withheld";
        return at !== undefined && withdrawn.every((one) => at >= one.at) ? "withheld" : "gone";
      }
      case "norm":
        return normOf(given.norms, this.ctx, named.norm).ok ? "seen" : null;
      case "piece":
        return null;
    }
  }
  /** How a thing pinned stands to the call (rule: what a version holds). `made` says whether the caller made a version
   *  of the packet. */
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  sees(pin: Pick<Pin, "named" | "was" | "at">, made: boolean): Stands {
    // Two versions may pin one thing that others could see at each, so whose it was is part of what is asked.
    return this.#once(`sees ${made} ${keyOf([pin.named, pin.was, pin.at ?? null])}`, () => {
      const owner = this.#owner(pin.named, pin.at);
      if (owner !== null) return owner;
      const [stands] = thingsSeen(this.state.given.stances, this.ctx, [thingOf(pin.named)]);
      if (stands === "gone") return "gone";
      if (stands === "seen")
        return pin.named.is === "piece" ? "seen" : pin.named.is === "pressure" ? "gone" : "withheld";
      if (stands === "withheld") return "withheld";
      if (pin.was === "open") return "gone";
      if (pin.was === "untold") return made ? "gone" : "withheld";
      if (pin.was.some((project) => this.project(project))) return "gone";
      return made && !pin.was.some((project) => this.#stillThere(project)) ? "gone" : "withheld";
    });
  }

  /** A packet with all its versions, or `null` for one the call may not know of (rule: who sees a packet). */
  packet(asked: string): { readonly packet: PacketRow; readonly versions: readonly VersionRow[] } | null {
    return this.#once(`packet ${asked}`, () => {
      const packet = this.state.packet(asked);
      if (packet === null || (packet.project !== null && !this.project(packet.project))) return null;
      const versions = this.state.versions(packet.packet);
      const made = this.made(versions);
      return barsOf(this.state, packet.packet).some((pin) => this.sees(pin, made) === "withheld")
        ? null
        : { packet, versions };
    });
  }
  made(versions: readonly VersionRow[]): boolean {
    return versions.some(({ by }) => by === this.ctx.caller);
  }
  /** Whether the call sees all that a version pins. A determination that a published case opened to the call, and which
   *  keeps something from it, is not seen whole. */
  whole(pins: readonly Pin[], made: boolean): boolean {
    return pins.every((pin) => {
      if (this.sees(pin, made) === "withheld") return false;
      if (pin.named.is !== "determination" || this.project(pin.named.project)) return true;
      return this.determination(pin.named.determination)?.withheld !== true;
    });
  }

  /** Whether something pinned stands otherwise than it did, as far as the call may know. */
  async moved(pins: readonly Pin[], made: boolean): Promise<boolean> {
    for (const pin of pins) {
      const stands = this.sees(pin, made);
      if (stands === "gone") return true;
      if (stands !== "seen") continue;
      const now = await this.#once(`stands ${keyOf(pin.named)}`, () => standingOf(this, this.ctx, pin.named));
      if (hasMoved(pin.stood, now, (thing) => this.couldSee(thing))) return true;
    }
    return false;
  }
  /** Whether the call sees a thing, or could as it went. */
  couldSee(thing: Id<string>): boolean {
    return this.#once(`could see ${thing}`, () => {
      const [stands] = thingsSeen(this.state.given.stances, this.ctx, [thing]);
      return stands === "seen" || stands === "gone";
    });
  }
  /** How a thing stands now, whoever may see it, to be kept with its pin and never shown. */
  async stood(named: Named): Promise<readonly Part[]> {
    return (await standingOf(this, this.state.given.whole(), named))?.parts ?? [];
  }
  /** A template's version as a briefing, with the blanks that its words have and no other. */
  async briefedBy(template: string, version: number, action: ActionId | null) {
    const read = await briefingOf(this.state.given.filings, this.ctx, template, version, action);
    if (!read.ok) return read;
    const words = read.value.words ?? "";
    return accept({ ...read.value, blanks: read.value.blanks.filter(({ name }) => words.includes(`{{${name}}}`)) });
  }
  /** The template a version is briefed by, read anew: its words, `null` once they are gone, its blanks as the call reads
   *  them, and whether it is held or offered otherwise than when the version was made. */
  async briefing(packet: PacketRow, { brief, template, templateVersion }: VersionRow) {
    if (brief !== "template" || template === null) return null;
    return this.#once(`briefing ${template} ${templateVersion}`, async () => {
      const action = packet.action === null ? null : (this.action(packet.action)?.action ?? null);
      const now = await this.briefedBy(template, templateVersion, action);
      const words = now.ok ? now.value.words : null;
      const isGone = words === null;
      const moved = isGone || !now.ok || now.value.refusedFor !== null;
      return { template, version: templateVersion, words, blanks: now.ok ? now.value.blanks : [], isGone, moved };
    });
  }
  /** What a question is worth now, one letter on each axis: at the version its own conclusion stands on, else as its
   *  evidence stands; and what the call is told went of what it is read by, an older or a weaker letter being then what
   *  is left. */
  // canon:g65vv8 — Counsel may be briefed at any tier and stage without a determination, and named counsel is required at tier 3
  // canon:tnxf4b — The removal of cited material is never silent
  strength(
    question: QuestionId,
  ): Promise<{ readonly letters: FrozenStrength; readonly removed: readonly RemovedNote[] }> {
    return this.#once(`strength ${question}`, async () => {
      const version = this.question(question)?.conclusion?.version ?? null;
      const asked = { question, version, asPublished: false };
      const { axes, removed } = must(
        await call(this.state.given.ops, this.ctx, strengthOf, asked),
        "a question's strength",
      );
      const letterOf = ({ state, letter, sourceWithheld }: (typeof axes)["capture"]) =>
        state === "graded" && letter !== null ? { state, letter, sourceWithheld } : { state, letter: null };
      const letters = {
        capture: letterOf(axes.capture),
        connection: letterOf(axes.connection),
        testimony: letterOf(axes.testimony),
      } as FrozenStrength;
      return { letters, removed };
    });
  }

  /** What the page of a packet and its file are marked as. That a project is a counsel matter is told only to whoever
   *  sees it. */
  // canon:7616x2 — A plan is never published, and a counsel packet is never published or fileable as it stands
  // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
  marks(packet: PacketRow, pins: readonly Pin[], made: boolean): C.PacketMarks {
    const { counselMatter } = this.state.given;
    const within = (project: Id<string>) => this.project(project) && counselMatter(project);
    const isPrivileged =
      (packet.project !== null && within(packet.project)) ||
      pins.some(
        (pin) =>
          this.sees(pin, made) !== "withheld" &&
          (projectsOf(this.state, pin.named) ?? (typeof pin.was === "string" ? [] : pin.was)).some(within),
      );
    return isPrivileged
      ? ["for_counsels_review", "no_legal_advice", "not_for_filing", "privileged"]
      : ["for_counsels_review", "no_legal_advice", "not_for_filing"];
  }
}
