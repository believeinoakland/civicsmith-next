// What members are told of the public docket: what it owes, a placing to sign again, a cited passage that may stand no more,
// where what was removed still stands, and that another owner withdrew editions. Each is worked out at each reading from what is owed, kept or told.
import type { HolderTold } from "@civicsmith/intake-capture";
import { documentFacts } from "@civicsmith/intake-capture";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { compareInstants, type Id, type Instant, parseId, sha256 } from "@civicsmith/kernel-grammar";
import {
  type Addressed,
  type AnyOp,
  declareItemKind,
  type Item,
  type ItemAct,
  type ItemKind,
  type ItemKindSpec,
  type ItemProducerSpec,
  type ItemRef,
  type ItemWords,
} from "@civicsmith/kernel-notice";
import { type CallContext, call, type ForeignCode } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { type Actor, sql } from "@civicsmith/kernel-store";
import { declineFiling, readFiling } from "@civicsmith/slice-docket";
import { numbersOf, putBackAt } from "@civicsmith/slice-public-docket";
import { CASE_KIND, type PublishedCase } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { citationNow, passageKey, passagesOf } from "./citations.ts";
import {
  beforeDeletion,
  deleteForCause,
  PACKAGE_NAME,
  placeEntry,
  placings,
  settleCaseNumbers,
  withdrawEditions,
} from "./declare.ts";
import { casesOf, entriesOf } from "./entries.ts";
import { byName, casesOwned, type Due, filingOwed, filingsDue, nameOf, newestStanding, owedBeside } from "./owed.ts";
import { type Carrying, holderOf, isCarrying } from "./removed.ts";
import { isSession, owns, type State, sees } from "./state.ts";
import { PLACED, TOLD_CITED, TOLD_HELD, TOLD_PUBLISHED, UNDER_WAY } from "./tables.ts";
import { isUnsure } from "./unsure.ts";
import { accept, must, refuse } from "./values.ts";

/** A kind's declaration but for what all of these say alike. */
type Told<C extends string> =
  ItemKindSpec<C> extends infer One ? (One extends unknown ? Omit<One, "owner" | "id" | "machineWork"> : never) : never;
const kind = <C extends string>(n: number, spec: Told<C>): ItemKind<C> =>
  must(
    declareItemKind<C>({
      owner: PACKAGE_NAME,
      id: `docket-signing-${n}`,
      machineWork: false,
      ...spec,
    } as unknown as ItemKindSpec<C>),
    `the item kind ${n}`,
  );
const act = (op: AnyOp, on: ItemRef | null): ItemAct<AnyOp> => ({ op, on });

const OWES = kind<C.DocketOwesCode>(1, {
  name: "docket_owes",
  class: "to_do",
  aboutBody: false,
  resolves: [placeEntry, settleCaseNumbers, declineFiling],
  says: [
    "numbers_to_compare",
    "response_owed",
    "response_withdrawn",
    "statement_owed",
    "edition_owed",
    "edition_unsure",
    "disclosure_owed",
    "contradiction_found",
    "contradiction_unsure",
    "late_disclosure",
    "late_unsure",
    "outcome_over",
    "outcome_undetermined",
    "outcome_removed",
    "outcome_borne_out",
    "stated_borne_out",
    "listing_chosen",
    "listing_unsure",
    "listing_unsure_more",
    "not_looked_for",
  ],
});
const STOPPED = kind<C.PlacingStoppedCode>(2, {
  name: "docket_placing_stopped",
  class: "to_do",
  aboutBody: false,
  resolves: "general_resolve",
  says: ["sign_again"],
});
// canon:mb132s — An item carries its basis, and one about a public body shows how it was derived or says it cannot
const CITED = kind<C.PublishedCitationCode>(3, {
  name: "published_citation_moved",
  class: "noticed",
  setAside: true,
  aboutBody: true,
  says: ["changed", "not_found", "undetermined", "newer_copy", "newer_copies_unknown", "by_comparison"],
});
const PUBLISHED = kind<C.StillPublishedCode>(4, {
  name: "removed_still_published",
  class: "to_do",
  aboutBody: false,
  resolves: "general_resolve",
  says: ["unlawful_still_published", "ordered_still_published", "demanded_still_published"],
});
const HELD = kind<C.StillHeldCode>(5, {
  name: "deleted_still_held",
  class: "to_do",
  aboutBody: false,
  resolves: "general_resolve",
  says: ["unlawful_still_held"],
});
// canon:8ghvb1 — Undetermined is a first-class answer
const MISSING = kind<C.EntryMissingCode>(6, {
  name: "docket_entry_missing",
  class: "to_do",
  aboutBody: false,
  resolves: "general_resolve",
  says: ["taken_back_unsure"],
});
const WITHDRAWN = kind<C.CaseWithdrawnCode>(7, {
  name: "case_withdrawn",
  class: "status",
  aboutBody: false,
  says: ["edition_withdrawn", "editions_withdrawn", "withdrawal_reason"],
});
export const DOCKET_SIGNING_ITEMS: typeof C.DOCKET_SIGNING_ITEMS = Object.freeze([
  OWES,
  STOPPED,
  CITED,
  PUBLISHED,
  HELD,
  MISSING,
  WITHDRAWN,
] as const);

