// What one call sees: documents through the record, capture and file safety, and observations through the record, each
// asked for once and kept only while the call is answered.

import type { DocumentFacts, Extent } from "@civicsmith/found-passages";
import { type CanonicalChain, type Chain, canonicalChain } from "@civicsmith/found-text-chain";
import { type GradeNote, type HeldFrom, INFORMATION_ID } from "@civicsmith/intake-capture";
import { type FileUse, useOf } from "@civicsmith/intake-file-safety";
import { type HeldDocument, heldDocuments } from "@civicsmith/intake-review";
import { citedFacts, keptFrom } from "@civicsmith/intake-text";
import { type Id, type Outcome, parseId, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { ObservationId, UseLimit } from "../contract.ts";
import { OBSERVATION_ID } from "./ids.ts";
import { accept, refuse } from "./outcome.ts";
import type { Piece } from "./pieces.ts";
import { keyOf, NO_FACTS } from "./places.ts";
import { telling } from "./proposed.ts";
import { ROWS_CHAIN, registerFacts } from "./registers.ts";
import type { ContentState } from "./state.ts";
import { OBSERVED, OBSERVED_WITHDRAWN } from "./tables.ts";

/** Whether the call is a member's own signed-in session. */
export const ownSession = (ctx: CallContext): boolean => !ctx.away && ctx.class === "interface" && ctx.session !== null;

export const isDocumentId = (id: string): id is Id<string> => parseId(INFORMATION_ID, id).ok;
export const isObservationId = (id: string): id is ObservationId => parseId(OBSERVATION_ID, id).ok;

/** What holds a piece, as the call sees it. `row` of an observation is its row, with when and why it was withdrawn. */
export type Holder =
  | {
      readonly is: "document";
      readonly document: Id<string>;
      readonly capture: Sha256Hex | null;
      readonly held: HeldDocument;
      readonly grade: GradeNote;
      readonly heldFrom: HeldFrom | null;
      readonly useLimit: UseLimit | null;
    }
  | { readonly is: "observation"; readonly document: ObservationId; readonly row: Row; readonly withdrawn: boolean };

/** The reading a document has now, whoever asks: its chain in canonical form, `null` where it holds no text or its
 *  reading was refused whole (`refused`); the chains of the pictures read, by their places; and its facts. A register's
 *  kept file (`rows`) has its own. */
export interface Current {
  readonly rows: boolean;
  readonly refused: boolean;
  readonly facts: DocumentFacts;
  readonly chain: CanonicalChain | null;
  readonly pictures: ReadonlyMap<string, CanonicalChain>;
  /** Where those pictures are, each cited as text. */
  readonly pictured: readonly Extent[];
  /** Which reading it is, `null` where it is none. */
  readonly reading: string | null;
}

const NO_READING = { pictures: new Map<string, CanonicalChain>(), pictured: [], reading: null } as const;

/** What a document's own facts are now, or why it has none yet, as a register's kept file has none until its size is
 *  known. It applies no sight and asks nothing of use. */
export function currentOf(
  state: ContentState,
  document: Id<string>,
): Outcome<Current, "text_waiting" | "reading_under_way" | "nothing_captured"> {
  const { rows } = state.slots;
  if (rows?.holds(document)) {
    const size = rows.size(document);
    if (size === null) return refuse("text_waiting");
    return accept({
      rows: true,
      refused: false,
      facts: registerFacts(size),
      chain: ROWS_CHAIN,
      ...NO_READING,
    });
  }
  const cited = citedFacts(state.given.text, document);
  if (cited.ok) {
    const { facts, chain, pictures, reading } = cited.value;
    return accept({
      rows: false,
      refused: false,
      facts,
      chain: canonicalOf(chain),
      pictures: new Map(pictures.map((one) => [keyOf(one.place), canonicalChain(one.chain)])),
      pictured: pictures.map((one) => one.place),
      reading,
    });
  }
  if (cited.code !== "text_not_read") return refuse(cited.code);
  return accept({ rows: false, refused: true, facts: NO_FACTS, chain: null, ...NO_READING });
}

export const canonicalOf = (chain: Chain | null): CanonicalChain | null =>
  chain === null ? null : canonicalChain(chain);

export class Viewer {
  readonly state: ContentState;
  readonly ctx: CallContext;
  readonly #holders = new Map<string, Holder | null>();
  readonly #current = new Map<string, Current | null>();
  #kept: ReturnType<typeof keptFrom> | null = null;
  #tells: ReturnType<typeof telling> | null = null;

  constructor(state: ContentState, ctx: CallContext) {
    this.state = state;
    this.ctx = ctx;
  }

  /** What holds a piece, where the call may see it. */
  // canon:wtjztg — The evidence stays shared, with named exceptions
  holder(id: string): Holder | null {
    const known = this.#holders.get(id);
    if (known !== undefined) return known;
    const found = isDocumentId(id) ? this.#document(id) : isObservationId(id) ? this.#observation(id) : null;
    this.#holders.set(id, found);
    return found;
  }

  /** A captured document, where the call may see it. */
  document(id: string): Extract<Holder, { is: "document" }> | null {
    const holder = this.holder(id);
    return holder?.is === "document" ? holder : null;
  }

  observation(id: string): Extract<Holder, { is: "observation" }> | null {
    const holder = this.holder(id);
    return holder?.is === "observation" ? holder : null;
  }

  /** The reading a document has now, or `null` where it has none yet. */
  current(document: Id<string>): Current | null {
    const known = this.#current.get(document);
    if (known !== undefined) return known;
    const read = currentOf(this.state, document);
    const found = read.ok ? read.value : null;
    this.#current.set(document, found);
    return found;
  }

  /** Where the words of a document are kept from the call, being of a text kept inside the team: `null` for nowhere, else
   *  a test of a place in it. */
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  keptIn(document: Id<string>): ReturnType<ReturnType<typeof keptFrom>> {
    this.#kept ??= keptFrom(this.state.given.text, this.ctx);
    return this.#kept(document);
  }

  /** Whether the call is told of a piece in a list, a search or a position: see `telling`. Asked last, once what holds
   *  the piece is seen, since a run that is told of another's proposal has read what that one had. */
  isTold(piece: Piece): boolean {
    this.#tells ??= telling(this.state, this.ctx);
    return this.#tells(piece);
  }

  /** How a document's own file stands for use now, `null` where it has none. */
  use(document: Id<string>): FileUse | null {
    const use = useOf(this.state.given.safety, this.ctx, document, null);
    return use.ok ? use.value : null;
  }

  #document(document: Id<string>): Holder | null {
    const [held] = heldDocuments(this.state.given.reviewing, this.ctx, [document]);
    if (held === undefined || held === null) return null;
    return {
      is: "document",
      document,
      capture: held.capture,
      held,
      grade: held.grade,
      heldFrom: held.capture === null ? null : held.heldFrom,
      useLimit: this.state.slots.rows?.limitOn(document) ?? null,
    };
  }

  #observation(document: ObservationId): Holder | null {
    const seen = heldAndVisible(this.state.given.record, this.ctx, document);
    if (!seen.ok || seen.value.held !== "bundle") return null;
    const row = observedRow(this.state, document);
    return row === null ? null : { is: "observation", document, row, withdrawn: row.withdrawn_at !== null };
  }
}

/** An observation's row, whoever asks, with when and why it was withdrawn. */
export const observedRow = (state: ContentState, observation: string): Row | null =>
  state.row(
    sql`SELECT o.*, w.at AS withdrawn_at, w.reason AS withdrawn_reason FROM ${OBSERVED} o LEFT JOIN ${OBSERVED_WITHDRAWN} w ON w.document = o.document WHERE o.document = ${observation}`,
  );
