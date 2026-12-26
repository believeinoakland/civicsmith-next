// Status reports: a member's dated account, each a bundle of its own, never changed and never withdrawn. One that
// corrects another names it, and both stay.
import type { Id } from "@civicsmith/kernel-grammar";
import { parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import { stancesNow, TEXT_MAX, type Wording } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { type ActOf, isDid } from "./acts.ts";
import { ACCOUNT_ID } from "./declare.ts";
import { held, writeAct } from "./documents.ts";
import { actingIn, type Eyes, eyesOf, Left } from "./eyes.ts";
import { orderOf, pageOf } from "./pages.ts";
import type { State } from "./state.ts";
import { ACT } from "./tables.ts";
import { accept, refuse, textOf } from "./values.ts";

/** The most things one report rests on. */
const RESTS_MAX = 500;

type Kept = { readonly report: C.AccountId; readonly n: number; readonly question: QuestionId | null };
/** Every report of the project by where it stands, the newest first, with what each is on. */
export const reportsKept = (
  state: State,
  project: Id<string>,
): readonly (Kept & { readonly corrects: string | null })[] =>
  state
    .rows(
      project,
      sql`SELECT bundle, n, question, of_account FROM ${ACT} WHERE project = ${project} AND kind = 'report' ORDER BY n DESC`,
    )
    .map((row) => ({
      report: String(row.bundle) as C.AccountId,
      n: Number(row.n),
      question: row.question === null ? null : (String(row.question) as QuestionId),
      corrects: row.of_account === null ? null : String(row.of_account),
    }));
/** Whether the call is shown a report at all: one on a question it may not see is left out whole. */
const isListed = (eyes: Eyes, left: Left, { question }: Pick<Kept, "question">): boolean =>
  question === null || left.shows(eyes.of(question));

/** Whether a report of that id is one of the project's that the call is shown, for whatever names one. */
export function reportNamed(eyes: Eyes, asked: string): C.AccountId | null {
  const id = parseId(ACCOUNT_ID, asked);
  if (!id.ok) return null;
  const one = reportsKept(eyes.state, eyes.project).find(({ report }) => report === id.value);
  return one !== undefined && isListed(eyes, new Left(), one) ? one.report : null;
}

function reportShown(eyes: Eyes, kept: readonly (Kept & { readonly corrects: string | null })[], one: Kept) {
  const act = held(eyes.state, eyes.project, one.report)?.acts.find(isDid("reported"));
  if (act === undefined) throw new TypeError(`project-journal: ${one.report} holds no report`);
  const listed = new Map(kept.map((each) => [each.report, each]));
  const left = new Left();
  eyes.look(act.rests);
  const rests = act.rests
    .filter((thing) => left.shows(eyes.of(thing)))
    .map((record) => ({ record, gone: eyes.of(record) === "gone" }));
  const earlier = act.corrects === null ? undefined : listed.get(act.corrects);
  const corrects = earlier !== undefined && isListed(eyes, left, earlier) ? earlier.report : null;
  const report: C.StatusReport = {
    report: one.report,
    question: one.question,
    text: eyes.written(act, act.text),
    rests,
    withheld: left.any,
    corrects,
    correctedBy: kept
      .filter((each) => each.corrects === one.report && isListed(eyes, new Left(), each))
      .map(({ report }) => report)
      .reverse(),
    by: act.by,
    at: act.at,
  };
  return { report, left };
}

/** Refuses a question the call may not see, or, for an act, one the project does not draw on. */
export function questionRefused(eyes: Eyes, question: string | null, drawn: "drawn" | "any") {
  if (question === null) return null;
  const items = [question as Id<string>];
  // One the record holds no longer is still read of, and nothing new is written on it.
  if (drawn === "any" ? !eyes.shows(question as Id<string>) : eyes.of(question as Id<string>) !== "seen")
    return refuse("question_unknown", { items });
  if (drawn === "any") return null;
  const [stance] = stancesNow(eyes.state.given.stances, eyes.project, items);
  return stance === undefined || stance.state === "left" ? refuse("not_drawn_on", { items }) : null;
}

// canon:e2q1k0 — Status report
export async function keepReportRun(
  state: State,
  ctx: CallContext,
  args: {
    readonly project: string;
    readonly question: string | null;
    readonly text: Wording;
    readonly rests: readonly string[];
    readonly corrects: string | null;
  },
) {
  const before = actingIn(state, ctx, args.project);
  if (!before.ok) return before;
  const text = textOf("text", args.text, TEXT_MAX.account);
  if (!text.ok) return text;
  if (args.rests.length > RESTS_MAX) return refuse("too_many", { facts: [{ name: "bound", value: RESTS_MAX }] });
  const rests = args.rests as readonly Id<string>[];
  const twice = [...new Set(rests.filter((one, i) => rests.indexOf(one) !== i))];
  if (twice.length > 0) return refuse("too_many", { items: twice });
  return state.transact(before.value.project, ctx, (tx) => {
    const again = actingIn(state, ctx, args.project);
    if (!again.ok) return again;
    const eyes = again.value;
    const refused = questionRefused(eyes, args.question, "drawn");
    if (refused !== null) return refused;
    const corrects = args.corrects === null ? null : reportNamed(eyes, args.corrects);
    if (args.corrects !== null && corrects === null)
      return refuse("account_unknown", { items: [args.corrects as Id<string>] });
    const absent = rests.filter((one) => eyes.of(one) !== "seen");
    if (absent.length > 0) return refuse("thing_unknown", { items: absent });
    const question = args.question as QuestionId | null;
    const body = { did: "reported", question, text: text.value, rests, corrects } as const;
    const written = writeAct(state, tx, ctx, eyes.project, { holds: "project_account", bundle: null, body });
    if (!written.ok) return refuse("too_many", { facts: [{ name: "bound", value: RESTS_MAX }] });
    const act = written.value.act as ActOf<"reported">;
    const kept = reportsKept(state, eyes.project);
    const { report } = reportShown(eyes, kept, { report: written.value.bundle as C.AccountId, n: act.n, question });
    return accept({ report });
  });
}

export async function reportsRun(
  state: State,
  ctx: CallContext,
  args: {
    readonly project: string;
    readonly question: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
) {
  const opened = eyesOf(state, ctx, args.project);
  if (!opened.ok) return opened;
  const eyes = opened.value;
  const refused = questionRefused(eyes, args.question, "any");
  if (refused !== null && refused.code === "question_unknown") return refused;
  const kept = reportsKept(state, eyes.project);
  eyes.look(kept.flatMap(({ question }) => question ?? []));
  const left = new Left();
  const listed = kept.filter(
    (one) => (args.question === null || one.question === args.question) && isListed(eyes, left, one),
  );
  const page = pageOf(
    state,
    eyes.project,
    "falling",
    listed.map((one) => ({ order: orderOf(one.n), make: () => reportShown(eyes, kept, one) })),
    args,
  );
  if (!page.ok) return page;
  for (const { left: of } of page.value.items) left.add(of);
  return accept({ items: page.value.items.map(({ report }) => report), next: page.value.next, ...left.said() });
}
