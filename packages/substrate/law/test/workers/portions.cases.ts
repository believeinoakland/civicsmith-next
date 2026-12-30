// What is recorded on one portion of a law, asked of another: a move, an exception, a definition or a reference of what
// the provision lies in, of a part of it, or of one of which the numbering doesn't tell.
import assert from "node:assert/strict";
import { holdPortion, type Norm } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { addressesOf, readProvision, relateLaw } from "../../contract.ts";
import { act, captured, norm, on, value, type World, whole, world, wrote } from "./support.ts";

/** A law whose section is numbered as given, in force from 2020 through 2030, holding a portion at each path. */
async function law(w: World, section: number, paths: readonly string[], over = {}): Promise<Norm> {
  const doc = captured(w);
  const period = { start: on("2020-01-01", whole(doc)), end: on("2030-12-31", whole(doc)) };
  const held = await norm(w, { citation: `P.E.B.L. § ${section}`, period, ...over }, doc);
  for (const path of paths) await wrote(w, holdPortion, { norm: held.id, path, passage: whole(doc), requires: [] });
  return held;
}

type End = readonly [Norm, string | null];

/** Relates the first end to the second, and answers the relation's id. */
async function relate(w: World, role: string, [from, fromPath]: End, [to, toPath]: End, date: string | null = null) {
  const { written } = value(
    await act(w, relateLaw, {
      role,
      from: { norm: from.id, path: fromPath },
      to: { norm: to.id, path: toPath },
      cites: from.held.state === "text" ? from.held.text[0] : undefined,
      effective: date === null ? null : { date },
      reason: "Its words say so.",
    }),
  );
  return written.id;
}

/** Each address of a portion as `<norm> <path> <holds>`, the one asked first and the others by their words. */
async function addressesAt(w: World, [{ id }, path]: End): Promise<readonly string[]> {
  const { addresses, truncated } = value(await act(w, addressesOf, { norm: id, path }));
  assert.equal(truncated, false);
  const [asked = "", ...others] = addresses.map((one) => `${one.norm} ${one.path ?? "whole"} ${one.holds}`);
  return [asked, ...others.sort()];
}

const open = (address: string) => `${address} undetermined`;

/** The provision as read in 2025: its exceptions, definitions and references by their ids, and its limits. */
async function readAt(w: World, { id }: Norm, path: string) {
  const read = value(await act(w, readProvision, { norm: id, path, date: "2025-06-01" }));
  assert.equal(read.inForce.answer, "in_force", path);
  const ids = [read.exceptions, read.definitions, read.references].map((all) => all.map((one) => one.id));
  return [...ids, read.limits];
}

