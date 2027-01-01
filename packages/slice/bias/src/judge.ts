// The whole judgment of a set about to be written: its structure, and what turns on the record, the registry, the
// measures and the team's words; and the content as it would be held, its ids given and its marks carried. The record's
// judgment of a passage is waited for apart (`askPassages`), so the rest is judged in the one turn that writes.
import { accusingUnlessGiven } from "@civicsmith/found-rule-questions";
import { canonicalJson, type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext, RefusedWhy } from "@civicsmith/kernel-ops";
import { readPassage } from "@civicsmith/kernel-passages";
import { heldAndVisible, readBundle } from "@civicsmith/kernel-record";
import { type CitedPassage, ENTITY_ID, type Unchecked } from "@civicsmith/substrate-entities";
import type {
  MachineDraft,
  SetContent,
  SetFinding,
  SetFindingCode,
  SetNotice,
  SetState,
  Statement,
  StatementId,
  StatementRef,
} from "../contract.ts";
import { type ContentGiven, type MarkGiven, type StatementGiven, structureOf } from "./content.ts";
import { anySet, type HeldSet, lastHeld } from "./held.ts";
import { coreOf, isRegistered, loosens, reachOf } from "./lens.ts";
import { plain, refKey, statementId, statementNumber } from "./shapes.ts";
import type { BiasState } from "./state.ts";
import { judgeWording, phrasesOf } from "./wording.ts";

/** What the record answered of a passage newly cited: what is wrong with it, or the bound it could not check. */
type PassageJudged = ({ readonly code: SetFindingCode } & RefusedWhy) | ({ readonly code: null } & Unchecked);
export type PassagesJudged = ReadonlyMap<string, PassageJudged>;

const passageKey = (one: CitedPassage): string => canonicalJson(plain({ document: one.document, extent: one.extent }));

const passagesIn = (statements: readonly (Pick<Statement, "citations"> | StatementGiven | null)[]) =>
  statements.flatMap((one): readonly (CitedPassage & Unchecked)[] => one?.citations ?? []);

/** Asks the record of each passage the content cites that the revision it starts from did not. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export async function askPassages(
  state: BiasState,
  ctx: CallContext,
  content: ContentGiven,
  base: SetContent | null,
): Promise<PassagesJudged> {
  const before = new Set(passagesIn(base?.statements ?? []).map(passageKey));
  const judged = new Map<string, PassageJudged>();
  for (const one of passagesIn(content.statements)) {
    const key = passageKey(one);
    if (before.has(key) || judged.has(key)) continue;
    const document = one.document as Id<string>;
    const read = await readPassage(state.record, ctx, { document, extent: plain(one.extent) }, null);
    if (!read.ok) {
      const heldFor =
        read.code === "document_not_in_use" && read.heldFor !== undefined ? { heldFor: read.heldFor } : {};
      const code = {
        passage_unknown: "citation_unknown",
        document_not_in_use: "citation_not_in_use",
        passages_unreadable: "citation_unreadable",
      } as const;
      judged.set(key, { code: code[read.code], ...heldFor });
      continue;
    }
    const { bounds } = read.value;
    if (!bounds.ok) {
      const { ok: _, ...outside } = bounds;
      judged.set(key, { code: "citation_outside", outside: outside as NonNullable<RefusedWhy["outside"]> });
    } else if (bounds.within === "inside") judged.set(key, { code: null });
    else
      judged.set(key, {
        code: null,
        unchecked: { within: bounds.within, level: bounds.level, why: bounds.why },
      });
  }
  return judged;
}

/** What is judged: the set revised or `null` for a new one, the project it is for, the revision it starts from, the
 *  content read, the state it would stand at, what the record answered of its passages, and whether a mark naming a
 *  proposal is bias' own, as it is in an acceptance. */
export type Asked = {
  readonly set: HeldSet | null;
  readonly project: string | null;
  readonly base: SetContent | null;
  readonly given: ContentGiven;
  readonly standsAt: SetState;
  readonly passages: PassagesJudged;
  readonly ownMarks: boolean;
};

/** The judgment: every finding, the set's own first and then each statement's; whether the wording was judged; and the
 *  content as it would be held with how many statement ids the set would then have given, `null` where a finding
 *  refuses it. */
export type Judgment = {
  readonly findings: readonly SetFinding[];
  readonly wordingJudged: boolean;
  readonly held: { readonly content: SetContent; readonly given: number } | null;
};

/** Whether two marks name one draft or one proposal, whatever each says of its words since. */
const isSameDraft = (a: MachineDraft, b: MachineDraft): boolean =>
  "draft" in a ? "draft" in b && a.draft === b.draft : "proposal" in b && a.proposal === b.proposal;

/** The mark a text carries on: the one given where it names a newer draft; else the one it had, saying whether the
 *  words changed since; none once the text is empty. `undefined` where the mark given names what the text never came
 *  from, and is one that only a text already carrying it may have (`onlyHeld`). */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
