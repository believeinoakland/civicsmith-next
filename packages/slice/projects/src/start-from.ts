// The second half of a fork: what another project set out to do, brought into a new one as its owner's own acts.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { Text, TextPart } from "./acts.ts";
import { type Book, bookOf, booksOf, keepAct } from "./books.ts";
import { TEXT_MAX } from "./limits.ts";
import { seesNeed } from "./measure.ts";
import { accept, refuse } from "./outcome.ts";
import type { RunOf } from "./runs.ts";
import { selectedNow } from "./selecting.ts";
import { isSession, ownsAs, type Reading, readAs } from "./sight.ts";
import type { Said } from "./words.ts";
import { reasonOf, stirred, writing } from "./write.ts";

/** A text of the first project as it is written into the second, with the mark that a machine drafted it; `null` once
 *  its words are gone. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
function carried(said: Said, act: Parameters<Said["of"]>[0], part: TextPart): Text | null {
  const written = said.of(act, part);
  return written === null || written.words === null ? null : { words: written.words, drafted: written.drafted };
}

/** Brings everything in one transaction, and answers whether something was left behind for the caller's not seeing it. */
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
// canon:7zybq2 — An owner of the project declares, changes or withdraws its bar, with a reason
function bring(tx: Transaction, to: Reading, from: Reading, why: Text): boolean {
  const { shelf, ctx } = to;
  const { eyes } = from;
  const { book, work } = from.work();
  const said = from.said(book?.id ?? "");
  let withheld = false;
  let mine: Book | null = null;
  const keep = (
    ...[doing, texts, told]: [Parameters<typeof keepAct>[4], Parameters<typeof keepAct>[5], C.ProjectChanged["did"]]
  ) => {
    mine = keepAct(shelf, tx, ctx, mine ?? { kind: "work" }, doing, texts, { did: told }).book;
  };

  const { objective, condition, bar, milestones } = work;
  const statement = objective === null ? null : carried(said, objective, "text");
  if (objective !== null && statement !== null) {
    const about = objective.about.filter((id) => eyes.entity(id) !== null);
    withheld ||= about.length < objective.about.length;
    keep({ did: "objective", about, from: objective.from, to: objective.to }, { text: statement }, "objective_stated");
  }
  const needs = (condition?.needs ?? []).filter((need) => seesNeed(from, need));
  withheld ||= needs.length < (condition?.needs.length ?? 0);
  if (needs.length > 0 && statement !== null) keep({ did: "condition", needs }, { why }, "condition_set");
  if (bar !== null) keep({ did: "bar", bar: bar.bar }, { why }, "bar_declared");

  const selected = selectedNow(bookOf(from.shelf, "selection")?.acts ?? []).map((one) => one.selected);
  const added = selected.filter((one) => eyes.selected(one));
  withheld ||= added.length < selected.length;
  if (added.length > 0)
    keepAct(
      shelf,
      tx,
      ctx,
      { kind: "selection" },
      { did: "changed", added, removed: [], undid: null },
      { why },
      { did: "selection_changed" },
    );

  const drawn = new Set<string>();
  for (const { stance } of from.stances()) {
    const { question, state, stands } = stance;
    if (state !== "open" && state !== "concluded") continue;
    const asked = eyes.question(question);
    if (asked === null) {
      withheld = true;
      continue;
    }
    if (asked.state === "divided") continue;
    drawn.add(question);
    const doing = { did: "drawn_on", question } as const;
    const made = keepAct(shelf, tx, ctx, { kind: "stance", question }, doing, {}, { did: "drawn_on", question });
    if (stands === null) continue;
    const standing = { did: "stood_on", version: stands.version, digest: stands.digest } as const;
    keepAct(shelf, tx, ctx, made.book, standing, { why }, { did: "stood_on", question });
  }

  for (const { key, off, set, waitsFor } of milestones.values()) {
    const name = carried(said, set, "text");
    if (off !== null || name === null) continue;
    const seen = waitsFor.filter((one) => eyes.waited(one));
    withheld ||= seen.length < waitsFor.length;
    // A milestone waits for questions its own project draws on.
    const kept = seen.filter((one) => "step" in one || drawn.has(one.question));
    if (kept.length > 0)
      keep({ did: "milestone", key, day: set.day, waitsFor: kept }, { text: name, why }, "milestone_changed");
  }
  return withheld;
}

const isEmpty = ({ shelf }: Reading): boolean =>
  (["work", "selection", "stance", "account"] as const).every((kind) => booksOf(shelf, kind).length === 0);

// canon:5th8tp — Fork a project
// canon:qywyxp — A joined participant with create-projects may fork a project
export const startRun: RunOf<typeof C.startFrom> = async (state, ctx, args) => {
  if (!isSession(ctx)) return refuse("not_a_session");
  const owned = ownsAs(state, ctx, args.project);
  if (!owned.ok) return owned;
  const to = owned.value;
  const position =
    args.from === "" || args.from === args.project ? null : state.given.position(ctx, args.from as never);
  const from = position === "joined" || position === "owner" ? readAs(state, ctx, args.from) : null;
  if (from === null || !from.ok) return refuse("thing_unknown", { items: [args.from as never] });
  const why = reasonOf(args.reason, TEXT_MAX.reason);
  if (why === null) return refuse("text_malformed");
  if (!isEmpty(to)) return refuse("not_empty");
  const done = writing(to, (tx): Outcome<boolean, never> => accept(bring(tx, to, from.value, why)));
  return done.ok ? accept(await stirred(to, { brought: true, withheld: done.value })) : done;
};
