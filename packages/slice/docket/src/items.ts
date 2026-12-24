// What members are told. An item is derived at each reading, under the caller's own sight.
import { expungeDocument, type HolderTold, heldDocuments } from "@civicsmith/intake-capture";
import { discardItems } from "@civicsmith/intake-sources";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import {
  declareItemKind,
  type Item,
  type ItemProducerSpec,
  type ItemRef,
  type ItemWords,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { citationsTold } from "./citations.ts";
import {
  beforeDeletion,
  declineFiling,
  deleteForCause,
  enterCourtOrder,
  fileToDocket,
  PACKAGE_NAME,
  placeEntry,
  setClaimAside,
  withdrawEditions,
} from "./declare.ts";
import { submissionsWaiting } from "./door.ts";
import { filingHeld, filingSeen, isSettled, isWithdrawn, standsOf } from "./filing.ts";
import { type Due, duePaged } from "./owed.ts";
import { type CaseHeld, caseOf, shownFacts } from "./record.ts";
import { isSession, orderAfter, owns, positionAt, type State } from "./state.ts";
import { type StillOpen, stillOpen } from "./still.ts";
import { PLACED, UNDER_WAY } from "./tables.ts";
import { accept, digestOf, isObject, must, refuse } from "./values.ts";

// An id is never given to another kind: what members did with items is kept under it.
const base = { owner: PACKAGE_NAME, aboutBody: false, machineWork: false } as const;
const SUBMISSION_WAITS = must(
  declareItemKind<C.SubmissionWaitsCode>({
    ...base,
    name: "docket_submission_waits",
    id: "docket-1",
    says: ["claimed_response_waits", "submission_waits"],
    class: "to_do",
    resolves: [fileToDocket, setClaimAside, discardItems],
  }),
  "the kind of item for what was sent",
);
const DOCKET_OWES = must(
  declareItemKind<C.DocketOwesCode>({
    ...base,
    name: "docket_owes",
    id: "docket-2",
    says: [
      "response_owed",
      "response_withdrawn",
      "statement_owed",
      "edition_owed",
      "disclosure_owed",
      "order_to_enter",
      "contradiction_found",
      "late_disclosure",
      "listing_chosen",
      "not_looked_for",
    ],
    class: "to_do",
    resolves: [placeEntry, enterCourtOrder, declineFiling],
  }),
  "the kind of item for what is owed",
);
const PLACING_STOPPED = must(
  declareItemKind<C.PlacingStoppedCode>({
    ...base,
    name: "docket_placing_stopped",
    id: "docket-3",
    says: ["sign_again"],
    class: "to_do",
    resolves: "general_resolve",
  }),
  "the kind of item for a placing that stopped",
);
const PUBLISHED_CITATION = must(
  declareItemKind<C.PublishedCitationCode>({
    ...base,
    name: "docket_cited_passage",
    id: "docket-4",
    aboutBody: true,
    says: ["changed", "not_found", "undetermined", "newer_copy", "newer_copies_unknown", "by_comparison"],
    class: "noticed",
    setAside: true,
  }),
  "the kind of item for a cited passage",
);
const STILL_PUBLISHED = must(
  declareItemKind<C.StillPublishedCode>({
    ...base,
    name: "docket_still_published",
    id: "docket-5",
    says: ["unlawful_still_published", "ordered_still_published", "demanded_still_published"],
    class: "to_do",
    resolves: "general_resolve",
  }),
  "the kind of item for what is still published",
);
const STILL_HELD = must(
  declareItemKind<C.StillHeldCode>({
    ...base,
    name: "docket_still_held",
    id: "docket-6",
    says: ["unlawful_still_held", "ordered_still_held"],
    class: "to_do",
    resolves: "general_resolve",
  }),
  "the kind of item for what is still held",
);
export const DOCKET_ITEMS: typeof C.DOCKET_ITEMS = Object.freeze([
  SUBMISSION_WAITS,
  DOCKET_OWES,
  PLACING_STOPPED,
  PUBLISHED_CITATION,
  STILL_PUBLISHED,
  STILL_HELD,
] as const);

type Paged = Outcome<{ readonly items: readonly Item[]; readonly next: string | null }, C.PositionMalformed>;
/** The items of one kind that the call, a member's session, may be told of, from after a position. */
type Part = (state: State, ctx: CallContext, after: string | null, limit: number) => Promise<Paged>;
type Numbered = readonly [n: number, item: Item];

/** A part whose items each have a number of their own, given in its order from after the one named. */
const numbered =
  (
    list: string,
    read: (state: State, ctx: CallContext, from: number) => AsyncIterable<Numbered> | Iterable<Numbered>,
  ): Part =>
  async (state, ctx, after, limit) => {
    const from = orderAfter(state, `items\n${list}`, after, -1);
    if (!from.ok) return from;
    const found: Numbered[] = [];
    for await (const one of read(state, ctx, from.value)) {
      if (found.length === limit) {
        const [last] = found.at(-1) as Numbered;
        return accept({ items: found.map(([, item]) => item), next: positionAt(state, `items\n${list}`, last) });
      }
      found.push(one);
    }
    return accept({ items: found.map(([, item]) => item), next: null });
  };
/** Things known by an id alone, in an order that tells nothing of them. */
const byId = <T>(all: readonly T[], idOf: (one: T) => string, from: number) =>
  all
    .map((one) => [Number.parseInt(digestOf(idOf(one)).slice(0, 12), 16), one] as const)
    .filter(([n]) => n > from)
    .sort(([a], [b]) => a - b);

/** A published case as an item names it: its title as it is shown now. */
function subjectOf(state: State, of: CaseHeld): Item["subject"] {
  const facts = shownFacts(state, { case: of.case, edition: of.newest.edition });
  return { kind: "case", id: of.case, title: isObject(facts) ? titled(facts.title) : null };
}
const heldCase = (state: State, id: string): CaseHeld => {
  const of = caseOf(state, id);
  if (of === null) throw new TypeError(`docket: ${id} is not published`);
  return of;
};
const toOwners = (project: Id<string>) => ({
  case: { kind: "project", id: project } as const,
  addressed: [{ to: "owners", project }] as const,
});
/** Whom an item about a document of the record goes to, naming only the projects the call sees; `null` where none is left
 *  to name. The reader of items withholds the whole page for one that names another. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
function toHolder({ sight }: CallContext, tell: HolderTold): Item["addressed"] | null {
  if (tell === "administrators") return [{ to: "administrators" }];
  if ("member" in tell) return [{ to: "member", member: tell.member }];
  const [first, ...others] = tell.ownersOf
    .filter((project) => sight.projects === "all" || sight.projects.includes(project))
    .map((project) => ({ to: "owners", project }) as const);
  return first === undefined ? null : [first, ...others];
}
/** A title as an item states one: never blank. */
const titled = (title: unknown): string | null => (typeof title === "string" && title.trim() !== "" ? title : null);
const PLAIN = { instances: [], door: null, options: [], deadline: null } as const;

// ---- what was sent, and what is owed ----

// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
const submissions = numbered("sent", async function* (state, ctx, from) {
  const waiting = (await submissionsWaiting(state, ctx)).filter((one) => {
    const of = caseOf(state, one.case);
    return of !== null && owns(state, ctx.caller, of.project);
  });
  for (const [n, one] of byId(waiting, ({ item }) => item, from)) {
    const of = heldCase(state, one.case);
    const on = { kind: "inbox_item", id: one.item };
    const isClaimed = one.as !== "other";
    const says = {
      code: isClaimed ? "claimed_response_waits" : "submission_waits",
      values: { from: one.name, as: one.as, case: subjectOf(state, of).title, edition: one.edition },
    } as const;
    yield [
      n,
      {
        ...PLAIN,
        ...toOwners(of.project),
        kind: SUBMISSION_WAITS,
        key: one.item,
        subject: { ...on, title: null },
        summary: says,
        detail: says,
        basis: { rests: [on, { kind: "case", id: of.case }], derivation: null },
        // Nobody discards a claimed response: an owner files it as another's, or sets the claim aside.
        door: [
          { op: fileToDocket, on },
          { op: isClaimed ? setClaimAside : discardItems, on },
        ],
        raised: { at: one.received },
      },
    ];
  }
});

const OWED_FILING = {
  response: "response_owed",
  statement: "statement_owed",
  disclosure: "disclosure_owed",
  court_order: "order_to_enter",
  reaction: "listing_chosen",
  outcome: "listing_chosen",
} as const satisfies Record<C.FilingKind, C.DocketOwesCode>;
/** What is due, as its item says it: its key, its code with the values, and what it rests on beside the case. */
function saidOf(
  state: State,
  ctx: CallContext,
  one: Due,
): readonly [string, C.DocketOwesCode, ItemWords<string>["values"], readonly ItemRef[]] {
  switch (one.owes) {
    case "filing":
    case "listing": {
      const filing = filingHeld(state, one.filing);
      const from = filing?.states != null && "from" in filing.states ? filing.states.from.name : null;
      const values = { from, edition: filing?.kept.edition ?? null, kind: one.kind };
      const its = one.owes === "filing" ? OWED_FILING[one.kind] : "listing_chosen";
      const code = filing !== null && isWithdrawn(state, ctx, filing) ? "response_withdrawn" : its;
      return [one.filing, code, values, [{ kind: "filing", id: one.filing }]];
    }
    case "new_edition":
      return [`${one.case} edition ${one.newer}`, "edition_owed", { edition: one.newer }, []];
    case "contradiction": {
      const { edition, finding, candidate, standing, otherLimited } = one;
      const key = `${one.case} ${edition} ${finding} ${candidate ?? "unseen"}`;
      const values = { edition, standing, otherLimited };
      return [key, "contradiction_found", values, [{ kind: "question", id: finding }]];
    }
    case "late": {
      const { edition, late } = one;
      const values = { ...late.values, edition, what: String(late.code) };
      return [digestOf([one.case, edition, late.key]), "late_disclosure", values, []];
    }
    case "untold": {
      const { edition, untold } = one;
      const [contradictions, other_disclosures] = [untold.has("contradictions"), untold.has("other_disclosures")];
      const values = { edition, contradictions, other_disclosures };
      return [`${one.case} not_looked_for`, "not_looked_for", values, []];
    }
  }
}
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:8ghvb1 — Undetermined is a first-class answer
const due: Part = async (state, ctx, after, limit) => {
  const page = await duePaged(state, ctx, { case: null, after, limit }, () => true);
  if (!page.ok) return page;
  const items = page.value.items.map((one): Item => {
    const of = heldCase(state, one.case);
    const [key, code, values, rests] = saidOf(state, ctx, one);
    const filing = one.owes === "filing" || one.owes === "listing" ? { kind: "filing", id: one.filing } : null;
    const places = { op: code === "order_to_enter" ? enterCourtOrder : placeEntry, on: filing };
    const declines = { op: declineFiling, on: filing };
    return {
      ...PLAIN,
      ...toOwners(of.project),
      kind: DOCKET_OWES,
      key,
      subject: subjectOf(state, of),
      summary: { code, values },
      detail: { code, values },
      basis: { rests: [{ kind: "case", id: of.case }, ...rests], derivation: null },
      door: filing === null ? [places] : code === "response_withdrawn" ? [declines] : [places, declines],
      raised: { at: one.since },
    };
  });
  return accept({ items, next: page.value.next });
};

const ENDS: readonly string[] = ["placed", "received", "declined", "taken_back"];
/** A placing that stopped, until the same is on its way or in public, or its filing was ended otherwise. */
const stopped = numbered("stopped", function* (state, ctx, from) {
  const rows = state.rows(sql`SELECT * FROM ${UNDER_WAY} WHERE stopped IS NOT NULL AND n > ${from} ORDER BY n`);
  for (const row of rows) {
    const of = heldCase(state, String(row.case_id));
    const signer = row.signer as Actor;
    const isOwner = owns(state, ctx.caller, of.project);
    if (!isOwner && ctx.caller !== signer) continue;
    if (row.filing !== null) {
      const filing = filingSeen(state, ctx, String(row.filing));
      // One its sender withdrew since is to be closed, never signed again.
      if (filing === null || isSettled(standsOf(state, filing)) || isWithdrawn(state, ctx, filing)) continue;
      // What was placed, declined or taken back since is no less so for having been undone after.
      if (filing.acts.some(({ did, at }) => ENDS.includes(did) && at > String(row.stopped_at ?? row.at))) continue;
    }
    // The same signed again since is known by the digest of what was asked.
    const asked = String(row.asked_sha256);
    const since = [
      sql`SELECT 1 FROM ${UNDER_WAY} WHERE case_id = ${of.case} AND asked_sha256 = ${asked} AND n > ${Number(row.n)}`,
      sql`SELECT 1 FROM ${PLACED} WHERE case_id = ${of.case} AND asked_sha256 = ${asked} AND signed_at > ${String(row.at)}`,
    ];
    if (since.some((one) => state.rows(one).length > 0)) continue;
    const says = {
      code: "sign_again",
      values: { place: String(row.place), entry: Number(row.entry), why: String(row.stopped) },
    } as const;
    const again =
      row.place === "withdrawal"
        ? withdrawEditions
        : row.place === "court_order"
          ? enterCourtOrder
          : row.place === "deletion"
            ? deleteForCause
            : placeEntry;
    yield [
      Number(row.n),
      {
        ...PLAIN,
        kind: PLACING_STOPPED,
        key: String(row.placing),
        subject: subjectOf(state, of),
        // The project is named to its owners alone, here and in whom it is addressed to.
        case: isOwner ? { kind: "project", id: of.project } : null,
        summary: says,
        detail: says,
        basis: { rests: [{ kind: "case", id: of.case }], derivation: null },
        options: isOwner ? [{ op: again, on: null }] : [],
        raised: { at: (row.stopped_at ?? row.at) as Instant },
        addressed: isOwner
          ? [
              { to: "member", member: signer },
              { to: "owners", project: of.project },
            ]
          : [{ to: "member", member: signer }],
      },
    ];
  }
});

// ---- what changed since ----

const NOT_COMPARED: readonly C.CitedUntold[] = ["history_unread", "not_held", "not_in_use", "words_not_kept"];

// canon:kmjrr7 — For a published case, only its owners are told, once, and the case is never altered
// canon:mb132s — An item carries its basis, and one about a public body shows how it was derived or says it cannot
const citations = numbered("cited", async function* (state, ctx, from) {
  for await (const one of citationsTold(state, ctx, from)) {
    const values = { quoted: one.quoted, edition: one.edition };
    const { grade } = one.survives;
    const why = "why" in one.survives ? one.survives.why : null;
    yield [
      one.n,
      {
        ...PLAIN,
        ...toOwners(one.project),
        kind: PUBLISHED_CITATION,
        // Without the edition, so that a later one that quotes the same is no second notice.
        key: digestOf([one.case, one.address, one.newer ?? ""]),
        subject: subjectOf(state, heldCase(state, one.case)),
        summary: {
          code: grade === "C" ? "changed" : grade === "not_found" ? "not_found" : "undetermined",
          values: { ...values, why },
        },
        detail: { code: one.newer === null ? "newer_copies_unknown" : "newer_copy", values },
        basis: {
          rests: [
            { kind: "document", id: one.document },
            ...(one.newer === null ? [] : [{ kind: "document", id: one.newer }]),
          ],
          derivation:
            why !== null && (NOT_COMPARED as readonly string[]).includes(why)
              ? { shown: false, why: "undetermined" }
              : { shown: true, how: { code: "by_comparison", values: {} } },
        },
        raised: { at: one.at },
      },
    ];
  }
});

const STILL_THERE = {
  unlawful_to_hold: "unlawful_still_published",
  court_order: "ordered_still_published",
  lawful_demand: "demanded_still_published",
} as const satisfies Record<StillOpen["ground"], C.StillPublishedCode>;
/** The ground and the day, and nothing else of what was removed. */
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
const published = numbered("still published", function* (state, ctx, from) {
  for (const [n, one] of byId(stillOpen(state, ctx), ({ id }) => id, from)) {
    if (one.about !== "published" || !owns(state, ctx.caller, one.project)) continue;
    const [what, number] = "edition" in one.of ? ["edition", one.of.edition] : ["entry", one.of.entry];
    const says = { code: STILL_THERE[one.ground], values: { day: one.day, [what]: number } };
    yield [
      n,
      {
        ...PLAIN,
        ...toOwners(one.project),
        kind: STILL_PUBLISHED,
        key: one.id,
        subject: subjectOf(state, heldCase(state, one.case)),
        summary: says,
        detail: says,
        basis: { rests: [{ kind: what, id: `${one.case}#${what}-${number}` }], derivation: null },
        // A lawful demand is no ground to delete what is published.
        options: one.ground === "lawful_demand" ? [] : [{ op: beforeDeletion, on: null }],
        raised: { at: one.at },
      },
    ];
  }
});
const held = numbered("still held", function* (state, ctx, from) {
  for (const [n, one] of byId(stillOpen(state, ctx), ({ id }) => id, from)) {
    if (one.about !== "document" || one.ground === "lawful_demand") continue;
    const document = heldDocuments(state.given.capturing, ctx, [one.document])[0] ?? null;
    if (document === null) continue;
    const addressed = toHolder(ctx, one.tell);
    if (addressed === null) continue;
    const says = {
      code: one.ground === "court_order" ? "ordered_still_held" : "unlawful_still_held",
      values: { day: one.day },
    } as const;
    const on = { kind: "document", id: one.document };
    yield [
      n,
      {
        ...PLAIN,
        kind: STILL_HELD,
        key: one.id,
        subject: { ...on, title: titled(document.name) },
        case: null,
        summary: says,
        detail: says,
        basis: { rests: [on], derivation: null },
        options: [{ op: expungeDocument, on }],
        raised: { at: one.at },
        addressed,
      },
    ];
  }
});

const PARTS: readonly Part[] = [submissions, due, stopped, citations, published, held];

/** One producer for all six kinds, one kind after another: a position is the kind's place, and one within it. */
export const producer = (state: State): ItemProducerSpec => ({
  name: "docket",
  raises: DOCKET_ITEMS,
  async read(ctx, after, limit) {
    const items: Item[] = [];
    if (!isSession(ctx)) return accept({ items, next: null });
    const [, place = "", within = ""] = (after ?? "0").match(/^([0-5])([0-9a-f]*)$/) ?? [];
    if (place === "") return refuse("position_malformed" as ForeignCode);
    let inside: string | null = within === "" ? null : within;
    for (let i = Number(place); i < PARTS.length; i++) {
      if (items.length >= limit) return accept({ items, next: `${i}` });
      const page = await (PARTS[i] as Part)(state, ctx, inside, limit - items.length);
      if (!page.ok) return refuse(page.code as string as ForeignCode);
      items.push(...page.value.items);
      if (page.value.next !== null) return accept({ items, next: `${i}${page.value.next}` });
      inside = null;
    }
    return accept({ items, next: null });
  },
});