function carried(
  before: { readonly text: string | null; readonly mark: MachineDraft | null },
  now: { readonly text: string | null; readonly mark: MarkGiven },
  onlyHeld: (mark: MachineDraft) => boolean,
): MachineDraft | null | undefined {
  const had = before.text === null ? null : before.mark;
  const { mark } = now;
  const same = mark === null || (had !== null && isSameDraft(mark, had));
  if (!same && onlyHeld(mark)) return undefined;
  if (now.text === null) return null;
  if (!same || had === null) return mark;
  return { ...had, edited: had.edited || mark?.edited === true || before.text !== now.text };
}

/** What is wrong with one passage cited, or `null`. A passage the set cited already is not asked of again, but a set
 *  names no document its writer does not see, nor one seen more narrowly than the set. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function citationWrong(
  state: BiasState,
  ctx: CallContext,
  project: string | null,
  one: CitedPassage,
  asked: PassageJudged | undefined,
): Omit<SetFinding, "at" | "cited"> | null {
  const document = one.document as Id<string>;
  const view = readBundle(state.record, ctx, document);
  if (!view.ok) return { code: "citation_unknown" };
  const { restrictedTo } = view.value;
  if (restrictedTo !== null && (project === null || !(restrictedTo as readonly string[]).includes(project)))
    return { code: "citation_limited" };
  if (asked === undefined) return null;
  if (asked.code !== null) return asked;
  // Its use may have been withdrawn while the other passages were asked of.
  const held = heldAndVisible(state.record, ctx, document);
  if (held.ok && held.value.held === "bundle" && !held.value.inUse)
    return { code: "citation_not_in_use", ...(held.value.heldFor === null ? {} : { heldFor: held.value.heldFor }) };
  return null;
}

/** Whether a reference names a statement of a set made for the team, in any of its revisions. */
// canon:yekv4e — A project may add statements and override the team's, naming what it overrides
function namesTeamStatement(state: BiasState, ref: StatementRef): boolean {
  const set = anySet(state, ref.set);
  const n = statementNumber(ref.statement);
  return set !== null && set.project === null && n !== null && n <= set.given;
}

/** Whether a text says in its writer's own words that somebody broke or followed a rule, or calls somebody a liar or the
 *  like, in quotation marks too: of a passage cited only the place is at hand here, and not its words. */
function accuses(state: BiasState, texts: readonly (string | null)[]): boolean {
  const place = state.jurisdiction();
  return texts.some((text) => text !== null && (accusingUnlessGiven(text, place, () => []) ?? []).length > 0);
}

export function judge(state: BiasState, ctx: CallContext, asked: Asked): Judgment {
  const { set, project, base, given, standsAt, passages, ownMarks } = asked;
  const findings: SetFinding[] = [
    ...structureOf({
      forProject: project !== null,
      standsAt,
      doesNotEnforce: given.doesNotEnforce,
      statements: given.statements,
    }),
  ];
  const phrases = phrasesOf(state);
  const baseById = new Map((base?.statements ?? []).map((one) => [one.id as string, one]));
  // One the revision started from no longer holds is brought back as it was last held, its machine's marks with it.
  if (set !== null && given.statements.some((one) => one !== null && one.id !== null && !baseById.has(one.id)))
    for (const one of lastHeld(state, set.set)) if (!baseById.has(one.id)) baseById.set(one.id, one);
  const uncheckedBefore = new Map(passagesIn(base?.statements ?? []).map((one) => [passageKey(one), one.unchecked]));
  const ids = new Set<string>();
  let count = set?.given ?? 0;

  // A proposal's mark is bias' own to write.
  const ownToWrite = (mark: MachineDraft): boolean => "proposal" in mark && !ownMarks;
  const sectionMark = (name: "title" | "opening" | "doesNotEnforce"): MachineDraft | null => {
    const mark = carried(
      { text: base?.[name] ?? null, mark: base?.drafted[name] ?? null },
      { text: given[name], mark: given.drafted[name] },
      ownToWrite,
    );
    if (mark === undefined) findings.push({ code: "content_malformed", at: null });
    return mark ?? null;
  };
  const drafted = {
    title: sectionMark("title"),
    opening: sectionMark("opening"),
    doesNotEnforce: sectionMark("doesNotEnforce"),
  };

  const statements = given.statements.map((one, at): Statement | null => {
    if (one === null) return null;
    const wrong = (code: SetFindingCode) => findings.push({ code, at });
    const n = one.id === null ? null : statementNumber(one.id);
    if (one.id !== null && (n === null || n > (set?.given ?? 0) || ids.has(one.id))) wrong("statement_id_refused");
    if (one.id !== null) ids.add(one.id);
    if (
      one.overridesMalformed ||
      (one.overrides !== null && project !== null && !namesTeamStatement(state, one.overrides))
    )
      wrong("override_refused");
    const wording = one.text === null || phrases === null ? null : judgeWording(phrases, one.text);
    if (wording?.verdict) wrong("verdict_stated");
    if (wording?.threshold) wrong("threshold_stated");
    // canon:c02xkd — A member's own words never say whether an office or an official followed a rule
    // canon:2acn4m — A member's own words never call a person or an office corrupt, a liar or the like, in a conclusion or in what leaves the team
    if (standsAt !== "draft" && accuses(state, [wording?.verdict ? null : one.text, one.justification]))
      wrong("words_accuse");
    one.citations.forEach((cited, place) => {
      const found = citationWrong(state, ctx, project, cited, passages.get(passageKey(cited)));
      if (found !== null) findings.push({ ...found, at, cited: place });
    });
    if (one.measure !== null) {
      const { scope } = one.measure;
      const source = state.measures.get(one.measure.kind);
      const scoped = scope.entity !== null || scope.progression !== null;
      if (one.text === null || source === undefined || !scoped || !source.judge(ctx, one.measure))
        wrong("measure_refused");
    }
    const before = one.id === null ? undefined : baseById.get(one.id);
    const mark = (name: "text" | "justification", onlyHeld: (mark: MachineDraft) => boolean) =>
      carried(
        { text: before?.[name] ?? null, mark: before?.drafted[name] ?? null },
        { text: one[name], mark: one.drafted[name] },
        onlyHeld,
      );
    // canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
    const marks = { text: mark("text", ownToWrite), justification: mark("justification", () => true) };
    if (marks.text === undefined || marks.justification === undefined) {
      wrong("content_malformed");
      return null;
    }
    if (one.id === null) count += 1;
    return {
      id: one.id === null ? statementId(count) : (one.id as StatementId),
      kind: one.kind as Statement["kind"],
      effect: one.effect as Statement["effect"],
      subject: one.subject as Statement["subject"],
      text: one.text,
      justification: one.justification,
      citations: one.citations.map((cited) => {
        const now = passages.get(passageKey(cited));
        const unchecked = now?.code === null ? now.unchecked : uncheckedBefore.get(passageKey(cited));
        return { ...cited, ...(unchecked === undefined ? {} : { unchecked }) };
      }),
      overrides: one.overrides,
      locked: one.locked,
      measure: one.measure,
      drafted: { text: marks.text, justification: marks.justification },
    };
  });
  const sorted = inOrder(findings);
  const complete = statements.every((one): one is Statement => one !== null);
  return {
    findings: sorted,
    wordingJudged: phrases !== null,
    held:
      sorted.length > 0 || !complete
        ? null
        : {
            content: {
              title: given.title,
              opening: given.opening,
              statements,
              doesNotEnforce: given.doesNotEnforce,
              source: given.source,
              drafted,
            },
            given: count,
          },
  };
}

