// A source's history as it stands to a view: its entries and what took the place of each, the consents that stand, how
// far the source is known, and what is told of an entry to those who are not its readers.
import {
  type AnswerHeld,
  type Audience,
  answersHeld,
  type ConsentTo,
  type Detail,
  type EntryId,
  itemsKnown,
  type Removed,
} from "@civicsmith/intake-inbox";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type ExpungeGround, type Row, sql } from "@civicsmith/kernel-store";
import type { ConsentEntry, Source, SourceAttribute, SourceEntry, SourceRung } from "../contract.ts";
import { knowsBy } from "./knowing.ts";
import { idOf, type SourcesState } from "./state.ts";
import { CONSENT, DETAIL, DOUBT, ENTRY, READER, REMOVED } from "./tables.ts";
import { isSet, json, jsonOrNull, textOrNull } from "./values.ts";
import { entryRow, senderHeld, View } from "./view.ts";

export const removedOf = (row: Row): Removed => ({
  ground: json<ExpungeGround>(row.ground),
  by: String(row.by_member) as Actor,
  at: String(row.at) as Instant,
});

// ---- consents ----

const AUDIENCES: readonly Audience[] = ["team", "public"];

/** One thing a source took back or consented to, among all `by` holds of them. */
export type Said = {
  readonly by: Consents;
  readonly row: Row;
  readonly gives: ConsentEntry["gives"];
  readonly what: "everything" | "name" | "pseudonym";
};

/** A source's consents and withdrawals, by which it is judged what stands. */
export class Consents {
  readonly rows: readonly Row[];
  /** Of each consent, the withdrawals it is or was in doubt against, and which a member said holds. */
  readonly #doubts = new Map<string, Map<string, "consent" | "withdrawal" | null>>();

  constructor(state: SourcesState, source: string) {
    this.rows = state.rows(sql`SELECT * FROM ${CONSENT} WHERE source = ${source} ORDER BY recorded, seq`);
    for (const { consent, withdrawal, holds } of state.rows(
      sql`SELECT d.* FROM ${DOUBT} d JOIN ${CONSENT} c ON c.consent = d.consent WHERE c.source = ${source}`,
    )) {
      const against = this.#doubts.get(String(consent)) ?? new Map();
      this.#doubts.set(String(consent), against.set(String(withdrawal), textOrNull(holds)));
    }
  }

  /** Whether a consent to a thing stands: one given, and no withdrawal of it given at that instant or later. One in
   *  doubt doesn't; and one put back opens no more than it did where it came from. */
  // canon:f5684r — A consent covers one entry for one audience
  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  stands(to: ConsentTo, since: "ever" | "here" = "ever"): boolean {
    return this.rows.some((row) => {
      if (since === "here" && row.opened !== null) return false;
      const of = json<ConsentEntry["of"]>(row.given_of);
      return (
        row.gives === "consent" && of !== "everything" && covers(of, to) && opened(row, to) && !this.#isOver(row, of)
      );
    });
  }

  /** Whether a consent has ended, by a member's word or by a withdrawal given at its instant or later, those passed over
   *  that only came to light after it was recorded. */
  isEnded(row: Row, isPassedOver: (withdrawal: Row) => boolean): boolean {
    const of = json<ConsentTo>(row.given_of);
    return this.rows.some((other) => {
      if (this.#doubts.get(String(row.consent))?.get(String(other.consent)) === "withdrawal") return true;
      return this.#ends(other, row, of) && !isPassedOver(other);
    });
  }

  /** Whether a row is a withdrawal, given at a consent's instant or later, of what that is to. */
  #ends(other: Row, consent: Row, of: ConsentTo): boolean {
    if (other.gives !== "withdrawal" || this.isAfter(consent, other)) return false;
    const taken = json<ConsentEntry["of"]>(other.given_of);
    return taken === "everything" || ends(taken, of);
  }

  /** Whether a withdrawal ends a consent, or puts it in doubt: one given at its instant or later, unless a member said
   *  that the consent holds against it; and any it is in doubt against, until one says so. */
  #isOver(row: Row, of: ConsentTo): boolean {
    const against = this.#doubts.get(String(row.consent));
    if ([...(against?.values() ?? [])].some((holds) => holds !== "consent")) return true;
    return this.rows.some((other) => this.#ends(other, row, of));
  }

  /** Whether a consent counts as given after a withdrawal: by their instants, or as a member said. */
  isAfter(consent: Row, withdrawal: Row): boolean {
    return this.isSaidToHold(consent, withdrawal) || Number(consent.given_ms) > Number(withdrawal.given_ms);
  }

