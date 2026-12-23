// What of organisations rests on a document that is about to be limited to some projects, as seen from outside them.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { recordFact } from "@civicsmith/substrate-money";
import { holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  claimIdentity,
  declareTie,
  linesOutside,
  linesResting,
  recordPersonFact,
  withdrawLine,
} from "../../contract.ts";
import {
  dated,
  days,
  document,
  entity,
  event,
  line,
  onPage,
  PROJECT_A,
  PROJECT_B,
  type World,
  world,
  wrote,
  ZONE,
} from "./support.ts";

/** What rests on a document about to be limited to project A. */
const resting = (w: World, on: string) =>
  linesResting(w.organisations, () => w.ctx.scheduler)(
    [on as Id<string>],
    [PROJECT_A],
    [PROJECT_A, PROJECT_B],
  )?.toSorted();

const cast = async (w: World) => ({
  pat: await entity(w, "person", "Pat Lee"),
  kim: await entity(w, "person", "Kim Ray"),
  office: await entity(w, "office", "Town Clerk"),
});

/** An appointment that a document alone states. */
const appointment = async (w: World, on: string) =>
  wrote(w, holdEvent, {
    kind: "appointment",
    status: "scheduled",
    attestation: { datedFact: (await dated(w, on, "2020-01-01")).id, passage: null },
    where: null,
    concerns: [],
    within: null,
  } as never);

