// What members are told: that something sent waits; what the public docket owes; that a placing stopped; that a cited
// passage changed; and that something published, or a document of the record, still holds what was removed elsewhere.

import { type HolderTold, holdersOf } from "@civicsmith/intake-capture";
import { discardItems, type InboxItem, inbox } from "@civicsmith/intake-inbox";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import {
  type Addressed,
  type AnyOp,
  declareItemKind,
  type Item,
  type ItemAct,
  type ItemKind,
  type ItemProducerSpec,
  type ItemRef,
  type ItemSubject,
} from "@civicsmith/kernel-notice";
import { type CallContext, call, type ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import { affectedBy } from "@civicsmith/slice-content";
import { placesCarrying } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { type Case, caseOf, casesOwned, editionOf } from "./cases.ts";
import { quotedBy, standsIn } from "./cited.ts";
import * as D from "./declare.ts";
import { copyCarried } from "./deleting.ts";
import { heldNow } from "./documents.ts";
import { type Filing, filingRead, isPlaceable, seesFiling, seesPlacing, standsOf } from "./filing.ts";
import { aboutRead, CLAIMED, UNCLAIMED } from "./inbox.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { type OwedOne, owedOn, pageByKey } from "./owed.ts";
import { type DocketState, isSession, owns, seesProject } from "./state.ts";
import { type Ground, type StillHeld, stillHeld } from "./still.ts";
import { CITED_TOLD, FILING, UNDER_WAY } from "./tables.ts";

const base = (n: number, name: string) =>
  ({ owner: PACKAGE_NAME, name, id: `docket-${n}`, aboutBody: false, machineWork: false }) as const;

// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
const WAITS: ItemKind<C.SubmissionWaitsCode> = must(
  declareItemKind<C.SubmissionWaitsCode>({
    ...base(1, "docket_submission_waits"),
    says: ["claimed_response_waits", "submission_waits"],
    class: "to_do",
    resolves: [D.fileToDocket, D.setClaimAside, discardItems],
  }),
  "the kind of item for what somebody sent",
);
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
const OWES: ItemKind<C.DocketOwesCode> = must(
  declareItemKind<C.DocketOwesCode>({
    ...base(2, "docket_owes"),
    says: [
      ...(["response_owed", "statement_owed", "edition_owed", "disclosure_owed"] as const),
      ...(["order_to_enter", "contradiction_found", "late_disclosure", "listing_chosen"] as const),
    ],
    class: "to_do",
    resolves: [D.placeEntry, D.enterCourtOrder, D.declineFiling],
  }),
  "the kind of item for what the docket owes",
);
const STOPPED: ItemKind<C.PlacingStoppedCode> = must(
  declareItemKind<C.PlacingStoppedCode>({
    ...base(3, "docket_placing_stopped"),
    says: ["sign_again"],
    class: "to_do",
    resolves: "general_resolve",
  }),
  "the kind of item for a placing that stopped",
);
// canon:mb132s — An item carries its basis, and one about a public body shows how it was derived or says it cannot
// canon:kmjrr7 — For a published case, only its owners are told, once, and the case is never altered
const CITED: ItemKind<C.PublishedCitationCode> = must(
  declareItemKind<C.PublishedCitationCode>({
    ...base(4, "docket_cited_passage"),
    aboutBody: true,
    says: ["changed", "not_found", "undetermined", "newer_copy", "by_comparison"],
    class: "noticed",
    setAside: true,
  }),
  "the kind of item for a cited passage",
);
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
const PUBLISHED: ItemKind<C.StillPublishedCode> = must(
  declareItemKind<C.StillPublishedCode>({
    ...base(5, "docket_still_published"),
    says: ["unlawful_still_published", "ordered_still_published", "demanded_still_published"],
    class: "to_do",
    resolves: "general_resolve",
  }),
  "the kind of item for what is published still",
);
const HELD: ItemKind<C.StillHeldCode> = must(
  declareItemKind<C.StillHeldCode>({
    ...base(6, "docket_still_held"),
    says: ["unlawful_still_held", "ordered_still_held"],
    class: "to_do",
    resolves: "general_resolve",
  }),
  "the kind of item for what the record holds still",
);
export const DOCKET_ITEMS: typeof C.DOCKET_ITEMS = Object.freeze([
  WAITS,
  OWES,
  STOPPED,
  CITED,
  PUBLISHED,
  HELD,
] as const);

type Made = { readonly key: readonly string[]; readonly item: Item };
type Making<K extends string> = Omit<Item<K>, "instances" | "deadline" | "options"> & Partial<Pick<Item<K>, "options">>;
const made = <K extends string>(key: readonly string[], item: Making<K>): Made => ({
  key,
  item: { instances: [], deadline: null, options: [], ...item } as unknown as Item,
});

const refOf = (of: string): ItemRef => ({ kind: "published_case", id: of });
/** A published case as an item's subject, by its newest edition's title as anyone is shown it. */
function subjectOf(state: DocketState, one: Case): ItemSubject {
  const document = editionOf(state, one.id, one.newest)?.document;
  const facts = document?.shown === "whole" ? document.document : document?.shown === "in_part" ? document.facts : null;
  const title = (facts as { readonly title?: unknown } | null)?.title;
  return { ...refOf(one.id), title: typeof title === "string" ? title : null };
}
/** What every item for the owners of a case's project says alike. */
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
const toOwners = (state: DocketState, one: Case) => ({
  subject: subjectOf(state, one),
  case: { kind: "project" as const, id: one.project },
  addressed: [{ to: "owners" as const, project: one.project }] as Addressed,
});
const on = (op: AnyOp, ref: ItemRef | null): ItemAct<AnyOp> => ({ op, on: ref });
const filingRef = (id: string): ItemRef => ({ kind: D.FILING_TARGET, id });

type Stage = (state: DocketState, ctx: CallContext) => Promise<readonly Made[]>;

const waitingPage = (state: DocketState, ctx: CallContext, kind: string, after: string | null) =>
  call(state.given.ops, ctx, inbox, {
    kind,
    status: "new",
    order: "received",
    descending: false,
    after,
    limit: 200,
  });

/** What somebody sent that no member has acted on, to the owners of the case it is about. */
const waiting: Stage = async (state, ctx) => {
  const found: Made[] = [];
  for (const kind of [CLAIMED, UNCLAIMED])
    for (let after: string | null = null; ; ) {
      const page: Awaited<ReturnType<typeof waitingPage>> = await waitingPage(state, ctx, kind, after);
      if (!page.ok) break;
      for (const sent of page.value.items as readonly InboxItem[]) {
        const about = aboutRead(sent.about);
        const one = about === null ? null : caseOf(state, about.case);
        if (about === null || one === null || !owns(state, ctx.caller, one.project)) continue;
        const ref = { kind: D.ITEM_TARGET, id: sent.item };
        const code = kind === CLAIMED ? "claimed_response_waits" : "submission_waits";
        const words = { code, values: { name: sent.words, edition: about.edition } } as const;
        found.push(
          made<C.SubmissionWaitsCode>([sent.item], {
            kind: WAITS,
            key: sent.item,
            ...toOwners(state, one),
            summary: words,
            detail: words,
            basis: { rests: [ref, refOf(one.id)], derivation: null },
            door: [on(D.fileToDocket, null), on(kind === CLAIMED ? D.setClaimAside : discardItems, ref)],
            raised: { at: sent.received },
          }),
        );
      }
      after = page.value.next;
      if (after === null) break;
    }
  return found;
};

/** What the first shelf owes, and what a member chose for the public docket that it doesn't. */
const owing: Stage = async (state, ctx) => {
  const cases = casesOwned(state, ctx);
  const { items } = await owedOn(state, ctx, cases);
  const byCase = new Map(cases.map((one) => [one.id as string, one]));
  const owed = items.flatMap(({ key, owed: what }) => {
    const one = byCase.get(key[0]);
    return one === undefined ? [] : [owedItem(state, one, key, what)];
  });
  const chosen = cases.flatMap((one) =>
    state
      .rows(sql`SELECT * FROM ${FILING} WHERE case_id = ${one.id} AND owes = 0 AND ended IS NULL ORDER BY n`)
      .map((row) => filingRead(state, row))
      .filter((filing) => seesFiling(state, ctx, filing) && isPlaceable(filing, standsOf(state, filing)))
      .map((filing) => chosenItem(state, one, filing)),
  );
  return [...owed, ...chosen];
};
const FILED_CODE: Readonly<Record<C.FilingKind, C.DocketOwesCode>> = {
  response: "response_owed",
  statement: "statement_owed",
  disclosure: "disclosure_owed",
  court_order: "order_to_enter",
  reaction: "listing_chosen",
  outcome: "listing_chosen",
};
function owedItem(state: DocketState, one: Case, key: OwedOne["key"], owed: C.Owed): Made {
  const common = { kind: OWES, key: key.join(" "), ...toOwners(state, one), raised: { at: owed.since } };
  const says = (code: C.DocketOwesCode, values: Record<string, string | number | boolean | null>) => ({
    summary: { code, values },
    detail: { code, values },
  });
  const placing = on(D.placeEntry, null);
  switch (owed.owes) {
    case "filing": {
      const ref = filingRef(owed.filing);
      const declining = on(D.declineFiling, ref);
      const door: Item["door"] =
        owed.kind === "court_order"
          ? [on(D.enterCourtOrder, null)]
          : owed.bars.includes("expunged")
            ? [declining]
            : [placing, declining];
      const basis = { rests: [ref], derivation: null };
      return made(key, { ...common, ...says(FILED_CODE[owed.kind], { bars: owed.bars.length }), basis, door });
    }
    case "new_edition": {
      const basis = { rests: [refOf(one.id)], derivation: null };
      return made(key, { ...common, ...says("edition_owed", { edition: owed.newer }), basis, door: [placing] });
    }
    case "contradiction": {
      const { finding, candidate, standing, otherLimited, edition } = owed;
      const conflict = candidate === null ? [] : [{ kind: "contradiction", id: candidate }];
      const basis = { rests: [{ kind: "question", id: finding }, ...conflict], derivation: null };
      const said = says("contradiction_found", { edition, standing, otherLimited });
      return made(key, { ...common, ...said, basis, door: [placing] });
    }
    case "late": {
      const { code, values } = owed.late;
      const basis = { rests: [refOf(one.id)], derivation: null };
      const said = says("late_disclosure", { ...values, edition: owed.edition, code: String(code) });
      return made(key, { ...common, ...said, basis, door: [placing] });
    }
  }
}
function chosenItem(state: DocketState, one: Case, { id, kind, at, states }: Filing): Made {
  const ref = filingRef(id);
  const words = { code: "listing_chosen", values: { filed: kind } } as const;
  return made<C.DocketOwesCode>([one.id, "listing", id], {
    kind: OWES,
    key: `${one.id} listing ${id}`,
    ...toOwners(state, one),
    summary: words,
    detail: words,
    basis: { rests: [ref], derivation: null },
    door: states === null ? [on(D.declineFiling, ref)] : [on(D.placeEntry, null), on(D.declineFiling, ref)],
    raised: { at },
  });
}

/** The placings that stopped and that nothing has placed since, to who signed each and the case's owners, where they see
 *  what it was to list: of any other they could sign nothing. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
const stopped: Stage = async (state, ctx) =>
  state.rows(sql`SELECT * FROM ${UNDER_WAY} WHERE stopped_at IS NOT NULL ORDER BY n`).flatMap((row) => {
    const one = caseOf(state, String(row.case_id));
    const signer = String(row.by_actor) as Actor;
    if (one === null) return [];
    const isOwner = owns(state, ctx.caller, one.project);
    if ((signer !== ctx.caller && !isOwner) || !seesPlacing(state, ctx, row)) return [];
    const id = String(row.placing);
    const words = { code: "sign_again", values: { why: String(row.why), place: String(row.place) } } as const;
    // Whoever signed it may own the project no longer, and is then told of the entry and of no project.
    const isSeen = seesProject(ctx, one.project);
    const owners = isSeen ? ([{ to: "owners", project: one.project }] as const) : [];
    return [
      made<C.PlacingStoppedCode>([id], {
        kind: STOPPED,
        key: id,
        ...toOwners(state, one),
        case: isSeen ? { kind: "project", id: one.project } : null,
        addressed: [{ to: "member", member: signer }, ...owners],
        summary: words,
        detail: words,
        basis: { rests: [{ kind: "docket_placing", id }], derivation: null },
        door: null,
        raised: { at: String(row.stopped_at) as Instant },
      }),
    ];
  });

/** The cited passages a case's owners were told of, each as it stands in the newer copy now. */
// canon:vvqztt — Whether a cited passage survives into a newer capture is computed, never stored
// canon:ngdkqw — What has already crossed stays crossed
const citations: Stage = async (state, ctx) => {
  const found: Made[] = [];
  for (const one of casesOwned(state, ctx)) {
    const edition = quotedBy(state, one);
    if (edition === null) continue;
    const rows = state.rows(
      sql`SELECT * FROM ${CITED_TOLD} WHERE case_id = ${one.id} AND edition = ${edition.edition} ORDER BY at, document, address, newer`,
    );
    for (const row of rows) {
      const [document, address, newer] = [String(row.document), String(row.address), String(row.newer)];
      const passage = edition.passages.find(({ piece }) => piece.document === document && piece.address === address);
      if (passage === undefined || heldNow(state, ctx, newer) === null) continue;
      const survives = await standsIn(state, ctx, passage, newer);
      if (affectedBy(survives) === "unaffected") continue;
      const code =
        survives.grade === "not_found" ? "not_found" : survives.grade === "undetermined" ? "undetermined" : "changed";
      const key = [one.id, String(edition.edition), document, address, newer];
      found.push(
        made<C.PublishedCitationCode>(key, {
          kind: CITED,
          key: key.join(" "),
          ...toOwners(state, one),
          summary: { code, values: { edition: edition.edition, quoted: quotedShort(passage.quoted) } },
          detail: { code: "newer_copy", values: { edition: edition.edition } },
          basis: {
            rests: [
              { kind: "document", id: document },
              { kind: "document", id: newer },
            ],
            derivation: { shown: true, how: { code: "by_comparison", values: {} } },
          },
          door: null,
          raised: { at: String(row.at) as Instant },
        }),
      );
    }
  }
  return found;
};
/** The most of a passage an item quotes, in characters. */
const QUOTED_MOST = 200;
const quotedShort = (text: string): string => {
  const all = [...text];
  return all.length > QUOTED_MOST ? `${all.slice(0, QUOTED_MOST).join("")}…` : text;
};

const PUBLISHED_CODE: Readonly<Record<Ground, C.StillPublishedCode>> = {
  unlawful_to_hold: "unlawful_still_published",
  court_order: "ordered_still_published",
  lawful_demand: "demanded_still_published",
};
const dayOf = (at: string): string => at.slice(0, 10);

/** What a published edition or entry still carries of what was removed elsewhere, to the owners of its case. */
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
function publishedStill(state: DocketState, ctx: CallContext, still: StillHeld): readonly Made[] {
  const { item, case: of, edition, entry, files, ground, at } = still;
  const one = of === null ? null : caseOf(state, of);
  if (of === null || one === null || !owns(state, ctx.caller, one.project)) return [];
  const isLeft =
    edition === null
      ? entry !== null && copyCarried(state, of, entry) !== null
      : editionOf(state, of, edition)?.standing.deletedBy === null &&
        (files.length === 0 ||
          placesCarrying(state.given.publication, files).some(({ at: places }) =>
            places.some((place) => "at" in place && place.at.case === of && place.at.edition === edition),
          ));
  if (!isLeft) return [];
  const values = { on: dayOf(at), ...(edition === null ? { entry } : { edition }) };
  const words = { code: PUBLISHED_CODE[ground], values };
  return [
    made<C.StillPublishedCode>([item], {
      kind: PUBLISHED,
      key: item,
      ...toOwners(state, one),
      summary: words,
      detail: words,
      basis: { rests: [refOf(of)], derivation: null },
      door: null,
      options: ground === "lawful_demand" ? [] : [on(D.beforeDeletion, null)],
      raised: { at: `${dayOf(at)}T00:00:00Z` as Instant },
    }),
  ];
}

/** Whom an item about a document of the record is addressed to, where the call is among them, naming only the projects
 *  it sees. */
function holderTold(state: DocketState, ctx: CallContext, tell: HolderTold): Addressed | null {
  if (tell === "administrators") return ctx.sight.administers ? [{ to: "administrators" }] : null;
  if ("member" in tell) return tell.member === ctx.caller ? [{ to: "member", member: tell.member }] : null;
  const [first, ...rest] = tell.ownersOf
    .filter((project) => seesProject(ctx, project) && owns(state, ctx.caller, project))
    .map((project: Id<string>) => ({ to: "owners", project }) as const);
  return first === undefined ? null : [first, ...rest];
}
function heldStill(state: DocketState, ctx: CallContext, { item, document, ground, at }: StillHeld): readonly Made[] {
  const held = document === null || ground === "lawful_demand" ? null : heldNow(state, ctx, document);
  if (held === null || held.capture === null) return [];
  const holder = holdersOf(state.given.capturing, held.capture).find((one) => one.document === held.document);
  const addressed = holder === undefined ? null : holderTold(state, ctx, holder.tell);
  if (addressed === null) return [];
  const ref = { kind: "document", id: held.document };
  const code = ground === "court_order" ? "ordered_still_held" : "unlawful_still_held";
  const words = { code, values: { on: dayOf(at) } } as const;
  return [
    made<C.StillHeldCode>([item], {
      kind: HELD,
      key: item,
      subject: { ...ref, title: held.name === null || held.name.trim() === "" ? null : held.name },
      case: null,
      addressed,
      summary: words,
      detail: words,
      basis: { rests: [ref], derivation: null },
      door: null,
      options: [on(expungeDocument, ref)],
      raised: { at: `${dayOf(at)}T00:00:00Z` as Instant },
    }),
  ];
}

const STAGES: readonly Stage[] = [
  waiting,
  owing,
  stopped,
  citations,
  async (state, ctx) => stillHeld(state).flatMap((still) => publishedStill(state, ctx, still)),
  async (state, ctx) => stillHeld(state).flatMap((still) => heldStill(state, ctx, still)),
];

export const producer = (state: DocketState): ItemProducerSpec => ({
  name: "docket",
  raises: DOCKET_ITEMS as unknown as ItemProducerSpec["raises"],
  // A position is the stage it stands in and the key of the last item answered there.
  read: async (ctx, after, limit) => {
    if (!isSession(ctx)) return accept({ items: [], next: null });
    const [, at = "0", key = null] = after === null ? [] : (/^(\d)(?: (.*))?$/s.exec(after) ?? ["", "9"]);
    if (Number(at) >= STAGES.length) return refuse("position_malformed" as ForeignCode);
    const items: Item[] = [];
    let from = key;
    for (let i = Number(at); i < STAGES.length; i += 1) {
      const page = pageByKey((await STAGES[i]?.(state, ctx)) ?? [], from, limit - items.length);
      if (page === null) return refuse("position_malformed" as ForeignCode);
      items.push(...page.items.map(({ item }) => item));
      from = null;
      if (page.next !== null) return accept({ items, next: `${i} ${page.next}` });
      if (items.length >= limit && i + 1 < STAGES.length) return accept({ items, next: String(i + 1) });
    }
    return accept({ items, next: null });
  },
});
