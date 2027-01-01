// What is shown before a text is prepared: the points of an account, put together from the record without any AI, each
// quoted from it; the official responsible; and what is said once.
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import { kindNow } from "@civicsmith/slice-action";
import { type ConsequenceShown, consequenceOf, consequencesOf } from "@civicsmith/slice-breach-effects";
import type { PieceNamed } from "@civicsmith/slice-content";
import {
  type DeterminationShown,
  determinationWhole as determinationShown,
  type Evidence,
  type RestsOn,
} from "@civicsmith/slice-determinations";
import { questionOf } from "@civicsmith/slice-inquiry";
import { entityOf } from "@civicsmith/substrate-entities";
import { normOf } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { blanksGiven, claimsRead, wordsOfPiece } from "./blanks.ts";
import { exhibitsSeen, gradedPiece, piecesUnder } from "./exhibits.ts";
import { campaignRules, legalFactsOf } from "./profile.ts";
import {
  actionWhole,
  citedNow,
  claimOf,
  determinationRead,
  determinationWhole,
  importedKey,
  restsOf,
} from "./rests.ts";
import { actionSeen, Eyes } from "./sight.ts";
import { hasUnnamedSource, statedTo } from "./statement.ts";
import { asJson, must } from "./values.ts";
import { standardOf } from "./venue.ts";

type Point = C.AccountPoint;

/** What one determination gives an account, in the order in which one is written. */
class Account {
  private readonly eyes: Eyes;
  private readonly held: DeterminationShown;
  private readonly claims: ReadonlyMap<string, string>;
  /** Whom a harm reached of which it isn't known how large it is, once `consequences` is read. */
  readonly reached: string[] = [];
  /** What its statements tell, at their end, of what put a breach right, once `statements` is read. */
  readonly cured: string[] = [];
  /** The calculations from which an amount of a harm was worked out, whether or not it is given, once `consequences` is
   *  read. */
  readonly calculations: Id<"CALC">[] = [];
  /** What a member's own word of how much harm was done rests on; and whether any of that, or a calculation of it, is kept
   *  from the call. Both once `consequences` is read. */
  readonly assessedBy: Evidence[] = [];
  isAmountKept = false;
  constructor(eyes: Eyes, held: DeterminationShown, claims: ReadonlyMap<string, string>) {
    this.eyes = eyes;
    this.held = held;
    this.claims = claims;
  }
  private get given() {
    return this.eyes.state.given;
  }
  private point(point: Point["point"], says: string, grade: Point["grade"] = null): Point {
    return { point, says, cites: [{ determination: this.held.determination }], grade };
  }
  /** A piece's words, where the call may see them, with its grade. */
  private quoted(piece: PieceNamed): { readonly words: string; readonly grade: Point["grade"] } | null {
    if (!this.eyes.sees(piece.document)) return null;
    const words = wordsOfPiece(this.eyes.state, piece, this.eyes.ctx);
    return words === null || words === "" ? null : { words, grade: gradedPiece(this.eyes, piece).grade };
  }
  private labelOf(entity: Id<string>): string | null {
    const held = entityOf(this.given.entities, this.eyes.ctx, entity);
    return held.ok ? held.value.label : null;
  }

