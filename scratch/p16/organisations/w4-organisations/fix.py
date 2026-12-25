import re
def sub(path, pairs):
    s=open(path).read()
    for a,b in pairs:
        assert s.count(a)==1,(path,s.count(a),a[:80])
        s=s.replace(a,b)
    open(path,'w').write(s)

sub('src/tables.ts',[
(""" *  that bound it. Which entity it led to is not kept: with both, the row would say the line. */""",
""" *  that bound it; and of one from a source's row a digest of the row's system and key, by which the machine doesn't write
 *  it again. Which entity it led to is not kept: with both, the row would say the line. */"""),
("cited INTEGER NOT NULL, events TEXT NOT NULL)`,\n    sql`CREATE INDEX ${t}_by_line ON ${t} (line)`,",
 "cited INTEGER NOT NULL, events TEXT NOT NULL, source TEXT)`,\n    sql`CREATE INDEX ${t}_by_line ON ${t} (line)`,\n    sql`CREATE INDEX ${t}_by_source ON ${t} (source)`,"),
(""" *  before its entity is created (`office` null, the claim's time in `made_at`), then filled with the entity. */""",
""" *  before its entity is created (`office` null, the first claim's time in `made_at`), then filled with the entity. */"""),
(""" *  and when, and how it was taken up, by whom, when and what it made, or who set it aside, when and why. */""",
""" *  and when, and how it was taken up, by whom, when and what it made, or who set it aside, when and why. It holds what
 *  the line made of it says, so it goes when that line is expunged. */"""),
("""  "proposal",
  "exported",
  "mutable",
  [],""","""  "proposal",
  "exported",
  "mutable",
  ["id"],"""),
])

sub('src/expunge.ts',[
("""// its disclosures and what the machine noticed of it in the same act.
""","""// its disclosures and what the machine noticed of it in the same act; a line taken up from a proposal, that proposal.
"""),
("  MEMBER_TIE_WITHDRAWAL,\n  TIE_DISCLOSURE","  MEMBER_TIE_WITHDRAWAL,\n  PROPOSAL,\n  TIE_DISCLOSURE"),
("""        ]
      : []),
  ];""","""        ]
      : // The proposal a line was taken up from holds all that the line says.
        // canon:d5kpaf — An expunging leaves a tombstone, never the content
        state
          .rows(sql`SELECT id FROM ${PROPOSAL} WHERE made = ${line}`)
          .map(({ id }) => ({ table: PROPOSAL, key: { id: text(id) }, held: true }))),
  ];"""),
])

sub('src/lines.ts',[
('import type { Id, Instant, Refused } from "@civicsmith/kernel-grammar";','import { type Id, type Instant, type Refused, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";'),
("""  let assertion: Grade;
  let fromGrade: Grade;""","""  // canon:t1a1pt — Line kinds are a closed list, revised only by a deliberate change to the specification
  if (kind === "associate_of" && !("passage" in basis)) return no("basis_refused");
  let assertion: Grade;
  let fromGrade: Grade;"""),
("""    if (statement === null) return no("text_malformed", "statement");
""","""    if (statement === null) return no("text_malformed", "statement");
    const contact = contactIn(state, statement);
    if (contact !== null) return no(contact, "statement");
"""),
("""/** Keeps beside the tombstone of a line which entity it led from and what it was seen by, in the transaction that
 *  expunges it; of a declared tie, nothing. */""","""/** What is kept of a source's row whose line was expunged: a digest of the row's system and key. */
export const sourceDigest = (key: string): Sha256Hex => sha256(key);

/** Keeps beside the tombstone of a line which entity it led from, what it was seen by and a digest of the source's row
 *  it was from, in the transaction that expunges it; of a declared tie, nothing. */"""),
("""    events: JSON.stringify([...new Set(events)]),
""","""    events: JSON.stringify([...new Set(events)]),
    source: row.source_key === null ? null : sourceDigest(text(row.source_key)),
"""),
])

