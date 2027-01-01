// The program a stranger runs, but for its entry: it reads what they typed, runs the check and says what came of it in
// the words it is given. A case's own text is another's, so nothing of it reaches the terminal but as letters.

import type { Source } from "@civicsmith/found-formats-container";
import type { ListPart } from "@civicsmith/found-rule-questions";
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import type { AgainstBar, Axis } from "@civicsmith/slice-basis";
import { type CaseDocument, type CaseRule, type JudgedRef, readCaseDocument } from "@civicsmith/slice-case-document";
import { readCaseFilePath } from "@civicsmith/slice-case-judging";
import { fixedWords } from "@civicsmith/slice-case-words";
import { type Opening, readOpening } from "@civicsmith/slice-seal-format";
import type {
  CaseCheck,
  CheckerWordKey,
  CheckerWords,
  Difference,
  KeysTaken,
  Lens,
  LensMisfit,
  Missing,
  OpenCaseFile,
  OpenRefused,
  PartGiven,
  ProgramHost,
  ProgramStatus,
  Reweighing,
  RuleLimits,
  SealCheck,
  SignatureCheck,
  SignedThing,
  StatementRef,
  Unconfirmed,
} from "../contract.ts";
import { sameActs } from "./acts.ts";
import { checkCaseFile } from "./check.ts";
import { readPublishedKeys } from "./keys.ts";
import { openCaseFile } from "./open.ts";
import { fromUtf8 } from "./platform.ts";
import { readLens } from "./reader-lens.ts";
import { reweigh } from "./reweigh.ts";
import { namedBy } from "./rules.ts";
import { checkSeals } from "./seals.ts";
import { collect, streamOf } from "./sources.ts";

/** The most of a file held whole, so that a hostile case cannot take all of a computer's memory: as much as a team
 *  takes in as one archive. */
// canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
const HELD_BYTES = 524_288_000;
/** The most of a file of keys, a lens or an opening. */
const TYPED_BYTES = 16 * 1024 * 1024;

// ---- what was typed ----

type Asked = {
  readonly parts: readonly string[];
  readonly documents: readonly string[];
  readonly seals: readonly string[];
  readonly others: readonly string[];
  readonly keys: string | null;
  readonly keysAfter: boolean;
  readonly lens: string | null;
  readonly json: boolean;
};

/** What the arguments ask for, or `null` where they are not of the form. */
function readArguments(args: readonly string[]): Asked | null {
  const parts: string[] = [];
  const documents: string[] = [];
  const seals: string[] = [];
  const others: string[] = [];
  let [keys, lens]: [string | null, string | null] = [null, null];
  let [keysAfter, json] = [false, false];
  const left = [...args];
  for (let one = left.shift(); one !== undefined; one = left.shift()) {
    if (one === "--json") json = true;
    else if (one === "--keys-after") keysAfter = true;
    else if (!one.startsWith("--")) parts.push(one);
    else {
      const value = left.shift();
      if (value === undefined) return null;
      if (one === "--document") documents.push(value);
      else if (one === "--seal") seals.push(value);
      else if (one === "--other") others.push(value);
      else if (one === "--keys" && keys === null) keys = value;
      else if (one === "--lens" && lens === null) lens = value;
      else return null;
    }
  }
  return parts.length === 0 || (keysAfter && keys === null)
    ? null
    : { parts, documents, seals, others, keys, keysAfter, lens, json };
}

// ---- how it is said ----

// Controls and marks that are not seen can move the cursor, reorder a line or hide in one: so can letters drawn as
// nothing, variation selectors and the blank of braille.
const UNSEEN = /[\p{Cc}\p{Cf}\p{Cs}\p{Co}\p{Zl}\p{Zp}\p{Default_Ignorable_Code_Point}\u{2800}]/gu;
const shown = (text: string): string =>
  text.replace(UNSEEN, (mark) => `\\u{${(mark.codePointAt(0) ?? 0).toString(16)}}`);
const escaped = (json: string): string =>
  json.replace(UNSEEN, (mark) =>
    [...Array(mark.length).keys()].map((at) => `\\u${mark.charCodeAt(at).toString(16).padStart(4, "0")}`).join(""),
  );