export const Cases = casesObject({
  // canon:psn3md — Recodification is followed across addresses, and a provision answers every key and portion it was held under
  // canon:pegwa2 — An adopted amendment or repeal bounds the version it acts on at its effective date; a renumbering or recodification moves it and ends nothing
  "a section's move is followed for what lies in it, both ways, and the answer says that the place holds more": async (
    s,
  ) => {
    const w = await world(s);
    const [a, b] = [await law(w, 5, ["5", "5(a)"]), await law(w, 7, ["7", "7(a)"])];
    await relate(w, "renumbers", [b, "7"], [a, "5"], "2021-01-01");
    assert.deepEqual(await addressesAt(w, [a, "5"]), [`${a.id} 5 provision`, `${b.id} 7 provision`]);
    assert.deepEqual(await addressesAt(w, [a, "5(a)"]), [`${a.id} 5(a) provision`, `${b.id} 7 more`]);
    assert.deepEqual(await addressesAt(w, [b, "7(a)"]), [`${b.id} 7(a) provision`, `${a.id} 5 more`]);
  },

  // canon:psn3md — Recodification is followed across addresses, and a provision answers every key and portion it was held under
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a part's move is told of the section as a part, of its neighbour not at all, and leaves open where the section's own move took it":
    async (s) => {
      const w = await world(s);
      const a = await law(w, 5, ["5", "5(a)", "5(b)", "5(1)"]);
      const [b, c] = [await law(w, 7, ["7"]), await law(w, 9, ["9"])];
      await relate(w, "recodifies", [c, "9"], [a, "5(a)"], "2021-01-01");
      assert.deepEqual(await addressesAt(w, [a, "5"]), [`${a.id} 5 provision`, `${c.id} 9 part`]);
      assert.deepEqual(await addressesAt(w, [a, "5(b)"]), [`${a.id} 5(b) provision`]);
      assert.deepEqual(await addressesAt(w, [a, "5(1)"]), [`${a.id} 5(1) provision`, `${c.id} 9 undetermined`]);
      await relate(w, "renumbers", [b, "7"], [a, "5"], "2022-01-01");
      const of = async (path: string) => (await addressesAt(w, [a, path])).slice(1);
      assert.deepEqual(await of("5"), [`${b.id} 7 provision`, `${c.id} 9 part`].sort());
      assert.deepEqual(await of("5(a)"), [`${b.id} 7 undetermined`, `${c.id} 9 provision`].sort());
      assert.deepEqual(await of("5(b)"), [`${b.id} 7 more`]);
    },

  // canon:psn3md — Recodification is followed across addresses, and a provision answers every key and portion it was held under
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a section of a law that took the whole of another in may be another one's, so its move is undetermined": async (
    s,
  ) => {
    const w = await world(s);
    const [a, b] = [await law(w, 5, ["5(a)"]), await law(w, 7, ["3"])];
    const c = await law(w, 9, ["4"]);
    await relate(w, "recodifies", [b, null], [a, null], "2021-01-01");
    await relate(w, "renumbers", [c, "4"], [b, "3"], "2022-01-01");
    assert.deepEqual(await addressesAt(w, [a, "5(a)"]), [
      `${a.id} 5(a) provision`,
      ...[`${b.id} whole more`, `${c.id} 4 undetermined`].sort(),
    ]);
  },

  // canon:psn3md — Recodification is followed across addresses, and a provision answers every key and portion it was held under
  // canon:8ghvb1 — Undetermined is a first-class answer
  "what came to a number as the provision left it, or beside it, is not said to be the provision": async (s) => {
    const w = await world(s);
    // One more section is put in: "4" becomes "5" on the day that "5" becomes "6".
    const was = await law(w, 1, ["4", "5"]);
    const now = await law(w, 1, ["5", "6"], { supersedes: was.id });
    await relate(w, "renumbers", [now, "5"], [was, "4"], "2021-01-01");
    await relate(w, "renumbers", [now, "6"], [was, "5"], "2021-01-01");
    const [before, after] = [`${was.id} 4`, `${now.id} 6`];
    const of = async (end: End) => (await addressesAt(w, end)).slice(1);
    assert.deepEqual(await of([was, "5"]), [`${before} undetermined`, `${after} provision`].sort());
    assert.deepEqual(await of([now, "5"]), [`${before} provision`, `${after} undetermined`].sort());
    // Two that became one.
    const [a, b, c] = [await law(w, 20, ["20"]), await law(w, 21, ["21"]), await law(w, 22, ["22"])];
    await relate(w, "renumbers", [c, "22"], [a, "20"], "2021-01-01");
    await relate(w, "renumbers", [c, "22"], [b, "21"], "2021-01-01");
    assert.deepEqual(await of([a, "20"]), [`${c.id} 22 provision`, `${b.id} 21 undetermined`].sort());
  },

  // canon:psn3md — Recodification is followed across addresses, and a provision answers every key and portion it was held under
  // canon:8ghvb1 — Undetermined is a first-class answer
  "what left a number after the provision, or before the version asked, is not said to be the provision": async (s) => {
    const w = await world(s);
    const a = await law(w, 5, ["5", "5(a)"]);
    const [b, c, d] = [await law(w, 7, ["7"]), await law(w, 9, ["9"]), await law(w, 11, ["11"])];
    await relate(w, "renumbers", [b, "7"], [a, "5"], "2021-01-01");
    await relate(w, "renumbers", [c, "9"], [a, "5"], "2023-01-01");
    await relate(w, "renumbers", [d, "11"], [a, "5(a)"], "2024-01-01");
    const of = async (end: End) => (await addressesAt(w, end)).slice(1);
    assert.deepEqual(await of([a, "5"]), [`${b.id} 7 provision`, ...[`${c.id} 9`, `${d.id} 11`].map(open)].sort());
    assert.deepEqual(await of([a, "5(a)"]), [`${b.id} 7 more`, ...[`${c.id} 9`, `${d.id} 11`].map(open)].sort());
    // A later version, in force from the day that "20" became "21", holds a "20" again.
    const [was, to] = [await law(w, 20, ["20"]), await law(w, 21, ["21"])];
    await relate(w, "renumbers", [to, "21"], [was, "20"], "2020-01-01");
    const later = await law(w, 20, ["20"], { supersedes: was.id });
    assert.deepEqual(await of([was, "20"]), [`${to.id} 21 provision`]);
    assert.deepEqual(await of([later, "20"]), [`${to.id} 21 undetermined`]);
  },

  // canon:9s14ee — Definitions, cross-references and exceptions are referential relations, so a requirement is read with its exceptions
  "what is recorded on a section is read with what lies in it; the part that excepts itself from it is no exception to itself":
    async (s) => {
      const w = await world(s);
      const [a, x] = [await law(w, 5, ["5", "5(a)", "5(b)", "5(1)"]), await law(w, 30, ["30"])];
      const except = await relate(w, "excepts", [x, "30"], [a, "5"]);
      const own = await relate(w, "excepts", [a, "5(b)"], [a, "5"]);
      const define = await relate(w, "defines", [x, "30"], [a, "5"]);
      const refer = await relate(w, "refers_to", [a, "5"], [x, "30"]);
      assert.deepEqual(await readAt(w, a, "5(a)"), [[except, own], [define], [refer], []]);
      assert.deepEqual(await readAt(w, a, "5(b)"), [[except], [define], [refer], []]);
      // "5(1)" may lie in "5(b)", and so be of the exception itself.
      assert.deepEqual(await readAt(w, a, "5(1)"), [[except, own], [define], [refer], ["related_undetermined"]]);
    },

  // canon:9s14ee — Definitions, cross-references and exceptions are referential relations, so a requirement is read with its exceptions
  // canon:8ghvb1 — Undetermined is a first-class answer
  "an exception to a part, or to one of which the numbering doesn't tell, is read with the limit; one to a neighbour isn't":
    async (s) => {
      const w = await world(s);
      const [a, x] = [await law(w, 5, ["5", "5(a)", "5(b)", "5(1)"]), await law(w, 30, ["30"])];
      const except = await relate(w, "excepts", [x, "30"], [a, "5(b)"]);
      const limits = ["no_definition_linked", "related_undetermined"];
      assert.deepEqual(await readAt(w, a, "5"), [[except], [], [], limits]);
      assert.deepEqual(await readAt(w, a, "5(1)"), [[except], [], [], limits]);
      assert.deepEqual(await readAt(w, a, "5(a)"), [[], [], [], ["no_definition_linked"]]);
      const refer = await relate(w, "refers_to", [a, "5(a)"], [x, "30"]);
      assert.deepEqual(await readAt(w, a, "5(a)"), [[], [], [refer], ["no_definition_linked"]]);
      assert.deepEqual(await readAt(w, a, "5(1)"), [[except], [], [refer], limits]);
    },

  // canon:pegwa2 — An adopted amendment or repeal bounds the version it acts on at its effective date; a renumbering or recodification moves it and ends nothing
  // canon:9s14ee — Definitions, cross-references and exceptions are referential relations, so a requirement is read with its exceptions
  "an exception recorded of a whole law, a part of which was repealed, may have been in that part": async (s) => {
    const w = await world(s);
    const [a, x, r] = [await law(w, 5, ["5"]), await law(w, 30, ["30"]), await law(w, 50, [])];
    const except = await relate(w, "excepts", [x, null], [a, "5"]);
    assert.deepEqual(await readAt(w, a, "5"), [[except], [], [], ["no_definition_linked"]]);
    await relate(w, "repeals", [r, null], [x, "30"], "2024-01-01");
    assert.deepEqual(await readAt(w, a, "5"), [[except], [], [], ["no_definition_linked", "related_undetermined"]]);
  },
});
