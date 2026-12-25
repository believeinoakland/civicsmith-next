import re
def sub(path, pairs):
    s=open(path).read()
    for a,b in pairs:
        assert s.count(a)==1,(path,s.count(a),a[:80])
        s=s.replace(a,b)
    open(path,'w').write(s)

sub('src/inforce.ts',[
('import { basisSeen, copySeen, normFrom, periodSeen, portionRow, portionSeen } from "./norms.ts";',
 'import { basisSeen, copySeen, knownSeen, normFrom, periodSeen, portionRow, portionSeen } from "./norms.ts";'),
('import { retrievalDays } from "./retrieval.ts";','import { retrievalsBetween } from "./retrieval.ts";'),
('''/** A bound read as days: its band, not stated, or an event with no date the call may read. */
type Read =
  | { readonly days: { readonly earliest: string | null; readonly latest: string | null } }
''','''/** The days a bound or an event may fall on, both included, each `null` where the band is open there. */
type Days = { readonly earliest: string | null; readonly latest: string | null };

/** A bound read as days: its band, not stated, or an event with no date the call may read. */
type Read =
  | { readonly days: Days }
'''),
('function eventDays(state: NormsState, ctx: CallContext, event: string) {','function eventDays(state: NormsState, ctx: CallContext, event: string): Days | null {'),
('''/** The standing known-through records of the version whose source the call may see, the latest date first. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
const knownRows = (state: NormsState, ctx: CallContext, norm: string): readonly Row[] =>
  state
    .rows(sql`SELECT * FROM ${KNOWN} WHERE norm = ${norm} ORDER BY through DESC, write_order DESC`)
    .filter((row) => notWithdrawn(state, row.id) && state.sees(ctx, json<CitedPassage>(row.source).document));
''','''/** The standing known-through records of the version the call may see, by `knownSeen`, the latest date first. */
const knownRows = (state: NormsState, ctx: CallContext, norm: Row): readonly Row[] =>
  state
    .rows(sql`SELECT * FROM ${KNOWN} WHERE norm = ${text(norm.id)} ORDER BY through DESC, write_order DESC`)
    .filter((row) => notWithdrawn(state, row.id) && knownSeen(state, ctx, norm, row));
'''),
('''function knownThrough(
  state: NormsState,
  ctx: CallContext,
  norm: string,
)''','''function knownThrough(
  state: NormsState,
  ctx: CallContext,
  norm: Row,
)'''),
('''/** The versions of the instrument held and seen that start later than the copy's current-through date. */
''','''/** The days a version may have started on, as the call may read them: those of its period's start, or, where that
 *  states none, those its two captures leave; `null` where neither gives any. */
// canon:yvha88 — What a period rests on is recorded: a cited passage, or an enactment event
// canon:e1j1fb — A version resting on two captures starts between them, and never takes an enactment date it does not have
function startDays(state: NormsState, ctx: CallContext, row: Row): Days | null {
  const start = readBound(state, ctx, periodSeen(state, ctx, json<C.Period>(row.period)).start);
  if ("days" in start) return start.days;
  const captures = "unstated" in start ? captureDays(state, ctx, row) : null;
  if (captures === null) return null;
  return { earliest: captures.after === null ? null : addDays(captures.after, 1), latest: captures.through };
}

/** The versions of the instrument held and seen that start later than the copy's current-through date. */
'''),
('''    if (other.id === row.id) return false;
    const start = periodSeen(state, ctx, json<C.Period>(other.period)).start;
    if (!start.stated || !("date" in start)) return false;
    const earliest = dayBand(start.date as AsJson<DateTime>).earliest;
    return earliest !== null && earliest > through;
''','''    const earliest = other.id === row.id ? null : (startDays(state, ctx, other)?.earliest ?? null);
    return earliest !== null && earliest > through;
'''),
('''/** One version against a date. */
''','''/** One version against a date, or a portion of it, the overrides of that portion included. */
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
function versionAt(state: NormsState, ctx: CallContext, row: Row, path: string | null, date: string): C.InForceAnswer {
  const answer = boundedAt(state, ctx, row, path, date);
  if (path === null || answer.answer === "not_in_force" || "textNotHeld" in answer.reason) return answer;
  return overriddenAt(state, ctx, text(row.id), path, date) ?? answer;
}

/** One version, or a portion of it, against a date, by what bounds it alone. */
'''),
('function versionAt(state: NormsState, ctx: CallContext, row: Row, path: string | null, date: string): C.InForceAnswer {\n  const id = text(row.id);',
 'function boundedAt(state: NormsState, ctx: CallContext, row: Row, path: string | null, date: string): C.InForceAnswer {\n  const id = text(row.id);'),
('    const known = knownThrough(state, ctx, id);\n','    const known = knownThrough(state, ctx, row);\n'),
('''  if (path !== null) {
    const overridden = overriddenAt(state, ctx, id, path, date);
    if (overridden !== null) return overridden;
  }
  return answer;
''','''  return answer;
'''),
('      ? knownRows(state, ctx, ask.norm)\n','      ? knownRows(state, ctx, row)\n'),
('    knownThrough(state, ctx, id)?.through ?? null,','    knownThrough(state, ctx, row)?.through ?? null,'),
('''  const competing = rows.filter((one) => !supersededEntry(state, ctx, one));
''','''  const competing = competingOf(rows);
'''),
('''    const answers = answersAt(state, ctx, competing, null, day);
''','''    const answers = answersAt(state, ctx, competing, null, competing, day);
'''),
])
s=open('src/inforce.ts').read()
a=s.index('/** The days a version resting on two captures starts between:')
b=s.index('/** Whether the version holds a portion at the path')
s=s[:a]+'''/** The days a version resting on two captures starts between: after the earlier's last retrieval before the later's, and
 *  by the later's; `null` for one resting on none the call may see. */
// canon:e1j1fb — A version resting on two captures starts between them, and never takes an enactment date it does not have
function captureDays(
  state: NormsState,
  ctx: CallContext,
  row: Row,
): { readonly after: string | null; readonly through: string | null } | null {
  const basis = basisSeen(state, ctx, row.basis === null ? null : json<C.VersionBasis>(row.basis));
  if (basis === null || !("captures" in basis)) return null;
  const [earlier, later] = basis.captures;
  return retrievalsBetween(state, ctx, earlier.document, later.document);
}

/** Whether something that may fall on any of the days has come by the date. */
type Come = "yes" | "no" | "undetermined";

// canon:84kats — An imprecise date is held as a band, graded, and never guessed
function comeBy(days: Days | null, date: string): Come {
  if (days?.latest != null && date >= days.latest) return "yes";
  return days?.earliest != null && date < days.earliest ? "no" : "undetermined";
}

/** Whether a version is a later revision of another of its key: it starts later. One declared to correct the other, or
 *  corrected by it, starts when it does, and is none. */
// canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
function laterThan(state: NormsState, ctx: CallContext, row: Row, other: Row): Come {
  if (other.supersedes === row.id) return "no";
  const [start, from] = [startDays(state, ctx, row), startDays(state, ctx, other)];
  if (from?.earliest != null) {
    const end = readBound(state, ctx, periodSeen(state, ctx, json<C.Period>(row.period)).end);
    if (start?.latest != null && start.latest <= from.earliest) return "no";
    if ("days" in end && end.days.latest !== null && end.days.latest < from.earliest) return "no";
  }
  if (row.supersedes === other.id && start !== null && canonical(start) === canonical(from)) return "no";
  return start?.earliest != null && from?.latest != null && start.earliest > from.latest ? "yes" : "undetermined";
}

/** Whether an override by the norm until a later revision of its own key has ended by the date: a version of its
 *  instrument the call may see, or, where it has no key, the norm that supersedes it, starts later and has started. */
// canon:3nfd2b — Norms that share an instrument key are its versions
function revisedBy(state: NormsState, ctx: CallContext, norm: Row, date: string): Come {
  const next = successorOf(state, ctx, text(norm.id));
  const alone = [norm, next === null ? null : state.normRow(ctx, next)].filter((one) => one !== null);
  let come: Come = "no";
  for (const one of competingOf(norm.instrument === null ? alone : instrumentRows(state, ctx, norm))) {
    if (one.id === norm.id) continue;
    const both = [comeBy(startDays(state, ctx, one), date), laterThan(state, ctx, one, norm)];
    if (both.includes("no")) continue;
    if (!both.includes("undetermined")) return "yes";
    come = "undetermined";
  }
  return come;
}

/** How the version's portion is overridden on the date, or `null` where nothing overrides it: by a portion the call may
 *  see whose own bounds don't exclude it, until an event, or a later revision of its own key, has come. The first
 *  recorded that overrides it answers; only where none does, the first of which that can't be told. */
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
// canon:pegwa2 — An adopted amendment, repeal, renumbering or recodification bounds the version it acts on at its effective date
function overriddenAt(
  state: NormsState,
  ctx: CallContext,
  norm: string,
  path: string,
  date: string,
): C.InForceAnswer | null {
  const rows = state.rows(
    sql`SELECT * FROM ${OVERRIDE} WHERE target_norm = ${norm} AND target_path = ${path} ORDER BY write_order`,
  );
  let unsure: C.InForceAnswer | null = null;
  for (const row of rows) {
    if (!notWithdrawn(state, row.id) || factSeen(state, ctx, text(row.id)) === null) continue;
    const by = state.normRow(ctx, row.by_norm);
    if (by === null) continue;
    const own = boundedAt(state, ctx, by, text(row.by_path), date).answer;
    if (own === "not_in_force") continue;
    const until = json<{ event?: EventId; revision?: true }>(row.until);
    const ended =
      until.event !== undefined ? comeBy(eventDays(state, ctx, until.event), date) : revisedBy(state, ctx, by, date);
    if (ended === "yes") continue;
    const overriddenBy = { norm: text(row.by_norm) as C.NormId, path: text(row.by_path) as PortionPath };
    if (own === "in_force" && ended === "no") return decided("overridden", { overriddenBy }, norm);
    unsure ??= decided("undetermined", { overriddenBy }, null);
  }
  return unsure;
}

/** Those of an instrument's versions that compete on a date: all but a cited or not-found entry that another of them
 *  superseded, once its text was found. */
// canon:395eea — When the text is found, a norm holding it supersedes the cited or not-found entry
const competingOf = (rows: readonly Row[]): readonly Row[] =>
  rows.filter((row) => row.held_state === "text" || !rows.some((next) => next.supersedes === row.id));

'''+s[b:]
c=s.index('type VersionAnswer =')
d=s.index('export function inForce(\n')
s=s[:c]+'''/** One version's own answer, and whether it holds what is asked about: always where that is the whole. */
type VersionAnswer = { readonly id: C.NormId; readonly answer: C.InForceAnswer; readonly holds: boolean };

/** Each version's own answer on a date: of the portion where it holds it, else of the whole of it. */
const answersAt = (
  state: NormsState,
  ctx: CallContext,
  rows: readonly Row[],
  path: string | null,
  holding: readonly Row[],
  date: string,
): readonly VersionAnswer[] =>
  rows.map((row) => {
    const holds = holding.includes(row);
    return { id: text(row.id) as C.NormId, answer: versionAt(state, ctx, row, holds ? path : null, date), holds };
  });

/** The one answer of an instrument's competing versions on a date, from each one's own. A version in force that holds
 *  no such portion doesn't decide of it: the portion may stand there unrecorded. */
// canon:9zvv73 — Two versions that both cover a date are answered undetermined, naming both, and the later is not preferred
// canon:2mgj7s — "Undetermined" is answered whenever a needed bound, an event's date or a single deciding version is missing
function amongVersions(answers: readonly VersionAnswer[]): C.InForceAnswer {
  const [only] = answers;
  if (answers.length === 1 && only !== undefined) return only.answer;
  const covering = answers.filter((one) => one.answer.answer === "in_force" || one.answer.answer === "overridden");
  const unsure = answers.filter((one) => one.answer.answer === "undetermined");
  const [one] = covering;
  if (covering.length === 1 && unsure.length === 0 && one?.holds) return one.answer;
  if (covering.length > 1) return decided("undetermined", { versionsCover: covering.map((v) => v.id) }, null);
  if (covering.length + unsure.length > 0)
    return decided("undetermined", { noVersionDecides: [...covering, ...unsure].map((v) => v.id) }, null);
  return answers.at(-1)?.answer ?? decided("undetermined", { noVersionDecides: [] }, null);
}

/** What was in force on a date: of the norm alone where it has no key, else of its instrument's versions. */
// canon:9zvv73 — Two versions that both cover a date are answered undetermined, naming both, and the later is not preferred
// canon:7twzkr — The in-force read writes nothing
export function inForceOf(
  state: NormsState,
  ctx: CallContext,
  ask: C.InForceAsk,
): Outcome<C.InForceAnswer, C.NormUnknown | C.PortionUnknown | C.DateMalformed> {
  if (!calendarDate(ask.date)) return refuse("date_malformed");
  const path = ask.path;
  let rows: readonly Row[];
  if ("norm" in ask) {
    const row = state.normRow(ctx, ask.norm);
    if (row === null) return refuse("norm_unknown");
    if (path !== null && !holdsPortion(state, ctx, row, path)) return refuse("portion_unknown");
    rows = instrumentRows(state, ctx, row);
  } else rows = versionRows(state, ctx, ask.instrument);
  const holding = path === null ? rows : rows.filter((row) => holdsPortion(state, ctx, row, path));
  if (path !== null && holding.length === 0) return refuse("portion_unknown");
  return accept(amongVersions(answersAt(state, ctx, competingOf(rows), path, holding, ask.date)));
}

'''+s[d:]
s=s.replace('import { addDays, calendarDate, dayBand, json, text, textOrNull } from "./shapes.ts";','import { addDays, calendarDate, canonical, dayBand, json, text, textOrNull } from "./shapes.ts";')
s=s.replace('portionRow, portionSeen } from "./norms.ts";','portionRow, portionSeen, successorOf } from "./norms.ts";')
s=s.replace('import type { AsJson, CitedPassage } from "@civicsmith/substrate-entities";','import type { AsJson } from "@civicsmith/substrate-entities";')
open('src/inforce.ts','w').write(s)

