// One person, one record, never merged: identity claims a member decides, graded never above what their basis earns;
// the cluster derived from them at each read, never stored as a merge; and possible matches explained field by field.
import { compare, type DateTime, type Validity } from "@civicsmith/found-civil-time";
import type { IdSpace } from "@civicsmith/found-jurisdictions";
import { type Grade, gradeRank } from "@civicsmith/kernel-dimension";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, allocateId, type Row, sql } from "@civicsmith/kernel-store";
import {
  type AsJson,
  type EntityId,
  entitiesByAlias,
  entityByIdentifier,
  identifierStatedIn,
} from "@civicsmith/substrate-entities";
import {
  type Candidate,
  type CitationRefused,
  type Line,
  type LineId,
  linesConcerning,
  readLine,
} from "@civicsmith/substrate-organisations";
import { datedFactsFor } from "@civicsmith/substrate-time";
import type {
  ClaimBasis,
  ClaimFound,
  ClaimInText,
  ClaimKind,
  ClaimsOn,
  IdentityClaim,
  IdentityClaimId,
  IdentityCluster,
} from "../contract.ts";
import { hypothesisIn, inTransaction, isMember } from "./acts.ts";
import { citePassage, documentsInUse } from "./citations.ts";
import {
  CLAIM_KINDS,
  IDENTITY_CLAIM_ID,
  oneOf,
  parseCandidates,
  parseClaimIdentity,
  parsePersonArgs,
  parseWithdrawClaim,
} from "./declare.ts";
import { CORROBORATING, connection, earnedBy, groundRead, type NamesRead, namesRead, testimony } from "./ground.ts";
import { namesCompared } from "./names.ts";
import { claimsGone } from "./notes.ts";
import { aboutField, accept, must, refuse } from "./outcome.ts";
import { factsOfPerson, statedInText } from "./people.ts";
import { inTextOf, isObject, json, keysAre, memberReason, memberText, passage, text } from "./shapes.ts";
import { entityAt, lineSeen, personOf } from "./sight.ts";
import { type PeopleState, runIn, type Standing } from "./state.ts";
import { IDENTITY_CLAIM } from "./tables.ts";
import { standsAt } from "./validity.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** A claim's basis from outside, or `null` where it is none of the four forms. Never a relation. */
// canon:a345cf — Identity resolution never passes through a relation
function readClaimBasis(value: unknown): ClaimBasis | null {
  if (!isObject(value) || Object.keys(value).length !== 1) return null;
  if (isObject(value.identifiers) && keysAre(value.identifiers, ["space", "value"])) {
    const { space, value: id } = value.identifiers;
    return typeof space === "string" && typeof id === "string" ? { identifiers: { space, value: id } } : null;
  }
  if (isObject(value.corroborated) && keysAre(value.corroborated, ["a", "b", "fact"])) {
    const a = passage(value.corroborated.a);
    const b = passage(value.corroborated.b);
    const fact = value.corroborated.fact;
    if (a === null || b === null || !isObject(fact) || !keysAre(fact, ["a", "b"])) return null;
    if (typeof fact.a !== "string" || typeof fact.b !== "string") return null;
    return { corroborated: { a, b, fact: { a: fact.a as LineId, b: fact.b as LineId } } };
  }
  if (isObject(value.name) && keysAre(value.name, ["a", "b", "directory"])) {
    const a = passage(value.name.a);
    const b = passage(value.name.b);
    const directory = value.name.directory;
    return a === null || b === null || typeof directory !== "boolean" ? null : { name: { a, b, directory } };
  }
  if (typeof value.memberWord === "string") {
    const word = memberText(value.memberWord);
    return word === null ? null : { memberWord: word };
  }
  return null;
}

/** A basis with each passage it cites as it is held, and whether each was judged by the version its document has now; or
 *  the refusal of the first that may not be cited. */