  /** What was done, by which office. */
  acts(): readonly Point[] {
    const { office, shownBy } = this.held.act;
    const by = this.labelOf(office);
    return shownBy.flatMap((piece) => {
      const said = this.quoted(piece);
      return said === null ? [] : [this.point("act", by === null ? said.words : `${by}: ${said.words}`, said.grade)];
    });
  }
  /** What each norm requires, in its own words; its citation alone, where no words of it were compared. */
  norms(): readonly Point[] {
    return this.held.norms.flatMap(({ norm, portion, rows }) => {
      const read = normOf(this.given.norms, this.eyes.ctx, norm);
      if (!read.ok) return [];
      const cited = portion === null ? read.value.citation : `${read.value.citation}, ${portion}`;
      const required = once(rows.map((row) => row.requires)).flatMap((piece) => this.quoted(piece) ?? []);
      if (required.length === 0) return [this.point("norm", cited)];
      return required.map(({ words, grade }) => this.point("norm", `${cited}: ${words}`, grade));
    });
  }
  /** What Civicsmith states of the two, where that can be given outside: whole, as a letter would have it. */
  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  statements(): readonly Point[] {
    const { determination, norms } = this.held;
    return norms.flatMap(({ norm, portion }) => {
      const now = statedTo(this.eyes.state, this.eyes.ctx, { determination, norm, portion });
      if (!("says" in now)) return [];
      if (now.beside !== "") this.cured.push(now.beside);
      return [this.point("statement", now.says)];
    });
  }
  /** How the two sit: what the comparison notes and quotes, and what the findings beneath it claim. */
  findings(): readonly Point[] {
    const rows = this.held.norms
      .filter((one) => !isOpen(one))
      .flatMap((one) => one.rows)
      .flatMap(({ did, note }): readonly Point[] => {
        const said = did !== null && "piece" in did ? this.quoted(did.piece) : null;
        const words = [note?.words ?? null, said?.words ?? null].filter((one) => one !== null);
        return words.length === 0 ? [] : [this.point("finding", words.join(" "), said?.grade ?? null)];
      });
    return [...rows, ...this.held.rests.flatMap((rests) => this.claimed(rests))];
  }
  private claimed(rests: RestsOn): readonly Point[] {
    const claim =
      rests.from === "accepted"
        ? (this.claims.get(importedKey(rests.finding)) ?? null)
        : rests.from === "held" && !this.eyes.sees(rests.finding)
          ? null
          : claimOf(this.eyes.state, rests);
    if (claim === null) return [];
    const point = { point: "finding", says: claim, grade: null } as const;
    if (rests.from !== "published") return [{ ...point, cites: [{ finding: rests }] }];
    const { asked, newer } = citedNow(this.eyes.state, { from: "published", ...rests.at, finding: rests.finding });
    if (newer !== null) return [{ ...point, cites: [], newer }];
    const edition = asked.from === "published" ? asked.edition : rests.at.edition;
    return [{ ...point, cites: [{ finding: { ...rests, at: { ...rests.at, edition } } }] }];
  }
  /** What the breaches that stand did, and what of that isn't known. What was recorded of one that the evidence doesn't
   *  show any more is no harm that anybody did. */
  async consequences(): Promise<readonly Point[]> {
    const read = await call(this.given.ops, this.eyes.ctx, consequencesOf, { determination: this.held.determination });
    const { parts } = must(read, "what a determination's breaches did");
    const { effects, whole } = this.given;
    for (const one of parts) {
      const mine = amountBy(one);
      this.calculations.push(...mine.calculations);
      this.assessedBy.push(...mine.questions);
      const all = one.withheld ? consequenceOf(effects, whole(), one.consequence) : null;
      if (all === null) continue;
      if (!all.ok || this.eyes.keeps(one, all.value)) this.eyes.withheld = true;
      const its = all.ok ? amountBy(all.value) : mine;
      if (its.calculations.length > mine.calculations.length || its.questions.length > mine.questions.length)
        this.isAmountKept = true;
    }
    const stand = parts.filter((one) => one.replacedBy === null && one.breachReads === "not_followed");
    return stand.flatMap((one) => this.consequence(one) ?? []);
  }
  /** One harm, without the amount where that isn't a fact that the record shows (`isAmountUnfound`). */
  private consequence({ affected, extent, measure }: ConsequenceShown): Point | null {
    const reached = "says" in affected ? affected.says.words : null;
    const who = reached ?? (affected.entity === null ? null : this.labelOf(affected.entity));
    if (who === null) return null;
    if (extent.state === "undetermined") {
      this.reached.push(who);
      return this.point("uncertain", extent.why.words === null ? who : `${who}: ${extent.why.words}`);
    }
    if (extent.state === "computed" && isAmountUnfound(extent)) return this.point("consequence", who);
    const each = "each" in measure ? (measure.each.words ?? "") : measure.in === "money" ? measure.currency : "";
    const amount = extent.state === "assessed" ? ends(extent.least, extent.most) : figureIn(extent.value);
    const how = extent.state === "assessed" ? extent.how.words : null;
    const says = [`${amount ?? ""} ${each}`.trim(), how ?? ""].filter((one) => one !== "").join("; ");
    return this.point("consequence", says === "" ? who : `${who}: ${says}`, "grade" in extent ? extent.grade : null);
  }
  private askedBy({ questions }: Pick<DeterminationShown["norms"][number], "questions">): readonly string[] {
    return questions.flatMap((question) => {
      const held = questionOf(this.given.inquiries, this.eyes.ctx, question);
      return held.ok ? [held.value.words] : [];
    });
  }
  /** What is still uncertain: the questions that a norm's outcome waits on, in the words of whoever asked them, and what
   *  the record doesn't show. */
  uncertain(): readonly Point[] {
    return this.held.norms.flatMap(({ reads, questions, rows }) => [
      ...this.askedBy({ questions }).map((words) => this.point("uncertain", words)),
      ...(isOpen({ reads }) ? rows : []).flatMap(({ note, requires }) => {
        const words = note?.words ?? this.quoted(requires)?.words ?? null;
        return words === null ? [] : [this.point("uncertain", words)];
      }),
    ]);
  }
}
/** What the amount of a harm comes from that a small number may stand in: a calculation, or the questions by which a member
 *  assessed it. */