  /** Whether a member said of a consent that was in doubt that it holds against a withdrawal. */
  isSaidToHold(consent: Row, withdrawal: Row): boolean {
    return this.#doubts.get(String(consent.consent))?.get(String(withdrawal.consent)) === "consent";
  }

  /** What the source took back, or consented to since, that says whether something they gave may be shown to an audience:
   *  a withdrawal of everything, of a name or of the pseudonym; and a consent, standing still, that either be shown. */
  // canon:f5684r — A consent covers one entry for one audience
  said(state: SourcesState, audience: Audience): readonly Said[] {
    return this.rows.flatMap((row): Said[] => {
      const of = json<ConsentEntry["of"]>(row.given_of);
      const gives = String(row.gives) as Said["gives"];
      const one = { by: this, row, gives };
      if (of === "everything") return [{ ...one, what: "everything" }];
      if (!("detail" in of)) return [];
      const { detail } = of;
      if (gives === "consent" && (!opened(row, { detail, audience }) || this.#isOver(row, of))) return [];
      // A withdrawal reaches any wider audience, and a consent any narrower one.
      if (of.audience !== audience && of.audience !== (gives === "consent" ? "public" : "team")) return [];
      if (detail === "pseudonym") return [{ ...one, what: "pseudonym" }];
      // One taken back whose entry is in a part still closed may have been a name.
      const kind = entryRow(state, detail.entry)?.kind ?? (gives === "withdrawal" ? "name" : null);
      return kind === "name" ? [{ ...one, what: "name" }] : [];
    });
  }

  /** What a consent opens now: the audiences it shows its detail to, or `"confirm"` for one to confirm a claim. */
  opens(row: Row): readonly string[] {
    const of = json<ConsentEntry["of"]>(row.given_of);
    if (row.gives !== "consent" || of === "everything" || this.#isOver(row, of)) return [];
    if ("confirm" in of) return opened(row, of) ? ["confirm"] : [];
    return AUDIENCES.filter((audience) => {
      const to = { detail: of.detail, audience };
      return covers(of, to) && opened(row, to);
    });
  }

  /** The audiences a consent to show a detail stands for. */
  audiences(detail: Detail): readonly Audience[] {
    return AUDIENCES.filter((audience) => this.stands({ detail, audience }));
  }
}

/** Whether a consent, or a public citation, opened a thing where it came from, one recorded here opening all it covers. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
export const opened = (row: Row, to: ConsentTo): boolean =>
  jsonOrNull<readonly string[]>(row.stood)?.includes("detail" in to ? to.audience : "confirm") ?? true;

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
export const ends = (withdrawn: ConsentTo, given: ConsentTo): boolean =>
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
      .rows(sql`SELECT * FROM ${ENTRY} WHERE source = ${source} ORDER BY at, seq`)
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
   *  consents to that. One that didn't where it was put back from does by a consent recorded here alone. */
  // canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
  #confirmed(row: Row): boolean {
    if (row.how === "hostile") return false;
    const wasNot = row.confirmed === 0;
    if (row.confirms === null) return !wasNot;
    return this.consents.stands({ confirm: String(row.confirms) as EntryId }, wasNot ? "here" : "ever");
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
    if (senderHeld(state, this.source)?.pseudonym == null) return false;
    let seen = 0;
    for (const item of itemsKnown(state.given.inbox, { source: this.source as Id<string> })) {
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
    const removed = state.row(sql`SELECT * FROM ${REMOVED} WHERE entry = ${entry} ORDER BY at, position LIMIT 1`);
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

/** The withdrawals that wait in the inbox: every one, or a source's, those sent with the same secret under another id
 *  among them. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export function waitingWithdrawals(state: SourcesState, source: string | null): readonly AnswerHeld[] {
  const waiting = answersHeld(state.answers, null);
  if (source === null || waiting.length === 0) return waiting;
  const whose = new Set<string>([source, ...(senderHeld(state, source)?.same ?? [])]);
  return waiting.filter((answer) => whose.has(answer.source));
}

// canon:6yvt2d — A source
export function sourceTold(view: View, source: string): Source {
  const history = new History(view, source);
  return {
    source: idOf<"SRC">(source),
    pseudonym: senderHeld(view.state, source)?.pseudonym ?? null,
    ...history.rung(),
    pseudonymConsented: history.consents.audiences("pseudonym"),
    history: history.entries.map((entry) => history.told(entry)),
    withdrawalWaiting: waitingWithdrawals(view.state, source).some(({ item }) => view.item({ item })),
    known: view.ctx === null ? null : (knowsBy(view.state, source).get(view.ctx.caller) ?? null),
  };
}