async function citedBasis(
  state: PeopleState,
  ctx: CallContext,
  basis: ClaimBasis,
): Promise<Outcome<{ readonly basis: ClaimBasis; readonly isOfNow: () => boolean }, CitationRefused, OffendingItems>> {
  const pair = "corroborated" in basis ? basis.corroborated : "name" in basis ? basis.name : null;
  if (pair === null) return accept({ basis, isOfNow: () => true });
  const a = await citePassage(state, ctx, pair.a);
  if (!a.ok) return a;
  const b = await citePassage(state, ctx, pair.b);
  if (!b.ok) return b;
  const cited = { a: a.value.passage, b: b.value.passage };
  return accept({
    basis:
      "corroborated" in basis
        ? { corroborated: { ...basis.corroborated, ...cited } }
        : { name: { ...(pair as Extract<ClaimBasis, { name: unknown }>["name"]), ...cited } },
    isOfNow: () => a.value.isOfNow() && b.value.isOfNow(),
  });
}

/** The documents a basis cites. */
const documentsOf = (basis: ClaimBasis): readonly string[] =>
  "corroborated" in basis
    ? [basis.corroborated.a.document, basis.corroborated.b.document]
    : "name" in basis
      ? [basis.name.a.document, basis.name.b.document]
      : [];

/** The lines a basis names that the call may see. One it may not see is as one not held: the claim never rests on it, so
 *  neither its grade nor who sees it later tells the member that the line is there. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
const linesSeen = (state: PeopleState, ctx: CallContext, basis: ClaimBasis): readonly string[] =>
  "corroborated" in basis
    ? [basis.corroborated.fact.a, basis.corroborated.fact.b].filter((line) => lineSeen(state, ctx, line))
    : [];

/** Whether two lines corroborate a name: each standing and among those the claim rests on, one from each record, of one
 *  corroborating kind to one entity, and each holding at its own passage's document's date. What civil time does not
 *  settle does not. */
// canon:ff5qgg — What earns an identity claim's grade
async function corroborates(
  state: PeopleState,
  ctx: CallContext,
  basis: Extract<ClaimBasis, { corroborated: unknown }>["corroborated"],
  lines: readonly string[],
  a: EntityId,
  b: EntityId,
): Promise<boolean> {
  // A member's declared tie leads from the member, and so from neither record.
  const seen = async (id: string, from: EntityId): Promise<Line | null> => {
    if (!lines.includes(id)) return null;
    const read = await call(state.ops, ctx, readLine, { line: id });
    if (!read.ok) return null;
    const line = read.value;
    return line.withdrawn === null && "entity" in line.from && line.from.entity === from ? line : null;
  };
  const one = await seen(basis.fact.a, a);
  const two = await seen(basis.fact.b, b);
  if (one === null || two === null || one.kind !== two.kind || one.to.entity !== two.to.entity) return false;
  if (!CORROBORATING.includes(one.kind)) return false;
  const first = await documentDate(state, ctx, basis.a.document);
  const second = await documentDate(state, ctx, basis.b.document);
  return (
    first !== null && second !== null && standsAt(one.valid, first) === "in" && standsAt(two.valid, second) === "in"
  );
}

/** What the record says of a basis as the claim is made: whether both records hold the identifier; how their names
 *  compare; and, only where these don't differ, whether a fact true at both documents' dates corroborates them. What that
 *  earns is `earnedBy`'s to say; a name from a staff directory is a name alone. */
// canon:ff5qgg — What earns an identity claim's grade
// canon:ry51qt — A name from a staff directory matches a person only at grade C
async function foundOf(
  state: PeopleState,
  ctx: CallContext,
  basis: ClaimBasis,
  lines: readonly string[],
  a: EntityId,
  b: EntityId,
): Promise<ClaimFound> {
  if ("memberWord" in basis) return "member_word";
  if ("identifiers" in basis)
    return Object.keys(statedIn(state, basis, [a, b])).length === 2 ? "identifier_shared" : "identifier_not_shared";
  const holds = "corroborated" in basis && (await corroborates(state, ctx, basis.corroborated, lines, a, b));
  const found = comparedNow(state, ctx, a, b);
  return holds && found !== "name_differs" ? "post_shared" : found;
}

/** How the names of two records compare now, as the call reads them. */
function comparedNow(state: PeopleState, ctx: CallContext, a: EntityId, b: EntityId) {
  const names = namesRead(state, ctx);
  return namesCompared(names(a), names(b));
}

/** Whether each passage that a basis cites has a name of the record it is cited for; `null` for a basis that cites
 *  none. */