type Values = Readonly<Record<string, string | number | null | undefined>>;
type Say = (key: CheckerWordKey, values?: Values) => string;

/** Fills a key's words; what has no value is a dash. */
const sayIn =
  (words: CheckerWords): Say =>
  (key, values = {}) =>
    words[key].replace(/\{(\w+)\}/g, (_, name: string) => {
      const value = values[name];
      return value === null || value === undefined ? "-" : shown(String(value));
    });

/** A place, counted from one as a reader counts. */
const nth = (place: number): number => place + 1;
/** The place of a rule set beside an act. */
const placeOf = ({ determination, norm }: JudgedRef) => ({ determination: nth(determination), rule: nth(norm) });

function sayOver(say: Say, over: SignedThing): string {
  switch (over.signs) {
    case "case_document":
      return say("signature.over.case_document");
    case "finding":
      return say("signature.over.finding", { finding: over.finding });
    case "material":
      return say("signature.over.material", { material: over.material });
    case "attestation":
      return say("signature.over.attestation", { material: over.material, attestation: nth(over.attestation) });
  }
}

type CalculationWhy = Extract<Difference, { code: "calculation_differs" }>["why"];
function sayCalculation(say: Say, why: CalculationWhy): string {
  if (why.on === "engine") return say("calculation.engine", { why: say(`engine.${why.refused}`) });
  return say(`calculation.${why.on}`, why);
}

/** The words a case is printed in, which are its format's. */
type Fixed = ReturnType<typeof fixedWords>;
const sayAxes = (words: Fixed, axes: readonly Axis[]): string => axes.map((axis) => words[`axis.${axis}`]).join(", ");

function sayDifference(say: Say, one: Difference, words: Fixed): string {
  switch (one.code) {
    case "file_altered":
      return say("differs.file_altered", one);
    case "manifest_departs":
      return say("differs.manifest_departs", {
        why: say(`manifest.${one.fault.code}`, one.fault),
        path: one.fault.path,
      });
    case "signature_fails":
      return say("differs.signature_fails", { over: sayOver(say, one.over), why: say(`signature.${one.fault}`) });
    case "key_not_published":
      return say("differs.key_not_published", { over: sayOver(say, one.over), key: one.key });
    case "act_words_differ":
      return say("differs.act_words_differ", { determination: nth(one.determination) });
    case "key_signs_nothing":
    case "complete_edition_differs":
      return say(`differs.${one.code}`, one.code === "key_signs_nothing" ? { key: one.key } : {});
    case "check_fails": {
      const { check, leg, sentence, axis, part, determination, outcome, ...at } = one.fault;
      const values = {
        ...at,
        axis: axis === null ? null : sayAxes(words, [axis]),
        part: part === null ? null : part === "account" ? words["section.account"] : words[`statement.${part}`],
        leg: leg === null ? null : nth(leg),
        determination: determination === null ? null : nth(determination),
        outcome: outcome === null ? null : nth(outcome),
        sentence: sentence === null ? null : nth(sentence),
      };
      const isSaid = check === "sentence_fact_not_cited" && at.said !== undefined;
      const why = say(isSaid ? "check.said.sentence_fact_not_cited" : `check.${check}`, values);
      return say("differs.check_fails", { ...values, why });
    }
    case "passage_differs": {
      const { finding, leg, passage, why } = one;
      return say("differs.passage_differs", {
        finding,
        leg: nth(leg),
        passage: nth(passage),
        why: say(`passage.${why}`),
      });
    }
    case "picture_differs":
      return say("differs.picture_differs", { material: one.material, why: say(`picture.${one.why}`) });
    case "timestamp_differs":
      return say("differs.timestamp_differs", {
        material: one.material,
        attestation: nth(one.attestation),
        why: say(`timestamp.${one.why}`),
      });
    case "calculation_differs":
      return say("differs.calculation_differs", {
        calculation: one.calculation,
        why: sayCalculation(say, one.why),
      });
    case "stated_fails": {
      const { check, determination, rule, ...rest } = one.fault;
      const values = {
        ...rest,
        determination: determination === null ? null : nth(determination),
        rule: rule === null ? null : nth(rule),
      };
      // Of what shows an act undone a fault names the document alone.
      const isUndone =
        determination === null && (check === "answer_words_differ" || check === "determination_overstated");
      // A piece that doesn't stand in the rule is told by its words.
      const isPiece = check === "rule_words_differ" && rest.words !== null;
      const why = say(
        isPiece ? "stated.piece.rule_words_differ" : isUndone ? `stated.undone.${check}` : `stated.${check}`,
        values,
      );
      return say("differs.stated_fails", { ...values, why });
    }
  }
}

