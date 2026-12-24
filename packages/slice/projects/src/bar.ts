// The standard of evidence a project declares, which stands in the way of nothing here.
import type { Bar } from "@civicsmith/slice-basis";
import type * as C from "../contract.ts";
import { isAct } from "./acts.ts";
import { keepAct } from "./books.ts";
import { TEXT_MAX } from "./limits.ts";
import { isLast } from "./objective.ts";
import { accept, refuse } from "./outcome.ts";
import { pageOf } from "./positions.ts";
import type { RunOf } from "./runs.ts";
import { ownsAs, readAs, whoAndWhen } from "./sight.ts";
import { keyOf } from "./values.ts";
import type { Said } from "./words.ts";
import type { ActOf } from "./work.ts";
import { reasonOf, stirred, writing } from "./write.ts";

export const barShown = (said: Said, act: ActOf<"bar"> | null): C.BarDeclared | null =>
  act === null || act.bar === null ? null : { bar: act.bar, ...whoAndWhen(act), why: said.must(act, "why") };

// canon:7zybq2 — An owner of the project declares, changes or withdraws its bar, with a reason
// canon:30aymh — The bar is never a gate on strength, a leg or concluding; it refuses mechanically at publication and an outward act
export const declareRun: RunOf<typeof C.declareBar> = async (state, ctx, args) => {
  const owned = ownsAs(state, ctx, args.project);
  if (!owned.ok) return owned;
  const reading = owned.value;
  const why = reasonOf(args.reason, TEXT_MAX.reason);
  if (why === null) return refuse("text_malformed");
  const { book, work } = reading.work();
  if (!isLast(work.last.bar, args.was)) return refuse("moved");
  const bar = args.bar as Bar | null;
  if (keyOf(work.bar?.bar ?? null) === keyOf(bar)) return refuse("bar_unchanged");
  const written = writing(reading, (tx) =>
    accept(
      keepAct(reading.shelf, tx, ctx, book ?? { kind: "work" }, { did: "bar", bar }, { why }, { did: "bar_declared" }),
    ),
  );
  if (!written.ok) return written;
  const again = reading.again();
  const shown = barShown(again.said(written.value.book.id), again.work().work.bar);
  return accept(await stirred(reading, { bar: shown, act: written.value.act }));
};

/** The bar the team offers. */
// canon:5mhwtg — A project that declares no bar has none, stated as absent and never as zero
export const barsRun: RunOf<typeof C.projectBar> = async (state, ctx, args) => {
  const read = readAs(state, ctx, args.project);
  if (!read.ok) return read;
  const { book, work } = read.value.work();
  const said = read.value.said(book?.id ?? "");
  const all = (book?.acts ?? []).filter((act) => isAct(act, "bar")).reverse();
  const page = pageOf(["bars", args.project], all, ({ act }) => act, args.after, args.limit);
  if (!page.ok) return page;
  const items = page.value.items.map((act) => ({ bar: act.bar, ...whoAndWhen(act), why: said.must(act, "why") }));
  return accept({
    bar: barShown(said, work.bar),
    last: work.last.bar?.act ?? null,
    teamDefault: state.given.defaultBar(),
    history: { items, next: page.value.next, withheld: false, sourceWithheld: false },
  });
};
