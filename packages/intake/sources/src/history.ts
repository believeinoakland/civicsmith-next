// A source's history as it stands to a view: its entries and what took the place of each, the consents that stand, how
// far the source is known, and what is told of an entry to those who are not its readers.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type ExpungeGround, type Row, sql } from "@civicsmith/kernel-store";
import type {
  Audience,
  ConsentEntry,
  ConsentTo,
  Detail,
  EntryId,
  Pseudonym,
  Removed,
  Source,
  SourceAttribute,
  SourceEntry,
  SourceRung,
  Withdrawn,
} from "../contract.ts";
import { knowsBy } from "./knowing.ts";
import { idOf, type SourcesState } from "./state.ts";
import { CONSENT, DETAIL, ENTRY, ITEM, READER, REMOVED } from "./tables.ts";
import { isSet, json, textOrNull } from "./values.ts";
import { sourceRow, View } from "./view.ts";

export const removedOf = (row: Row): Removed => ({
  ground: json<ExpungeGround>(row.ground),
  by: String(row.by_member) as Actor,
  at: String(row.at) as Instant,
});

// ---- consents ----

/** A source's consents and withdrawals, by which it is judged what stands. */
export class Consents {
  readonly rows: readonly Row[];
  constructor(state: SourcesState, source: string) {
    this.rows = state.rows(sql`SELECT * FROM ${CONSENT} WHERE source = ${source} ORDER BY write_order`);
  }

  /** Whether a consent to a thing stands: one given, and no withdrawal of it given at that instant or later. */
  // canon:f5684r — A consent covers one entry for one audience
  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  stands(to: ConsentTo): boolean {
    return this.rows.some((row) => {
      const of = json<ConsentEntry["of"]>(row.given_of);
      return row.gives === "consent" && of !== "everything" && covers(of, to) && !this.#isOver(row, of);
    });
  }

