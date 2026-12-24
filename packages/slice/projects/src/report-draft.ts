// A status report's draft: what the record says was done, found, waited for and missing since the last report kept for
// the same, each line naming what it rests on. No AI makes it, nothing is kept, and it counts and compares no member.
import { compareInstants, type Id, type Instant } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import { readQuestion } from "@civicsmith/slice-inquiry";
import { readStep, type StepsOf, stepFinds, steps } from "@civicsmith/slice-steps";
import type * as C from "../contract.ts";
import { foldAccount } from "./account.ts";
import { drawnQuestion } from "./accounts.ts";
import { accountBooks } from "./books.ts";
import { targetOf } from "./edges.ts";
import { gapsIn, measure } from "./measure.ts";
import { milestonesIn } from "./milestones.ts";
import { isNeedWithheld } from "./objective.ts";
import { accept } from "./outcome.ts";
import { pageOf } from "./positions.ts";
import type { ReadOf, RunOf } from "./runs.ts";
import { type Reading, readAs } from "./sight.ts";
import { idOf } from "./values.ts";

const line = (
  says: C.ReportLine["says"],
  about: string,
  by: Actor | null = null,
  at: Instant | null = null,
): C.ReportLine => ({ says, about: idOf(about), by, at });

class Drafting {
  readonly reading: Reading;
  readonly since: Instant | null;
  readonly lines: C.ReportLine[] = [];

  constructor(reading: Reading, since: Instant | null) {
    this.reading = reading;
    this.since = since;
  }
  isNew(at: Instant | null): boolean {
    return at !== null && (this.since === null || compareInstants(at, this.since) > 0);
  }

  async steps(which: StepsOf): Promise<void> {
    const { state, ctx } = this.reading;
    const { ops } = state.given;
    let after: string | null = null;
    do {
      const page: ReadOf<typeof steps> = await call(ops, ctx, steps, { which, states: null, after, limit: 200 });
      if (!page.ok) return;
      for (const { step, state: stands, waiting, at, doer } of page.value.items) {
        if (this.lines.some((one) => one.about === step)) continue;
        const by = doer?.by === "member" ? doer.member : null;
        if (stands === "under_way") this.lines.push(line("step_under_way", step, by, at));
        if (waiting) this.lines.push(line("step_waits", step));
        if (stands === "ended") {
          const read = await call(ops, ctx, readStep, { step });
          const ended = read.ok ? (read.value.closed ?? null) : null;
          if (ended !== null && this.isNew(ended.at)) this.lines.push(line("step_ended", step, ended.by, ended.at));
        }
        const finds = await call(ops, ctx, stepFinds, { step, after: null, limit: 200 });
        for (const find of finds.ok ? finds.value.items : [])
          if (find.found === "product" && "record" in find.product && this.isNew(find.at))
            this.lines.push(line("found", find.product.record, find.by, find.at));
      }
      after = page.value.next;
    } while (after !== null);
  }

  async question(question: Id<string>): Promise<void> {
    const { state, ctx } = this.reading;
    const read = await call(state.given.ops, ctx, readQuestion, { question });
    if (!read.ok) return;
    for (const { by, at } of read.value.basis.legs)
      if (this.isNew(at))
        this.lines.push(line("leg_added", question, by.by === "member" ? (by.member as Actor) : null, at));
    if (read.value.waits.some(({ state: stands }) => stands !== "ended"))
      this.lines.push(line("question_waits", question));
    const says = { drawn_on: "question_drawn_on", concluded: "concluded", withdrawn: "withdrawn" } as const;
    for (const act of this.reading.stance(question)?.book.acts ?? []) {
      if (!this.isNew(act.at)) continue;
      if (act.did === "drawn_on" || act.did === "concluded" || act.did === "withdrawn")
        this.lines.push(line(says[act.did], question, act.by, act.at));
      if (act.did === "set" && act.to !== "open") this.lines.push(line("set_aside", question, act.by, act.at));
    }
  }

  found(): void {
    const { eyes, shelf } = this.reading;
    for (const { found } of accountBooks(shelf, ["claim"]).map(foldAccount)) {
      if (found === null || found.found === null || !this.isNew(found.at) || !eyes.selected(found.found)) continue;
      this.lines.push(line("found", targetOf(found.found), found.by, found.at));
    }
  }
  milestones(question: string | null): void {
    for (const { held, shown } of milestonesIn(this.reading)) {
      if (held.off !== null || shown.stands === "undetermined") continue;
      if (question !== null && !held.waitsFor.some((one) => "question" in one && one.question === question)) continue;
      const says = { met: "milestone_met", open: "milestone_open", stuck: "milestone_stuck" } as const;
      this.lines.push(line(says[shown.stands], held.key));
    }
  }
}

// canon:cqyjbf — The system computes progress and the gaps, and drafts status reports and the case's account
// canon:8c4vng — A status report is never published, carries no figures about individual members, and is never required on a schedule
export const draftRun: RunOf<typeof C.draftReport> = async (state, ctx, args) => {
  const read = readAs(state, ctx, args.project);
  if (!read.ok) return read;
  const reading = read.value;
  const on = drawnQuestion(reading, args.question);
  if (!on.ok) return on;
  const question = on.value;
  const kept = accountBooks(reading.shelf, ["report"]).map((book) => foldAccount(book).kept);
  const since = kept.findLast((one) => one.question === question)?.at ?? null;
  const drafting = new Drafting(reading, since);
  const drawn = reading.stances().filter(({ stance }) => stance.state !== "left");
  const questions = question === null ? drawn.map(({ stance }) => stance.question) : [question];
  if (question === null) {
    await drafting.steps({ of: "project", project: args.project });
    drafting.found();
  }
  for (const one of questions) {
    await drafting.steps({ of: "question", question: one });
    await drafting.question(one);
  }
  drafting.milestones(question);
  const measured = await measure(reading, reading.work().work);
  for (const gap of gapsIn(measured)) {
    const about = gap.lacks === "evidence" ? gap.question : gap.of;
    if (question === null || about === question) drafting.lines.push(line("gap", about));
  }
  const page = pageOf(
    ["draft", args.project, question ?? ""],
    drafting.lines.map((one, at) => ({ one, at })),
    ({ one, at }) => [one, at],
    args.after,
    args.limit,
  );
  if (!page.ok) return page;
  const withheld =
    question === null &&
    (isNeedWithheld(reading) || drawn.some(({ stance }) => reading.eyes.question(stance.question) === null));
  return accept({
    since,
    progress: measured.progress.state,
    lines: { items: page.value.items.map(({ one }) => one), next: page.value.next, withheld, sourceWithheld: false },
  });
};