/** The findings, each fault of one statement, or of one passage it cites, once: the set's own first and then in the
 *  statements' order. */
export function inOrder(findings: readonly SetFinding[]): readonly SetFinding[] {
  const once = new Map<string, SetFinding>();
  for (const one of findings) {
    const key = `${one.at ?? ""}:${one.cited ?? ""}:${one.code}`;
    if (!once.has(key)) once.set(key, one);
  }
  return [...once.values()].sort((a, b) => (a.at ?? -1) - (b.at ?? -1));
}

/** What a set would disclose beside the team's lens as it stands, or `null` while that lens cannot be computed. */
// canon:b8x4gp — A project statement on a team statement's subject is listed as an interaction
// canon:98n310 — A project override of a locked team statement is a conformance error
// canon:8cnb7e — Introducing a new subject is a loud, disclosed act
export function noticesOf(
  state: BiasState,
  ctx: CallContext,
  project: string | null,
  statements: ContentGiven["statements"],
): readonly SetNotice[] | null {
  const core = coreOf(state, null);
  if (core.inForce === null) return null;
  const team = core.inForce ? core.statements.map((one) => ({ one, ref: { set: one.set, statement: one.id } })) : [];
  const byRef = new Map(team.map((held) => [refKey(held.ref), held]));
  const applied = new Set(
    statements.flatMap((one) => {
      const key = one?.overrides == null ? null : refKey(one.overrides);
      return key !== null && byRef.get(key)?.one.locked === false ? [key] : [];
    }),
  );
  const notices: SetNotice[] = [];
  statements.forEach((one, at) => {
    if (one === null) return;
    const named = one.overrides === null ? null : refKey(one.overrides);
    let locked = false;
    if (project !== null && one.overrides !== null) {
      const target = byRef.get(named ?? "");
      locked = target?.one.locked === true;
      if (target === undefined) notices.push({ code: "override_idle", at, team: one.overrides });
      else if (locked) notices.push({ code: "override_locked", at, team: one.overrides });
    }
    // Neither a nullification nor an override of a locked statement is ever in force, so no lens lists its subject.
    if (one.text === null || locked) return;
    if (project !== null) {
      const reach = reachOf(state, ctx, one.subject);
      for (const { one: other, ref } of team) {
        const key = refKey(ref);
        if (key === named || applied.has(key) || !reach.has(other.subject)) continue;
        const code = loosens({ effect: one.effect as Statement["effect"] }, other) ? "loosens" : "subject_shared";
        notices.push({ code, at, team: ref });
      }
    }
    if (parseId(ENTITY_ID, one.subject).ok && !isRegistered(state, ctx, one.subject))
      notices.push({ code: "subject_new", at, team: null });
  });
  return notices;
}