const amountBy = ({ extent }: ConsequenceShown) => ({
  calculations:
    extent.state === "computed" && extent.from !== null && "calculation" in extent.from
      ? [extent.from.calculation]
      : [],
  questions: extent.state === "assessed" ? extent.restsOn.filter((one) => "question" in one) : [],
});
/** Whether it isn't told how a norm reads, so that what it asks is still uncertain. */
const isOpen = ({ reads }: Pick<DeterminationShown["norms"][number], "reads">): boolean =>
  reads === null || reads === "undetermined";
const once = (pieces: readonly PieceNamed[]): readonly PieceNamed[] => [
  ...new Map(pieces.map((one) => [canonicalJson(asJson(one)), one] as const)).values(),
];
const ends = (least: string, most: string): string => (least === most ? least : `${least} to ${most}`);
type Computed = Extract<ConsequenceShown["extent"], { readonly state: "computed" }>;
/** Whether an amount wasn't found as entered in the words cited for it, or is worked out or read from one that wasn't: a letter
 *  that gave it would state as a fact what a member entered. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
function isAmountUnfound({ from }: Pick<Computed, "from">): boolean {
  if (from === null) return false;
  return "calculation" in from
    ? from.countsUnfound === true
    : [from.inText, from.beneath].some((one) => one?.amount === false);
}
/** The digits of a figure that was worked out, `null` where the result is none. */
function figureIn(value: Computed["value"]): string | null {
  if (value === null || !("figure" in value)) return null;
  const { figure } = value;
  return "low" in figure ? ends(figure.low, figure.high) : `${figure.sign === "-" ? "-" : ""}${figure.value}`;
}

/** A determination that the call may see, with its points, as far as it may see them, and whom its harms of an unknown
 *  size `reached`, what its statements tell of what put a breach right (`cured`), and the `calculations` from which its
 *  harms' amounts come, or what a member assessed them by (`assessedBy`), and whether any of that is kept (`isAmountKept`). */
