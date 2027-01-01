// The part of the seed that stands on the papers: one of each thing that a screen is about, so that every screen can be
// opened on something, by whoever may see it and by whoever may not. It answers, by a screen's id, what to open it on.
// A walker makes their own beside these: what the journeys ask for is left to be done.
import type { Person } from "../test/copy.ts";
import type { Things } from "./begun.ts";
import type { Act } from "./case.ts";
import { heldFinding } from "./held.ts";
import { CONTRACT_FILE } from "./papers.ts";

type Said = Readonly<Record<string, unknown>>;
/** What the program refused of the seed: a seed with any of these isn't whole. */
export const REFUSED: string[] = [];
/** Does an act and takes one field of what it wrote; what is refused is said and left out. */
export async function done(
  by: Person,
  op: string,
  args: object,
  take: (said: Said) => unknown = () => null,
): Promise<string> {
  const said = await by.asks({ op, args: args as never });
  if (said.ok) {
    const value = said.value as { readonly written?: Said };
    return String(take(value.written ?? (value as Said)));
  }
  REFUSED.push(`${op} was refused: ${JSON.stringify(said).slice(0, 300)}`);
  return "";
}
const worded = (words: string) => ({ words, drafted: null });
const day = (value: string) => ({ value, precision: "day", zone: "America/Halifax" });
const UNSTATED = { stated: false } as const;