sub('src/validity.ts',[
("""/** Takes a validity from outside, and answers it as held with the events it names, or why it is refused: not the common
 *  form, a bound with both a value and an event, its end before its start, or no zone where one is needed
 *  (`validity_malformed`); or an event unknown, unseen, or not of a kind that bounds (`event_unknown`). */
// canon:n8z056 — A line carries validity in the common form; a missing end date is "not stated", never "current"
export function judgeValidity(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): { readonly held: HeldValidity; readonly events: readonly string[] } | "validity_malformed" | "event_unknown" {
""","""/** Takes a validity from outside, and answers it as it would be held, or `null` where it is not of the common form, a
 *  bound gives both a value and an event, or no zone is held where one is needed. Neither its events nor the order of
 *  its bounds are judged. */
// canon:n8z056 — A line carries validity in the common form; a missing end date is "not stated", never "current"
export function validityGiven(state: OrgState, given: unknown): HeldValidity | null {
"""),
])
s=open('src/validity.ts').read()
a=s.index("export function validityGiven"); b=s.index("/** A held validity as a read answers it:")
s=s[:a]+'''export function validityGiven(state: OrgState, given: unknown): HeldValidity | null {
  const json = asJson(given);
  if (!isObject(json) || Object.keys(json).some((key) => key !== "valid") || !isObject(json.valid)) return null;
  const v = json.valid;
  if (Object.keys(v).some((key) => !["from", "to", "precision", "zone"].includes(key))) return null;
  const precision = v.precision === undefined || v.precision === null ? "day" : v.precision;
  if (typeof precision !== "string" || !(PRECISIONS as readonly string[]).includes(precision)) return null;
  const p = precision as Precision;
  const zone = v.zone === undefined || v.zone === null ? state.zone() : v.zone;
  if (typeof zone !== "string") return null;
  const read = (bound: unknown): HeldBound | undefined => {
    if (bound === undefined || bound === null) return null;
    if (typeof bound === "string") return "refused" in bounds(moment(bound, p, zone)) ? undefined : bound;
    if (!isObject(bound)) return undefined;
    const hasValue = bound.value !== undefined && bound.value !== null;
    const hasEvent = bound.event !== undefined && bound.event !== null;
    if (hasValue === hasEvent) return undefined;
    if (hasValue)
      return typeof bound.value === "string" && Object.keys(bound).length === 1 ? read(bound.value) : undefined;
    if (Object.keys(bound).some((key) => key !== "event" && key !== "edge")) return undefined;
    if (bound.edge !== "start" && bound.edge !== "end") return undefined;
    // Whether it names an event at all is for the judging to ask.
    return { event: bound.event as string, edge: bound.edge };
  };
  const from = read(v.from);
  const to = read(v.to);
  return from === undefined || to === undefined ? null : { valid: { from, to, precision: p, zone } };
}

/** Takes a validity from outside, and answers it as held with the events it names, or why it is refused: not of the
 *  form (`validityGiven`), or its end before its start (`validity_malformed`); or an event unknown, unseen, or not of a
 *  kind that bounds (`event_unknown`). */
export function judgeValidity(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): { readonly held: HeldValidity; readonly events: readonly string[] } | "validity_malformed" | "event_unknown" {
  const held = validityGiven(state, given);
  if (held === null) return "validity_malformed";
  const { from, to, precision, zone } = held.valid;
  const events: string[] = [];
  const ends: (When | null)[] = [];
  for (const bound of [from, to]) {
    if (bound === null || typeof bound === "string") {
      ends.push(bound === null ? null : moment(bound, precision, zone));
      continue;
    }
    const event = eventOf(state.time, ctx, bound.event);
    if (!event.ok || !BOUNDING_KINDS.has(event.value.kind)) return "event_unknown";
    events.push(event.value.id);
    ends.push(whenOf(event.value));
  }
  const [start, end] = [ends[0] ?? null, ends[1] ?? null];
  if (start !== null && end !== null && compare(start, end) === "after") return "validity_malformed";
  return { held, events };
}

'''+s[b:]
open('src/validity.ts','w').write(s)