// ---- an item made ----

type Parts<C extends string> = {
  readonly kind: ItemKind<C>;
  readonly key: string;
  readonly words: ItemWords<C>;
  readonly at: Instant;
  readonly addressed: Addressed;
} & Partial<Pick<Item<C>, "subject" | "basis" | "door" | "options" | "detail" | "case">>;
/** An item of a published case, whose subject's title is the newest edition's. */
function ofCase<C extends string>(of: PublishedCase, parts: Parts<C>): Item {
  const subject = { kind: "case", id: of.case };
  const item: Item<C> = {
    subject: { ...subject, title: of.title },
    instances: [],
    case: { kind: "project", id: of.project },
    summary: parts.words,
    detail: parts.words,
    basis: { rests: [subject], derivation: null },
    door: null,
    options: [],
    raised: { at: parts.at },
    deadline: null,
    ...parts,
  };
  const { words: _words, at: _at, ...own } = item as Item<C> & Partial<Parts<C>>;
  return own as unknown as Item;
}
const toOwners = (project: Id<string>): Addressed => [{ to: "owners", project }];

// ---- what the docket owes ----

type Values = ItemWords<string>["values"];
/** Something else that the docket has to say, and of an outcome that the edition states which it is, in its words; or that
 *  one is borne out again, and which entry says otherwise. */
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
function lateWords({ edition, late, entry }: Extract<C.Owed, { owes: "late" }>): ItemWords<C.DocketOwesCode> {
  const { stated, code } = late;
  const values: Values = { ...late.values, edition, late: code };
  if (stated === undefined) return { code: "late_disclosure", values };
  const { says, reads } = stated;
  const named: Values = entry === undefined ? values : { ...values, entry };
  if (says === null) return { code: "stated_borne_out", values: named };
  return { code: `outcome_${reads}`, values: { ...named, says: shortened(says) } };
}
function owedWords(owed: C.Owed, due: Due | undefined): ItemWords<C.DocketOwesCode> {
  switch (owed.owes) {
    case "numbers":
      return { code: "numbers_to_compare", values: { edition: owed.edition, entry: owed.entry } };
    case "new_edition":
      return { code: isUnsure(owed) ? "edition_unsure" : "edition_owed", values: { newer: owed.newer } };
    case "contradiction": {
      const { edition, finding, standing, otherLimited } = owed;
      const values: Values = { edition, finding, standing, seen: owed.candidate !== null, otherLimited };
      return { code: owed.mayBeDisclosed ? "contradiction_unsure" : "contradiction_found", values };
    }
    case "late": {
      const { code, values } = lateWords(owed);
      // The edition has nothing to disclose where its outcome is borne out: an entry may say so already, and no more.
      const unsure = owed.entry === undefined ? "late_unsure" : "listing_unsure_more";
      return { code: owed.mayBeDisclosed ? unsure : code, values };
    }
    case "filing": {
      const { withdrawn, bars } = owed;
      const from = due?.from ?? null;
      const values: Values = {
        kind: owed.kind,
        from,
        edition: due?.edition ?? null,
        barred: bars.length > 0,
        withdrawn,
      };
      if (withdrawn !== null) return { code: "response_withdrawn", values };
      if (due?.owed !== true) return { code: "listing_chosen", values };
      if (owed.kind === "response") return { code: "response_owed", values };
      return { code: owed.kind === "statement" ? "statement_owed" : "disclosure_owed", values };
    }
  }
}
/** The To-dos of what a case's docket owes, of what a member chose for it, and of what could not be looked for. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
async function owedItems(state: State, ctx: CallContext, of: PublishedCase): Promise<readonly Item[]> {
  const beside = await owedBeside(state, ctx, of.case);
  const due = await filingsDue(state, ctx, of.case);
  const base = { kind: OWES, addressed: toOwners(of.project) };
  const items = beside.owed.map((owed): Item => {
    const door = act(owed.owes === "numbers" ? settleCaseNumbers : placeEntry, { kind: "case", id: of.case });
    const words = owedWords(owed, undefined);
    // Where the docket may say it already, that comes first, and then which outcome it is.
    const detail = owed.owes === "late" && owed.late.stated !== undefined ? lateWords(owed) : words;
    return ofCase(of, { ...base, key: `${of.case}:${nameOf(owed)}`, words, detail, at: owed.since, door: [door] });
  });
  for (const one of due) {
    const owed = filingOwed(of.case, one);
    const on = { kind: "filing", id: one.filing };
    const [placing, declining] = [act(placeEntry, on), act(declineFiling, on)];
    // canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
    const isWithdrawn = one.withdrawn !== null;
    const door = isWithdrawn && !one.owed ? declining : placing;
    const words = owedWords(owed, one);
    // First that it may be listed, since what is signed twice stands twice in public.
    const values = { ...words.values, entries: one.mayBeListedAs.join(", ") };
    const unsure = { code: one.notAllNamed ? "listing_unsure_more" : "listing_unsure", values } as const;
    items.push(
      ofCase(of, {
        ...base,
        key: `${of.case}:${nameOf(owed)}`,
        words: isUnsure(one) ? unsure : words,
        detail: words,
        at: one.since,
        door: [door],
        options: isWithdrawn ? [] : [declining],
        basis: { rests: [on, { kind: "case", id: of.case }], derivation: null },
      }),
    );
  }
  // Of one thing that can't be told to this owner among the rest, as an outcome whose ground they may not see, `docketOwes`
  // alone says so, since no act of theirs would ever end a To-do on it. Where none of the rest is told either, something
  // known may be owed that no other To-do names, as a calculation that differs beside an acceptance that ended.
  const contradictions = beside.untold.has("contradictions");
  const others = beside.untold.has("other_disclosures") && state.lateDisclosures !== null;
  if (contradictions || beside.isUnread) {
    const words = { code: "not_looked_for", values: { edition: of.newest, contradictions, others } } as const;
    const door = act(placeEntry, { kind: "case", id: of.case });
    items.push(ofCase(of, { ...base, key: `${of.case}:not-looked`, words, at: of.publishedAt, door: [door] }));
  }
  // While the numbers are to be compared, that To-do comes first. Its key says what was found, so that one put away is
  // raised again once more is, or another copy is put back.
  const putBack = putBackAt(state.given.publicDocket);
  const stand = numbersOf(state.given.publicDocket, of.case);
  if (putBack !== null && stand.numbers === "later_lost" && beside.untold.has("taken_back"))
    items.push(
      ofCase(of, {
        kind: MISSING,
        key: `${of.case}:${putBack}:${stand.entry}`,
        words: { code: "taken_back_unsure", values: {} },
        at: putBack,
        addressed: base.addressed,
        options: [act(placeEntry, { kind: "case", id: of.case })],
      }),
    );
  return items;
}

// ---- a placing that stopped ----

/** The act that places what a placing was of. */
const placedBy = (place: C.EntryAsked["place"]): AnyOp =>
  place === "withdrawal" ? withdrawEditions : place === "deletion" ? deleteForCause : placeEntry;
