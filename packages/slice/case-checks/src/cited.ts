// What a leg says of a thing that is no document, in words a reader meets: a standard, an occurrence of an obligation,
// and a derived connection; each with the documents of the case it is held in. What can't be read answers `null`.

import { localDay } from "@civicsmith/found-civil-time";
import { contentAddress, type Extent } from "@civicsmith/found-passages";
import { heldDocument } from "@civicsmith/intake-review";
import { passageText } from "@civicsmith/intake-text";
import { type Id, instantAt, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import type { LegTarget } from "@civicsmith/slice-basis";
import type {
  CitedConnection,
  CitedOccurrence,
  CitedPassage,
  CitedStandard,
  StandardAccess,
  StandardBinding,
} from "@civicsmith/slice-case-facts";
import { questionOf } from "@civicsmith/slice-inquiry";
import { entityOf } from "@civicsmith/substrate-entities";
import { type Binding, type BindingBasis, binds } from "@civicsmith/substrate-norm-binding";
import { type Norm, normDocuments, normOf, portionOf } from "@civicsmith/substrate-norms";
import { obligationOf, occurrenceAt } from "@civicsmith/substrate-obligations";
import { readStandard } from "@civicsmith/substrate-standards";
import { connectionFrom } from "@civicsmith/substrate-ties";
import type { At } from "./legs.ts";
import type { Making, Stated } from "./making.ts";
import { asCarried } from "./quoted.ts";
import { BINDING_NOW, BINDING_UNTOLD, BODY_UNTOLD, HOW_TO_READ, NAMING, PAIRED_BY } from "./said.ts";

type Of<K extends LegTarget["kind"]> = Extract<LegTarget, { readonly kind: K }>;

/** The day a case is prepared on, by the team's own calendar. */
function dayOf(making: Making): string {
  const { at } = making.asked;
  const zone = making.state.given.jurisdiction().view.time_zone as { readonly value?: unknown } | null | undefined;
  const day = typeof zone?.value === "string" ? localDay(at, zone.value) : null;
  return typeof day === "string" ? day : at.slice(0, 10);
}
/** Documents by the fingerprints the case states, each once, or `null` where one isn't stated. */
function statedAll(making: Making, documents: readonly string[]): readonly Sha256Hex[] | null {
  const stated = new Set<Sha256Hex>();
  for (const document of documents) {
    const one = making.stated(document);
    if (one === null) return null;
    stated.add(one.stated);
  }
  return [...stated];
}
/** What the registry calls a body, a person or a thing; `null` for one the call may not see. */
const labelOf = (making: Making, id: string): string | null => {
  const read = entityOf(making.state.given.entities, making.ctx, id);
  return read.ok ? read.value.label : null;
};

// ---- a standard ----

/** A standard, a law or a policy that a leg is measured by. A document that holds one not known to be free to publish
 *  goes along as the passages relied on, and no more. */
// canon:b0cqe7 — Edition, citation, adoption and access are held whatever is held of the text
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
export async function standardStated(
  making: Making,
  { norm: id, portion }: Of<"standard">,
  at: At,
): Promise<CitedStandard | null> {
  const { given } = making.state;
  const read = normOf(given.norms, making.ctx, id);
  const documents = normDocuments(given.norms, making.ctx, id);
  if (!read.ok || !documents.ok) return null;
  const norm = read.value;
  const detail = await call(given.ops, making.ctx, readStandard, { standard: id });
  if (!detail.ok && detail.code !== "not_a_standard") return null;
  const { issuer, citation } = norm;
  const madeBy = "name" in issuer ? issuer.name : labelOf(making, issuer.entity);
  const heldIn = statedAll(making, documents.value);
  const text = portionWords(making, norm, portion, at);
  if (madeBy === null || heldIn === null || text === undefined) return null;

  // How a text may be had is held of a standard alone. A law, a policy or an order is a public body's own words, and is
  // free but where the team itself keeps it from being public.
  // canon:n8h7sd — Access is held with every standard: free, reading room, or paywalled
  const access: StandardAccess = detail.ok
    ? (detail.value.detail.access ?? "undetermined")
    : norm.notPublic === null
      ? "free"
      : "undetermined";
  if (access !== "free")
    for (const document of documents.value)
      if (!making.standards.has(document))
        making.standards.set(document, {
          as: "passages_only",
          citedAs: citation,
          access,
          howToRead: HOW_TO_READ[access],
        });
  const binding = bindingStated(making, id, at.question);
  if (binding === null) return null;
  making.rests.norms.push(id);
  return {
    title: detail.ok ? `${detail.value.detail.designation}, ${detail.value.detail.edition}` : citation,
    madeBy,
    citedAs: portion === null ? citation : `${citation}, ${portion}`,
    access,
    binding,
    text,
    heldIn,
  };
}

/** The words of the portion relied on, `null` for a leg on the whole or a text that isn't held, and `undefined` where
 *  they can't be read, or stand under what the copy covers. */
function portionWords(
  making: Making,
  norm: Norm,
  portion: Of<"standard">["portion"],
  at: At,
): string | null | undefined {
  if (portion === null || norm.held.state !== "text") return null;
  const { given } = making.state;
  const held = portionOf(given.norms, making.ctx, norm.id, portion);
  if (!held.ok) return undefined;
  const { document, extent } = held.value.passage;
  const one = making.stated(document);
  const read = passageText(given.text, making.ctx, document as Id<string>, extent as Extent);
  if (one === null || !read.ok) return undefined;
  const quoted = read.value.parts.flatMap(({ says, text }) => (says === "document" ? [text] : [])).join("\n\n");
  if (quoted === "") return null;
  making.quote({ document: document as Id<string>, extent: extent as Extent });
  return asCarried(making, one, passageOf(one, extent as Extent, quoted), at)?.quoted;
}
const passageOf = ({ stated }: Stated, extent: Extent, quoted: string): CitedPassage => ({
  capture: stated,
  extent,
  chain: null,
  quoted,
  address: contentAddress(stated, extent, null, sha256),
});

/** Whether a standard binds the body measured against it, on the day the case is prepared. The body is the one the
 *  question is about, where it is about one alone: nothing else in the record says which one a leg measures. */
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
// canon:8ghvb1 — Undetermined is a first-class answer
function bindingStated(making: Making, norm: Of<"standard">["norm"], question: Id<"INQ">): StandardBinding | null {
  const { given } = making.state;
  const asked = questionOf(given.inquiries, making.ctx, question);
  if (!asked.ok) return null;
  const bodies = asked.value.about.flatMap((subject) => {
    const read = "entity" in subject ? entityOf(given.entities, making.ctx, subject.entity) : null;
    return read?.ok && BODIES.has(read.value.kind) ? [read.value] : [];
  });
  const [body] = bodies;
  if (body === undefined || bodies.length > 1) return { answer: "undetermined", ...BODY_UNTOLD };
  const date = dayOf(making);
  const read = binds(given.bindings, making.ctx, { norm, body: body.id, date });
  if (!read.ok) return null;
  const { answer, restsOn } = read.value;
  for (const basis of restsOn) if ("incorporatedBy" in basis) making.rests.norms.push(basis.incorporatedBy.norm);
  return { answer, body: body.label, because: `as of ${date}, ${becauseOf(making, read.value)}` };
}
const BODIES: ReadonlySet<string> = new Set(["institution", "office", "body"]);
function becauseOf(making: Making, binding: Binding): string {
  const rests = binding.restsOn.map((basis) => basisWords(making, basis));
  const why = binding.answer === "undetermined" ? [BINDING_UNTOLD[binding.why]] : [];
  return [...new Set([...why, ...rests])].join("; ");
}
function basisWords(making: Making, basis: BindingBasis): string {
  if ("incorporatedBy" in basis) {
    const by = normOf(making.state.given.norms, making.ctx, basis.incorporatedBy.norm);
    return `${BINDING_NOW.incorporatedBy}${by.ok ? ` (${by.value.citation})` : ""}`;
  }
  const [is] = Object.keys(basis) as [Exclude<keyof typeof BINDING_NOW, "incorporatedBy">];
  return BINDING_NOW[is];
}

// ---- an occurrence ----

/** One occurrence of an obligation, read as of the instant the case is prepared. */
// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
export async function occurrenceStated(
  making: Making,
  { obligation, occurrence }: Of<"occurrence">,
): Promise<CitedOccurrence | null> {
  const { obligations } = making.state.given;
  const held = obligationOf(obligations, making.ctx, obligation, dayOf(making));
  const asOf = instantAt(Date.parse(making.asked.at), "second");
  const read = await occurrenceAt(obligations, making.ctx, { obligation, occurrence, asOf });
  if (!held.ok || !read.ok || read.value.unread.length > 0) return null;
  const { obligor, obligee, performance } = held.value.fields;
  const { source, trigger } = read.value;
  const { due } = read.value.occurrence;
  const heldIn = statedAll(
    making,
    [...source.passages, ...(trigger?.passages ?? [])].map(({ document }) => document),
  );
  const [owedBy, owedTo] = [labelOf(making, obligor), obligee === null ? null : labelOf(making, obligee)];
  if (heldIn === null || owedBy === null || (owedTo === null && obligee !== null)) return null;
  // An uncertain day, between several, is no one day.
  return {
    duty: performance.act,
    owedBy,
    owedTo,
    due: "due" in due && !("candidates" in due.due) ? due.due : null,
    heldIn,
  };
}

// ---- a derived connection ----

/** A connection the record derives between two documents that name one thing, the one kind `substrate/ties` derives. */
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
export async function connectionStated(
  making: Making,
  { id, from }: Of<"derived_connection">,
): Promise<CitedConnection | null> {
  const read = connectionFrom(making.state.given.ties, making.ctx, id, from);
  if (!read.ok) return null;
  const { connection } = read.value;
  const { references, cites, through, assertedBy } = connection;
  const thing = through === null ? null : labelOf(making, through);
  if (connection.kind !== "mentioned_together" || thing === null || assertedBy.by !== "system") return null;
  const passages = [references.from?.passage, references.to?.passage, ...cites];
  const heldIn = statedAll(
    making,
    passages.flatMap((one) => (one == null ? [] : [one.document])),
  );
  const [first, second] = [await titleOf(making, connection.from), await titleOf(making, connection.to)];
  if (heldIn === null || first === null || second === null) return null;
  return {
    from: first,
    to: second,
    relationship: NAMING.relationship(thing),
    asserted: { by: PAIRED_BY(assertedBy.version), says: NAMING.says(thing) },
    heldIn,
  };
}
/** What a case calls a document in a sentence: its title; else the address its site served it from; else, as of one
 *  that somebody gave, the fingerprint it is stated by. */
async function titleOf(making: Making, document: Id<string>): Promise<string | null> {
  const one = making.stated(document);
  const read = await call(making.state.given.ops, making.ctx, heldDocument, { document });
  if (one === null || !read.ok) return null;
  const { rests, withheld } = one.source;
  return read.value.name ?? (rests === "no_source" && !withheld ? read.value.address : null) ?? one.stated;
}