sub('src/line-acts.ts',[
("import type { DUMMY }","") if False else ('import type { Line, LineId, LineKind, SourceRowRefusal } from "../contract.ts";\n','import type { Line, LineId, LineKind, SourceRowRefusal } from "../contract.ts";\nimport { seenByRemoved } from "./above.ts";\n'),
("  refusalOf,\n  withdrawalOf,","  refusalOf,\n  sourceDigest,\n  withdrawalOf,"),
('import { isObject, json, memberText, pageLimit, text } from "./shapes.ts";','import { seesEvent } from "./removed.ts";\nimport { isObject, json, memberText, pageLimit, text } from "./shapes.ts";'),
('import { LINE } from "./tables.ts";\nimport { type HeldValidity, judgeValidity } from "./validity.ts";','import { LINE, LINE_REMOVED } from "./tables.ts";\nimport { type HeldValidity, validityGiven } from "./validity.ts";'),
("""/** Whether a row states what the line held from it states: its kind, ends, role, capacity and validity. */
function isAsHeld(state: OrgState, ctx: CallContext, held: Row, row: Readonly<Record<string, unknown>>): boolean {
  const valid = judgeValidity(state, ctx, row.valid);
  return (
    typeof valid !== "string" &&
    saidOf(valid.held) ===""","""/** Whether a row states what the line held from it states: its kind, ends, role, capacity and validity. The validity is
 *  compared as stated, not judged again: an event bounding it may since have moved, and the row says what it said. */
function isAsHeld(state: OrgState, held: Row, row: Readonly<Record<string, unknown>>): boolean {
  const valid = validityGiven(state, row.valid);
  return (
    valid !== null &&
    saidOf(valid) ==="""),
(""" *  A row refused leaves the line held from it as it stands. A line a member withdrew is not written again by a row that
 *  states what it stated. */""",""" *  A row refused leaves the line held from it as it stands. A line a member withdrew is not written again by a row that
 *  states what it stated, nor any line by a row of which one was expunged. */"""),
("""    // The last line the source's row was held as: standing, or withdrawn by a member, since a correction adds another.
""","""    // The last line held from the source's row: standing, or withdrawn by a member, since a correction adds another; one
    // that a correction withdrew only where the line that took its place was expunged.
"""),
("""    if (held !== undefined && isAsHeld(state, ctx, held, row)) {
      out.push({ key, held: text(held.id) as LineId });
      continue;
    }
""","""    const withdrawal = held === undefined ? null : withdrawalOf(state, held);
    if (held !== undefined && withdrawal?.replacedBy === undefined && isAsHeld(state, held, row)) {
      out.push({ key, held: text(held.id) as LineId });
      continue;
    }
    // Nothing left tells what an expunged line said, so the machine can't tell whether the row says it again, and writes
    // nothing more from it; that one was removed is told as the reads tell it.
    // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
    // canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
    const removed = state.rows(sql`SELECT * FROM ${LINE_REMOVED} WHERE source = ${sourceDigest(keyOf(row))}`);
    if (removed.length > 0) {
      const isSeen = removed.every((one) =>
        seenByRemoved(state, one).events.every((event) => seesEvent(state, ctx, event)),
      );
      out.push({ key, refused: isSeen ? "line_expunged" : "event_unknown", detail: null });
      continue;
    }
"""),
("    const standing = held !== undefined && withdrawalOf(state, held) === null ? held : null;","    const standing = held !== undefined && withdrawal === null ? held : null;"),
])
sub('src/removed.ts',[("\nfunction seesEvent(","\nexport function seesEvent(")])