  /** Whether a withdrawal given at the instant of a consent or later ends it. */
  #isOver({ given_ms }: Row, of: ConsentTo): boolean {
    return this.rows.some((later) => {
      if (later.gives !== "withdrawal" || Number(later.given_ms) < Number(given_ms)) return false;
      const taken = json<ConsentEntry["of"]>(later.given_of);
      return taken === "everything" || ends(taken, of);
    });
  }

  /** Whether what the source gave at an instant was taken back since, for an audience: by a withdrawal of everything, of
   *  a name or of the pseudonym, until a later consent, standing still, that a name be shown, or that the pseudonym be
   *  where it was of that. `names` are the entries that reveal a name. */
  // canon:f5684r — A consent covers one entry for one audience
  withdrawn(names: ReadonlySet<string>, audience: Audience, since: number): Exclude<Withdrawn, "waits" | "unstated"> {
    const said = this.rows.flatMap((row) => {
      const of = json<ConsentEntry["of"]>(row.given_of);
      const one = { gives: row.gives, at: Number(row.given_ms) };
      if (of === "everything") return [{ ...one, what: "everything" }];
      if (!("detail" in of) || (row.gives === "consent" && this.#isOver(row, of))) return [];
      // A withdrawal reaches any wider audience, and a consent any narrower one.
      if (of.audience !== audience && of.audience !== (row.gives === "consent" ? "public" : "team")) return [];
      if (of.detail === "pseudonym") return [{ ...one, what: "pseudonym" }];
      return names.has(of.detail.entry) ? [{ ...one, what: "name" }] : [];
    });
    const taken = said.filter(({ gives, at }) => gives === "withdrawal" && at >= since);
    if (taken.length === 0) return "none";
    const isEnded = taken.every((one) =>
      said.some(
        ({ gives, at, what }) =>
          gives === "consent" && at > one.at && (what === "name" || (what === "pseudonym" && one.what === what)),
      ),
    );
    return isEnded ? "ended" : "stands";
  }

  /** The audiences a consent to show a detail stands for. */
  audiences(detail: Detail): readonly Audience[] {
    return (["team", "public"] as const).filter((audience) => this.stands({ detail, audience }));
  }
}

const sameDetail = (one: ConsentTo, other: ConsentTo): boolean =>
  "detail" in one &&
  "detail" in other &&
  (one.detail === "pseudonym" || other.detail === "pseudonym"
    ? one.detail === other.detail
    : one.detail.entry === other.detail.entry);

/** Whether a consent covers a thing: what may be shown to everyone may be shown to the team. */
const covers = (given: ConsentTo, to: ConsentTo): boolean =>
  "detail" in given && "detail" in to
    ? sameDetail(given, to) && (given.audience === "public" || to.audience === "team")
    : "confirm" in given && "confirm" in to && given.confirm === to.confirm;

/** Whether a withdrawal ends a consent: for the audience it names and any wider one. */
const ends = (withdrawn: ConsentTo, given: ConsentTo): boolean =>
  "detail" in withdrawn && "detail" in given
    ? sameDetail(withdrawn, given) && (withdrawn.audience === "team" || given.audience === "public")
    : "confirm" in withdrawn && "confirm" in given && withdrawn.confirm === given.confirm;

// ---- entries ----

/** An entry as it stands to a view: its row, and the latest entry the view sees that took its place. */
export type Standing = { readonly row: Row; readonly supersededBy: EntryId | null; readonly confirmed: boolean };

export class History {
  readonly view: View;
  readonly source: string;
  readonly consents: Consents;
  readonly entries: readonly Standing[];

  constructor(view: View, source: string) {
    const { state } = view;
    this.view = view;
    this.source = source;
    this.consents = new Consents(state, source);
    const rows = state
      .rows(sql`SELECT * FROM ${ENTRY} WHERE source = ${source} ORDER BY write_order`)
      .filter((row) => view.entry(row));
    // canon:gd690k — A source is held as a dated, attributed history of disclosures
    const replaced = new Map(
      rows.flatMap((row) => (row.supersedes === null ? [] : [[String(row.supersedes), row.entry] as const])),
    );
    this.entries = rows.map((row) => ({
      row,
      supersededBy: textOrNull<EntryId>(replaced.get(String(row.entry))),
      confirmed: this.#confirmed(row),
    }));
  }

  /** Whether an entry counts as the team's: a hostile claim never does, and one confirming a claim only while the source
   *  consents to that. */
  // canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
  #confirmed(row: Row): boolean {
    if (row.how === "hostile") return false;
    return row.confirms === null || this.consents.stands({ confirm: String(row.confirms) as EntryId });
  }

  find(entry: string): Standing | null {
    return this.entries.find(({ row }) => row.entry === entry) ?? null;
  }

  /** The entries whose detail is taken as true of the source now. */
  firm(): readonly Standing[] {
    return this.entries.filter(
      ({ row, supersededBy, confirmed }) => supersededBy === null && confirmed && row.kind !== "mistaken",
    );
  }

  // canon:k6sc1p — A source's identity is a ladder
  // canon:srvcd5 — The three ladders members see, and a closed project's
  rung(): { readonly rung: SourceRung; readonly rests: readonly EntryId[] } {
    const firm = this.firm().map(({ row }) => row);
    const names = (knownTo: string): readonly Row[] =>
      firm.filter((row) => row.kind === "name" && row.known_to === knownTo);
    const about = firm.filter((row) => row.kind === "attribute" || (row.kind === "name" && row.known_to === "member"));
    for (const [rung, rows] of [
      ["publicly_known", names("public")],
      ["known_to_team", names("team")],
      ["partly_known", about],
    ] as const)
      if (rows.length > 0) return { rung, rests: rows.map((row) => String(row.entry) as EntryId) };
    return { rung: this.#cameAgain() ? "same_knocker" : "unknown", rests: [] };
  }

  /** Whether the source's secret came with more than one item the view sees. */
  // canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
  #cameAgain(): boolean {
    const { state } = this.view;
    if (sourceRow(state, this.source)?.digest == null) return false;
    const items = state.rows(sql`SELECT * FROM ${ITEM} WHERE source = ${this.source} ORDER BY seq`);
    let seen = 0;
    for (const item of items) {
      if (this.view.item(item)) seen += 1;
      if (seen > 1) return true;
    }
    return false;
  }

  /** An entry as whoever sees it is told it. */
  // canon:22hhnv — A disclosure says what, how and to whom, with evidence
  // canon:97pwfh — The team may record that a detail is known without storing it
  told({ row, supersededBy, confirmed }: Standing): SourceEntry {
    const { state } = this.view;
    const entry = String(row.entry) as EntryId;
    const kind = String(row.kind);
    const removed = state.row(sql`SELECT * FROM ${REMOVED} WHERE entry = ${entry} ORDER BY position LIMIT 1`);
    const seen = (other: unknown): EntryId | null => {
      const id = textOrNull<EntryId>(other);
      return id !== null && this.find(id) !== null ? id : null;
    };
    const hasDetail = kind === "name" || kind === "attribute";
    return {
      entry,
      at: String(row.at) as Instant,
      by: String(row.by_member) as Actor,
      revealed:
        kind === "attribute"
          ? { kind, attribute: String(row.attribute) as SourceAttribute }
          : { kind: kind as "name" | "link" | "mistaken" },
      how: String(row.how) as SourceEntry["how"],
      knownTo: String(row.known_to) as SourceEntry["knownTo"],
      detail: removed !== null ? "expunged" : !hasDetail ? "none" : isSet(row.stored) ? "held" : "not_stored",
      expunged: removed === null ? null : removedOf(removed),
      confirmed,
      readers: state
        .rows(sql`SELECT member FROM ${READER} WHERE entry = ${entry} ORDER BY write_order`)
        .map(({ member }) => String(member) as Actor),
      mayRead: this.view.reads(entry),
      supersedes: seen(row.supersedes),
      confirms: seen(row.confirms),
      supersededBy,
      consented: this.consents.audiences({ entry }),
    };
  }
}