// canon:8ghvb1 — Undetermined is a first-class answer
async function namesInText(
  state: PeopleState,
  ctx: CallContext,
  basis: ClaimBasis,
  a: EntityId,
  b: EntityId,
): Promise<ClaimInText | null> {
  const pair = "corroborated" in basis ? basis.corroborated : "name" in basis ? basis.name : null;
  if (pair === null) return null;
  const names = namesRead(state, ctx, documentsOf(basis));
  const has = async (person: EntityId, cited: typeof pair.a): Promise<boolean | null> => {
    const told = await Promise.all(
      names(person).map((value) => statedInText(state, ctx, cited, { kind: "name", value })),
    );
    if (told.includes(true)) return true;
    return told.length === 0 || told.includes(null) ? null : false;
  };
  return { a: await has(a, pair.a), b: await has(b, pair.b) };
}

/** The kinds of a document's own date, in the order one is taken as the document's date. */
const DOCUMENT_DATES = ["issued", "published", "signed", "adopted", "entered", "received", "effective", "meeting"];

/** A document's own date as time holds it, or `null` where it holds none. */
async function documentDate(state: PeopleState, ctx: CallContext, document: string): Promise<AsJson<DateTime> | null> {
  const read = await call(state.ops, ctx, datedFactsFor, { document });
  if (!read.ok) return null;
  for (const kind of DOCUMENT_DATES) {
    // One that its passage was found not to give is a member's reading, and not the document's own.
    const found = read.value.find((fact) => fact.kind === kind && fact.inText !== false);
    if (found !== undefined) return found.value;
  }
  return null;
}

/** A claim as the call reads it, with its withdrawal, given its row, which the call is known to see. A reading of many
 *  gives all of them one `names`. Its grade is the member's, but where the record says less now of what it rests on than
 *  that grade takes: then it is told at what is left. */
// canon:dsw1m7 — A grade is earned from its basis and never set above what the basis earns
export function claimOf(
  state: PeopleState,
  ctx: CallContext,
  row: Row,
  names: NamesRead = namesRead(state, ctx),
): IdentityClaim {
  const ground = groundRead(state, ctx, row, names);
  const kind = text(row.kind) as ClaimKind;
  const given = json<Grade>(row.grade);
  const earns = earnedBy(kind, ground.found);
  const isAbove = gradeRank(given) > gradeRank(connection(earns));
  const basis = json<ClaimBasis>(row.basis);
  return {
    id: text(row.id) as IdentityClaimId,
    a: text(row.a) as EntityId,
    b: text(row.b) as EntityId,
    kind,
    basis,
    ground,
    inText:
      "corroborated" in basis || "name" in basis ? { a: inTextOf(row.a_in_text), b: inTextOf(row.b_in_text) } : null,
    grade: !isAbove ? given : earns === "D" ? testimony(text(row.author) as Actor) : connection(earns),
    note: text(row.note),
    valid: json<AsJson<Validity>>(row.valid),
    by: text(row.author) as Actor,
    at: text(row.made_at) as Instant,
    withdrawn:
      row.withdrawn_at === null
        ? null
        : {
            by: text(row.withdrawn_by) as Actor,
            at: text(row.withdrawn_at) as Instant,
            reason: text(row.withdrawn_reason),
          },
  };
}

/** What a claim rests on: the documents its basis cites, and the lines it names that its maker could see. */
export function claimRests(row: Row): { readonly documents: readonly string[]; readonly lines: readonly string[] } {
  return { documents: json<string[]>(row.documents), lines: json<string[]>(row.lines) };
}

/** What states the identifier that a basis names, of each record that holds it: the documents it was read from, `null`
 *  for a member's word. Nothing for a basis of another form. */
type StatedIn = { readonly [record: string]: readonly (string | null)[] };

function statedIn(state: PeopleState, basis: ClaimBasis, records: readonly EntityId[]): StatedIn {
  if (!("identifiers" in basis)) return {};
  const { space, value } = basis.identifiers;
  const stated = records.map(
    (record) =>
      [
        record,
        identifierStatedIn(state.entities, record, {
          space: space as IdSpace,
          value: value.trim(),
        }),
      ] as const,
  );
  return Object.fromEntries(stated.filter(([, documents]) => documents.length > 0));
}

/** What states the identifier now of a claim made before that was kept with it: of both its records where the claim is
 *  graded above its maker's word, since only an identifier that both held earned that; else of those that hold it. */