function sayMissing(say: Say, one: Missing, names: readonly string[]): string {
  switch (one.code) {
    case "file_missing":
      return say("missing.file_missing", { path: one.path, wanted: one.wanted, part: one.part });
    case "file_unreadable":
      return say("missing.file_unreadable", {
        path: one.path,
        wanted: one.wanted,
        part: one.part,
        file: one.given === null ? null : names[one.given],
        why: say(`entry.${one.why}`),
      });
    case "not_included":
      return say("missing.not_included", one);
    case "not_checked_here":
      return say("missing.not_checked_here", { path: one.path, why: say(`not_checked_here.${one.why}`) });
    case "signature_not_checked":
      return say("missing.signature_not_checked", { over: sayOver(say, one.over) });
    case "key_not_published":
      return say("missing.key_not_published", { over: sayOver(say, one.over), key: one.key });
    case "rule_list_not_known":
      return say("missing.rule_list_not_known", { ...placeOf(one.at), list: one.list, version: one.version });
    case "rule_not_worked_out":
      return say("missing.rule_not_worked_out", { ...placeOf(one.at), why: say(`rule_not_worked_out.${one.why}`) });
    case "rule_calendar_differs":
      return say("missing.rule_calendar_differs", { ...placeOf(one.at), place: one.place });
  }
}

function sayUnconfirmed(say: Say, one: Unconfirmed): string {
  switch (one.code) {
    case "key_not_compared":
    case "key_revoked":
      return say(`unconfirmed.${one.code}`, { over: sayOver(say, one.over) });
    case "calculation_not_recomputed":
      return say("unconfirmed.calculation_not_recomputed", {
        calculation: one.calculation,
        why: say(`not_recomputed.${one.why}`),
      });
    case "calculation_differs_as_stated":
      return say("unconfirmed.calculation_differs_as_stated", {
        calculation: one.calculation,
        why: sayCalculation(say, one.why),
      });
    case "register_file_not_compared":
      // The line is the file's own, counted from one already.
      return say("unconfirmed.register_file_not_compared", { material: one.material, line: one.line });
    case "answer_text_not_searched":
      return say("unconfirmed.answer_text_not_searched", {
        material: one.material,
        why: say(`answer_text_not_searched.${one.why}`),
      });
    default: {
      const values: Record<string, string | number> = {};
      for (const [name, value] of Object.entries(one) as [string, string | number][])
        values[name] = typeof value === "number" ? nth(value) : value;
      return say(`unconfirmed.${one.code}`, values);
    }
  }
}

const sayBar = (say: Say, bar: AgainstBar, words: Fixed): string =>
  say(`bar.${bar.stands}`, bar.stands === "short" ? { on: sayAxes(words, bar.on) } : {});

/** Whether a signature holds, and how the key that made it stands to the team's published ones. */
function saySignature(say: Say, one: SignatureCheck): string {
  const values = { over: sayOver(say, one.over), key: one.key };
  const why =
    one.state === "fails"
      ? say(`signature.${one.fault}`)
      : one.state === "not_checked"
        ? say(`signature.not_checked.${one.why}`)
        : null;
  const state = say(`signature.state.${one.state}`, { ...values, why });
  return one.key === null ? state : `${state} · ${say(`signature.key.${one.published}`, values)}`;
}

function* partLines(say: Say, parts: readonly PartGiven[], names: readonly string[]): Generator<string> {
  for (const part of parts) {
    const file = names[part.given];
    if (part.state === "unreadable") {
      yield say(`part.${part.why}`, { file });
      continue;
    }
    for (const { name, raw } of part.extra) yield say("part.extra", { file, name: name ?? raw });
    for (const { path, why } of part.unreadable) yield say(`entry.${why}`, { file, path });
  }
}