export const detailRow = (state: SourcesState, entry: string): Row | null =>
  state.row(sql`SELECT * FROM ${DETAIL} WHERE entry = ${entry}`);

/** How far a source is known on everything held, by which it is judged what is flagged. */
export const rungOnAll = (state: SourcesState, source: string): SourceRung =>
  new History(new View(state, null), source).rung().rung;

/** Whether something of who a source is is known, and not only that they came again. */
export const isKnown = (rung: SourceRung): boolean => rung !== "unknown" && rung !== "same_knocker";

/** A source's withdrawals that wait in the inbox. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export const waitingWithdrawals = (state: SourcesState, source: string | null): readonly Row[] =>
  source === null
    ? state.rows(
        sql`SELECT * FROM ${ITEM} WHERE kind = 'answer' AND answer = 'withdraw' AND state = 'new' ORDER BY seq`,
      )
    : state.rows(
        sql`SELECT * FROM ${ITEM} WHERE source = ${source} AND kind = 'answer' AND answer = 'withdraw' AND state = 'new' ORDER BY seq`,
      );

// canon:6yvt2d — A source
export function sourceTold(view: View, source: string): Source {
  const history = new History(view, source);
  const row = sourceRow(view.state, source);
  return {
    source: idOf<"SRC">(source),
    pseudonym: textOrNull<Pseudonym>(row?.pseudonym),
    ...history.rung(),
    pseudonymConsented: history.consents.audiences("pseudonym"),
    history: history.entries.map((entry) => history.told(entry)),
    withdrawalWaiting: waitingWithdrawals(view.state, source).some((item) => view.item(item)),
    known: view.ctx === null ? null : (knowsBy(view.state, source).get(view.ctx.caller) ?? null),
  };
}