# retrieval
s=open('src/retrieval.ts').read()
i=s.index('/** The earliest and latest local days')
head='''// When a document's captures were retrieved, read from `kernel/provenance`'s receipts of the files of the document's live
// version under the call's sight, as local days in the zone the profiles state. Where they state none, a day is told only
// as far as it is the same in every zone.
'''
s=head+s[s.index('import { localDay }'):i]+'''/** The zones furthest behind and ahead of UTC. */
const FURTHEST = ["Etc/GMT+12", "Etc/GMT-14"] as const;

/** The first and the last local day an instant may fall on: one, where the profiles state a zone. */
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
function localDays(state: NormsState, instant: number): { readonly first: string; readonly last: string } {
  const zone = state.zone();
  const at = `${new Date(instant).toISOString().slice(0, 19)}Z`;
  const [first, last] = (zone === null ? FURTHEST : [zone, zone]).map((one) => localDay(at, one));
  if (typeof first !== "string" || typeof last !== "string")
    throw new TypeError("norms: a receipt's instant or the profiles' zone was refused");
  return { first, last };
}

/** The instants the document's bytes were retrieved, oldest first: none where it has no receipt the call may see (a
 *  member's upload with no receipt, or a capture not registered). */
function retrievals(state: NormsState, ctx: CallContext, document: string): readonly number[] {
  const view = readBundle(state.record, ctx, document as Id<string>);
  if (!view.ok) return [];
  return view.value.files
    .flatMap((file) => receiptsOf(state.given.provenance, ctx, file.sha256))
    .filter((receipt) => receipt.document === document)
    .map((receipt) => Date.parse(receipt.at))
    .sort((a, b) => a - b);
}

/** The latest day known not to be later than the local day of the document's last retrieval, or `null` where it has no
 *  receipt. */
// canon:p49erd — A known-through date is no later than its source's latest retrieval day, except a member's upload, answered as stated
export function lastRetrievalDay(state: NormsState, ctx: CallContext, document: string): string | null {
  const last = retrievals(state, ctx, document).at(-1);
  return last === undefined ? null : localDays(state, last).first;
}

/** The band of days between two captures' retrievals: after the last of the earlier's that came before the later's, and
 *  by the later's. The receipts say which came first, whichever is given first; where one has none, the order given
 *  does; and where they don't tell the two apart, both are `null`. */
// canon:e1j1fb — A version resting on two captures starts between them, and never takes an enactment date it does not have
export function retrievalsBetween(
  state: NormsState,
  ctx: CallContext,
  earlier: string,
  later: string,
): { readonly after: string | null; readonly through: string | null } {
  const [given, next] = [retrievals(state, ctx, earlier), retrievals(state, ctx, later)];
  const pair = (from: readonly number[], to: readonly number[]) => {
    const through = to.find((one) => from[0] !== undefined && one > from[0]);
    return through === undefined ? null : { after: from.findLast((one) => one < through), through };
  };
  const band =
    given.length === 0 || next.length === 0
      ? { after: given.at(-1), through: next[0] }
      : (pair(given, next) ?? pair(next, given));
  const through = band?.through === undefined ? null : localDays(state, band.through).last;
  const after = band?.after === undefined ? null : localDays(state, band.after).first;
  // Of two retrieved on one day, that day is the one the version started on.
  return { after: after !== null && after === through ? addDays(after, -1) : after, through };
}
'''
s=s.replace('import type { NormsState } from "./state.ts";','import { addDays } from "./shapes.ts";\nimport type { NormsState } from "./state.ts";')
open('src/retrieval.ts','w').write(s)

