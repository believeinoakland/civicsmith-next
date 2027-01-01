// What the seed holds so that no group of the walk waits for another: work that its members began earlier and left
// half done. Each part names the group that begins from it. It is made by the same ops as the rest; what the journeys
// ask a walker to do is left undone.
import type { Person } from "../test/copy.ts";
import { done } from "./record.ts";

type Said = Readonly<Record<string, unknown>>;
export type Things = Readonly<
  Record<"town" | "dray" | "fenn" | "master" | "board" | "clerk" | "trail" | "plan", string>
>;

const worded = (words: string) => ({ words, drafted: null });
const day = (value: string) => ({ value, precision: "day", zone: "America/Halifax" });
const page = (document: string | undefined, at = 0) => ({
  document,
  extent: { kind: "pdf-page", ref: `page ${at + 1}`, page: at },
});

export async function begun(
  { ann, ben, stranger }: Readonly<Record<"ann" | "ben" | "stranger", Person>>,
  project: string,
  papers: Readonly<Record<string, string>>,
  { town, dray, fenn, master, board, clerk, trail, plan }: Things,
  /** Has the town's page on closings say something else from now on, and brings it in once more. */
  turned: () => Promise<string>,
): Promise<void> {
  // ---- C: a second knock, so that one can be taken in and one discarded ----

  await stranger.does(
    "knock",
    {
      material: { name: "advert.txt", mediaType: "text/plain" },
      ...{ note: "Please pass this on to everyone.", contact: null, secret: null },
    },
    new TextEncoder().encode("Boat hire at half price, all of January, at Saltworks.\n"),
    ["material", "file"],
  );

  // ---- D: a question that rests on a page of the town's, which the town has changed since ----

  const closings = papers["the closings' page"] ?? "";
  const place = { kind: "doc-para", ref: "¶2", para: 1 };
  const question = await done(
    ann,
    "open_question",
    {
      question: "For how long was Pier 7 closed in August 2026?",
      ...{ project, about: [], requirement: null, acknowledged: [], drafted: null },
    },
    (said) => said.question,
  );
  await done(ann, "cite_leg", {
    question,
    rests: { document: closings, place },
    ...{ role: "supports", stated: { capture: null, connection: null } },
    ...{ hunch: false, note: null, limited: false, drafted: null },
  });
  const newer = await turned();
  console.log(`the closings' page, as changed: ${newer}`);

  // ---- E: who held the post, and a second record that may be the same person ----

  await done(ann, "record_line", {
    ...{ kind: "holds", from: fenn, to: master, role: null, capacity: "employee", title: null },
    valid: { valid: { from: "2024-04-01", to: null, precision: "day", zone: "America/Halifax" } },
    basis: { passage: page(papers["contract-2026-14.pdf"]) },
  });
  await done(ann, "create_entity", { kind: "person", label: "T. Fenn", aliases: [] });
  await done(ann, "hold_event", {
    ...{ kind: "vote", status: "scheduled" },
    attestation: { testimony: { basis: "The minutes give the day of the sitting.", date: "2026-09-14" } },
    ...{ where: null, concerns: [town, dray], within: null },
  });

  // ---- F: the minutes' own figure of the price, to be compared with the contract's ----

  const party = (entity: string) => ({
    ...{ stated: true, entity, fund: null, account: null, asWritten: null, identifier: null },
  });
  const approved = await done(
    ann,
    "record_money_fact",
    {
      ...{ figure: "£72,000", kind: "payment", phase: "adopted", stage: null, basis: "undetermined" },
      ...{ adjusts: null, standing: null, debtPart: null, balanceClass: null, buys: null, concerns: [], inquiry: null },
      period: { period: day("2026-09-14"), fiscal: null },
      ...{ payer: party(town), payee: party(dray), method: "typed" },
      source: { passage: page(papers["minutes-2026-09-14.pdf"]) },
    },
    ({ fact }) => fact,
  );
  await done(ann, "act_in_money_set", {
    set: trail,
    fact: approved,
    act: "include",
    reason: "What the board approved.",
  });

  // ---- G: a request that the clerk hasn't answered in time, and a plan with a choice made ----

  const request = await done(
    ann,
    "create_action",
    {
      ...{ project, kind: "records_request", name: worded("Ask for the notices of closing for 2026") },
      asks: worded("Every notice of closing for Pier 7 in 2026."),
      to: { is: "office", office: clerk },
      ...{ rests: [{ on: { question }, as: "advances" }], replyOwed: true, follows: null, forStep: null },
    },
    (said) => (said.action as Said).action,
  );
  const read = async () =>
    (await ann.does<{ action: { seen: string; laws: readonly { law: string }[] } }>("read_action", { action: request }))
      .action;
  await done(ann, "change_with_reason", {
    ...{ action: request, seen: (await read()).seen, reason: worded("The town's records are asked for under it.") },
    change: {
      set: "laws",
      laws: [{ level: "state", citation: worded("Test Stat. § 1.140"), norm: null }],
    },
  });
  const [law] = (await read()).laws;
  await done(ann, "record_sent", {
    ...{ action: request, at: day("2026-11-02"), by: "email" },
    held: { account: worded("We asked the Town Clerk by email for every notice of closing.") },
    ...{ stage: null, spokenBy: null, answers: null, receipt: null },
    next: {
      says: worded("The clerk's answer"),
      basis: { basis: "rule", rule: "records_answer", anchor: { at: day("2026-11-02") }, office: clerk },
      ...{ owedBy: "them", law: law?.law ?? null, proposed: null },
    },
  });
  const planned = async () =>
    ann.does<{ plan: { seen: string; about: readonly { matter: string }[] } }>("read_action_plan", { plan });
  const option = await done(
    ben,
    "write_option",
    {
      ...{ plan, seen: (await planned()).plan.seen, option: null, reason: null },
      states: {
        summary: worded("Ask the Selectboard to vote on the lower rent in public."),
        ...{ detail: null, category: "mitigation" },
        serves: (await planned()).plan.about.map(({ matter }) => matter),
        to: { is: "office", office: board },
        ...{ dates: [], tier: null, lobbies: null, takesUp: null },
      },
    },
    (said) => (said.option as Said).option,
  );
  await done(ann, "decide_options", {
    ...{ plan, seen: (await planned()).plan.seen, options: [option], as: "chosen", why: null, remind: [] },
  });
}