sub('src/proposals.ts',[
('import { canonicalJson, type Instant, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";',
 'import { canonicalJson, type Instant, type JsonValue, type Outcome, type Refused } from "@civicsmith/kernel-grammar";'),
('import { sql } from "@civicsmith/kernel-store";','import { parseActor, sql } from "@civicsmith/kernel-store";'),
('import { kindOf } from "./declare.ts";','import { CAPACITIES, kindOf, LINE_KINDS, LINE_ROLES, oneOf } from "./declare.ts";'),
('import { isObject, json, keysAre, memberText,','import { isObject, json, keysAre, LIST_MAX, memberText,'),
("""/** A proposal from outside or as held,""","""/** The letters each scale of a grade has. */
const LETTERS: Readonly<Record<string, readonly unknown[]>> = {
  capture: ["A", "B", "C", null],
  connection: ["A", "B", "C", "D", null],
};

/** Whether a value from outside is a grade. */
function isGrade(value: unknown): boolean {
  if (!isObject(value) || typeof value.scale !== "string") return false;
  if (value.scale === "testimony")
    return (
      keysAre(value, ["scale", "letter", "author"]) &&
      value.letter === "D" &&
      typeof value.author === "string" &&
      parseActor(value.author).ok
    );
  return keysAre(value, ["scale", "letter"]) && (LETTERS[value.scale] ?? []).includes(value.letter);
}

/** Whether a value from outside explains a match field by field, and by nothing else. */
// canon:96be7r — A possible match is explained field by field, never with a probability
const isCandidate = (value: unknown): value is Candidate =>
  isObject(value) &&
  keysAre(value, ["person", "fields", "earns"]) &&
  isGrade(value.earns) &&
  Array.isArray(value.fields) &&
  value.fields.length <= LIST_MAX &&
  value.fields.every(
    (one) =>
      isObject(one) &&
      keysAre(one, ["field", "here", "there"]) &&
      Object.values(one).every((said) => typeof said === "string"),
  );

/** Whether what a proposed line says is of the closed lists; one that its kind needs and that is not said is left to the
 *  member who takes it up. */
// canon:t1a1pt — Line kinds are a closed list, revised only by a deliberate change to the specification
// canon:z4kz1j — Product packages are written in strict TypeScript
const isInLists = ({ kind, role, capacity }: Extract<OrganisationsProposal, { line: unknown }>["line"]): boolean =>
  oneOf(LINE_KINDS, kind) &&
  (role === null || oneOf(LINE_ROLES[kind] ?? [], role)) &&
  (capacity === null || oneOf(CAPACITIES, capacity));

/** A proposal from outside or as held,"""),
("""): OrganisationsProposal | "arguments_malformed" | "entity_refused" | "passage_unknown" {
  if (!isObject(value) || Object.keys(value).length !== 1) return "arguments_malformed";""",
"""): Outcome<OrganisationsProposal, "arguments_malformed" | "entity_refused" | "passage_unknown", OffendingItems> {
  if (!isObject(value) || Object.keys(value).length !== 1) return refuse("arguments_malformed");"""),
('label === null) return "arguments_malformed";\n    if (!state.sees(ctx, at.document)) return "passage_unknown";\n    return { person: { label, passage: at } };',
 'label === null) return refuse("arguments_malformed");\n    if (!state.sees(ctx, at.document)) return refuse("passage_unknown");\n    return accept({ person: { label, passage: at } });'),
('"passage"]) || at === null) return "arguments_malformed";\n    if (entityAt(state, ctx, p.from) === null || entityAt(state, ctx, p.to) === null) return "entity_refused";\n    if (!state.sees(ctx, at.document)) return "passage_unknown";\n    return { line: { ...(p as unknown as Extract<OrganisationsProposal, { line: unknown }>["line"]), passage: at } };',
 '"passage"]) || at === null)\n      return refuse("arguments_malformed");\n    for (const end of ["from", "to"] as const)\n      if (entityAt(state, ctx, p[end]) === null) return refuse("entity_refused", aboutField(end));\n    if (!state.sees(ctx, at.document)) return refuse("passage_unknown");\n    return accept({\n      line: { ...(p as unknown as Extract<OrganisationsProposal, { line: unknown }>["line"]), passage: at },\n    });'),
('''    if (!keysAre(p, ["a", "candidate"]) || !isObject(p.candidate)) return "arguments_malformed";
    if (entityAt(state, ctx, p.a) === null || entityAt(state, ctx, p.candidate.person) === null)
      return "entity_refused";
    return value as unknown as OrganisationsProposal;
  }
  return "arguments_malformed";''','''    if (!keysAre(p, ["a", "candidate"]) || !isCandidate(p.candidate)) return refuse("arguments_malformed");
    if (entityAt(state, ctx, p.a) === null) return refuse("entity_refused", aboutField("a"));
    if (entityAt(state, ctx, p.candidate.person) === null) return refuse("entity_refused", aboutField("person"));
    return accept(value as unknown as OrganisationsProposal);
  }
  return refuse("arguments_malformed");'''),
('  return typeof read !== "string" || !UNSEEN.includes(read);','  return read.ok || !UNSEEN.includes(read.code);'),
('''  if (typeof read === "string") return refuse(read);
  const cited = await citedProposal(state, ctx, read);''','''  if (!read.ok) return read;
  if ("line" in read.value && !isInLists(read.value.line)) return refuse("arguments_malformed");
  const cited = await citedProposal(state, ctx, read.value);'''),
('''  const content = judged(state, ctx, uptake.value.uptake === "as_proposed" ? held : uptake.value.content);
  if (typeof content === "string") return refuse(content);
''','''  const read = judged(state, ctx, uptake.value.uptake === "as_proposed" ? held : uptake.value.content);
  if (!read.ok) return read;
  const content = read.value;
'''),
('import type { CitationRefused, ContactInText, LineId, OrganisationsProposal }','import type { Candidate, CitationRefused, ContactInText, LineId, OrganisationsProposal }'),
])
sub('src/proposals.ts',[(', type Outcome, type Refused }',', type Outcome }')])