/** The To-dos to sign again on one case, for whoever signed and the owners. */
async function stoppedItems(state: State, ctx: CallContext, of: PublishedCase): Promise<readonly Item[]> {
  const isOwner = owns(state, ctx.caller, of.project);
  const rows = state.rows(
    sql`SELECT placing, entry, place, filing, why, by_actor, ended_at FROM ${UNDER_WAY} WHERE case_id = ${of.case} AND state = 'stopped' AND signed_again IS NULL ORDER BY n`,
  );
  const mine = rows.filter((row) => isOwner || row.by_actor === ctx.caller);
  if (mine.length === 0) return [];
  const isSeen = sees(ctx, of.project);
  const items: Item[] = [];
  for (const row of mine) {
    const filing = row.filing === null ? null : String(row.filing);
    if (filing !== null) {
      const read = await call(state.given.ops, ctx, readFiling, { filing });
      if (!read.ok) continue;
      // A response its sender withdrew is never listed, whatever became of its filing since.
      if (read.value.withdrawn !== null && row.place !== "response_withdrawn") continue;
    }
    const by = { to: "member", member: String(row.by_actor) as Actor } as const;
    const values = { entry: Number(row.entry), place: String(row.place), why: String(row.why) };
    const on = filing === null ? { kind: "case", id: of.case } : { kind: "filing", id: filing };
    items.push(
      ofCase(of, {
        kind: STOPPED,
        key: String(row.placing),
        words: { code: "sign_again", values },
        at: String(row.ended_at) as Instant,
        case: isSeen ? { kind: "project", id: of.project } : null,
        addressed: isSeen ? [by, { to: "owners", project: of.project }] : [by],
        options: [act(placedBy(row.place as C.EntryAsked["place"]), on)],
      }),
    );
  }
  return items;
}