// canon:ff5qgg — What earns an identity claim's grade
function statedUnkept(state: PeopleState, row: Row): StatedIn {
  const basis = json<ClaimBasis>(row.basis);
  const records = [text(row.a), text(row.b)] as EntityId[];
  const now = statedIn(state, basis, records);
  if (!("identifiers" in basis) || json<Grade>(row.grade).scale === "testimony") return now;
  return Object.fromEntries(records.map((record) => [record, now[record] ?? []]));
}

/** What still states a claim's identifier, of each record that held it as the claim was made: what stated it then and
 *  stands, and what states it now, since a letter may state it in the copy again. Nothing of a record where all that
 *  stated it has gone: what the claim says was then read out of that alone. */
// canon:2fvj3r — Expunging
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export function statedStill(state: PeopleState, row: Row, stands: Standing): StatedIn {
  if (row.stated_in === null) return statedUnkept(state, row);
  const kept = json<StatedIn>(row.stated_in);
  const at = text(row.stated_at ?? row.made_at) as Instant;
  const left = Object.entries(kept).map(
    ([record, stated]) => [record, stated.filter((one) => stands(one, at))] as const,
  );
  if (left.every(([record, stated]) => stated.length === kept[record]?.length)) return kept;
  const now = statedIn(state, json<ClaimBasis>(row.basis), Object.keys(kept) as EntityId[]);
  return Object.fromEntries(
    left.map(([record, stated]) => [record, [...new Set([...stated, ...(now[record] ?? [])])]]),
  );
}

/** Whether something states the identifier of each record that held it. */
export const isStated = (stated: StatedIn): boolean => Object.values(stated).every((one) => one.length > 0);

/** Whether what a claim says still stands, whoever may see it: each document it cites, and what states its identifier. A
 *  line that corroborates it is organisations' to tell of (`lineSeen`). */
export const claimStands = (state: PeopleState, row: Row, stands: Standing): boolean =>
  claimRests(row).documents.every((one) => stands(one, text(row.made_at) as Instant)) &&
  isStated(statedStill(state, row, stands));

/** The documents by which what a claim says stands no more: those it cites, and those that stated its identifier. */
// canon:2fvj3r — Expunging
export const claimWent = (row: Row, stands: Standing): readonly string[] => [
  ...claimRests(row).documents.filter((one) => !stands(one, text(row.made_at) as Instant)),
  ...Object.values(row.stated_in === null ? {} : json<StatedIn>(row.stated_in))
    .flat()
    .filter((one) => one !== null && !stands(one, text(row.stated_at ?? row.made_at) as Instant))
    .map(text),
];

/** Whether the call may see a claim: everything it rests on, a line since expunged by what it was seen by. One that says
 *  what stands no more is seen by nobody. A read of many claims gives all of them one `stands`. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function claimSeen(
  state: PeopleState,
  ctx: CallContext,
  row: Row,
  stands: Standing = state.standing(),
): boolean {
  const { documents, lines } = claimRests(row);
  return (
    documents.every((one) => state.sees(ctx, one)) &&
    lines.every((one) => lineSeen(state, ctx, one)) &&
    claimStands(state, row, stands)
  );
}

/** A claim's row by its id from outside, whoever may see it, or `null`. */
export function claimRow(state: PeopleState, id: unknown): Row | null {
  if (typeof id !== "string") return null;
  return state.rows(sql`SELECT * FROM ${IDENTITY_CLAIM} WHERE id = ${id}`)[0] ?? null;
}

/** The standing claims naming a record, as the call sees them. */
export function claimsOn(
  state: PeopleState,
  ctx: CallContext,
  person: string,
  names: NamesRead = namesRead(state, ctx),
): readonly IdentityClaim[] {
  const stands = state.standing();
  return state
    .rows(
      sql`SELECT * FROM ${IDENTITY_CLAIM} WHERE (a = ${person} OR b = ${person}) AND withdrawn_at IS NULL ORDER BY seq`,
    )
    .filter((row) => claimSeen(state, ctx, row, stands))
    .map((row) => claimOf(state, ctx, row, names));
}