function* refusalLines(say: Say, refused: OpenRefused, names: readonly string[]): Generator<string> {
  const { ok: _, code, parts, ...detail } = refused;
  const values = "of" in detail ? { ...detail, of: say(`refused.of.${detail.of}`) } : detail;
  yield say(`refused.${code}`, values as unknown as Values);
  if ("altered" in refused && refused.altered) yield say("refused.document_altered");
  yield* partLines(say, parts, names);
}

/** What the page of the case says of a rule with no outcome, and no word more: why could tell what is kept back. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
function sayNone(words: Fixed, rule: CaseRule | undefined): string {
  if (rule === undefined || !("none" in rule)) return "";
  const said = words[`rule.none.${rule.none}`];
  return rule.none === "overridden" ? said.replace("{by}", () => shown(rule.overriddenBy.join("; "))) : said;
}

/** The part of a rule that its outcome speaks of, and what wasn't looked at, as the page of the case says it. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
const sayPart = (words: Fixed, part: ListPart | null): string =>
  part === null
    ? words["rule.whole"]
    : words["rule.part"]
        .replace("{speaks_of}", () => shown(part.speaksOf))
        .replace("{not_looked_at}", () => shown(part.notLookedAt.join("; ")));

/** What came of each rule. A sentence is said to be Civicsmith's only where it came out the same here by a list and a
 *  calendar that this program knows, and what it rests on stands in the case. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
function* ruleLines(say: Say, { document }: OpenCaseFile, check: CaseCheck, words: Fixed): Generator<string> {
  const unknown = new Set(
    [check, ...check.findings].flatMap(({ missing }) =>
      missing.flatMap((one) => (one.code === "rule_calendar_differs" ? [JSON.stringify(one.at)] : [])),
    ),
  );
  const failing = new Set(
    [check, ...check.findings].flatMap(({ differs }) =>
      differs.flatMap((one) =>
        one.code === "stated_fails" && one.fault.check !== "words_accuse"
          ? [JSON.stringify([one.fault.determination, one.fault.rule])]
          : [],
      ),
    ),
  );
  // A document whose text isn't the one listed, isn't here or couldn't be gone through bears out nothing.
  const unread = new Set<string>(
    [check, ...check.findings].flatMap((of) =>
      [...of.differs, ...of.missing, ...("unconfirmed" in of ? of.unconfirmed : [])].flatMap((one) => {
        if (one.code === "answer_text_not_searched") return one.why === "not_carried" ? [one.material] : [];
        const path = one.code === "manifest_departs" ? one.fault.path : "path" in one ? one.path : null;
        const entry = path === null ? null : readCaseFilePath(path);
        return entry !== null && entry.is === "extracted_text" ? [entry.material] : [];
      }),
    ),
  );
  let limits: readonly RuleLimits[number][] = [];
  for (const one of check.rules) {
    const at = placeOf(one.at);
    const rule = document.determinations[one.at.determination]?.rules?.[one.at.norm];
    if ("none" in one) {
      yield `${say("rule.none", at)} ${sayNone(words, rule)}`;
      continue;
    }
    const { reads, part, agrees, list } = one;
    const says = rule !== undefined && "says" in rule ? shown(rule.says) : "";
    const isShown =
      !failing.has(JSON.stringify([one.at.determination, one.at.norm])) &&
      (rule === undefined || [...namedBy(rule)].every((document) => !unread.has(document)));
    const isCivicsmiths = isShown && agrees === true && list.is !== "not_known" && !unknown.has(JSON.stringify(one.at));
    yield `${say("rule.none", at)} ${isCivicsmiths ? words["rule.states"].replace("{says}", () => says) : say("rule.case_states", { says })}`;
    const came = reads === null ? null : say(`rule.reads.${reads}`);
    yield `  ${reads === null ? say("rule.not_worked_out") : `${say(agrees ? "rule.agrees" : "rule.differs", { reads: came })} ${sayPart(words, part)}`}`;
    if (list.is !== "corrected") yield `  ${say(`rule.list.${list.is}`)}`;
    else {
      yield `  ${say("rule.list.corrected", { version: list.by })}`;
      for (const { version, why } of list.corrections) yield `  ${say("rule.list.correction", { version, why })}`;
      if (list.touches) yield `  ${say("rule.list.touches")}`;
    }
    limits = one.limits;
  }
  for (const limit of limits) yield say(`rule.limit.${limit}`);
}

function* checkLines(say: Say, open: OpenCaseFile, check: CaseCheck, asked: Asked): Generator<string> {
  const words = fixedWords(open.document.format);
  for (const { finding, result, role, bar } of check.findings)
    yield [
      `${shown(finding)}: ${say(`result.${result}`)}`,
      say(`role.${role}`),
      ...(bar === null ? [] : [sayBar(say, bar, words)]),
    ].join(" · ");
  for (const { calculation, result } of check.calculations) yield `${shown(calculation)}: ${say(`result.${result}`)}`;
  yield* ruleLines(say, open, check, words);

  const each = function* <One>(
    ofCase: readonly One[],
    of: (one: CaseCheck["findings"][number]) => readonly One[],
    sayOne: (one: One) => string,
  ): Generator<string> {
    const said = new Set(ofCase);
    for (const one of said) yield sayOne(one);
    for (const finding of check.findings)
      for (const one of of(finding)) if (!said.has(one)) yield `${shown(finding.finding)}: ${sayOne(one)}`;
  };
  yield* each(
    check.differs,
    ({ differs }) => differs,
    (one) => sayDifference(say, one, words),
  );
  yield* each(
    check.missing,
    ({ missing }) => missing,
    (one) => sayMissing(say, one, asked.parts),
  );
  yield* partLines(say, open.parts, asked.parts);
  for (const { path, given } of check.otherCopies) yield say("part.other_copy", { path, file: asked.parts[given] });
  for (const { given, why } of open.unused) yield say(`supplied.${why}`, { file: asked.documents[given] });

  // What is not shown of the case as a whole is held at every finding, and is said here once.
  const at = new Map<Unconfirmed, number>();
  for (const { unconfirmed } of check.findings) for (const one of unconfirmed) at.set(one, (at.get(one) ?? 0) + 1);
  const count = check.findings.length;
  const ofCase = count > 1 ? [...at].flatMap(([one, findings]) => (findings === count ? [one] : [])) : [];
  yield* each(
    ofCase,
    ({ unconfirmed }) => unconfirmed,
    (one) => sayUnconfirmed(say, one),
  );
  for (const one of check.signatures) yield saySignature(say, one);
  for (const one of check.notJudged) yield say(`not_judged.${one}`);
  for (const one of check.restsOn) {
    const { manifest, address } = one.edition;
    yield "finding" in one
      ? say("rests_on", { finding: one.finding, leg: nth(one.leg), manifest, address })
      : say("rests_on.determined", { determination: nth(one.determination), on: nth(one.on), manifest, address });
  }

  // canon:renb8p — Recreating is not endorsing
  yield words["check.what_it_shows"];
  yield say(asked.keys === null ? "keys.not_given" : asked.keysAfter ? "keys.compared" : "keys.may_be_older");
  yield say("docket", { address: open.document.team.address });
}

const sayStatement = (say: Say, { of, statement }: StatementRef): string => say(`lens.statement.${of}`, { statement });
const sayStatements = (say: Say, all: readonly StatementRef[]): string =>
  all.map((one) => sayStatement(say, one)).join(", ");

// canon:w6wxhr — The standalone checker takes a lens and reports which statements made the difference
function* lensLines(say: Say, open: OpenCaseFile, { lens, findings, limit }: Reweighing): Generator<string> {
  const words = fixedWords(open.document.format);
  yield say(`lens.${lens}`);
  for (const { finding, bar, made, differences, notWeighed } of findings) {
    yield `${shown(finding)}: ${say("lens.as_published")}: ${sayBar(say, bar.published, words)}`;
    if (lens !== "as_published") yield `${shown(finding)}: ${say(`lens.${lens}`)}: ${sayBar(say, bar.under, words)}`;
    for (const { axis, alone, together, untold } of made) {
      const how = untold ? "untold" : alone.length > 0 ? "alone" : "together";
      const statements = untold ? null : sayStatements(say, alone.length > 0 ? alone : together);
      yield `  ${sayAxes(words, [axis])}: ${say(`lens.made.${how}`, { statements })}`;
    }
    for (const { by, change, path, otherWays } of differences)
      yield `  ${say(`lens.${change}`, {
        statement: sayStatement(say, by),
        path: path.map((step) => `${step.finding} ${nth(step.leg)}`).join(" > "),
      })}${otherWays ? ` ${say("lens.other_ways")}` : ""}`;
    for (const one of notWeighed.legs)
      yield `  ${say("lens.not_weighed.legs", { finding: one.finding, leg: nth(one.leg) })}`;
    for (const one of notWeighed.claims) yield `  ${say("lens.not_weighed.claims", one)}`;
  }
  yield say(`lens.${limit}`);
}

// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
function* sealLines(say: Say, seals: readonly SealCheck[], names: readonly string[]): Generator<string> {
  for (const { given, differs, week, part, parts, lines, states } of seals) {
    const values = { file: names[given], week, part, parts, lines: lines.length, states };
    if (differs.length === 0) yield say("seal.holds", values);
    for (const one of differs)
      yield say(`seal.${one.fault}`, { ...values, line: "line" in one ? nth(one.line) : null });
    for (const { record, as } of lines) yield `  ${say(`seal.line.${as}`, { ...values, record })}`;
  }
  for (const limit of seals[0]?.limits ?? []) yield say(`seal.limit.${limit}`);
}

/** Which acts of the case are acts of each other case given. */
// canon:bcw5xd — Where another team's case judges the same act by the same norm, the two sets of answers stand side by side
function* actLines(say: Say, ours: CaseDocument, others: readonly CaseDocument[]): Generator<string> {
  for (const other of others) {
    const { case: id, edition, team } = other;
    const same = sameActs(ours, other);
    const of = { case: id, edition, team: team.slug };
    if (same.length === 0) yield say("acts.none_same", of);
    for (const { first, second } of same)
      yield say("acts.same", {
        ...{ ...of, determination: nth(first), other: nth(second) },
        ...{ office: ours.determinations[first]?.act.office, its: other.determinations[second]?.act.office },
      });
  }
}

