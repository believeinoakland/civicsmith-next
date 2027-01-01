// A case that asks what it is given: it carries the paper its finding rests on, and what its rules bring, but for what a
// test holds back; and it states things as an edition published before does. It settles before it reads, as a case does.
import type { WordsRead } from "@civicsmith/found-rule-questions";
import { passageText } from "@civicsmith/intake-text";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RuleOf } from "@civicsmith/slice-case-check-forms";
import type { StatedInCase } from "@civicsmith/slice-case-checks";
import type { CaseDocument, RulesLeftOut } from "@civicsmith/slice-case-document";
import { checkCaseDocument } from "@civicsmith/slice-case-judging";
import { determinationOf, determinationsOnFindings } from "@civicsmith/slice-determinations";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import { editionAsSigned, findingAt } from "@civicsmith/slice-publication";
import { normOf } from "@civicsmith/substrate-norms";
import { TIPS, value, type Who, type World } from "@civicsmith/world";
import { carried } from "@civicsmith/world/editions";
import { textKeepingOf } from "@civicsmith/world/intake-acquisition";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { normsOf } from "@civicsmith/world/substrate-policies";
import { determinationsOf } from "@civicsmith/world-determinations";
import { determinationsForCases } from "../../contract.ts";
import { type foundPublished, rested } from "./support.ts";
import { successesOf } from "./world.ts";

type Found = Awaited<ReturnType<typeof foundPublished>>;
type D = Id<string>;
type Read = WordsRead<D>;
type Facts = Pick<CaseDocument, "determinations" | "outcomes"> & { readonly leftOut?: RulesLeftOut | null };
/** Each rule of a determination, as an owner puts it into a case. */
export const rulesOf = (w: World, determination: string, within?: CallContext): readonly RuleOf[] =>
  value(determinationOf(determinationsOf(w), w.whole(), determination, within)).norms.map(({ norm, portion }) => ({
    ...{ determination: determination as D, norm, portion },
  }));