/** Every claim naming a person's record, standing or withdrawn, as the call sees them, the latest made first. */
// canon:c8rw4e — The member corrects a wrong match going forward, with notice
export async function claimsOfPersonRun(
  state: PeopleState,
  ctx: CallContext,
  given: unknown,
): Answer<ClaimsOn, "arguments_malformed" | "entity_refused"> {
  const args = parsePersonArgs(given);
  if (!args.ok) return args;
  const person = personOf(state, ctx, args.value.person);
  if (person === null) return refuse("entity_refused");
  const names = namesRead(state, ctx);
  const stands = state.standing();
  const withdrawn = state
    .rows(
      sql`SELECT * FROM ${IDENTITY_CLAIM} WHERE (a = ${person.id} OR b = ${person.id}) AND withdrawn_at IS NOT NULL ORDER BY seq DESC`,
    )
    .filter((row) => claimSeen(state, ctx, row, stands))
    .map((row) => claimOf(state, ctx, row, names));
  const standing = [...claimsOn(state, ctx, person.id, names)].reverse();
  return accept({ standing, withdrawn, removed: claimsGone(state, ctx, [person.id]) });
}

/** Records an identity claim as the member's act, its grade the member's decision, never above what its basis earns;
 *  its validity derived from the two documents' own dates, never given. */
// canon:k8hng6 — A member decides each identity claim and its grade, never above what its basis earns
// canon:b2hfhj — There is one entity per person across every role and every source
// canon:dk21v7 — Identity claims link records and never merge them
export async function claimIdentityRun(
  state: PeopleState,
  ctx: CallContext,
  given: unknown,
): Answer<
  IdentityClaim,
  | "arguments_malformed"
  | "not_a_member"
  | "claim_ends_refused"
  | "vocabulary_unknown"
  | CitationRefused
  | "grade_above_basis"
  | "text_malformed"
  | "hypothesis_cited"
  | "hypotheses_unreadable"
