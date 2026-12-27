// The papers by which the evidence comes to show of an act what a test needs: brought into the record, tied to the act and
// laid before the questions of the rule's list, by whoever makes the determination. Every paper says the day of the act
// as the event gives it, since a day that a member alone states isn't the act's.
import type { PieceAsked } from "@civicsmith/slice-content";
import type { NormOutcome } from "@civicsmith/slice-determinations";
import { lay, leaveOut, type NormRead, readNormAnswers } from "@civicsmith/slice-norm-answers";
import { askForDate, attest, readEvent } from "@civicsmith/substrate-time";
import type { Who, World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";

type Of = {
  readonly project: string;
  readonly event: string;
  readonly office: string;
  readonly norm: string;
  readonly portion: null;
};
/** One paper before one question: the kind it is of, the paragraph that says it, those that hold the words of its kind,
 *  and the one that gives its own day. */
type Before = {
  readonly question: string;
  readonly as: string;
  readonly shows: number;
  readonly marks: readonly number[];
  readonly dated?: number;
  /** The paragraph that gives the day of the thing done. */
  readonly day?: number;
  readonly keeper?: boolean;
};

const MONTHS = "January February March April May June July August September October November December".split(" ");
const spoken = (day: string) => `${Number(day.slice(8))} ${MONTHS[Number(day.slice(5, 7)) - 1]} ${day.slice(0, 4)}`;
const daysOn = (day: string, by: number) =>
  new Date(Date.parse(`${day}T00:00:00Z`) + by * 86_400_000).toISOString().slice(0, 10);

/** Lets the runtime write what was stored: every wait here is met in memory, and it gives up a write that waits half a
 *  minute for the end of one event. */
const rested = () => new Promise<void>((done) => setTimeout(done, 0));
async function laid(w: World, of: Of, document: string, all: readonly Before[], who: Who) {
  const at = (one: number): Promise<PieceAsked> => passage(w, document, one, who);
  for (const { question, as, shows, marks, dated, day, keeper } of all) {
    await rested();
    await w.done(who, lay, {
      ...{ ...of, question, drafted: null },
      lays: {
        lays: keeper === true ? "keeper" : "passage",
        of: {
          ...{ document, as, marks: await Promise.all(marks.map(at)) },
          dated: dated === undefined ? null : await at(dated),
        },
        ...{ shows: await at(shows), day: day === undefined ? null : await at(day), votes: null },
      },
    });
  }
  await rested();
}
/** A paper of the act, whose first paragraph attests the event on its day. */
async function ofAct(w: World, event: string, day: string, words: string, who: Who): Promise<string> {
  const { document } = await bring(w, words, {}, who);
  const its = { document, extent: paragraph(0) };
  const when = { value: day, precision: "day", zone: "America/Halifax" };
  const fact = await w.done(who, askForDate, { passage: its, kind: "meeting", value: when, method: "read" } as never);
  await w.done(who, attest, { event, attestation: { datedFact: fact.id, passage: its } } as never);
  return document;
}
/** Leaves out what stands before a question, so that something else may be shown there. */
async function clear(w: World, of: Of, norm: NormRead, question: string, who: Who) {
  const its = norm.answers.find((one) => one.question === question);
  for (const { laid: one, is } of its?.laid ?? [])
    if (is === "stands")
      await w.done(who, leaveOut, {
        ...{ ...of, question, what: { laid: one }, why: "another_act", shownBy: [] },
        says: { words: "It is about another paper.", drafted: null },
      });
}
const isLaid = (norm: NormRead, question: string): boolean =>
  norm.answers.some((one) => one.question === question && one.laid.some(({ is }) => is === "stands"));

let papers = 0;
/** The contract that an act signed, by its event: one paper, which each rule and each project lays before its own. */
const contracts = new WeakMap<World, Map<string, string>>();
async function contractOf(w: World, event: string, day: string, who: Who): Promise<string> {
  const held = contracts.get(w) ?? new Map<string, string>();
  contracts.set(w, held);
  const words = `Signed on ${spoken(day)}.\n\nThe total price is £72,000.\n\nThe Supplier is a private company.\n\nPaper ${papers}.`;
  const contract = held.get(event) ?? (await ofAct(w, event, day, words, who));
  held.set(event, contract);
  return contract;
}
/** A bylaw on contracts: a contract over the limit with a private company, and then a certificate that nobody voted on
 *  it, the minutes by which the board did, or neither. */
async function onContracts(w: World, of: Of, norm: NormRead, outcome: NormOutcome, day: string, who: Who) {
  papers += 1;
  if (!isLaid(norm, "over_limit")) {
    const contract = await contractOf(w, of.event, day, who);
    const as = { as: "signed_contract", marks: [0] };
    await laid(
      w,
      of,
      contract,
      [
        { question: "over_limit", shows: 1, ...as },
        { question: "with_public_body", shows: 2, ...as },
      ],
      who,
    );
  }
  await clear(w, of, norm, "approved_first", who);
  if (outcome === "unclear") return;
  const after = `${spoken(daysOn(day, 7))}.\n\nI certify:\n\nNo emergency order was made.\n\n`;
  const voted = outcome === "compliant";
  const { document } = await capture(
    w,
    `https://minutes.port-ellery.example/entry/${papers}`,
    `${after}${voted ? "So sealed." : "No vote was taken."}`,
  );
  const as = { as: "clerks_certificate", marks: [1], dated: 0, keeper: true };
  const order = isLaid(norm, "named_in_order") ? [] : [{ question: "named_in_order", shows: 2, ...as }];
  await laid(w, of, document, [...order, ...(voted ? [] : [{ question: "approved_first", shows: 3, ...as }])], who);
  if (!voted) return;
  const minutes = await bring(
    w,
    `Minutes of the sitting. Confirmed.\n\n${spoken(daysOn(day, -7))}.\n\nItem 7: contract with Dray and Sons, approved, 5 votes to 0.\n\nPaper ${papers}.`,
    {},
    who,
  );
  const its = { as: "confirmed_minutes", marks: [0], dated: 1, day: 1 };
  await laid(w, of, minutes.document, [{ question: "approved_first", shows: 2, ...its }], who);
}
/** The bylaw on complaints: one answered ninety days after it came in, which nobody withdrew; or an answer alone, or
 *  nothing. What answers is of the act, since it dates it, and is never left out. */
async function onReplies(w: World, of: Of, norm: NormRead, outcome: NormOutcome, day: string, who: Who) {
  if (outcome === "compliant") throw new Error("by the bylaw on complaints no evidence shows that it was followed");
  for (const question of ["received", "was_withdrawn"]) await clear(w, of, norm, question, who);
  if (outcome === "unclear") return;
  papers += 1;
  if (!isLaid(norm, "answered_in_time")) {
    const answer = await ofAct(w, of.event, day, `Dated ${spoken(day)}, in answer to your complaint ${papers}.`, who);
    await laid(w, of, answer, [{ question: "answered_in_time", as: "answer", shows: 0, marks: [0] }], who);
  }
  const came = `Complaint ${papers}, received ${spoken(daysOn(day, -90))}.`;
  const register = await bring(w, `Register of complaints.\n\n${came}\n\nComplaint ${papers}: not withdrawn.`, {}, who);
  const as = { as: "complaints_register", marks: [0] };
  await laid(
    w,
    of,
    register.document,
    [
      { question: "received", shows: 1, ...as },
      { question: "was_withdrawn", shows: 2, ...as },
    ],
    who,
  );
}

const COMES = { compliant: "followed", noncompliant: "not_followed", unclear: "undetermined" } as const;
/** Has the evidence show what a test needs of an act and a rule, whatever was laid before; of a rule without a list
 *  nothing can be shown, nor of one whose words count for nothing in the project, and nothing is laid. */
export async function shows(w: World, of: Of, outcome: NormOutcome, who: Who) {
  const { norm } = await w.done(who, readNormAnswers, of);
  if ("none" in norm.shows) return;
  if (norm.reads === COMES[outcome]) return;
  const { when } = await w.done(who, readEvent, { event: of.event });
  // An event of a month or a year alone took place, by the paper, on a day in the midst of it.
  const said = String((when as { readonly value?: unknown } | null)?.value ?? "2026-05-01").slice(0, 10);
  const day = `${said}${{ 4: "-07-15", 7: "-15" }[said.length] ?? ""}`;
  const isReplies = norm.answers.some(({ question }) => question === "answered_in_time");
  await (isReplies ? onReplies : onContracts)(w, of, norm, outcome, day, who);
  const now = (await w.done(who, readNormAnswers, of)).norm;
  if (now.reads === COMES[outcome]) return;
  const why = now.answers.map(({ question, reads }) => `${question}: ${reads?.reads} ${reads?.why?.join() ?? ""}`);
  throw new Error(
    `the evidence shows ${now.reads} and not ${outcome} (${JSON.stringify(now.shows).slice(0, 200)}; ${why.join("; ")})`,
  );
}