export async function recorded(
  { fay, ann, ben, stranger }: Readonly<Record<"fay" | "ann" | "ben" | "stranger", Person>>,
  project: string,
  papers: Readonly<Record<string, string>>,
): Promise<{ on: Record<string, readonly string[]>; things: Omit<Things, "board" | "clerk">; act: Act }> {
  const on: Record<string, readonly string[]> = {};
  const page = (name: string, at = 0) => ({
    document: papers[name],
    extent: { kind: "pdf-page", ref: `page ${at + 1}`, page: at },
  });
  const whole = (name: string) => ({
    document: papers[name],
    extent: { kind: "document", ref: "the whole document" },
  });
  const cited = (name: string, place: object) =>
    done(ann, "mark_citable", { document: papers[name], place, quote: null }, ({ address }) => address);

  // ---- what the team relies on ----

  const relied = [
    "minutes-2026-09-14.pdf",
    "lease-pier-7.docx",
    "lease-pier-7-amendment.docx",
    "bylaw-1231.docx",
    "bylaw-1241.docx",
    "register-of-bylaws.docx",
    "clerks-certificate.pdf",
    "certificate-2026-09-02.docx",
    CONTRACT_FILE.archive,
    CONTRACT_FILE.contract,
    "contract-2026-14.pdf",
    "payments-2026.csv",
    "complaint-MC-26-0142.pdf",
    "order-MC-26-0142.pdf",
  ];
  await done(ann, "release_documents", {
    documents: relied.map((name) => ({ document: papers[name], seen: null })),
    reason: "The clerk handed each of them over the counter, and I read them.",
    alike: "The clerk gave them all.",
  });

  // ---- who and what ----

  const named = (kind: string, label: string): Promise<string> =>
    done(fay, "create_entity", { kind, label, aliases: [] }, ({ entity }) => entity);
  const town = await named("institution", "City of Port Ellery");
  const board = await named("body", "Port Ellery Selectboard");
  const fenn = await named("person", "Tobias Fenn");
  const master = await named("office", "Harbour Master");
  const dray = await named("institution", "Dray and Sons");
  const court = await named("institution", "Marlow County Court");
  const suit = await named("proceeding", "Orrin v. City of Port Ellery");
  on.person = [fenn];
  on.explore = [dray];
  await done(ann, "register_proceeding", {
    ...{ proceeding: suit, forum: court, number: "MC-26-0142", kind: "commitment_suit" },
    description: "A suit over the closing of Pier 7",
    caption: page("complaint-MC-26-0142.pdf"),
    reason: "The complaint names the court and the number.",
  });
  on.proceeding = [suit];
  const paragraph = (name: string, at: number) => ({
    document: papers[name],
    extent: { kind: "doc-para", ref: `¶${at + 1}`, para: at },
  });
  // The day is the one that the contract gives, so what the evidence shows can go by it. It is the contract from the
  // clerk's archive, whose lines can be cited each by itself.
  const signed = paragraph(CONTRACT_FILE.contract, 1);
  const signing = await done(
    ann,
    "hold_event_found",
    {
      ...{ kind: "signing", status: "scheduled", passage: signed, directness: "direct", where: null, within: null },
      concerns: [town, dray],
      date: { passage: signed, kind: "signed", value: day("2026-09-01"), method: "read" },
    },
    ({ id }) => id,
  );
  // An office is looked up in a place's own lists only where the record says that it is the place's.
  await done(ann, "record_line", {
    ...{ kind: "part_of", from: master, to: town, role: null, capacity: null, title: null },
    valid: { valid: { from: "2019-05-01", to: null, precision: "day", zone: "America/Halifax" } },
    basis: { passage: whole("bylaw-1241.docx") },
  });
  // The list of a later day says so too, so that the record shows it for the days between.
  const register = (at: number) => paragraph("register-of-bylaws.docx", at);
  await done(ann, "ask_for_date", { passage: register(1), kind: "issued", value: day("2026-12-14"), method: "read" });
  await done(ann, "record_line", {
    ...{ kind: "part_of", from: master, to: town, role: null, capacity: null, title: null },
    valid: { valid: { from: null, to: null, precision: "day", zone: "America/Halifax" } },
    basis: { passage: register(3) },
  });
  on.timeline = [town];

  // ---- rules, dates and money ----

  /** Has a bylaw of the Selectboard's held, by its own words, from the day it came into force where its paper says so. */
  const rule = (citation: string, text: object, start: object, reason: string): Promise<string> =>
    done(
      ann,
      "declare_norm",
      {
        ...{ citation, kind: "ordinance", issuer: { name: "Port Ellery Selectboard" }, reason },
        held: { state: "text", text: [text] },
        copy: { declared: "official", saysOfItself: [], currentThrough: null },
        period: { start, end: UNSTATED },
        ...{ basis: null, supersedes: null, inquiry: null, restrictedTo: null, detail: null },
      },
      ({ id }) => id,
    );
  const bylaw = await rule("Bylaw No. 1241", whole("bylaw-1241.docx"), UNSTATED, "It binds the Harbour Master.");
  // The one section that the made-up place has a list of questions for, so that Civicsmith can state what is shown.
  const contracts = await rule(
    "P.E.B.L. § 21",
    paragraph("bylaw-1231.docx", 2),
    { stated: true, date: day("2019-05-01"), cites: paragraph("bylaw-1231.docx", 1) },
    "It says who approves a contract first.",
  );
  on.standard = [bylaw];
  // That it binds the Harbour Master, and was in force as the contract was signed, each by a paper that says so.
  const adopted = paragraph("bylaw-1231.docx", 3);
  const adoption = await done(
    ann,
    "hold_event_found",
    {
      ...{ kind: "adoption", status: "scheduled", passage: adopted, directness: "direct", where: null, within: null },
      concerns: [town],
      date: { passage: adopted, kind: "adopted", value: day("2019-05-01"), method: "read" },
    },
    ({ id }) => id,
  );
  await done(ann, "record_norm_adoption", {
    ...{ norm: contracts, body: town, act: { event: adoption }, cites: adopted, from: { date: "2019-05-01" } },
    ...{ takes: { whole: true }, detail: null, reason: "The bylaw says who adopted it, and when." },
  });
  await done(ann, "record_norm_known_through", {
    ...{ norm: contracts, through: "2026-12-14", source: register(2) },
    reason: "The clerk's register has it in force on that day.",
  });
  /** A duty or a power of the Harbour Master's under the bylaw. */
  const duty = (modality: "duty" | "power", clause: string, act: string): Promise<string> =>
    done(
      ann,
      "declare_obligation",
      {
        clause,
        fields: {
          ...{ modality, obligor: master, obligee: null, actingFor: null },
          performance: { act, moneyFacts: [], reaches: [] },
          source: { kind: "norm", norm: bylaw, path: null },
          commitsTo: null,
          trigger: { kind: "date", date: day("2026-01-02") },
          due: { basis: "rule", rule: "examiner_reply", office: null },
          ...{ exceptions: [], enforcer: null, observers: [], matter: null, reported: [] },
          ...{ delegation: null, reviews: null, focus: null },
        },
      },
      ({ obligation }) => obligation,
    );
  const owed = await duty(
    "duty",
    "Clause 6. The Harbour Master shall publish every lease of a pier within 30 days after it is signed.",
    "publish the amended lease of Pier 7",
  );
  on.power = [
    await duty("power", "Clause 5. The Harbour Master may lease a pier for up to ten years.", "lease a pier"),
  ];
  on["due-date"] = [owed];
  const party = (entity: string) => ({
    ...{ stated: true, entity, fund: null, account: null, asWritten: null, identifier: null },
  });
  // The contract states a price, so it is what was promised and not what was paid.
  const promised = await done(
    ann,
    "record_money_fact",
    {
      ...{ figure: "£72,000.00", kind: "payment", phase: "actual", stage: "encumbered", basis: "undetermined" },
      ...{ adjusts: null, standing: null, debtPart: null, balanceClass: null, buys: null, concerns: [], inquiry: null },
      period: { period: day("2026-09-01"), fiscal: null },
      payer: party(town),
      payee: party(dray),
      source: { passage: page("contract-2026-14.pdf") },
      method: "typed",
    },
    ({ fact }) => fact,
  );
  const trail = await done(
    ann,
    "create_money_set",
    {
      purpose: "trail",
      label: "Pier 7 decking",
      concerns: null,
      focus: null,
      reason: "What Dray and Sons were promised, and paid.",
    },
    ({ set }) => set,
  );
  await done(ann, "act_in_money_set", { set: trail, fact: promised, act: "include", reason: "The contract's price." });
  on.money = [trail];

  // ---- questions, and what is made of them ----

  const question = await done(
    ann,
    "open_question",
    {
      question: "Did the Selectboard vote on the lower rent of Pier 7?",
      ...{ project, about: [], requirement: null, acknowledged: [], drafted: null },
    },
    (said) => said.question,
  );
  on.question = [question];
  const vote = {
    document: papers["minutes-2026-09-14.pdf"],
    address: await cited("minutes-2026-09-14.pdf", page("minutes-2026-09-14.pdf").extent),
  };
  const contract = {
    document: papers["contract-2026-14.pdf"],
    address: await cited("contract-2026-14.pdf", page("contract-2026-14.pdf").extent),
  };
  const shown = {
    document: papers[CONTRACT_FILE.contract],
    address: await cited(CONTRACT_FILE.contract, signed.extent),
  };
  const candidate = await done(
    ann,
    "flag_candidate",
    {
      a: { passage: vote },
      b: { passage: contract },
      reason: "The contract was signed on 1 September; the minutes have the board approve it on 14 September.",
    },
    (said) => said.candidate,
  );
  on.contradiction = [candidate];
  const theme = await done(
    ann,
    "declare_theme",
    {
      name: "Piers let without a vote",
      test: "A lease or its rent changed, and no vote of the Selectboard is on record.",
    },
    ({ id }) => id,
  );
  on.themes = [theme];
  const lead = await done(
    ann,
    "record_lead",
    { words: "The gate was locked in August too.", locator: null },
    (said) => said.lead,
  );
  on.leads = [lead];
  const calculation = await done(
    ann,
    "create_calculation",
    {
      question: "What was Dray and Sons promised for the decking?",
      terms: {
        counts: "what was promised",
        population: null,
        definition: null,
        measuresOn: day("2026-12-04"),
        figures: null,
      },
      period: { value: "2026", precision: "edtf", zone: "America/Halifax" },
      kind: "total",
      inputs: [{ name: "promised", ref: { moneyFacts: [promised] } }],
      ...{ recipe: null, threshold: null, methodNote: null, evidenceOf: [], focus: null },
    },
    ({ id }) => id,
  );
  on.calculation = [calculation];

  // ---- what the team does ----

  const plan = await done(
    ann,
    "open_plan",
    {
      project,
      title: worded("What to do about the rent of Pier 7"),
      matters: [{ about: { question, infraction: false }, arose: null }],
    },
    (said) => (said.plan as Said).plan,
  );
  on.plan = [plan];
  // In a project of its own, in which the team does nothing toward anybody: any such act ends the check of a case
  // (4v8k5m), and every rule that rests on it then reads undetermined.
  const { project: apart } = await ann.does<{ project: string }>("create_project", {
    name: "The decking contract",
    sight: null,
  });
  await ann.does("invite_to_project", { project: apart, member: "ben" });
  await ben.does("join_project", { project: apart });
  const finding = await heldFinding(ann, apart, papers["the minutes' page"] ?? "");
  // With no finding of a case, the screen opens on the making of a determination.
  on.matter = ["new"];
  const { draft, ...held } = finding ?? { draft: null };
  if (draft !== null) {
    for (const id of ["case", "publish", "review-copy"]) on[id] = [apart, draft];
    await determined(held);
  } else
    REFUSED.push(
      "no case could be prepared, so there is no held finding, and no act can be held beside its rules (group G)",
    );
  async function determined(finding: object): Promise<void> {
    const determination = await done(
      ann,
      "begin_determination",
      {
        project: apart,
        act: { event: signing, office: master, shownBy: [shown] },
        findings: [finding],
        norms: [{ norm: contracts, portion: null, rows: [] }],
        ...{ cause: null, comparison: null },
      },
      (said) => said.determination,
    );
    on.matter = [determination];
  }
  const action = await done(
    ben,
    "create_action",
    {
      project,
      kind: "records_request",
      name: worded("Ask for the notices of closing"),
      asks: worded("Every notice of closing for Pier 7 in 2026."),
      to: { is: "undetermined", why: worded("Not chosen yet.") },
      ...{ rests: [], replyOwed: null, follows: null, forStep: null },
    },
    (said) => (said.action as Said).action,
  );
  on.action = [action];
  on.request = [action];
  on.send = [action];
  // No hold stands: the walk of the hold places the first, on the project of the case.
  on.hold = [apart];
  const packet = await done(
    ann,
    "assemble_packet",
    {
      ...{ packet: null, seen: null, action: null, project, for: "claim" },
      about: [{ question }],
      ...{ challenged: [], pressure: [], counsel: null, theories: [], brief: null },
      reason: worded("Counsel asked what we have."),
    },
    (said) => (said.packet as Said).packet,
  );
  on["brief-counsel"] = [packet];

  // ---- somebody outside hands something in ----

  await stranger.does(
    "knock",
    {
      material: { name: "gate.txt", mediaType: "text/plain" },
      ...{ note: "It was locked again on Tuesday.", contact: null, secret: null },
    },
    new TextEncoder().encode("The gate of Pier 7 was locked on Tuesday, and nothing was posted on it.\n"),
    ["material", "file"],
  );
  const waiting = await ann.does<{ items: readonly { item: string; source: string }[] }>("inbox", {
    ...{ kind: null, status: "new", order: "received", descending: true, after: null, limit: 10 },
  });
  on.inbox = [waiting.items[0]?.item ?? ""];
  on.source = [waiting.items[0]?.source ?? ""];

  for (const id of [
    "project",
    "project-dashboard",
    "objective",
    "project-aside",
    "project-ai",
    "actions",
    "start-action",
  ])
    on[id] = [project];
  for (const id of ["document", "find-in"]) on[id] = [papers["minutes-2026-09-14.pdf"] ?? ""];
  const watch = await done(
    ann,
    "watch_document",
    {
      document: papers["the potholes' page"],
      ...{ project: null, page: "as_served", archiveSave: "declined", until: null },
    },
    (said) => (said.watch as Said).watch,
  );
  on.watched = [watch];
  on.archive = [papers["clerks-bundle.zip"] ?? ""];
  on.file = [papers["invoice-infected.txt"] ?? ""];
  on.members = ["ben"];
  return {
    on: Object.fromEntries(Object.entries(on).filter(([, [first]]) => first !== "")),
    things: { town, dray, fenn, master, trail, plan },
    act: { project: apart, event: signing, office: master, norm: contracts },
  };
}
