// A finding as one against an office: what the member who concluded it answered, and the form in which the case states
// that. What the office had to do and what it did are filled from the legs the member named, as the case itself states
// each; the cause, the effect and the action recommended are the member's words.
import type { Id } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import type { OfficeAnswer } from "@civicsmith/slice-basis";
import type { AgainstOffice, CaseLeg, CitedOccurrence, OfficePart } from "@civicsmith/slice-case-facts";
import { againstOffice, judgeOfficeAnswer } from "@civicsmith/slice-citing";
import { importedFindings } from "@civicsmith/slice-import";
import { type QuestionId, questionOf } from "@civicsmith/slice-inquiry";
import type { stanceOf } from "@civicsmith/slice-project-stances";
import type { FindingResolved } from "@civicsmith/slice-question-reading";
import { calculationForCase } from "@civicsmith/substrate-analysis";
import { labelOf, titleOf } from "./cited.ts";
import { editionWith } from "./legs.ts";
import type { Making } from "./making.ts";
import { ANSWERS, AS_A_WHOLE, DUE, DUTY_OF, figureSaid, QUALIFIED } from "./said.ts";

type StanceRead = Extract<Awaited<ReturnType<typeof stanceOf>>, { readonly ok: true }>["value"];
type Yes<W> = Extract<OfficeAnswer<W>, { readonly against: true }>;
/** What a member said of a finding against an office, each leg by its place in the finding. */
export type Against = Omit<Yes<string>, "against" | "duty" | "applied" | "did" | "cause" | "effect"> & {
  readonly duty: readonly number[];
  readonly did: readonly number[];
  readonly cause: OfficePart | null;
  readonly effect: OfficePart | null;
};

/** What was answered of a finding by the conclusion that the case states: the project's own, else the question's.
 *  `none` where it is against no office, or where nothing was to be asked; `null` where that can't be stated. An answer
 *  that is due and was never given of this version, whose words are gone, or that wouldn't be taken now, is wanted,
 *  and is never read as a no. */
// canon:ghfdbc — Whether a conclusion is a finding against an office is asked as it is written
// canon:8ghvb1 — Undetermined is a first-class answer
export async function officeAnswered(
  making: Making,
  { question, version, seen, legs }: FindingResolved,
  stance: StanceRead | null,
): Promise<Against | "none" | null> {
  const { given } = making.state;
  const own = questionOf(given.inquiries, making.ctx, question);
  const conclusion = stance?.stance.conclusion ?? (own.ok ? own.value.conclusion : null);
  // Of a finding that nobody concludes, what would overturn it is wanted already.
  if (conclusion == null || version === null || !seen) return null;
  const owed = () => {
    making.want({ want: "office_answered", finding: question as QuestionId });
    return null;
  };
  const kept = conclusion.version === version ? conclusion.againstOffice : "not_asked";
  if (kept === "not_asked") {
    const asked = await call(given.ops, making.ctx, againstOffice, { question, version });
    return asked.ok && asked.value.asked === false ? "none" : owed();
  }
  if (kept === null) return "none";
  // One of its legs is out of the owner's sight, which is wanted as such.
  if (kept === "withheld") return null;
  if (!kept.against) return "none";
  const placeOf = new Map(legs.map(({ leg }, at) => [leg as string, at]));
  const placed = (keys: readonly string[]) => keys.map((key) => placeOf.get(key) ?? -1);
  const partOf = (said: Yes<Said>["cause"]) =>
    said === null ? null : { says: wordsOf(said.says), legs: placed(said.legs) };
  const [action, cause, effect] = [wordsOf(kept.action), partOf(kept.cause), partOf(kept.effect)];
  const [duty, did] = [placed(kept.duty), placed(kept.did)];
  const isGone = action === null || cause?.says === null || effect?.says === null;
  const places = [...duty, ...did, ...(cause?.legs ?? []), ...(effect?.legs ?? [])];
  if (isGone || places.includes(-1)) return owed();
  // It is judged again as the record stands now, which may have come to show that what is named as what the office had to
  // do doesn't bind it, however that is cited. A yes kept before it was asked whether that applied is taken no more.
  // canon:wbsmnh — A finding against an office names what the office is measured against
  // canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
  const again = { ...kept, cause: null, effect: null, action };
  if (!judgeOfficeAnswer(given.citing, making.ctx, question, version, again).ok) return owed();
  return { office: making.readAs(kept.office), duty, did, cause, effect, action } as Against;
}
/** A text as its keeper gives it: bare, or with whether its words are gone. */
type Said = string | { readonly words: string | null };
const wordsOf = (said: Said): string | null => (typeof said === "string" ? said : said.words);

/** That finding in its published form, over its legs as the case states them; `null` where something of it can't be
 *  stated. A cause that no leg shows isn't established, and an effect that none shows isn't stated: the owner is told of
 *  either. */
// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:s8y2p6 — A fact is filled in with its source, a judgment is recommended, and nothing is preselected
export async function officeStated(
  making: Making,
  finding: string,
  against: Against,
  legs: readonly CaseLeg[],
  claimOf: (question: string) => string | null,
): Promise<AgainstOffice | null> {
  const sideOf = async (places: readonly number[]): Promise<OfficePart | null> => {
    const says: string[] = [];
    for (const at of places) {
      const leg = legs[at];
      const words = leg === undefined ? null : await legSaid(making, leg, claimOf);
      if (words === null) return null;
      says.push(words);
    }
    return { says: says.join("\n\n"), legs: places };
  };
  const office = labelOf(making, against.office);
  const criteria = await sideOf(against.duty);
  const condition = await sideOf(against.did);
  if (office === null || criteria === null || condition === null) return null;
  const shown = (part: OfficePart | null) => (part === null || part.legs.length === 0 ? null : part);
  const [cause, effect] = [shown(against.cause), shown(against.effect)];
  if (cause === null) making.unshown.push({ finding, notice: "cause_not_established" });
  if (effect === null && against.effect !== null) making.unshown.push({ finding, notice: "effect_left_out" });
  return { office, criteria, condition, cause: cause ?? "not_established", effect, recommendation: against.action };
}

/** What a leg says, as the case states the thing it rests on: a passage or a standard in its own words, a finding by its
 *  claim, a calculation by what it came to, and a document that nothing is quoted from by its title. */
async function legSaid(
  making: Making,
  leg: CaseLeg,
  claimOf: (question: string) => string | null,
): Promise<string | null> {
  if ("passages" in leg) {
    const quoted = leg.passages.flatMap(({ quoted: words }) => (words.trim() === "" ? [] : [words]));
    if (quoted.length > 0) return quoted.join("\n\n");
    const title = await titleOf(making, leg.target.document);
    return title === null ? null : AS_A_WHOLE(title);
  }
  if ("standard" in leg) {
    const { citedAs, text } = leg.standard;
    return text === null ? citedAs : `${citedAs}: ${text}`;
  }
  if ("occurrence" in leg) return occurrenceSaid(leg.occurrence);
  if ("connection" in leg) return `${leg.connection.from} ${leg.connection.relationship} ${leg.connection.to}`;
  const { target } = leg;
  switch (target.kind) {
    case "inquiry":
      return claimOf(target.inquiry);
    case "calculation":
      return calculationSaid(making, target.calculation);
    case "published_case":
      return editionWith(making, target)?.claim ?? null;
    case "imported_finding":
      return importedClaim(making, target);
  }
}
function occurrenceSaid({ duty, owedBy, owedTo, due }: CitedOccurrence): string {
  const day = due === null ? null : (due as { readonly value: string }).value;
  return `${DUTY_OF.duty(owedBy, duty)}${DUE(owedTo, day)}`;
}
/** A calculation by its question, what it came to and what qualifies that. What a workbook's cells give stands with the
 *  calculation, but where one alone gives a result. */
// canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
// canon:8ghvb1 — Undetermined is a first-class answer
function calculationSaid(making: Making, id: Id<"CALC">): string | null {
  const read = calculationForCase(making.state.given.analysis, making.ctx, id);
  if (!read.ok) return null;
  const { calculation, workbook } = read.value;
  const { value, apart, transfersBetweenFunds } = calculation.results;
  const cells = workbook?.results.cells ?? [];
  const came = () => {
    if (workbook !== null) return cells.length === 1 ? String(cells[0]?.value) : ANSWERS.workbook;
    if ("figure" in value) return figureSaid(value.figure);
    if ("rows" in value) return ANSWERS.rows(value.rows);
    return "comparison" in value ? ANSWERS[value.comparison] : ANSWERS.undetermined(value.undetermined.why);
  };
  const qualified = (["undetermined", "outOfView", "withdrawn"] as const).flatMap((one) =>
    apart[one] > 0 ? [QUALIFIED[one](apart[one])] : [],
  );
  if (transfersBetweenFunds) qualified.push(QUALIFIED.transfers);
  if (workbook !== null && workbook.results.more + workbook.results.untold > 0) qualified.push(QUALIFIED.moreCells);
  if (workbook?.results.allRead === false) qualified.push(QUALIFIED.unread);
  const said = `${calculation.question} ${came()}`;
  // A figure ends in no mark of its own, which parts it from what is said after it.
  return qualified.length === 0 ? said : `${said.replace(/[^.]$/, "$&.")} ${qualified.join(" ")}`;
}
type Imported = Extract<CaseLeg["target"], { readonly kind: "imported_finding" }>;
async function importedClaim(making: Making, { imported, edition, finding }: Imported): Promise<string | null> {
  const pageAfter = (after: string | null) =>
    call(making.state.given.ops, making.ctx, importedFindings, { at: { imported, edition }, after, limit: 100 });
  for (let after: string | null = null; ; ) {
    const page: Awaited<ReturnType<typeof pageAfter>> = await pageAfter(after);
    if (!page.ok) return null;
    const found = page.value.items.find(({ ref }) => ref.finding === finding);
    if (found !== undefined) return found.claim;
    if (page.value.next === null) return null;
    after = page.value.next;
  }
}
