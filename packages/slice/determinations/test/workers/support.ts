// What the cases do again and again: an event, a norm that binds an office, a published finding; and a determination,
// as an act of a member's records it.
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { recordAdoption, withdrawBinding } from "@civicsmith/substrate-norm-binding";
import { declareNorm } from "@civicsmith/substrate-norms";
import { attest, chooseGoverning, holdEvent, readEvent } from "@civicsmith/substrate-time";
import { TIPS, value, type Who, type World } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { concluded } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import type { FindingAsked, NormOutcome, NormShown } from "../../contract.ts";
import { acting, makeDetermination } from "../../src/acts.ts";
import { type Eyes, eyesOn } from "../../src/eyes.ts";
import { judgeFinding } from "../../src/findings.ts";
import type { FindingJudged } from "../../src/forms.ts";
import { type DeterminationKept, determinationKept, type RowKept } from "../../src/kept.ts";
import { stoodNow } from "../../src/standing.ts";
import { State } from "../../src/state.ts";
import { accept } from "../../src/values.ts";
import type { Slot, Text } from "../../src/words.ts";
import { determinationsOf } from "./world.ts";

/** The zone of the world's team. */
export const ZONE = "America/Halifax";
export const day = (written: string) => ({ value: written, precision: "day", zone: ZONE });

/** An event a member saw, on a day or a span of days, or on none. */
export const event = async (w: World, date: JsonValue) =>
  (
    await w.done("ann", holdEvent, {
      kind: "award",
      status: "scheduled",
      attestation: { testimony: { basis: "I was there.", date } },
      where: null,
      concerns: [],
      within: null,
    })
  ).id as string;
/** Places an event at another day, which a member says governs. */
export async function placed(w: World, its: string, date: JsonValue): Promise<void> {
  const before = await w.done("ann", readEvent, { event: its });
  const held = await w.done("ann", attest, { event: its, attestation: { testimony: { basis: "The clerk.", date } } });
  const known = before.attestations.map(({ id }) => id);
  const added = held.attestations.find(({ id }) => !known.includes(id));
  await w.done("ann", chooseGoverning, { event: its, attestation: added?.id ?? "", reason: "The clerk knows." });
}

const bound = (date: string | null, document: string) =>
  date === null ? { stated: false } : { stated: true, date: day(date), cites: { document, extent: paragraph(0) } };
/** A policy whose text is a document of the team's, in force over the days given, of a league of ports or of the office
 *  given. */
export async function norm(
  w: World,
  citation: string,
  [from, to]: readonly [string | null, string | null] = ["2000-01-01", "2030-12-31"],
  office: string | null = null,
) {
  const { document } = await bring(w, `${citation}: a lease is put to a vote.`);
  const { id } = await w.done("ann", declareNorm, {
    citation,
    kind: "policy",
    issuer: office === null ? { name: "The League of Ports" } : { entity: office },
    held: { state: "text", text: [{ document, extent: paragraph(0) }] },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: bound(from, document), end: bound(to, document) },
    basis: null,
    supersedes: null,
    reason: "The port measures itself by it.",
    inquiry: null,
    restrictedTo: null,
    detail: null,
  } as never);
  return { norm: id as string, document: document as string };
}
/** Has an office adopt a policy, by a resolution of its own, and answers what withdraws that. */
export async function adopts(w: World, its: { readonly norm: string }, office: string, from = "2020-01-01") {
  const by = await norm(w, "Resolution 7", undefined, office);
  const { id } = await w.done("ann", recordAdoption, {
    norm: its.norm,
    body: null,
    act: { norm: by.norm },
    cites: { document: by.document, extent: paragraph(0) },
    from: { date: from },
    detail: null,
    reason: "The board adopted it.",
  });
  return () => w.done("ann", withdrawBinding, { fact: id, reason: "It was read wrong." });
}

/** A question the team concluded, in a published case of the project's. */
export async function finding(w: World, words = "Was the lease put to a vote?") {
  const paper = await bring(w, `The minutes, on this: ${words}`);
  const its = await concluded(w, words, "It was not", paper.document);
  const about = { project: TIPS, question: its.question as string, papers: [paper], claim: its.claim } as const;
  const publish = (of?: Parameters<typeof published>[2]) => published(w, about, of);
  return { question: its.question as string, document: paper.document as string, publish };
}
export { entity };

/** What a determination is made of here. */
export type Stating = {
  readonly event: string;
  readonly office: string;
  readonly findings: readonly FindingAsked[];
  readonly norms: readonly {
    readonly norm: string;
    readonly outcome: NormOutcome;
    readonly rows?: readonly RowKept[];
  }[];
  readonly inPlaceOf?: string;
};
/** Records what a determination states as a member's act does, judging nothing: whether it may be made is `determine`'s
 *  to say. */
export async function determined(w: World, stating: Stating, who: Who = "ann"): Promise<string> {
  const state = State.of(determinationsOf(w));
  const ctx = await w.as(who);
  const judged: FindingJudged[] = [];
  for (const asked of stating.findings) judged.push(value(await judgeFinding(state, ctx, TIPS, asked)));
  const stated = {
    project: TIPS,
    event: stating.event,
    office: stating.office,
    shownBy: [],
    norms: stating.norms.map((one, place) => ({
      place,
      norm: one.norm,
      portion: null as NormShown["portion"],
      outcome: one.outcome,
      rows: one.rows ?? [],
      questions: [],
    })),
    causeShownBy: null,
    comparison: null,
  } as unknown as DeterminationKept;
  const texts = new Map<Slot, Text>(
    stating.inPlaceOf === undefined ? [] : [["reason", { words: "Anew.", drafted: null }]],
  );
  const made = await acting(
    state,
    ctx,
    () => accept(eyesOn(state, ctx, TIPS) as Eyes),
    async () => accept(null),
    (tx, eyes) => {
      const rests = judged.map(({ named, pin }) => ({ ...named, pin }));
      const inPlaceOf = stating.inPlaceOf === undefined ? null : determinationKept(state, stating.inPlaceOf);
      return accept(
        makeDetermination(state, tx, eyes, stated, {
          texts,
          rests,
          stood: stoodNow(state, tx, stated, rests),
          inPlaceOf,
        }),
      );
    },
  );
  return value(made);
}