sub('src/facts.ts',[
('import { retrievalDays } from "./retrieval.ts";','import { lastRetrievalDay } from "./retrieval.ts";'),
('  const retrieved = retrievalDays(state, ctx, source.document);\n  if (retrieved !== null && through > retrieved.latest)','  const retrieved = lastRetrievalDay(state, ctx, source.document);\n  if (retrieved !== null && through > retrieved)'),
('    proposal: textOrNull(row.proposal) as C.ProposalId | null,\n','    proposal: proposalSeen(state, ctx, row),\n'),
('''/** Every standing fact's norm, with the norms, the passages and the events its row and its detail name. Internal: it
 *  applies no sight. */
export function* standingFacts(state: NormsState): Iterable<{ readonly norm: string } & Required<Named>> {''',
'''/** Every standing fact's norm, with what its row names, by all of which it is seen, and what its detail names, each part
 *  of which is withheld alone. Internal: it applies no sight. */
export function* standingFacts(
  state: NormsState,
): Iterable<{ readonly norm: string; readonly row: Named; readonly detail: Omit<Named, "norms"> }> {'''),
('''      const named = namedBy(kind, row);
      const inDetail = namesOf(state, text(row.id));
      yield {
        norm: text(row.about),
        norms: named.norms,
        passages: [...named.passages, ...namedPassages(inDetail)],
        events: [...(named.events ?? []), ...namedEvents(inDetail)],
      };
''','''      const inDetail = namesOf(state, text(row.id));
      yield {
        norm: text(row.about),
        row: namedBy(kind, row),
        detail: { passages: namedPassages(inDetail), events: namedEvents(inDetail) },
      };
'''),
])
sub('src/relations.ts',[
('    proposal: textOrNull(row.proposal) as C.ProposalId | null,\n','    proposal: proposalSeen(state, ctx, row),\n'),
('''/** An end as a relation's validator is shown it: its kind, its detail and its held text, as the call may read them. */
''','''/** An end as a relation's validator is shown it: its kind, its detail and its held text, as the call may read them, a
 *  passage in a document the call may not see left out. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
'''),
('''  return { kind: kindOf(row), detail, text: readable ? heldText(row) : null };
''','''  const seen = readable ? (heldText(row) ?? []).filter((one) => state.sees(ctx, one.document)) : [];
  return { kind: kindOf(row), detail, text: seen.length > 0 ? seen : null };
'''),
])
sub('src/norms.ts',[
('''/** The proposal the norm of the row was adopted from, where the call may fully see the project it was made for. */
// canon:s291f9 — A proposal may name the project it is made for, and is listed only to a viewer who may fully see that project
export function proposalSeen(ctx: CallContext, row: Row): C.ProposalId | null {
  const project = textOrNull(row.proposal_project);
  return project === null || fullySees(ctx, project) ? (textOrNull(row.proposal) as C.ProposalId | null) : null;
}
''','''/** The proposal that a norm, a force or a relation takes up, where the package beside norms says that the call may see
 *  it. */
// canon:s291f9 — A proposal may name the project it is made for, and is listed only to a viewer who may fully see that project
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function proposalSeen(state: NormsState, ctx: CallContext, row: Row): C.ProposalId | null {
  const id = textOrNull(row.proposal) as C.ProposalId | null;
  return id !== null && state.beside?.proposalSeen(ctx, id) === true ? id : null;
}
'''),
('    proposal: proposalSeen(ctx, row),','    proposal: proposalSeen(state, ctx, row),'),
('import { fullySees, isMember, type NormsState } from "./state.ts";','import { isMember, type NormsState } from "./state.ts";'),
('''/** The fact's index row:''','''/** Whether the call may see a known-through record of the norm: its source lies in a document the call may see, and not
 *  in the norm's own text where that is kept from the caller. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function knownSeen(state: NormsState, ctx: CallContext, norm: Row, known: Row): boolean {
  const source = json<CitedPassage>(known.source);
  if (!state.sees(ctx, source.document)) return false;
  return textReadable(state, ctx, text(norm.kind), json(norm.detail)) || !within(source, heldText(norm) ?? []);
}

/** The fact's index row:'''),
])
sub('src/reads.ts',[
('''/** The days through which the norm was recorded as known in force, the latest first, withdrawn ones marked. One whose
 *  source the call may not see is left out, as `inForceAt` rests on none of them; so is one whose source lies in the
 *  norm's own text, where that is kept from the caller. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
''','''/** The days through which the norm was recorded as known in force that the call may see, by `knownSeen`, the latest first,
 *  withdrawn ones marked. */
'''),
('''  ofNorm(norms, ctx, norm, (state, held) => {
    const kept = textReadable(state, ctx, text(held.kind), json(held.detail)) ? null : heldText(held);
    return state
      .rows(sql`SELECT * FROM ${KNOWN} WHERE norm = ${norm} ORDER BY through DESC, write_order DESC`)
      .filter((one) => {
        const source = json<CitedPassage>(one.source);
        return state.sees(ctx, source.document) && (kept === null || !within(source, kept));
      })
      .map((one) => knownFrom(state, ctx, one));
  });
''','''  ofNorm(norms, ctx, norm, (state, held) =>
    state
      .rows(sql`SELECT * FROM ${KNOWN} WHERE norm = ${norm} ORDER BY through DESC, write_order DESC`)
      .filter((one) => knownSeen(state, ctx, held, one))
      .map((one) => knownFrom(state, ctx, one)),
  );
'''),
('  kindOf,\n','  kindOf,\n  knownSeen,\n'),
('import type { CitedPassage, PositionMalformed }','import type { PositionMalformed }'),
('import { calendarDate, json, text, within } from','import { calendarDate, json, text } from'),
])
sub('src/file-references.ts',[
('''    const [row] = state.rows(
      sql`SELECT kind, detail, proposal, proposal_project FROM ${NORM} WHERE id = ${file.bundle}`,
    );
''','''    const [row] = state.rows(sql`SELECT kind, detail, proposal FROM ${NORM} WHERE id = ${file.bundle}`);
'''),
('proposalSeen(ctx, row) === null','proposalSeen(state, ctx, row) === null'),
])
sub('src/tables.ts',[
('''passage's document it was declared from; and, for one taken up from a proposal, the project that was made for. */''','''passage's document it was declared from. */'''),
('  ]).concat({ step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN proposal_project TEXT`] }),\n','  ]),\n'),
])
sub('src/declare-norm.ts',[
('      proposal_project: taking?.project ?? null,\n',''),
('''/** The version's basis: an enactment, or two captures. */
''','''/** The version's basis: an enactment, or two captures, each a document of its own. */
'''),
('''    return a === null || b === null ? refuse("arguments_malformed") : accept({ captures: [a, b] });
''','''    if (a === null || b === null || a.document === b.document) return refuse("arguments_malformed");
    return accept({ captures: [a, b] });
'''),
])
sub('src/resting.ts',[
('''    const resting = new Set<string>();
''','''    // A fact that rests on something unseen there already is seen by nobody there; a part of its detail is withheld alone.
    const factSeen = ({ row }: ReturnType<typeof standingFacts> extends Iterable<infer F> ? F : never): boolean =>
      row.norms.every(seen) &&
      row.passages.every((one) => seen(one.document)) &&
      (row.events ?? []).every((one) => event(one as Id<string>) !== "hidden");
    const resting = new Set<string>();
'''),
])
