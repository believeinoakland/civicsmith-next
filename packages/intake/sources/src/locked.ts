// What leaves the team locked, of sources: what of it one member's part of a copy holds.
import { arrivalsOf } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type LockedRow,
  type OwnerLocked,
  type Row,
  type SqlValue,
  sql,
  type TableDeclaration,
} from "@civicsmith/kernel-store";
import type { Sources } from "../contract.ts";
import { claimedOf, publicWhere } from "./attribution.ts";
import { seesConsent } from "./consent.ts";
import { readingsSeen, readsConsent } from "./disclose.ts";
import { evidenceRead } from "./evidence.ts";
import { genuineGone, genuineWordsSeen } from "./genuine.ts";
import { detailRow, History, waitingWithdrawals } from "./history.ts";
import { PACKAGE_NAME } from "./names.ts";
import { putBack } from "./put-back.ts";
import { SourcesState } from "./state.ts";
import {
  ASKED,
  CONSENT,
  CONSENT_EVIDENCE,
  CUT,
  DETAIL,
  DOUBT,
  ENTRY,
  GENUINE_WORDS,
  GIVER,
  GONE,
  KNOWING,
  LEARNED_FROM,
  MADE_FROM,
  READER,
  READING,
  REMOVED,
} from "./tables.ts";
import { bit, isSet, written } from "./values.ts";
import { governing, itemOf, itemsOfDocument, OPENLY, View } from "./view.ts";

/** Rows of a table as a part has them, each under the values of its table's key. */
const locked = (table: TableDeclaration, rows: readonly Row[]): readonly LockedRow[] =>
  rows.map((row) => ({ table: table.name, key: table.key.map((column) => String(row[column])).join(" "), row }));

/** What a detail or a consent opened as the part is made, judged on everything held whoever sees it, and when that is:
 *  what speaks against showing it counts so, though it is in nobody's part. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
type Judged = { readonly stood: string; readonly judged: string };

/** One member's part, made in one call. */
class Part {
  readonly #state: SourcesState;
  readonly #ctx: CallContext;
  readonly #view: View;
  readonly #everything: View;

  constructor(state: SourcesState, ctx: CallContext) {
    this.#state = state;
    this.#ctx = ctx;
    this.#view = new View(state, ctx);
    this.#everything = new View(state, null);
  }

