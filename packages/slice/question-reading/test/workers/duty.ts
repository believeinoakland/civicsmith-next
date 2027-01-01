// A duty under a finding, whose law ends at a meeting that papers give a day; and what each member is told of it.
import { DAY } from "@civicsmith/clock";
import type { Id } from "@civicsmith/kernel-grammar";
import type { LegTarget } from "@civicsmith/slice-basis";
import type { HeldLeg } from "@civicsmith/slice-question-keeping";
import { createEntity } from "@civicsmith/substrate-entities";
import { declareNorm, holdPortion } from "@civicsmith/substrate-norms";
import { declareObligation, occurrencesOf } from "@civicsmith/substrate-obligations";
import { askForDate, attest, chooseGoverning, holdEvent } from "@civicsmith/substrate-time";
import { readQuestion, strengthOf } from "../../contract.ts";
import { para, using } from "./support.ts";
import { world } from "./world.ts";

const HOUR = DAY / 24;
const day = (value: string) => ({ value, precision: "day", zone: "America/Los_Angeles" });
const EACH = ["ann", "bo", "cy"] as const;

/** A duty set running on 1 November and due in February, under a law that stands until a meeting whose day papers give; or
 *  under a section of a standard that is `sold`. */
export async function begin(
  state: DurableObjectState,
  env: Parameters<typeof world>[1],
  sold: { readonly kind: string; readonly citation: string; readonly detail: object } | null = null,
) {
  const w = await world(state, env);
  const t = using(w);
  const { entity: port } = await t.done("ann", createEntity, { kind: "office", label: "The Port Clerk", aliases: [] });
  const { id: event } = await t.done("ann", holdEvent, {
    ...{ kind: "meeting", status: "scheduled", where: null, concerns: [], within: null },
    attestation: { testimony: { basis: "The clerk said so.", date: day("2030-12-31") } },
  } as never);
  const document = await t.read("Every lease is posted by the first of February.\n", "https://port.example.org/rule");
  const cites = { document, extent: para(0) };
  // Until a member attests its text nothing says how well the rule is held, and the duty earns no letter to lose.
  const { id: beside } = await t.asked("What does the rule say?");
  await t.attested(await t.cited(beside, t.cites({ document, place: para(0) })));
  const { id: norm } = await t.done("ann", declareNorm, {
    ...{ citation: "Oakland Municipal Code 1.01", kind: "ordinance", issuer: { name: "City of Oakland" } },
    ...{ held: { state: "text", text: [cites] }, basis: null, supersedes: null, inquiry: null },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: { stated: true, date: day("2020-01-01"), cites }, end: { stated: true, event } },
    ...{ reason: "It binds the port.", restrictedTo: null, detail: null, ...sold },
  } as never);
  if (sold !== null) await t.done("ann", holdPortion, { norm, path: "4", passage: cites, requires: [] } as never);
  const { obligation } = await t.done("ann", declareObligation, {
    clause: "by the first of February",
    fields: {
      ...{ modality: "duty", obligor: port, obligee: null, actingFor: null, commitsTo: null },
      performance: { act: "Post the lease", moneyFacts: [], reaches: [] },
      source: { kind: "norm", norm, path: sold === null ? null : "4" },
      trigger: { kind: "date", date: day("2026-11-01") },
      due: { basis: "window", date: day("2027-02-01") },
      ...{ exceptions: [], enforcer: null, observers: [], matter: null, reported: [] },
      ...{ delegation: null, reviews: null, focus: null },
    },
  } as never);
  const asOf = `${new Date(w.clock.now()).toISOString().slice(0, 19)}Z`;
  const { occurrences } = await t.done("ann", occurrencesOf, { obligation, asOf, from: null, to: null });
  const target = { kind: "occurrence", obligation, occurrence: occurrences[0]?.key ?? "" } as LegTarget;
  await t.pass(2 * HOUR);

  const cited = async (words: string) => {
    const { id } = await t.asked(words);
    return { id, leg: await t.cited(id, t.cites(target)) };
  };
  /** Days on, a paper says on which day the law ended, and the hourly pass records what moved by it. */
  const says = async (ended: string, limitedTo: Id<string> | null = null) => {
    await t.pass(2 * DAY);
    const on = new Date(w.clock.now()).toISOString().slice(0, 10);
    const paper = await t.read(`The rule ended on ${ended}, as of ${on}.\n`, `https://port.example.org/${on}`);
    if (limitedTo !== null) await t.limit(paper, [limitedTo]);
    const passage = { document: paper, extent: para(0) };
    const read = { passage, kind: "meeting", value: day(ended), method: "typed" };
    const { id: datedFact } = await t.done("ann", askForDate, read as never);
    const { attestations } = await t.done("ann", attest, { event, attestation: { datedFact, passage } } as never);
    const attestation = String(attestations.at(-1)?.id);
    await t.done("ann", chooseGoverning, { event, attestation, reason: "It was written later." });
    await t.pass(2 * HOUR);
    return on;
  };
  type Cited = { readonly id: string; readonly leg: HeldLeg };
  /** What Ann, Bo and Cy are each told became of the duty, with the day, and by which move. */
  const told = async ({ id, leg }: Cited) => {
    const all = [];
    for (const who of EACH) all.push((await t.shown(id, leg, who)).conditions);
    return {
      days: all.map((one) => one.map(({ what, since }) => [what, since?.slice(0, 10)])),
      moves: all.map(([one]) => one?.move),
    };
  };
  /** What the leg earns and how the finding reads, with whether anything is said to be withheld, to each. */
  const read = async ({ id, leg }: Cited) => {
    const all = [];
    for (const who of EACH) {
      const { capture } = await t.shown(id, leg, who);
      const { basis } = await t.done(who, readQuestion, { question: id });
      const { axes } = await t.done(who, strengthOf, { question: id, version: null, asPublished: false });
      all.push([capture, basis.withheld, axes]);
    }
    return all;
  };
  return { ...t, w, paper: t.read, target, cites: t.cites, citedOn: cited, says, told, read };
}