// ---- a cited passage ----

/** The items on the passages a case quotes that its owners were told of, each as it stands now for this reader. */
// canon:kmjrr7 — For a published case, only its owners are told, once, and the case is never altered
async function citedItems(state: State, ctx: CallContext, of: PublishedCase): Promise<readonly Item[]> {
  const ref = newestStanding(state, of.case);
  if (ref === null) return [];
  const passages = new Map(passagesOf(state, ref).map((one) => [passageKey(one), one]));
  const items: Item[] = [];
  for (const row of state.rows(
    sql`SELECT passage, newer, at FROM ${TOLD_CITED} WHERE case_id = ${of.case} AND edition = ${ref.edition} ORDER BY at, passage, newer`,
  )) {
    const passage = passages.get(String(row.passage));
    if (passage === undefined) continue;
    const newer = row.newer === "" ? null : (String(row.newer) as NonNullable<C.CitationMoved["newer"]>);
    const now = await citationNow(state, ctx, ref, passage, newer);
    if (now === null) continue;
    const { grade } = now.survives;
    const code = grade === "undetermined" ? "undetermined" : grade === "not_found" ? "not_found" : "changed";
    const values: Values = {
      edition: ref.edition,
      quoted: shortened(now.quoted),
      why: "why" in now.survives ? now.survives.why : null,
    };
    const documents = [now.document, ...(newer === null ? [] : [newer])]
      .filter((id) => heldAndVisible(state.given.record, ctx, id).ok)
      .map((id) => ({ kind: "document", id }));
    const derivation = (): Item<C.PublishedCitationCode>["basis"]["derivation"] => {
      if (newer === null) return { shown: false, why: "newer_copies_unknown" };
      if (!isCompared(now.survives)) return { shown: false, why: "undetermined" };
      return { shown: true, how: { code: "by_comparison", values } };
    };
    items.push(
      ofCase(of, {
        kind: CITED,
        key: sha256(`${of.case} ${String(row.passage)} ${newer ?? ""}`),
        words: { code, values },
        detail: { code: newer === null ? "newer_copies_unknown" : "newer_copy", values },
        basis: {
          rests: [{ kind: "case", id: of.case }, ...documents],
          derivation: derivation(),
        },
        at: String(row.at) as Instant,
        addressed: toOwners(of.project),
      }),
    );
  }
  return items;
}
/** The most of a passage's words, or of a reason's, an item quotes. */
const QUOTED_MOST = 200;
function shortened(words: string): string {
  const all = [...words];
  return all.length > QUOTED_MOST ? `${all.slice(0, QUOTED_MOST).join("")}…` : words;
}
/** Whether how a passage stands was told by comparing two texts: where it can't be told, only for these reasons were
 *  there two to compare. */
