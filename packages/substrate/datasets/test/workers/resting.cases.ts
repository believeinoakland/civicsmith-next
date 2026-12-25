// What here rests on a document that is about to be limited to some projects, as seen from outside them.
import assert from "node:assert/strict";
import type { HiddenReader } from "@civicsmith/kernel-authority";
import type { Id } from "@civicsmith/kernel-grammar";
import { type OutsideReader, outsideTogether, standsOutside } from "@civicsmith/kernel-passages";
import { factsOutside } from "@civicsmith/substrate-money";
import { dutiesOutside } from "@civicsmith/substrate-obligations";
import { addParticipant, eventsOutside } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  adoptBinding,
  type CountedRef,
  type DrawKey,
  datasetsOutside,
  datasetsResting,
  freezeSet,
  freezeUses,
  recordDraw,
  recordVisit,
  type SetKey,
  stateTableData,
  type TableKey,
  writeMoneyFromTable,
} from "../../contract.ts";
import {
  attested,
  capture,
  captured,
  column,
  day,
  entity,
  heldUses,
  identifier,
  PROJECT_A,
  page,
  table,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const OTHER = "PRJ-2026-0002" as Id<string>;
const COLUMNS = [column("office"), column("closed")];
const csv = (n: number) => `office,closed\r\nClerk ${n},yes\r\n`;

/** Every project but those a case opens is hidden. */
const hiddenIn =
  (w: World): HiddenReader =>
  (project) => ({ hidden: !w.fakes.discoverable.has(project), lastHidden: null });

/** How whatever the record names stands, as the composition root joins it. */
const stands =
  (w: World): OutsideReader =>
  (asked) =>
    standsOutside(w.intake.hold, {
      EVT: (some) => eventsOutside(w.time, some),
      MNY: (some) => factsOutside(w.money, () => w.ctx.scheduler, some),
      DUT: dutiesOutside(w.obligations, () => w.ctx.scheduler),
    })(asked);

/** What rests on a document about to be limited to a project, by default Ann's. */
const resting = (w: World, on: string, within: Id<string> = PROJECT_A, how = stands(w)) =>
  datasetsResting(w.datasets, hiddenIn(w), how)([on as Id<string>], [within], [PROJECT_A, OTHER])?.toSorted() ?? null;

/** How what is counted stands once a document is limited to Ann's project. */
const standing = (w: World, on: string, counted: CountedRef) => {
  const seenBy = datasetsOutside(
    w.datasets,
    hiddenIn(w),
    stands(w),
  )({ documents: [on as Id<string>], within: [PROJECT_A], projects: [PROJECT_A, OTHER] })(counted);
  if (seenBy.includes("hidden")) return "hidden";
  return outsideTogether(seenBy.filter((one) => one !== null));
};

/** A table declared from a fresh capture, with the document it lies in. */
async function held(w: World, n: number, over: Record<string, unknown> = {}) {
  const address = capture(w, csv(n));
  const { key } = value(await table(w, csv(n), COLUMNS, { capture: address, ...over })).written;
  return { key, document: w.fakes.captures.get(address)?.document as string };
}

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "a table goes with its document alone, and stays where another document shows it whole": async (s) => {
    const w = await world(s);
    const one = await held(w, 1);
    assert.deepEqual([resting(w, one.document), standing(w, one.document, { table: one.key })], [[], "goes"]);
    assert.equal(standing(w, captured(w), { table: one.key }), "apart");
    const again = value(await table(w, csv(1).replaceAll("\r\n", "\n"), COLUMNS)).written;
    assert.equal(again.key, one.key);
    assert.deepEqual([resting(w, one.document), standing(w, one.document, { table: one.key })], [[], "apart"]);
    assert.equal(standing(w, one.document, { table: "0".repeat(64) as TableKey }), "hidden", "one not held");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
  "what a project not named made rests on the document, and what a hidden one that is named made does not": async (
    s,
  ) => {
    const w = await world(s);
    const one = await held(w, 1, { focus: PROJECT_A });
    const draw = { set: one.key, n: 1, seed: "s", question: null, focus: PROJECT_A };
    const drawn = await wrote(w, recordDraw, draw);
    assert.deepEqual(resting(w, one.document, OTHER), [one.key, drawn.key].toSorted());
    assert.deepEqual([resting(w, one.document), standing(w, one.document, { draw: drawn.key })], [[], "hidden"]);
    w.fakes.discoverable.add(PROJECT_A);
    assert.equal(standing(w, one.document, { draw: drawn.key }), "goes", "a project anybody may learn of shows it");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent
  "a set rests on each document it holds, and a draw on its set's and on a visit's testimony and exhibits": async (
    s,
  ) => {
    const w = await world(s);
    const [one, two] = [captured(w), captured(w)];
    const freeze = (ids: readonly string[]) => wrote(w, freezeSet, { query: "late requests", ids, focus: null });
    const draw = (set: string, question: string | null) =>
      wrote(w, recordDraw, { set, n: 1, seed: "s", question, focus: null });
    const lone = await freeze([one]);
    const drawn = await draw(lone.key, "Was it answered?");
    const how = (on: string, key: DrawKey | SetKey) =>
      standing(w, on, key === lone.key ? { set: lone.key } : { draw: key });
    assert.deepEqual([resting(w, one), how(one, lone.key), how(one, drawn.key)], [[], "goes", "goes"]);
    const pair = await freeze([one, two]);
    assert.deepEqual(resting(w, one), [pair.key]);
    const mixed = await draw(pair.key, null);
    assert.deepEqual(resting(w, one), [pair.key, mixed.key].toSorted());
    const [testimony, exhibit] = [captured(w, false, "ann"), captured(w)];
    const visit = (item: string, exhibits: readonly string[], said = testimony) =>
      wrote(w, recordVisit, {
        draw: drawn.key,
        item,
        testimony: said,
        finding: "yes",
        exhibits,
        observedAt: day("2025-04-02"),
      });
    await visit(one, [exhibit]);
    assert.deepEqual([resting(w, testimony), resting(w, exhibit)], [[drawn.key], [drawn.key]]);
    assert.deepEqual(resting(w, one), [pair.key, mixed.key, drawn.key].toSorted(), "the visit's testimony stays");
    await visit(one, [], captured(w, true, "ann"));
    assert.deepEqual([resting(w, testimony), how(testimony, drawn.key)], [[], "hidden"], "nobody outside sees it now");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a frozen table of uses rests on each event, and nothing is told where how one stands can't be": async (s) => {
    const w = await world(s);
    const { events } = await heldUses(w, ["waiver", "discretion"]);
    const uses = await wrote(w, freezeUses, { office: null, from: null, to: null, focus: null });
    const doc = captured(w);
    const saying =
      (said: "goes" | "apart" | null): OutsideReader =>
      (asked) => {
        const how = stands(w)(asked);
        return (id) => (id === events[0]?.id ? said : how(id));
      };
    assert.deepEqual(
      (["goes", "apart", null] as const).map((said) => resting(w, doc, PROJECT_A, saying(said))),
      [[uses.table.key], [], null],
    );
    // A document that alone states whom an act concerned takes the table with it, though the act is seen without it.
    const only = await attested(w, events[0]?.id ?? "", "2026-02-10");
    const subject = { event: events[0]?.id, entity: await entity(w), role: "subject", vote: null };
    await wrote(w, addParticipant, { ...subject, attestation: only.attestation });
    const told = await wrote(w, freezeUses, { office: null, from: null, to: null, focus: null });
    const over = (key: TableKey) => standing(w, only.document, { table: key });
    assert.deepEqual([over(uses.table.key), over(told.table.key)], ["loses", "goes"]);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
  "a table resolved through a crosswalk rests on the crosswalk's document": async (s) => {
    const w = await world(s);
    const declared = async (text: string, columns: readonly unknown[], address = capture(w, text)) => {
      const { key } = value(await table(w, text, columns as never, { capture: address })).written;
      return { key, document: w.fakes.captures.get(address)?.document as string };
    };
    const pairs = "local,official\r\nacme,V-100\r\n";
    const ends = [
      column("local", "string", { role: "crosswalk_from" }),
      column("official", "string", { role: "crosswalk_to", resolves: { space: "vendor" } }),
    ];
    const walk = await declared(pairs, ends);
    const payee = column("vendor", "string", { role: "payee", resolves: { crosswalk: walk.key } });
    const paid = await declared("vendor,amount\r\nacme,5.00\r\n", [payee, column("amount", "number")]);
    assert.deepEqual(
      [resting(w, walk.document), standing(w, walk.document, { table: paid.key })],
      [[paid.key], "loses"],
    );
    assert.deepEqual(resting(w, paid.document), [], "the crosswalk rests on nothing of the table's");
    const both = [walk.document as Id<string>, paid.document as Id<string>];
    assert.deepEqual(datasetsResting(w.datasets, hiddenIn(w), stands(w))(both, [PROJECT_A], [PROJECT_A]), []);
    const secret = capture(w, "vendor,amount\r\nacme,6.00\r\n", true);
    await declared("vendor,amount\r\nacme,6.00\r\n", [payee, column("amount", "number")], secret);
    assert.deepEqual(resting(w, walk.document), [paid.key], "nor one nobody outside sees");
    await declared(pairs.replaceAll("\r\n", "\n"), ends);
    assert.deepEqual(resting(w, walk.document), [], "another document shows the crosswalk whole");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a table rests on the document by which whoever sees it is told how settled it is, and not on an earlier one": async (
    s,
  ) => {
    const w = await world(s);
    const address = capture(w, csv(1));
    const { key } = value(await table(w, csv(1), COLUMNS, { capture: address })).written;
    const says = async (standing: string, document: string) => {
      const passage = page(document);
      const said = { standing: { standing, words: "So it says", passage }, resolution: null, sourceDate: null };
      await wrote(w, stateTableData, { table: key, capture: address, focus: null, said });
      return document;
    };
    const first = await says("partial", captured(w));
    assert.deepEqual(resting(w, first), [key]);
    await says("final", captured(w, true));
    assert.deepEqual(resting(w, first), [key], "those outside are told the first still");
    const last = await says("amended", captured(w));
    assert.deepEqual([resting(w, first), resting(w, last)], [[], [key]]);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "an ingest goes with the table it writes from, and rests with it where another project made it": async (s) => {
    const w = await world(s);
    for (const number of ["V-100", "V-999"])
      await identifier(w, await entity(w, "institution", number), "vendor", number);
    const text = "vendor,payer,amount,paid\r\nV-100,V-999,5.00,2025-03-15\r\n";
    const resolves = { space: "vendor" };
    const columns = [
      column("vendor", "string", { role: "payee", resolves }),
      column("payer", "string", { role: "payer", resolves }),
      column("amount", "number", { role: "amount", unit: "USD" }),
      column("paid", "date", { role: "period" }),
    ];
    const roles = {
      amount: { column: "amount" },
      payer: { column: "payer" },
      payee: { column: "vendor" },
      period: { column: "paid" },
      kind: { value: "payment" },
      phase: { value: "actual" },
      basis: { value: "cash" },
      currency: { value: "USD" },
    };
    const address = capture(w, text);
    const document = w.fakes.captures.get(address)?.document as string;
    const { key } = value(await table(w, text, columns, { capture: address, focus: PROJECT_A })).written;
    const binding = (await wrote(w, adoptBinding, { table: key, roles, reason: "It is so." })).key;
    const { ingest } = await wrote(w, writeMoneyFromTable, { binding, rows: [2], reason: null });
    assert.deepEqual(resting(w, document, OTHER), [key, ingest].toSorted());
    assert.deepEqual(resting(w, document), []);
    w.fakes.discoverable.add(PROJECT_A);
    assert.deepEqual(resting(w, document), [], "it goes with the document");
  },
});
