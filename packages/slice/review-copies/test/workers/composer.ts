// A composer that stands in for the package that checks cases: it states the findings chosen that the member sees, with
// the project's bar, and answers what a case sets of the rest.
import type { Id, JsonValue, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Cite } from "@civicsmith/slice-case-document";
import type { Composed, CopyEvidence, DraftCite, DraftComposer, DraftWhole, EvidencePart, WayWent } from "./both.ts";

/** What a case sets of what is composed, and what the composer was asked. */
export type Composing = {
  /** The ids of what no caller may see. */
  readonly hidden: Set<string>;
  /** The ids of what may be shown to nobody outside; or that it can't be told. */
  barred: Set<string> | "throws";
  /** Whether what a copy rests on may still be shown; or that it can't be told. */
  stands: boolean | "throws";
  /** How what a copy rests on went. */
  went: WayWent | null;
  /** Parts of the evidence put in place of what is made. */
  evidence: { readonly [Part in EvidencePart]?: unknown };
  /** What more is missing, with who may be told. */
  missing?: Composed["missing"];
  /** How the next composition ends, where it does otherwise than well. */
  ends?: "not_composed" | "composed_too_large" | "throws";
  /** What a composition waits for before it answers. */
  wait: Promise<void> | null;
  /** The questions of which nobody may be told that they moved. */
  readonly untold: Set<string>;
  /** Called as it is asked to compose, or what a member sees, with who asks. */
  asking?: (what: "compose" | "sees", by: string) => void;
  readonly asked: { readonly by: string; readonly draft: DraftWhole }[];
};

const PARTS: readonly EvidencePart[] = [
  "method",
  "team",
  "risk",
  "stakes",
  "previous",
  "bar",
  "findings",
  "chain",
  "materials",
  "calculations",
  "searched",
  "timeline",
  "actions",
  "determinations",
  "outcomes",
  "lens",
  "contradictions",
  "people",
];
export const BAR = { capture: "B", connection: "C", declaredAt: "2026-12-01T00:00:00Z", reason: "So others can check" };
export const DIGEST = "a".repeat(64) as Sha256Hex;

const idIn = (cite: DraftCite): string => {
  const { to: _to, ...named } = cite;
  return Object.values(named).map(String).join(" ");
};

/** Every finding chosen that the caller sees, keyed `f0`, `f1` and so on. */
function madeOf(composing: Composing, draft: DraftWhole): Composed {
  const findings = draft.parts.findings.words ?? [];
  const isSeen = (question: unknown) => !composing.hidden.has(String(question));
  const seen = findings.filter(({ question }) => isSeen(question));
  const chain = seen.map(({ question }, at) => ({ key: `f${at}`, inquiry: question as Id<string> }));
  const facts = {
    ...Object.fromEntries(PARTS.map((part) => [part, null])),
    bar: BAR,
    stakes: { team: null, matter: null },
    findings: seen.map(({ role }, at) => ({ key: `f${at}`, role })),
    chain,
    materials: [],
    contradictions: [],
    calculations: [],
    people: [],
    ...composing.evidence,
  } as unknown as CopyEvidence["facts"];
  const placed = (cite: DraftCite): Cite | null => {
    if (cite.to !== "finding") return null;
    const at = seen.findIndex(({ question }) => question === cite.question);
    return at < 0 ? null : { to: "finding", finding: `f${at}` };
  };
  const cites = (
    of: "account" | "left_out" | "says" | "why_this_subject" | "scope" | "acknowledgment" | "what_changed",
  ) => {
    const sentences = of === "left_out" ? draft.parts.left_out.words?.sentences : draft.parts[of].words;
    return (sentences ?? []).map((one) => one.cites.map((cite) => placed(cite as DraftCite)));
  };
  return {
    evidence: { facts, undrawn: PARTS.filter((part) => facts[part] === null && part !== "previous") },
    cites: {
      account: cites("account"),
      says: cites("says"),
      why_this_subject: cites("why_this_subject"),
      scope: cites("scope"),
      left_out: cites("left_out"),
      acknowledgment: cites("acknowledgment"),
      what_changed: cites("what_changed"),
    },
    missing: composing.missing ?? [],
    absent: findings.filter(({ question }) => !isSeen(question)).map(({ key }) => key),
    rests: { findings: chain.map(({ inquiry }) => String(inquiry)) } as JsonValue,
  };
}

const isAmong = (ids: ReadonlySet<string>, cite: DraftCite): boolean => [...ids].some((id) => idIn(cite).includes(id));

export const composerOf = (composing: Composing): DraftComposer => ({
  compose: async (ctx: CallContext, draft) => {
    composing.asked.push({ by: ctx.caller, draft });
    composing.asking?.("compose", ctx.caller);
    const { ends, wait } = composing;
    const made = madeOf(composing, draft);
    if (wait !== null) await wait;
    if (ends === "throws") throw new Error("the composer failed");
    return ends === undefined ? { ok: true, value: made } : { ok: false, code: ends };
  },
  stands: () => {
    if (composing.stands === "throws") throw new Error("it can't be told");
    return composing.stands;
  },
  went: () => composing.went,
  sees: (ctx, _project, cites) => {
    composing.asking?.("sees", ctx.caller);
    return cites.map((cite) => !isAmong(composing.hidden, cite));
  },
  gone: (_project, cites) => cites.map(() => false),
  mayShow: (_project, cites) => {
    const { barred } = composing;
    if (barred === "throws") throw new Error("it can't be told");
    // An exclusion and the edition before are never asked of a composer, which could tell neither.
    return cites.map((cite) => cite.to !== "exclusion" && cite.to !== "previous_edition" && !isAmong(barred, cite));
  },
  moved: (_project, _since, { question }) => !composing.untold.has(String(question)),
  // The record holds one of them by another name too.
  names: (people) =>
    people.flatMap(({ name, told }) => (told.is === "by_title" && name === "Tom Davis" ? [name, "Thomas Davis"] : [])),
  ownWords: (facts, as) => ({
    ...facts,
    chain: facts.chain?.map((one) => (one.claim === undefined ? one : { ...one, claim: as(one.claim) })) ?? null,
  }),
});