> {
  const args = parseClaimIdentity(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const asked = readClaimBasis(args.value.basis);
  if (asked === null) return refuse("arguments_malformed");
  const a = personOf(state, ctx, args.value.a);
  const b = personOf(state, ctx, args.value.b);
  if (a === null || b === null || a.id === b.id) return refuse("claim_ends_refused");
  if (!oneOf(CLAIM_KINDS, args.value.kind)) return refuse("vocabulary_unknown", aboutField("kind"));
  const letter = args.value.grade;
  if (letter !== "A" && letter !== "B" && letter !== "C" && letter !== "D")
    return refuse("vocabulary_unknown", aboutField("grade"));
  const cited = await citedBasis(state, ctx, asked);
  if (!cited.ok) return cited;
  const { basis } = cited.value;
  const documents = documentsOf(basis);
  const lines = linesSeen(state, ctx, basis);
  const inText = await namesInText(state, ctx, basis, a.id, b.id);
  const found = await foundOf(state, ctx, basis, lines, a.id, b.id);
  const { kind } = args.value;
  const earns = earnedBy(kind, found);
  // The letter asked is the member's, and is refused where it is above what the basis earns, never lowered to it.
  const grade: Grade = letter === "D" ? testimony(ctx.caller) : connection(letter);
  if (gradeRank(grade) > gradeRank(connection(earns)))
    return refuse("grade_above_basis", { facts: [{ name: "earns", value: earns }] });
  // A member's word, which a claim may rest on, and the note both say why the member makes the claim.
  if ("memberWord" in basis && memberReason(basis.memberWord) === null)
    return refuse("text_malformed", aboutField("basis"));
  const note = memberReason(args.value.note);
  if (note === null) return refuse("text_malformed", aboutField("note"));
  const hypothesis = hypothesisIn(state, args.value);
  if (!hypothesis.ok) return hypothesis;
  const dates: AsJson<DateTime>[] = [];
  for (const document of documents) {
    const date = await documentDate(state, ctx, document);
    if (date !== null) dates.push(date);
  }
  const [first, second] = dates;
  const ordered =
    first !== undefined && second !== undefined
      ? compare(first as DateTime, second as DateTime) === "after"
        ? [second, first]
        : [first, second]
      : null;
  const zone = state.zone() ?? "UTC";
  const valid = {
    valid:
      ordered === null
        ? { from: null, to: null, precision: "day", zone }
        : { from: ordered[0], to: ordered[1], precision: "day", zone },
  };
  // What the grade was earned by may have gone while the documents and the lines were read.
  const stated = statedIn(state, basis, [a.id, b.id]);
  const isNamed = "corroborated" in basis || "name" in basis;
  const now = isNamed ? comparedNow(state, ctx, a.id, b.id) : null;
  const isEarned =
    now === null
      ? found !== "identifier_shared" || Object.keys(stated).length === 2
      : found === "post_shared"
        ? now !== "name_differs"
        : now === found;
  const areLinesSeen = linesSeen(state, ctx, basis).join() === lines.join();
  if (!cited.value.isOfNow() || !isEarned || !areLinesSeen) return claimIdentityRun(state, ctx, given);
  const at = state.readAt(...documents, ...Object.values(stated).flat());
  const held = (told: boolean | null | undefined) => (typeof told === "boolean" ? Number(told) : null);
  const stating = "identifiers" in basis ? JSON.stringify(stated) : null;
  return inTransaction(state, ctx, (tx) => {
    const used = documentsInUse(state.record, ctx, documents);
    if (!used.ok) return used;
    const id = must(allocateId(tx, IDENTITY_CLAIM_ID, state.year(), null), "a claim's id") as IdentityClaimId;
    runIn(
      tx,
      sql`INSERT INTO ${IDENTITY_CLAIM} (id, a, b, kind, basis, grade, note, valid, documents, lines, author, made_at, stated_in, corroborated, a_in_text, b_in_text) VALUES (${id}, ${a.id}, ${b.id}, ${kind}, ${JSON.stringify(basis)}, ${JSON.stringify(grade)}, ${note}, ${JSON.stringify(valid)}, ${JSON.stringify(documents)}, ${JSON.stringify(lines)}, ${ctx.caller}, ${at}, ${stating}, ${"corroborated" in basis ? Number(found === "post_shared") : null}, ${held(inText?.a)}, ${held(inText?.b)})`,
    );
    return accept(claimOf(state, ctx, runIn(tx, sql`SELECT * FROM ${IDENTITY_CLAIM} WHERE id = ${id}`)[0] as Row));
  });
}

/** Withdraws a standing claim the call may see, the withdrawal kept; the cluster, derived at each read, follows. */
export async function withdrawIdentityClaimRun(
  state: PeopleState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly claim: IdentityClaimId },
  "arguments_malformed" | "not_a_member" | "claim_unknown" | "text_malformed"
> {
  const args = parseWithdrawClaim(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const row = claimRow(state, args.value.claim);
  if (row === null || row.withdrawn_at !== null || !claimSeen(state, ctx, row)) return refuse("claim_unknown");
  const reason = memberReason(args.value.reason);
  if (reason === null) return refuse("text_malformed", aboutField("reason"));
  const id = text(row.id) as IdentityClaimId;
  return inTransaction(state, ctx, (tx) => {
    runIn(
      tx,
      sql`UPDATE ${IDENTITY_CLAIM} SET withdrawn_by = ${ctx.caller}, withdrawn_at = ${state.now()}, withdrawn_reason = ${reason} WHERE id = ${id}`,
    );
    return accept({ claim: id });
  });
}

/** A person's cluster, derived from the standing "same as" claims the call sees, transitively within the component;
 *  undetermined where a standing "not the same as" claim joins two records inside it. */
// canon:yg3g45 — The identity cluster is derived, rebuilt whenever a claim changes
// canon:gjfcpz — Identity cluster
export function clusterOf(state: PeopleState, ctx: CallContext, person: EntityId): IdentityCluster {
  const records = new Set<EntityId>([person]);
  const claims = new Map<string, IdentityClaim>();
  const against: IdentityClaim[] = [];
  const names = namesRead(state, ctx);
  // A record added while the set is walked is walked in its turn.
  for (const record of records)
    for (const claim of claimsOn(state, ctx, record, names)) {
      if (claim.kind === "not_same_as") against.push(claim);
      if (claim.kind !== "same_as") continue;
      claims.set(claim.id, claim);
      records.add(claim.a).add(claim.b);
    }
  const apart = against.filter((claim) => records.has(claim.a) && records.has(claim.b));
  const removed = claimsGone(state, ctx, records);
  if (apart.length > 0) {
    for (const claim of apart) claims.set(claim.id, claim);
    return { person, undetermined: true, claims: [...claims.values()], removed };
  }
  return { person, records: [...records].sort(), claims: [...claims.values()], removed };
}

export async function identityOfRun(
  state: PeopleState,
  ctx: CallContext,
  given: unknown,
): Answer<IdentityCluster, "arguments_malformed" | "entity_refused"> {
  const args = parsePersonArgs(given);
  if (!args.ok) return args;
  const person = personOf(state, ctx, args.value.person);
  if (person === null) return refuse("entity_refused");
  return accept(clusterOf(state, ctx, person.id));
}

/** The offices and bodies a person's standing posts lead to, by every one the call may see. */
function postsOf(state: PeopleState, ctx: CallContext, person: EntityId): readonly string[] {
  const posts: string[] = [];
  for (let after: string | null = null; ; ) {
    const read = linesConcerning(state.organisations, ctx, person, ["holds"], "from", after, 1000);
    const { lines, more } = must(read, "a person's posts");
    posts.push(...lines.map((line) => line.to.entity));
    after = lines.at(-1)?.id ?? null;
    if (!more || after === null) return posts;
  }
}

/** The records that may be the same person: those sharing a name (the label or an alias) or an identifier with this
 *  one, each explained field by field (identifiers, names, posts, dates) and with the letter a claim on that ground
 *  would earn, never a probability; reached through no relation, and writing nothing. */
// canon:96be7r — A possible match is explained field by field, never with a probability
// canon:a345cf — Identity resolution never passes through a relation
export async function samePersonCandidatesRun(
  state: PeopleState,
  ctx: CallContext,
  given: unknown,
): Answer<readonly Candidate[], "arguments_malformed" | "entity_refused"> {
  const args = parseCandidates(given);
  if (!args.ok) return args;
  const limit = args.value.limit;
  if (!Number.isInteger(limit) || limit < 1 || limit > 50) return refuse("arguments_malformed");
  const person = personOf(state, ctx, args.value.person);
  if (person === null) return refuse("entity_refused");
  const found = new Set<EntityId>();
  for (const name of [person.label, ...person.aliases]) {
    const same = await call(state.ops, ctx, entitiesByAlias, { alias: name });
    if (same.ok) for (const one of same.value) if (one.kind === "person" && one.id !== person.id) found.add(one.id);
  }
  const today = state.now().slice(0, 19).concat("Z");
  for (const identifier of person.identifiers) {
    const held = await call(state.ops, ctx, entityByIdentifier, {
      space: identifier.space,
      value: identifier.value,
      at: today,
    });
    if (held.ok && held.value.found === "entity" && held.value.entity !== person.id) found.add(held.value.entity);
  }
  const dated = (id: EntityId) =>
    factsOfPerson(state, ctx, id)
      .filter(
        ({ kind, withdrawn, inText }) =>
          withdrawn === null && inText !== false && (kind === "birth" || kind === "death"),
      )
      .map((fact) => `${fact.kind} ${fact.value}`);
  const out: Candidate[] = [];
  const posts = postsOf(state, ctx, person.id);
  const held = new Set(posts);
  const names = namesRead(state, ctx);
  // An office is told by its name: by its id nobody could tell two people apart.
  const named = (offices: readonly string[]) =>
    [...new Set(offices)].map((office) => entityAt(state, ctx, office)?.label ?? office).join(", ");
  for (const id of [...found].sort()) {
    if (out.length === limit) break;
    const other = personOf(state, ctx, id);
    if (other === null) continue;
    const ids = (one: typeof person) => one.identifiers.map((x) => `${x.space}:${x.value}`);
    const called = (one: typeof person) => [...new Set([one.label, ...one.aliases])].join(", ");
    const sharedIds = ids(person).filter((x) => ids(other).includes(x));
    const sharedNames = namesCompared(names(person.id), names(other.id)) !== "name_differs";
    const theirs = postsOf(state, ctx, other.id);
    const sharedPost = theirs.some((x) => held.has(x));
    const fields = [
      { field: "identifiers", here: ids(person).join(", "), there: ids(other).join(", ") },
      { field: "names", here: called(person), there: called(other) },
      { field: "posts", here: named(posts), there: named(theirs) },
      { field: "dates", here: dated(person.id).join(", "), there: dated(other.id).join(", ") },
    ];
    const earns = sharedIds.length > 0 ? "A" : sharedNames && sharedPost ? "B" : sharedNames ? "C" : "D";
    out.push({ person: other.id, fields, earns: connection(earns) });
  }
  return accept(out);
}