  rows(): readonly LockedRow[] {
    const sources = this.#state
      .rows(
        sql`SELECT source FROM ${ENTRY} UNION SELECT source FROM ${GIVER} UNION SELECT source FROM ${CONSENT} UNION SELECT source FROM ${KNOWING} UNION SELECT source FROM ${ASKED} ORDER BY source`,
      )
      .flatMap(({ source }) => (source !== null && this.#view.source(String(source)) ? [String(source)] : []));
    return [
      ...sources.flatMap((source) => this.#ofSource(source)),
      ...locked(GIVER, this.#givers()),
      ...locked(GENUINE_WORDS, genuineWordsSeen(this.#state, this.#ctx)),
      ...locked(GONE, this.#state.rows(sql`SELECT mark FROM ${GONE} ORDER BY mark`)),
    ];
  }

  #ofSource(source: string): readonly LockedRow[] {
    const state = this.#state;
    const all = new History(this.#everything, source);
    const isHeldBack = waitingWithdrawals(state, source).length > 0;
    const judged = (opens: readonly string[]): Judged => ({
      stood: written(isHeldBack ? [] : opens),
      judged: state.instant(),
    });
    const seen = new History(this.#view, source).entries;
    const entries = seen.map(({ row }) => row);
    const consents = state
      .rows(sql`SELECT * FROM ${CONSENT} WHERE source = ${source} ORDER BY recorded, seq`)
      .filter((row) => seesConsent(this.#view, row));
    return [
      ...locked(
        ENTRY,
        seen.map(({ row: { seq: _, supersedes, confirms, ...row }, confirmed }) => ({
          ...row,
          supersedes: this.#seen(supersedes),
          confirms: this.#seen(confirms),
          confirmed: bit(confirmed),
          judged: state.instant(),
        })),
      ),
      ...entries.flatMap((row) => this.#ofEntry(row, all, judged)),
      ...locked(KNOWING, this.#ownWord(source)),
      ...locked(ASKED, this.#asked(source)),
      ...consents.flatMap((row) => this.#ofConsent(row, all, judged)),
      ...locked(READING, this.#readings(source)),
    ];
  }

  #readings(source: string): readonly Row[] {
    const oldestFirst = [...readingsSeen(this.#view, this.#ctx, source)].reverse();
    return oldestFirst.map(({ reading, entry, consent, by_member, at }) => {
      return { reading, source, entry, consent, by_member, at } as Row;
    });
  }

  /** The entry another refers to, or `null` where the member doesn't see it: nothing then says that there is one. */
  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  #seen(entry: SqlValue | undefined): string | null {
    return typeof entry === "string" && this.#view.entryOf(entry) ? entry : null;
  }

  #ofEntry(row: Row, all: History, judged: (opens: readonly string[]) => Judged): readonly LockedRow[] {
    const state = this.#state;
    const entry = String(row.entry);
    const readers = state.rows(sql`SELECT entry, member FROM ${READER} WHERE entry = ${entry} ORDER BY write_order`);
    return [
      ...locked(REMOVED, this.#removals(entry)),
      ...locked(DETAIL, this.#detail(entry, all, judged)),
      ...locked(READER, readers),
      ...locked(LEARNED_FROM, row.kind === "mistaken" ? [] : this.#learned(entry)),
    ];
  }

  /** What a member is told of an entry's detail: a reader, all of it; anybody else, what its public citation opens, with
   *  that, and nothing where it opens nothing. */
  // canon:zy2aav — A stored detail names who may read it, and every read is logged
  // canon:yt47r5 — A detail about a source is shown only by consent or if already public
  #detail(entry: string, all: History, judged: (opens: readonly string[]) => Judged): readonly Row[] {
    const state = this.#state;
    const held = detailRow(state, entry);
    if (held === null) return [];
    const standing = all.firm().find(({ row }) => row.entry === entry);
    const claimed = claimedOf(state, all.source);
    const opens = (["team", "public"] as const).filter(
      (audience) => standing !== undefined && publicWhere(state, standing.row, held, claimed, audience) !== null,
    );
    const { stood, judged: at } = judged(opens);
    const isOpen = stood !== "[]";
    const isReader = this.#view.reads(entry);
    if (!isReader && !isOpen) return [];
    const shown = { entry, value: held.value, public_at: isOpen ? held.public_at : null, stood, judged: at };
    if (!isReader) return [shown as Row];
    const { link_to, claimed_by, claimed_on } = held;
    return [{ ...shown, link_to, evidence: this.#evidence(held.evidence), claimed_by, claimed_on } as Row];
  }

  /** Evidence as the member would be told it now. */
  #evidence(evidence: SqlValue | undefined): string | null {
    const told = evidenceRead(this.#state, this.#ctx, evidence);
    return told === null ? null : written(told);
  }

  /** What an entry was learned from, told to those alone who see the entry by that. A reader and the recorder see it
   *  whatever that was, and a mistake is seen with the entry it is about; so that these name none tells of nothing the
   *  member may not see. What was cleared since every member could see. */
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  #learned(entry: string): readonly Row[] {
    const state = this.#state;
    const own = sql`SELECT 1 FROM ${ENTRY} WHERE entry = ${entry} AND by_member = ${this.#ctx.caller}`;
    if (this.#view.reads(entry) || state.row(own) !== null) return [];
    const from = state
      .rows(sql`SELECT given FROM ${LEARNED_FROM} WHERE entry = ${entry} ORDER BY given`)
      .map(({ given }) => String(given))
      .map((given) => (given.startsWith("INBX-") && itemOf(state, given) === null ? OPENLY : given));
    return [...new Set(from)].map((given) => ({ entry, given }));
  }

  /** The removals of an entry's detail: the first as every member who sees the entry is told it, and to the one who made
   *  it their reason and whether a hold stood. */
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  #removals(entry: string): readonly Row[] {
    return this.#state
      .rows(sql`SELECT * FROM ${REMOVED} WHERE entry = ${entry} ORDER BY at, position`)
      .flatMap(({ position: _, hold, reason, ...told }, at) => {
        if (told.by_member === this.#ctx.caller) return [{ ...told, hold, reason } as Row];
        return at === 0 ? [told] : [];
      });
  }

  /** The member's own word on whether they know a source, which is told to nobody else. */
  #ownWord(source: string): readonly Row[] {
    return this.#state.rows(
      sql`SELECT statement, source, by_member, knows, at FROM ${KNOWING} WHERE source = ${source} AND by_member = ${this.#ctx.caller} ORDER BY at, write_order`,
    );
  }

  /** The questions put to a source about what the member sees; who asked is told to nobody else. */
  #asked(source: string): readonly Row[] {
    return this.#state
      .rows(sql`SELECT * FROM ${ASKED} WHERE source = ${source} ORDER BY at, ask`)
      .filter((row) => seesConsent(this.#view, row))
      .map((row) => ({ ...row, by_member: row.by_member === this.#ctx.caller ? row.by_member : null }) as Row);
  }

  /** A consent or a withdrawal, with its evidence where the member may read that, and the doubts of it. */
  // canon:f5684r — A consent covers one entry for one audience
  #ofConsent(row: Row, all: History, judged: (opens: readonly string[]) => Judged): readonly LockedRow[] {
    const state = this.#state;
    const { seq: _, given_ms, opened, stood, judged: before, ...told } = row;
    const isFirm = row.entry === null || all.firm().some((one) => one.row.entry === row.entry);
    const opens = all.consents.opens(row).filter((what) => what === "confirm" || isFirm);
    const consent = String(row.consent);
    const held = state.row(sql`SELECT evidence FROM ${CONSENT_EVIDENCE} WHERE consent = ${consent}`);
    const isRead = held !== null && readsConsent(this.#view, row);
    const doubts = state.rows(sql`SELECT * FROM ${DOUBT} WHERE consent = ${consent} ORDER BY since, withdrawal`);
    return [
      ...locked(CONSENT, [
        row.gives === "consent" ? { ...told, ...judged(opens) } : { ...told, judged: state.instant() },
      ]),
      ...locked(CONSENT_EVIDENCE, isRead ? [{ consent, evidence: this.#evidence(held.evidence) }] : []),
      ...locked(DOUBT, doubts),
    ];
  }

  /** Every statement of who gave an arrival of a document the member may see, but for one that names a source they may
   *  not; and who brought it, where that was they. Of a document since expunged that they could see last, the one that
   *  governs alone, without who made it or why: no statement of such a document is read any more. */
  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  #givers(): readonly Row[] {
    const state = this.#state;
    return state.rows(sql`SELECT DISTINCT document FROM ${GIVER} ORDER BY document`).flatMap(({ document }) => {
      const of = String(document);
      if (!this.#view.document(of)) return [];
      const isGone = arrivalsOf(state.given.capturing, of as Id<string>).length === 0;
      const stated = isGone
        ? governing(state, { document: of }).map((row) => ({ ...row, by_member: null, reason: null }))
        : state.rows(sql`SELECT * FROM ${GIVER} WHERE document = ${of} ORDER BY at, seq`);
      return stated
        .filter(({ source }: Row) => source === null || this.#view.source(String(source)))
        .map(
          ({ seq: _, opened, brought_by, ...told }: Row) =>
            ({ ...told, brought_by: brought_by === this.#ctx.caller ? this.#ctx.caller : null }) as Row,
        );
    });
  }
}

/** What a member's part of a copy holds of sources; nothing for anyone but a member active now. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
function seenLocked(state: SourcesState, ctx: CallContext): readonly LockedRow[] {
  const isMembers = ctx.class === "interface" && (ctx.session !== null || ctx.away);
  if (!isMembers || state.given.activeMember(ctx.caller) !== true) return [];
  return new Part(state, ctx).rows();
}

/** How many details were removed for good, here or as a part says, how many texts had an address cut, and how many
 *  statements of what shows a document genuine went with their documents: none is ever taken back, so it only grows. */
const goneFor = (state: SourcesState): number =>
  Number(
    state.row(
      sql`SELECT (SELECT count(*) FROM ${REMOVED}) + (SELECT count(*) FROM ${GONE} WHERE own = 0) + (SELECT coalesce(sum(times), 0) FROM ${CUT}) AS n`,
    )?.n,
  ) + genuineGone(state);

/** Whether a person is stated here to have given a document, or one that it was made from, or sent it to the inbox. A
 *  statement that was put right since counts too: its words may still tell who somebody is. It is asked of rows alone that
 *  stay when a document goes for good. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
function isGiven(state: SourcesState, document: string): boolean {
  const all = state.rows(
    sql`WITH RECURSIVE made (document) AS (SELECT ${document} UNION SELECT m.origin FROM ${MADE_FROM} m JOIN made ON m.document = made.document) SELECT document, EXISTS (SELECT 1 FROM ${GIVER} g WHERE g.document = made.document AND g.source IS NOT NULL) AS stated FROM made`,
  );
  return all.some(({ document: one, stated }) => isSet(stated) || itemsOfDocument(state, String(one)).length > 0);
}

export function sourcesLocked(sources: Sources): OwnerLocked<CallContext> {
  const state = SourcesState.of(sources);
  return {
    owner: PACKAGE_NAME,
    seen: (call) => seenLocked(state, call),
    givenBy: (document) => isGiven(state, document),
    expungings: () => goneFor(state),
    putBack: (rows, opened) => putBack(state, rows, opened),
  };
}