const sayMisfit = (say: Say, one: LensMisfit): string =>
  one.no === "statement"
    ? say("misfit.statement", { statement: sayStatement(say, one.statement) })
    : one.no === "leg"
      ? say("misfit.leg", { finding: one.finding, leg: nth(one.leg) })
      : say("misfit.finding", { finding: one.finding });

// ---- the program ----

/** Ends the program where it stands, with what it says. */
class Stopped {
  readonly lines: readonly string[];
  readonly refused: object;
  constructor(lines: Iterable<string>, refused: object) {
    this.lines = [...lines];
    this.refused = refused;
  }
}

async function sourceOf(host: ProgramHost, file: string): Promise<Source | null> {
  try {
    return await host.open(file);
  } catch {
    return null;
  }
}

async function run(asked: Asked, host: ProgramHost, say: Say): Promise<ProgramStatus | Stopped> {
  const notRead = (file: string): Stopped =>
    new Stopped([say("program.file_not_read", { file })], { code: "file_not_read", file });
  const sources = async (files: readonly string[]): Promise<readonly Source[] | Stopped> => {
    const opened: Source[] = [];
    for (const file of files) {
      const source = await sourceOf(host, file);
      if (source === null) return notRead(file);
      opened.push(source);
    }
    return opened;
  };
  const textOf = async (file: string): Promise<string | Stopped> => {
    const source = await sourceOf(host, file);
    if (source === null) return notRead(file);
    const { bytes, done } = await collect(streamOf(source), TYPED_BYTES);
    return (done.ok && bytes !== null ? fromUtf8(bytes) : null) ?? notRead(file);
  };

  let publishedKeys: KeysTaken | null = null;
  if (asked.keys !== null) {
    const text = await textOf(asked.keys);
    if (text instanceof Stopped) return text;
    const read = readPublishedKeys(text);
    if (!read.ok) return new Stopped([say(`refused.${read.code}`, { file: asked.keys, line: read.line })], read);
    publishedKeys = { keys: read.value, afterPublication: asked.keysAfter };
  }
  let lens: Lens | null = null;
  if (asked.lens === "removed") lens = { is: "removed" };
  else if (asked.lens !== null) {
    const text = await textOf(asked.lens);
    if (text instanceof Stopped) return text;
    const read = readLens(parsed(text));
    if (!read.ok) return new Stopped([say(`refused.${read.code}`, { file: asked.lens, at: read.at })], read);
    lens = read.value;
  }
  const openings: Opening[] = [];
  for (const file of asked.seals) {
    const text = await textOf(file);
    if (text instanceof Stopped) return text;
    const read = readOpening(text);
    if (!read.ok) return new Stopped([say(`refused.${read.code}`, { file, at: read.at })], { ...read, file });
    openings.push(read.value);
  }

  const others: CaseDocument[] = [];
  for (const file of asked.others) {
    const text = await textOf(file);
    if (text instanceof Stopped) return text;
    const read = readCaseDocument(text);
    if (!read.ok) return new Stopped([say("program.case_not_read", { file })], { ...read, file });
    others.push(read.value);
  }

  const [parts, supplied] = [await sources(asked.parts), await sources(asked.documents)];
  if (parts instanceof Stopped) return parts;
  if (supplied instanceof Stopped) return supplied;
  const opened = await openCaseFile(parts, supplied);
  if (!opened.ok) {
    const stopped = new Stopped(refusalLines(say, opened, asked.parts), opened);
    if (opened.code !== "case_page_differs" || opened.altered) return stopped;
    tellStopped(stopped, asked, host);
    return 1;
  }
  const open = opened.value;
  let weighed: Reweighing | null = null;
  if (lens !== null) {
    const under = reweigh(open.document, lens);
    if (!under.ok) {
      const misfits = under.misfits.map((one) => sayMisfit(say, one));
      return new Stopped([say(`refused.${under.code}`, { file: asked.lens }), ...misfits], under);
    }
    weighed = under.value;
  }
  const seals = checkSeals(open.document, openings);
  const checked = await checkCaseFile(open, { publishedKeys, heldBytes: HELD_BYTES, resume: null, pause: () => false });
  // Nothing pauses or resumes here.
  if (!checked.ok || checked.value.state !== "checked") throw new Error("a check that was never paused did not end");
  const { check } = checked.value;

  const beside = others.map((other) => {
    const { case: id, edition, team } = other;
    return { team: team.slug, case: id, edition, same: sameActs(open.document, other) };
  });
  if (asked.json)
    tellJson(host, { check, parts: open.parts, unused: open.unused, reweighing: weighed, seals, others: beside });
  else {
    const lines = [
      ...checkLines(say, open, check, asked),
      ...(weighed === null ? [] : lensLines(say, open, weighed)),
      ...sealLines(say, seals, asked.seals),
      ...actLines(say, open.document, others),
    ];
    for (const line of lines) host.print(`${line}\n`);
  }
  const isWhole =
    check.findings.length > 0 &&
    check.findings.every(({ result }) => result === "recreated") &&
    check.differs.length + check.missing.length === 0 &&
    seals.every(({ differs }) => differs.length === 0);
  return isWhole ? 0 : 1;
}

function parsed(json: string): unknown {
  try {
    return JSON.parse(json);
  } catch {
    return undefined;
  }
}

const tellJson = (host: ProgramHost, answer: object): void =>
  host.print(`${escaped(canonicalJson(answer as unknown as JsonValue))}\n`);

function tellStopped({ lines, refused }: Stopped, asked: Asked, host: ProgramHost): void {
  if (asked.json) tellJson(host, { refused });
  else for (const line of lines) host.print(`${line}\n`);
}

// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
export async function runProgram(
  args: readonly string[],
  host: ProgramHost,
  words: CheckerWords,
): Promise<ProgramStatus> {
  const say = sayIn(words);
  const asked = readArguments(args);
  if (asked === null) {
    host.print(`${say("program.usage")}\n`);
    return 2;
  }
  const ended = await run(asked, host, say);
  if (!(ended instanceof Stopped)) return ended;
  tellStopped(ended, asked, host);
  return 2;
}