const payment = async (w: World, on: string, concerns: readonly string[]) =>
  (
    await wrote(w, recordFact, {
      figure: "$1,000.00",
      kind: "payment",
      phase: "actual",
      stage: "paid",
      adjusts: null,
      basis: "cash",
      period: { period: { value: "2026-03-01", precision: "day", zone: ZONE }, fiscal: null },
      debtPart: null,
      payer: { stated: false },
      payee: { stated: false },
      balanceClass: null,
      buys: null,
      concerns,
      source: { passage: onPage(on) },
      method: "typed",
      inquiry: null,
    } as never)
  ).fact;

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a line and a person fact go with their document, and rest on it where something outside cites them": async (s) => {
    const w = await world(s);
    const { pat, office } = await cast(w);
    const doc = document(w);
    const basis = { passage: onPage(doc) };
    const [held, withdrawn] = [
      await line(w, pat, office, { basis }),
      await line(w, pat, office, { basis, title: "Clerk" }),
    ];
    const { fact: born } = await wrote(w, recordPersonFact, {
      person: pat,
      kind: "locality",
      value: "Harbor",
      valid: days(null, null),
      cites: onPage(doc),
    } as never);
    await wrote(w, withdrawLine, { line: withdrawn, reason: "Read twice." } as never);
    assert.deepEqual(resting(w, doc), []);
    document(w, true, [held]);
    assert.deepEqual(resting(w, doc), [], "cited in the project itself");
    const citing = [held, withdrawn, born].map((one) => document(w, false, [one]));
    assert.deepEqual(resting(w, doc), citing.toSorted());
    assert.deepEqual(resting(w, document(w)), []);
  },

  "a line another document states rests on the one that dates it, and one that both limit is told of by nobody": async (
    s,
  ) => {
    const w = await world(s);
    const { pat, kim, office } = await cast(w);
    const [doc, other] = [document(w), document(w)];
    const [gone, open] = [await appointment(w, doc), await event(w, "appointment", "2020-01-01")];
    const from = (one: { readonly id: string }) => ({
      valid: { from: { event: one.id, edge: "start" }, to: null, precision: "day" },
    });
    const both = await line(w, pat, office, { basis: { passage: onPage(other) }, valid: from(gone) });
    const said = await line(w, pat, office, { valid: from(gone) });
    await line(w, kim, office, { basis: { passage: onPage(doc) }, valid: from(gone) });
    await line(w, kim, office, { basis: { passage: onPage(doc) }, valid: from(open) });
    await line(w, kim, office, { basis: { passage: onPage(document(w, true)) }, valid: from(gone) });
    assert.deepEqual(resting(w, doc), [both, said].toSorted());
    await wrote(w, withdrawLine, { line: both, reason: "Not so." } as never);
    assert.deepEqual(resting(w, doc), [said]);
  },

  "a claim made of two documents rests on either, and one of two lines on the document of a line": async (s) => {
    const w = await world(s);
    const { pat, kim, office } = await cast(w);
    const [early, late, doc] = [document(w), document(w), document(w)];
    await dated(w, early, "2015-03-01");
    await dated(w, late, "2016-03-01");
    const claim = async (basis: object) =>
      (
        await wrote(w, claimIdentity, {
          a: pat,
          b: kim,
          kind: "same_as",
          basis,
          grade: "C",
          note: "One name.",
        } as never)
      ).id;
    const named = await claim({ name: { a: onPage(early), b: onPage(late), directory: false } });
    assert.deepEqual([resting(w, early), resting(w, late)], [[named], [named]]);
    const a = await line(w, pat, office, { basis: { passage: onPage(doc) }, valid: days("2014-01-01", "2015-12-31") });
    const b = await line(w, kim, office, { valid: days("2016-01-01", "2017-12-31") });
    const corroborated = await claim({ corroborated: { a: onPage(early), b: onPage(late), fact: { a, b } } });
    assert.deepEqual(resting(w, doc), [corroborated]);
  },

  "a payment another document states rests on the document of the line it concerns": async (s) => {
    const w = await world(s);
    const { pat, office } = await cast(w);
    const [doc, other] = [document(w), document(w)];
    const held = await line(w, pat, office, { basis: { passage: onPage(doc) } });
    await payment(w, doc, [held]);
    const paid = await payment(w, other, [held]);
    assert.deepEqual([resting(w, doc), resting(w, other)], [[paid], []]);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "how a line, a claim and a person fact stand is by all that each names": async (s) => {
    const w = await world(s);
    const { pat, kim, office } = await cast(w);
    const [doc, other] = [document(w), document(w)];
    const on = (one: string) => line(w, pat, office, { basis: { passage: onPage(one) } });
    const [going, open, hidden] = [await on(doc), await on(other), await on(document(w, true))];
    const bounded = await line(w, pat, office, {
      valid: {
        valid: { from: { event: (await appointment(w, doc)).id, edge: "start" }, to: null, precision: "day" },
      },
    } as never);
    await dated(w, other, "2021-03-01");
    const claim = await wrote(w, claimIdentity, {
      a: pat,
      b: kim,
      kind: "same_as",
      basis: { name: { a: onPage(doc), b: onPage(other), directory: false } },
      grade: "C",
      note: "One name.",
    } as never);
    const { fact } = await wrote(w, recordPersonFact, {
      person: pat,
      kind: "locality",
      value: "Harbor",
      valid: days(null, null),
      cites: onPage(doc),
    } as never);
    const asked = { documents: [doc as Id<string>], within: [PROJECT_A], projects: [PROJECT_A] };
    const stands = linesOutside(w.organisations)(asked);
    assert.deepEqual(
      [going, open, hidden, bounded, claim.id, fact, "LIN-2026-none"].map((one) => stands(one as string as Id<string>)),
      ["goes", "apart", "hidden", "goes", "goes", "goes", "apart"],
    );
    const tie = { entity: office, kind: "holds", capacity: "employee", note: "I was one.", attribution: "team" };
    const { line: tied } = await wrote(w, declareTie, tie as never);
    assert.equal(stands(tied as string as Id<string>), "apart", "her own word, which names no document");
    const lines = [going, open, hidden, bounded, tied];
    for (const one of lines) await wrote(w, withdrawLine, { line: one, reason: "Read twice." } as never);
    assert.deepEqual(
      lines.map((one) => stands(one as string as Id<string>)),
      ["goes", "apart", "hidden", "goes", "apart"],
      "withdrawn, each as it stood",
    );
  },
});