export const caseOf = (w: World, { edition, question, document }: Found, version = edition) => {
  const publication = publicationOf(w);
  const slot = determinationsForCases(successesOf(w));
  /** The rules that its owners put into it: those of the test's own choice; or, for `null`, every one of each
   *  determination on its finding, and of each that a test adds. */
  const chosen: { rules: readonly RuleOf[] | null; readonly also: Set<string> } = { rules: null, also: new Set() };
  const every = (within?: CallContext): readonly RuleOf[] => {
    const on = determinationsOnFindings(determinationsOf(w), TIPS, [question as QuestionId], within);
    return [...new Set([...on.map(({ determination }) => String(determination)), ...chosen.also])].flatMap((id) =>
      rulesOf(w, id, within),
    );
  };
  const asked = { case: edition.case, findings: [question as QuestionId], words: [], acts: [] };
  const of = {
    ...asked,
    get rules() {
      return chosen.rules ?? every();
    },
  };
  /** The same as one call asks it, as a case does: its rules a plain list, read once for the call. */
  const ofCall = (within: CallContext) => ({ ...asked, rules: chosen.rules ?? every(within) });
  const { document: signed } = value(editionAsSigned(publication, version));
  const { key, sha256: text } = value(findingAt(publication, version, question as QuestionId));
  const [paper] = signed.materials;
  if (paper === undefined) throw new Error("the case carries no paper");
  /** What may not go for any rule, or, with a norm named after it, for that one alone (`keptFrom`); and words that a copy
   *  covers, by a test. */
  const kept = new Set<string>();
  const keptFrom = (norm: string, one: string) => `${one} for ${norm}`;
  const covers = new Map<string, string>();
  /** The norms whose text is sold, by a test: a case gives no words of them, whatever may go. */
  const sold = new Set<string>();
  /** Whom the case's owners tell of otherwise than by the record's name, and how, by a test. */
  const titles = new Map<string, string>();
  /** What the call that reads may not see, by a test. */
  const hidden = new Set<string>();
  const brought = new Set<string>([document]);
  /** Whether findings of the case cite whatever shows an outcome or a cause, by a test; and what they cite so. */
  const cites = { all: false };
  const cited = new Set<string>();
  const askedOf = new Set<string>();
  const digestOf = (one: string) => (one === document ? paper.sha256 : sha256(one));
  const mayGo = (one: D, rule: RuleOf | null) =>
    askedOf.add(one).size > 0 && !kept.has(one) && (rule === null || !kept.has(keptFrom(rule.norm, one)));
  const asCarried = (read: Read): Read => {
    const covered = covers.get(read.passage.document);
    return covered === undefined ? read : { ...read, words: read.words.replaceAll(covered, "█████") };
  };
  const stated: StatedInCase = {
    mayGo,
    listed: (one) => (brought.has(one) ? { sha256: digestOf(one), copy: "B" } : null),
    asCarried,
    shows: (one) =>
      cites.all || ("question" in one ? one.question === question : "piece" in one && one.piece.document === document),
    toldAs: (person) => titles.get(person) ?? null,
    ruleWords: (norm) => {
      const passages = value(normOf(normsOf(w), w.whole(), norm as never)).passages.map(({ passage }) => passage);
      if (passages.map((one) => mayGo(one.document as D, null)).includes(false)) return null;
      if (sold.has(norm)) return null;
      const words = passages.flatMap((one) => {
        const read = passageText(textKeepingOf(w), w.whole(), one.document as D, one.extent as never);
        return read.ok ? read.value.parts.map((part) => part.text) : [];
      });
      if (words.length === 0) return null;
      const heldIn = passages.flatMap((one) =>
        brought.has(one.document) ? [{ document: digestOf(one.document), extent: one.extent as never }] : [],
      );
      return { words: words.join("\n"), heldIn };
    },
    whyNot: (one) => (hidden.has(one) ? "not_told" : kept.has(one) ? "limited_to_projects" : null),
    whyUncarried: (one) => (hidden.has(one) ? "not_told" : kept.has(one) ? "limited_to_projects" : null),
    shownBy: (all) =>
      all.map((one) => {
        if ("piece" in one && brought.has(one.piece.document))
          return { to: "material", material: digestOf(one.piece.document) };
        if (cites.all && "piece" in one) {
          cited.add(one.piece.document);
          return { to: "material", material: digestOf(one.piece.document) };
        }
        if (cites.all) return { to: "finding", finding: key };
        return "question" in one && one.question === question ? { to: "finding", finding: key } : { notCarried: true };
      }),
    finding: (one, digest) => (one === question && (digest === null || digest === text) ? key : null),
    accepted: async () => null,
    credit: (member) => ({ level: "name", name: member }),
    moment: (at) => at,
  };
  const states = (one: QuestionId, digest: string): "chosen" | "beneath" | null =>
    one === question && digest === text ? "chosen" : null;
  /** What its rules need of it, once all that they could bring is carried; and then it carries what they bring. All of
   *  it is asked within one call, as a case asks. */
  const settleIn = (within: CallContext, project: D = TIPS) => {
    const its = ofCall(within);
    const could = slot.couldBring(w.whole(), project, its, within);
    for (const one of could ?? []) brought.add(one.document);
    askedOf.clear();
    const answer = slot.settles(project, its, states, stated, within);
    brought.clear();
    for (const one of [document, ...(answer?.brings ?? []).map(({ document: by }) => by as string)]) brought.add(one);
    return { could, asked: new Set(askedOf), answer };
  };
  /** The same in a call of its own. */
  const settle = async () => settleIn(await w.as("ann"));
  /** What the case told of each act when it was last read. */
  let toldActs: Parameters<typeof slot.movedAfter>[1]["acts"] = [];
  const read = async (who: Who = "ann", project: D = TIPS) => {
    await rested();
    const call = await w.as(who);
    settleIn(call, project);
    await rested();
    const made = await slot.read(call, project, ofCall(call), stated);
    toldActs = (made?.determinations ?? []).flatMap(({ determination, act }) =>
      (made?.acts ?? [])
        .filter((one) => one.determination === determination)
        .map(({ zone, fits }) => ({ determination, told: act.named, zone, fitted: fits !== null })),
    );
    return made;
  };
  /** Whose acts these are, and on which findings: the same determinations as `read` states. */
  const offices = async (who: Who = "ann", beneath: readonly string[] = []) => {
    await rested();
    const isBeneath: typeof states = (one, digest) => (beneath.includes(one) ? "beneath" : states(one, digest));
    const call = await w.as(who);
    return slot.offices(call, TIPS, ofCall(call), isBeneath);
  };
  /** What the case's own checks find in what it is given, stated in its next edition. */
  const faults = ({ determinations, outcomes, leftOut = null }: Facts) => {
    const materials = [...new Set([...brought, ...cited])].map((one) => ({ ...paper, sha256: digestOf(one) }));
    const told =
      leftOut === null
        ? {}
        : {
            leftOut: {
              rules: leftOut.named,
              evidence: [],
              suggestions: [],
              events: [],
              ends: [],
              others: leftOut.others,
              othersAside: false,
            },
          };
    return checkCaseDocument({ ...signed, materials, edition: signed.edition + 1, determinations, outcomes, ...told })
      .filter(({ determination, outcome }) => determination !== null || outcome !== null)
      .map(({ check, determination, outcome }) => [check, determination, outcome]);
  };
  /** What an edition states that is published as this case stands: its determinations, and each paper that they bring, of
   *  a file made from its id. */
  const stands = async () => {
    const { determinations = [] } = (await read()) ?? {};
    const papers = [...brought].filter((one) => one !== document);
    const materials = papers.map((one) => ({
      ...{ ...paper, document: one as D, sha256: carried(one), text: carried(`the text of ${one}`) },
    }));
    return { determinations, materials: [paper, ...materials] };
  };
  let last: string | null = null;
  /** Whether something moved since this was last asked. */
  const moved = async (): Promise<boolean | null> => {
    const call = await w.as("ann");
    const now = slot.movedAfter(TIPS, { ...ofCall(call), acts: toldActs }, last, call);
    if (now === null) return null;
    last = now.next;
    return now.moved;
  };
  const materialOf = (one: string) => ({ to: "material", material: digestOf(one) }) as const;
  return {
    slot,
    of,
    chosen,
    cites,
    stated,
    key,
    kept,
    keptFrom,
    covers,
    titles,
    hidden,
    sold,
    settle,
    materialOf,
    paper: paper.sha256,
    read,
    offices,
    faults,
    stands,
    moved,
  };
};
/** How each rule of each determination reads, or why none is stated. */
export const readsOf = (read: { readonly determinations: CaseDocument["determinations"] } | null) =>
  read?.determinations.map(({ rules = [] }) => rules.map((one) => ("none" in one ? one.none : one.worked.states.is)));