sub('src/ties.ts',[
('''  const entities: EntityId[] = [];
  for (const id of args.value.entities) {
    const entity = entityAt(state, ctx, id);
    if (entity === null) return refuse("entity_refused");
    if (!entities.includes(entity.id)) entities.push(entity.id);
  }
''','''  const entities: EntityId[] = [];
  const none: Id<string>[] = [];
  for (const id of args.value.entities) {
    const entity = entityAt(state, ctx, id);
    if (entity === null) none.push(id as Id<string>);
    else if (!entities.includes(entity.id)) entities.push(entity.id);
  }
  if (none.length > 0) return refuse("entity_refused", { items: none });
'''),
("    begin: () => {},\n",""),
])
sub('src/passes.ts',[
("and its work as a pass begins, on each unit\n","and its work on each unit\n"),
("  readonly begin: (tx: Transaction, pass: number) => void;\n",""),
("      work.begin(tx, begun);\n",""),
])
sub('src/shapes.ts',[
("/** The most characters a reason, a derivation or a denominator holds. */","/** The most characters a reason, a note or a statement holds. */"),
("/** The most characters a label, a party's words as written or what money buys holds. */","/** The most characters a person's label or a line's title holds. */"),
])
sub('src/declare.ts',[
("""/** The kind of the ids by which organisations' own rows are told apart where nothing they say may be: what is kept of a
 *  line removed. */""","""/** The kind of the ids by which organisations' own rows are told apart where nothing they say may be: what is kept of a
 *  line removed, whose id is a page's position, and the item about a member's tie, whose id is its key. */"""),
])
sub('src/items.ts',[
("  const kinds = ties.map((tie) => text(state.rows(sql`SELECT kind FROM ${MEMBER_TIE} WHERE id = ${tie}`)[0]?.kind));\n",
"""  const kinds = ties.map((tie) => text(state.rows(sql`SELECT kind FROM ${MEMBER_TIE} WHERE id = ${tie}`)[0]?.kind));
  // How many are of each kind, under the kind's code: a code given as a value would reach the member unsaid.
  // canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
  const ofKinds = Object.fromEntries(TIE_KINDS.map((kind) => [kind, kinds.filter((one) => one === kind).length]));
"""),
('        kinds: [...new Set(kinds)].join(", "),\n','        ...ofKinds,\n'),
('import { discloseTie, PACKAGE_NAME } from','import { discloseTie, PACKAGE_NAME, TIE_KINDS } from'),
])