export async function accountOfDetermination(eyes: Eyes, id: string, claims: ReadonlyMap<string, string>) {
  const held = await determinationShown(eyes.state.given.determinations, eyes.ctx, id);
  if (!held.ok) return null;
  const { state, ctx } = eyes;
  if (held.value.withheld && eyes.keeps(determinationRead(state, ctx, id), determinationWhole(state, id)))
    eyes.withheld = true;
  const account = new Account(eyes, held.value, claims);
  const points = [...account.acts(), ...account.norms(), ...account.statements(), ...account.findings()];
  points.push(...(await account.consequences()), ...account.uncertain());
  const { reached, cured, calculations, assessedBy, isAmountKept } = account;
  return { held: held.value, points, reached, cured, calculations, assessedBy, isAmountKept };
}
/** The points of an account of what an action rests on, as far as the call may see. */
// canon:ppqfx5 — For a possible infraction, the first option the plan offers is to describe and document it
// canon:d349za — Documenting an infraction: an account for an audience, drafted or assembled, sent to invite a response
async function pointsOf(eyes: Eyes, claims: ReadonlyMap<string, string>): Promise<readonly Point[]> {
  const { state, ctx, action } = eyes;
  const points: Point[] = [];
  for (const on of action === null ? [] : restsOf(actionWhole(state, action.action))) {
    if ("determination" in on && eyes.sees(on.determination)) {
      points.push(...((await accountOfDetermination(eyes, on.determination, claims))?.points ?? []));
    }
    if ("question" in on && eyes.sees(on.question)) {
      const held = questionOf(state.given.inquiries, ctx, on.question);
      if (!held.ok) continue;
      const { conclusion, words } = held.value;
      const [point, says] =
        conclusion === null ? (["uncertain", words] as const) : (["finding", conclusion.claim] as const);
      points.push({ point, says, cites: [], grade: null });
    }
  }
  return points;
}

/** The official responsible in the office an action speaks to: whoever holds it. */
// canon:mvz62j — A write-up names the office and the official responsible, and staff below only where the evidence turns on their own act
function responsibleIn(eyes: Eyes) {
  const { state, ctx, action } = eyes;
  if (action === null) return null;
  const { to } = actionWhole(state, action.action);
  if (to.is !== "office" || to.heldBy === null) return null;
  const mine = actionSeen(state, ctx, action.action);
  const heldBy = mine?.to.is === "office" ? mine.to.heldBy : null;
  if (heldBy === null) eyes.withheld = true;
  return heldBy;
}

export const givenFor: typeof C.givenFor = async (sight, whose) => {
  const eyes = Eyes.of(sight);
  const claims = await claimsRead(eyes);
  const points = await pointsOf(eyes, claims);
  const exhibits = exhibitsSeen(eyes, standardOf(eyes), piecesUnder(eyes, []));
  return { blanks: blanksGiven(eyes, claims, whose), points, ...exhibits, responsible: responsibleIn(eyes) };
};

export const noticesFor: typeof C.noticesFor = (sight, { namesBallot, profiles, documents }) => {
  const eyes = Eyes.of(sight);
  const { state, action } = eyes;
  if (action === null) return [];
  const { view } = state.given.profiles();
  const facts = legalFactsOf(view, action.kind).map(
    ({ statement, citation }): C.TextNotice => ({ notice: "legal_fact", says: statement, citation }),
  );
  // canon:y8zgab — When an action's text names a pending measure or a candidate, the campaign-spending rule is shown once
  const rules = (namesBallot ? campaignRules(view, action.kind) : []).map(
    ({ statement, citation }): C.TextNotice => ({ notice: "campaign_rule", says: statement, citation }),
  );
  const notices = [...facts, ...rules];
  // canon:gf3b1j — No outcome is stated outside the team on a withheld source's document before the document is shown to be genuine
  if (hasUnnamedSource(eyes, documents)) notices.push({ notice: "source_unnamed" });
  // canon:qnq3rg — Recognition may name staff in their official roles without consent, with a one-time reminder that thanks names them publicly
  if (kindNow(state.given.actions, action.kind)?.recognition === true) notices.push({ notice: "thanks_name_staff" });
  // canon:372vkk — The three risk tiers and what Civicsmith prepares at each
  // canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
  if (action.tier.governs !== "file_freely") notices.push({ notice: "packet_offered" }, { notice: "stake_asked" });
  const here = new Set<string>(view.profiles);
  if (profiles !== null && !profiles.some((one) => here.has(one)))
    notices.push({ notice: "written_elsewhere", profiles });
  return notices;
};