// canon:cs5gc8 — An undetermined answer names its cause, and keeps facts about the document apart from facts about the record
const isCompared = (survives: C.CitationMoved["survives"]): boolean =>
  survives.grade !== "undetermined" || COMPARED.includes(survives.why);
const COMPARED: readonly string[] = ["there_read_in_part", "typed", "words_wider"];

// ---- what was removed and still stands ----

const STILL: Readonly<Record<string, C.StillPublishedCode>> = {
  unlawful_to_hold: "unlawful_still_published",
  court_order: "ordered_still_published",
  lawful_demand: "demanded_still_published",
};
/** The To-dos on a case's places that still carry what was removed elsewhere. */
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
async function publishedItems(state: State, _ctx: CallContext, of: PublishedCase): Promise<readonly Item[]> {
  return state
    .rows(
      sql`SELECT removal, is_entry, number, place, ground, at FROM ${TOLD_PUBLISHED} WHERE case_id = ${of.case} ORDER BY at`,
    )
    .flatMap((row): readonly Item[] => {
      const place: Carrying = {
        case: of.case,
        isEntry: row.is_entry === 1,
        number: Number(row.number),
        path: String(row.place),
      };
      const code = STILL[String(row.ground)];
      if (code === undefined || !isCarrying(state, place)) return [];
      const at = String(row.at) as Instant;
      const where = place.isEntry ? { entry: place.number } : { edition: place.number, path: place.path };
      // Its key says nothing of which removal it is, since that may name another case.
      const key = sha256(JSON.stringify([row.removal, of.case, row.is_entry, row.number, row.place]));
      const on = { kind: "case", id: of.case };
      const options = code === "unlawful_still_published" ? [act(beforeDeletion, on)] : [];
      const words = { code, values: { edition: null, entry: null, path: null, ...where, on: state.dayOf(at) } };
      return [ofCase(of, { kind: PUBLISHED, key, words, at, addressed: toOwners(of.project), options })];
    });
}

/** Whom a caller is told is to act on a document, `null` where they see none of those it is with. */
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
function addressedTo(ctx: CallContext, tell: HolderTold): Addressed | null {
  if (tell === "administrators") return [{ to: "administrators" }];
  if ("member" in tell) return [{ to: "member", member: tell.member }];
  const [first, ...more] = tell.ownersOf
    .filter((project) => sees(ctx, project))
    .map((project) => ({ to: "owners", project }) as const);
  return first === undefined ? null : [first, ...more];
}
/** The To-dos on documents of the record that still hold what was deleted from a case. */
function heldItems(state: State, ctx: CallContext, of: string): readonly Item[] {
  return state
    .rows(sql`SELECT entry, document, at FROM ${TOLD_HELD} WHERE case_id = ${of} ORDER BY entry, document`)
    .flatMap((row): readonly Item[] => {
      const document = String(row.document) as Id<string>;
      const [holder] = holderOf(state, document);
      if (holder === undefined || !heldAndVisible(state.given.record, ctx, document).ok) return [];
      const addressed = addressedTo(ctx, holder.tell);
      if (addressed === null) return [];
      const [facts] = documentFacts(state.given.capturing, [document]);
      const at = String(row.at) as Instant;
      const words = { code: "unlawful_still_held", values: { on: state.dayOf(at) } } as const;
      const ref = { kind: "document", id: document };
      const item: Item<C.StillHeldCode> = {
        kind: HELD,
        key: sha256(JSON.stringify([of, row.entry, document])),
        subject: { ...ref, title: facts?.name || null },
        instances: [],
        case: null,
        summary: words,
        detail: words,
        basis: { rests: [ref], derivation: null },
        door: null,
        options: [act(expungeDocument, ref)],
        raised: { at },
        deadline: null,
        addressed,
      };
      return [item as unknown as Item];
    });
}

// ---- a withdrawal ----

/** The news, to every owner but the one who signed, of each withdrawal since the newest edition was published. The entry is
 *  public; who signed it is kept here alone. */
// canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
async function withdrawnItems(state: State, ctx: CallContext, of: PublishedCase): Promise<readonly Item[]> {
  const signed = new Map(
    state
      .rows(sql`SELECT entry, by_actor FROM ${PLACED} WHERE case_id = ${of.case} AND place = 'withdrawal'`)
      .map((row) => [Number(row.entry), String(row.by_actor)]),
  );
  const items: Item[] = [];
  for (const { entry, says, publishedAt } of signed.size === 0 ? [] : entriesOf(state, of.case)) {
    const by = signed.get(entry);
    const { edition, body } = says.entry;
    if (by === undefined || by === ctx.caller || body.kind !== "withdrawal") continue;
    if (compareInstants(publishedAt, of.publishedAt) < 0) continue;
    const on = { kind: "case", id: of.case };
    const which = typeof edition === "number" ? edition : edition.through;
    const values = { by, edition: which, entry, reason: shortened(body.reason) };
    items.push(
      ofCase(of, {
        kind: WITHDRAWN,
        key: `${of.case}:${entry}`,
        words: { code: typeof edition === "number" ? "edition_withdrawn" : "editions_withdrawn", values },
        detail: { code: "withdrawal_reason", values },
        at: publishedAt,
        addressed: toOwners(of.project),
        options: [act(placings, on)],
      }),
    );
  }
  return items;
}

// ---- the producer ----

/** The cases on which this caller signed something that stopped and whose project they don't own. */
function casesSigned(state: State, ctx: CallContext): readonly PublishedCase[] {
  const rows = state.rows(
    sql`SELECT DISTINCT case_id, project FROM ${UNDER_WAY} WHERE state = 'stopped' AND signed_again IS NULL AND by_actor = ${ctx.caller}`,
  );
  return rows.flatMap((row) => {
    const project = String(row.project) as Id<string>;
    return owns(state, ctx.caller, project)
      ? []
      : [...casesOf(state, project)].filter((one) => one.case === row.case_id);
  });
}
type Unit = { readonly name: string; readonly items: () => Promise<readonly Item[]> };
/** What may have items for a caller, in the order they are read: each kind, and in it each case. */
function unitsOf(state: State, ctx: CallContext): readonly Unit[] {
  const owned = casesOwned(state, ctx);
  const signed = [...owned, ...casesSigned(state, ctx)].sort(byName((one) => one.case));
  const each = (n: number, cases: readonly PublishedCase[], read: typeof owedItems): readonly Unit[] =>
    cases.map((of) => ({ name: `${n}~${of.case}`, items: () => read(state, ctx, of) }));
  const deleted = state.rows(sql`SELECT DISTINCT case_id FROM ${TOLD_HELD} ORDER BY case_id`);
  return [
    ...each(1, owned, owedItems),
    ...each(2, signed, stoppedItems),
    ...each(3, owned, citedItems),
    ...each(4, owned, publishedItems),
    // Which case it was isn't told, so a position names it by its digest alone.
    ...deleted
      .map((row) => String(row.case_id))
      .map((of) => ({ name: `5~${sha256(of)}`, items: async () => heldItems(state, ctx, of) }))
      .sort(byName((one) => one.name)),
    ...each(6, owned, withdrawnItems),
  ];
}
/** The unit and the item a position names, `null` for a text that is none. */
function readPlace(after: string | null): { readonly unit: string; readonly key: string } | null {
  if (after === null) return { unit: "", key: "" };
  const [n = "", of = "", key = "", ...more] = after.split("~");
  const isCase = parseId(CASE_KIND, of).ok || (n === "5" && /^[0-9a-f]{64}$/.test(of));
  return more.length === 0 && /^[1-6]$/.test(n) && isCase && key !== "" ? { unit: `${n}~${of}`, key } : null;
}

export const itemProducer = (state: State): ItemProducerSpec => ({
  name: "docket_signing",
  raises: DOCKET_SIGNING_ITEMS as unknown as ItemProducerSpec["raises"],
  read: async (ctx, after, limit) => {
    const from = readPlace(after);
    if (from === null) return refuse("position_malformed" as ForeignCode);
    if (!isSession(ctx)) return accept({ items: [], next: null });
    const items: Item[] = [];
    let place = "";
    for (const { name, items: read } of unitsOf(state, ctx)) {
      if (name < from.unit) continue;
      for (const item of [...(await read())].sort(byName((one) => one.key))) {
        if (name === from.unit && item.key <= from.key) continue;
        if (items.length === limit) return accept({ items, next: place });
        items.push(item);
        place = `${name}~${item.key}`;
      }
    }
    return accept({ items, next: null });
  },
});