sub('src/structure.ts',[
("""/** Who held an office on a date, over its `holds` lines alone: the one line that covers the date; or undetermined,
 *  naming the lines read,""","""/** Who held an office on a date, over its `holds` lines alone: the one line that covers the date; or undetermined,
 *  naming every line read, those that cover the date and those that may before the rest,"""),
("  const named = [...held, ...undetermined.map((one) => one.line)].map((line) => line.id);\n",
 "  const covering = [...held, ...undetermined.map((one) => one.line)].map((line) => line.id);\n  const named = [...new Set([...covering, ...read.lines.map((line) => line.id)])];\n"),
("""/** An organisation's staffing as of a date: the `holds` lines to it and to its parts (as `part_of` lines hold then),
""","""/** An organisation's staffing as of a date: the `holds` lines to it and to its parts (as `part_of` lines hold then);
 *  among those undetermined, the ones to what may be a part of it, with why that can't be told, where nothing else is;
"""),
("""    for (const line of sortAt(parts.lines.map(bare), at).held)
      if ("entity" in line.from && !units.includes(line.from.entity)) units.push(line.from.entity);
  }
""","""    const sorted = sortAt(parts.lines.map(bare), at);
    for (const line of sorted.held)
      if ("entity" in line.from && !units.includes(line.from.entity)) units.push(line.from.entity);
    for (const { line, why } of sorted.undetermined)
      if ("entity" in line.from && !mayBe.has(line.from.entity)) mayBe.set(line.from.entity, why);
  }
"""),
("""  let budget = FANOUT;
  let truncated = false;
""","""  // What may be a part, each with why it can't be told.
  // canon:8ghvb1 — Undetermined is a first-class answer
  const mayBe = new Map<EntityId, string>();
  let budget = FANOUT;
  let truncated = false;
"""),
("""    undetermined.push(...sorted.undetermined);
  }
""","""    undetermined.push(...sorted.undetermined);
  }
  // A part added to the map as it is walked is reached in its turn.
  for (const [unit, why] of mayBe) {
    if (truncated) break;
    if (units.includes(unit)) continue;
    const read = linesAt(state, ctx, unit, ["holds", "part_of"], "to", false, budget);
    budget -= read.lines.length;
    truncated ||= read.more;
    const sorted = sortAt(read.lines.map(bare), at);
    for (const one of [...sorted.held.map((line) => ({ line, why })), ...sorted.undetermined]) {
      if (one.line.kind === "holds") undetermined.push(one);
      else if ("entity" in one.line.from && !mayBe.has(one.line.from.entity)) mayBe.set(one.line.from.entity, one.why);
    }
  }
"""),
])

s=open('src/offices.ts').read()
a=s.index("/** How long a claim on an entry stands"); b=s.index("/** Creates an office entity, with its row, for each")
s=s[:a]+'''/** The entity made for an entry whose claim was left open since the time given, by a call that stopped before it filled
 *  the row, or `null`: an office of the entry's label that was registered since and that no row keys. */
function madeFor(state: OrgState, ctx: CallContext, label: string, since: Instant): EntityId | null {
  // An entity's instant may be kept to the second.
  const from = Math.floor(Date.parse(since) / 1000) * 1000;
  const found = entitiesNamed(state.entities, ctx, [label]).find(
    ({ id, kind, registered }) =>
      kind === "office" &&
      Date.parse(registered) >= from &&
      state.rows(sql`SELECT 1 AS k FROM ${SEEDED_OFFICE} WHERE office = ${id}`).length === 0,
  );
  return found?.id ?? null;
}

'''+s[b:]
a=s.index("    // The entry is claimed before its entity is created"); b=s.index("  }\n  return accept({ created, held });")
s=s[:a]+'''    const at = sql`profile = ${entry.profile} AND entry = ${entry.entry}`;
    const name = JSON.stringify([entry.profile, entry.entry]);
    const [row] = state.rows(sql`SELECT office, made_at FROM ${SEEDED_OFFICE} WHERE ${at}`);
    // A claim held by no call going on now is one that a call left as it stopped, and is taken over at once.
    if ((row !== undefined && row.office !== null) || state.seeding.has(name)) {
      held += 1;
      continue;
    }
    state.seeding.add(name);
    try {
      // The entry is claimed before its entity is created, in a call of its own to entities, so a second call meanwhile
      // finds it held; and the claim keeps its first time, by which an entity already made for it is found.
      if (row === undefined)
        inTransaction(state, ctx, (tx) => {
          runIn(
            tx,
            sql`INSERT INTO ${SEEDED_OFFICE} (profile, entry, office, made_at) VALUES (${entry.profile}, ${entry.entry}, NULL, ${state.now()})`,
          );
          return accept(true);
        });
      let office = row === undefined ? null : madeFor(state, ctx, entry.label, text(row.made_at) as Instant);
      if (office === null) {
        const made = await call(state.ops, ctx, createEntity, { kind: "office", label: entry.label, aliases: [] });
        if (!made.ok) {
          inTransaction(state, ctx, (tx) => {
            runIn(tx, sql`DELETE FROM ${SEEDED_OFFICE} WHERE ${at}`);
            return accept(true);
          });
          // The label is the profile's words; any other refusal of these fixed arguments is a defect here.
          // canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
          if (made.code === "text_malformed") return refuse("text_malformed", aboutField(entry.entry));
          throw new TypeError(`organisations: seeding an office was refused (${made.code})`);
        }
        office = made.value.written.entity;
      }
      const seeded = office;
      const now = state.now();
      inTransaction(state, ctx, (tx) => {
        runIn(tx, sql`UPDATE ${SEEDED_OFFICE} SET office = ${seeded}, made_at = ${now} WHERE ${at}`);
        return accept(true);
      });
      created.push({
        office: seeded,
        rule: { profile: entry.profile, entry: entry.entry },
        machineWritten: true,
        at: now,
      });
    } finally {
      state.seeding.delete(name);
    }
'''+s[b:]
s=s.replace('import { createEntity, type EntityId } from "@civicsmith/substrate-entities";','import { createEntity, type EntityId, entitiesNamed } from "@civicsmith/substrate-entities";')
open('src/offices.ts','w').write(s)
sub('src/state.ts',[
("  readonly slots: Slots = {","  /** The profiles' entries whose office a call going on now is creating. */\n  readonly seeding = new Set<string>();\n  readonly slots: Slots = {"),
("startup. It holds nothing read from storage, so nothing outlives a request.","startup. It holds nothing read from storage, and what a call notes in it goes as the call ends, so nothing outlives a\n// request."),
])

sub('contract.ts',[
("(the\n *  line's, and one whose ids mark its own rows and are answered as positions alone)","(the\n *  line's, and one whose ids mark its own rows and tell nothing of them)"),
("""/** Why one source row was not written: no identifier backs it, or a field is refused as `recordLine` refuses it. */
export type SourceRowRefusal =
  | BasisRefused""","""/** A line from that source's row was expunged, so the machine writes none from the row again: nothing that is left tells
 *  whether the row says the same still. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export type LineExpunged = "line_expunged";

/** Why one source row was not written: no identifier backs it, a line from it was expunged, or a field is refused as
 *  `recordLine` refuses it. */
export type SourceRowRefusal =
  | BasisRefused
  | LineExpunged"""),
(""" *  written as a new line. Rows two of which""",""" *  written as a new line. Once a line from a row was expunged, no new line is written from that row, whatever it states;
 *  what still stands from it stays, and a member may record another line. Rows two of which"""),
(""" *  it was seen (`linesRemovedOf`, `lineSeenBy`), and nothing else it said; of a member's declared tie not even that.
""",""" *  it was seen (`linesRemovedOf`, `lineSeenBy`), and of one from a source's row a digest of the row's system and key,
 *  by which `importSourceLines` doesn't write it again; and nothing else it said, the proposal it was taken up from
 *  expunged with it. Of a member's declared tie not even that is kept.
"""),
])
