// A duty whose rule another rule displaces is gone only for an office that the other rule is shown to bind; where that
// isn't known it stands, with the doubt beside it, and each member is told by what they see alone. And a duty under a
// portion goes by what was done to the portion that holds it, or to a part of it.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { declareBenchmark, recordAdoption, recordImposition, recordOutside } from "@civicsmith/substrate-norm-binding";
import { type Norm, roleKinds, writeOverride, writeRelation } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  dutyEnded,
  type ObligationId,
  occurrencesOf,
  powersOf,
  standsOn,
  type Transition,
  transitionsFor,
} from "../../contract.ts";
import {
  at,
  captured,
  day,
  declared,
  entity,
  event,
  fields,
  firePass,
  looked,
  norm,
  page,
  portion,
  value,
  type World,
  world,
  wrote,
  ZONE,
} from "./support.ts";

const NOW = "2026-06-01T12:00:00Z";
type End = Parameters<typeof writeOverride>[2]["target"];
const pathOf = (path: string) => path as End["path"];
const textOf = ({ held }: Norm) => (held.state === "text" ? held.text[0] : undefined) ?? assert.fail("it holds text");

/** A law from 2020 through 2030, or for the days given, with the portions given. */
async function law(
  w: World,
  citation: string,
  paths: readonly string[],
  more = {},
  [from, to] = ["2020-01-01", "2030-12-31"],
) {
  const doc = captured(w);
  const stated = (date: string) => ({ stated: true, date: day(date), cites: page(doc) });
  const period = { start: stated(from as string), end: stated(to as string) };
  const held = await norm(w, { citation, held: { state: "text", text: [page(doc)] }, period, ...more });
  for (const one of paths) await portion(w, held, one);
  return held;
}
/** An office's order that displaces portion 2 of the law, until a vote that is far off. */
async function order(w: World, citation: string, office: string, target: Norm): Promise<Norm> {
  const by = await law(w, citation, ["2"], { kind: "policy", issuer: { entity: office } });
  const vote = await event(w, "vote", "2030-01-01");
  value(
    await writeOverride(w.policies, w.ctx.ann, {
      by: { norm: by.id, path: pathOf("2") },
      target: { norm: target.id, path: pathOf("2") },
      until: { event: vote.id },
      cites: textOf(by),
      reason: "It displaces the notice for a while.",
    }),
  );
  return by;
}
/** Does something to a portion of a law from a day on. */
const done = async (w: World, role: "amends" | "repeals", by: Norm, to: Norm, path: string, date: string) =>
  value(
    await writeRelation(w.laws, w.ctx.ann, {
      kind: roleKinds(w.norms)[role] ?? assert.fail("the laws have the role"),
      ...{ from: { norm: by.id, path: null }, to: { norm: to.id, path: pathOf(path) }, cites: textOf(by) },
      ...{ effective: { date }, detail: null, reason: "As the by-law says.", proposal: null },
    }),
  ).id;

/** A duty of the office under the law, or a portion of it, that each meeting of theirs sets off, due that same day; and
 *  one such meeting. */
async function duty(w: World, source: Norm, path: string | null, office: string, date: unknown = "2026-03-05") {
  const trigger = { kind: "event", eventKind: "meeting", entity: office };
  const of = { kind: "norm", norm: source.id, path };
  const due = { basis: "window", date: null };
  const id = await declared(w, fields(office, source, { source: of, trigger, due }));
  await event(w, "meeting", date, [office]);
  return id;
}
const read = (w: World, obligation: ObligationId, ctx: CallContext = w.ctx.ann) =>
  looked(w, occurrencesOf, { obligation, asOf: NOW, from: "2025-06-01", to: "2027-06-01" }, ctx);
type Said = Transition["derivation"]["sourceInForce"];
const answerOf = (read: Said) => ("answer" in read ? read.answer : assert.fail("a norm is asked"));
/** Each occurrence's state, what its source answers, and the norm that this names as displacing it. */
const told = async (w: World, id: ObligationId, ctx?: CallContext) =>
  (await read(w, id, ctx)).occurrences.map(({ state, derivation }) => {
    const { answer, reason } = answerOf(derivation.sourceInForce);
    return [state, answer, "overriddenBy" in reason ? reason.overriddenBy.norm : null];
  });
const outside = (w: World, of: Norm, body: string, document: string) =>
  wrote(w, recordOutside, {
    ...{ of: { norm: of.id }, body, cites: page(document), from: null, to: null },
    reason: "It says that it doesn't cover the library.",
  });

export const Cases = casesObject({
  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  // canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
  // canon:jkdhqp — Otherwise whether a policy or a standard binds the body is undetermined, and it is a benchmark only where the record shows that or a member declared it one
  "an override drops the duty of whom it binds; of another it stands with the doubt, a declared benchmark changes nothing, and a record as outside takes the doubt away":
    async (s) => {
      const w = await world(s);
      at(w, NOW);
      const [clerk, library] = [await entity(w), await entity(w, "office", "Library")];
      const target = await law(w, "Harbour notice 21", ["2"]);
      const by = await order(w, "HSO 21/26", clerk, target);
      const [its, whole] = [await duty(w, target, "2", clerk), await duty(w, target, null, clerk)];
      const theirs = await duty(w, target, "2", library);
      const theirWhole = await declared(
        w,
        fields(library, target, {
          trigger: { kind: "event", eventKind: "meeting", entity: library },
          due: { basis: "window", date: null },
        }),
      );
      const power = await declared(
        w,
        fields(library, target, {
          modality: "power",
          performance: { act: "waive a fee", moneyFacts: [], reaches: [] },
          source: { kind: "norm", norm: target.id, path: "2" },
        }),
      );
      const powers = async () => {
        const held = await looked(w, powersOf, { office: library, at: "2026-03-01" });
        return [held.powers, held.undetermined].map((all) => all.map((one) => one.obligation));
      };
      const unsure = [["overdue", "undetermined", by.id]];
      const stands = [["overdue", "in_force", null]];

      assert.deepEqual(await told(w, its), []);
      // Each of the clerk's two meetings sets it off.
      assert.deepEqual(await told(w, whole), [...unsure, ...unsure], "of the whole, a portion alone was displaced");
      assert.deepEqual([await told(w, theirs), await told(w, theirWhole)], [unsure, unsure]);
      assert.deepEqual(await powers(), [[], [power]]);

      await wrote(w, declareBenchmark, { norm: by.id, body: library, reason: "To compare it with." });
      assert.deepEqual(await told(w, theirs), unsure);

      await outside(w, by, library, captured(w));
      assert.deepEqual([await told(w, theirs), await told(w, theirWhole)], [stands, stands]);
      assert.deepEqual(await powers(), [[power], []]);

      await order(w, "HSO 22/26", library, target);
      assert.deepEqual(await told(w, theirs), [], "by its own order, though another was recorded first");
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  "what shows by one project's paper whom an override binds is told to that project alone, and each is told once":
    async (s) => {
      const w = await world(s);
      at(w, NOW);
      const [clerk, library] = [await entity(w), await entity(w, "office", "Library")];
      const [first, second] = [await law(w, "Harbour notice 22", ["2"]), await law(w, "Harbour notice 23", ["2"])];
      const orders = [await order(w, "HSO 23/26", clerk, first), await order(w, "HSO 24/26", clerk, second)] as const;
      const paper = captured(w, true);
      await outside(w, orders[0], library, paper);
      const kept = await duty(w, first, "2", library);
      const dropped = await duty(w, second, "2", library);
      const changes = async (obligation: ObligationId, ctx: CallContext) => {
        const asked = { obligation, occurrence: null, knownOn: null, after: null, limit: 50 };
        const { items } = value(await transitionsFor(w.obligations, ctx, asked));
        return items.map(({ state, derivation }) => [state, answerOf(derivation.sourceInForce).answer]);
      };
      const { ann, bo } = w.ctx;
      await firePass(w);
      // Each of the two duties is set off by both meetings of the library.
      const twice = (one: readonly string[]) => [one, one];
      assert.deepEqual(await changes(kept, ann), twice(["overdue", "in_force"]));
      assert.deepEqual(await changes(kept, bo), twice(["overdue", "undetermined"]));
      const [one] = (await read(w, kept)).occurrences;
      const days = { earliest: "2026-03-05", latest: "2026-03-05" };
      const { on } = standsOn(w.obligations, ann, { obligation: kept, days, occurrence: one ?? null });
      assert.ok(on.some((id) => id === paper));

      const resolution = await norm(w, { kind: "policy", citation: "Resolution 5", issuer: { entity: library } }, true);
      await wrote(w, recordAdoption, {
        takes: { whole: true },
        ...{ norm: orders[1].id, body: null, act: { norm: resolution.id }, cites: textOf(resolution) },
        ...{ from: { date: "2025-01-01" }, detail: null, reason: "Adopted by resolution." },
      });
      at(w, "2026-06-01T14:00:00Z");
      await firePass(w);
      const doubt = ["overdue", "undetermined"];
      assert.deepEqual(await changes(dropped, bo), twice(doubt));
      assert.deepEqual((await changes(dropped, ann)).toSorted(), [
        ...twice(["discharged", "overridden"]),
        ...twice(doubt),
      ]);
      assert.deepEqual([(await told(w, dropped)).length, (await told(w, dropped, bo)).length], [0, 2]);
      assert.deepEqual(await changes(kept, ann), twice(["overdue", "in_force"]));
    },

  // canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
  // canon:84kats — An imprecise date is held as a band, graded, and never guessed
  "of a month in which an override came to bind the office for a week, it isn't known whether the duty was displaced":
    async (s) => {
      const w = await world(s);
      at(w, NOW);
      const [clerk, library] = [await entity(w), await entity(w, "office", "Library")];
      const target = await law(w, "Harbour notice 24", ["2"]);
      const by = await order(w, "HSO 25/26", clerk, target);
      await outside(w, by, library, captured(w));
      const act = await law(w, "Orders Act s. 1", [], { kind: "statute" }, ["2026-03-10", "2026-03-16"]);
      await wrote(w, recordImposition, {
        takes: { whole: true },
        ...{ norm: by.id, body: library, by: { norm: act.id, path: null }, cites: textOf(act) },
        reason: "The Act binds the library to the order.",
      });
      const band = (of: string) => ({ value: of, precision: "edtf", zone: ZONE });
      const id = await duty(w, target, "2", library, band("2026-03"));
      await event(w, "meeting", band("2026-02"), [library]);
      const { occurrences } = await read(w, id);
      const answered = occurrences.map(({ trigger, derivation }) => [
        trigger.when?.value,
        answerOf(derivation.sourceInForce).answer,
      ]);
      assert.deepEqual(answered.toSorted(), [
        ["2026-02", "in_force"],
        ["2026-03", "undetermined"],
      ]);
    },

  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  // canon:pegwa2 — An adopted amendment, repeal, renumbering or recodification bounds the version it acts on at its effective date
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a duty under 5(a) ends with 5, and stands with a doubt once 5 was amended; one under the whole law does once 5(a) was repealed, and one under 5(b) as it was":
    async (s) => {
      const w = await world(s);
      at(w, NOW);
      const by = await law(w, "By-law 21", []);
      const [from, today] = ["2026-01-01", "2026-06-01"];
      const under = async (citation: string, role: "amends" | "repeals", path: string, of: string | null) => {
        const source = await law(w, citation, ["5", "5(a)", "5(b)"]);
        const fact = await done(w, role, by, source, path, from);
        const id = await duty(w, source, of, await entity(w));
        const said = (await read(w, id)).occurrences.map(({ state, derivation }) => {
          const { answer, reason } = answerOf(derivation.sourceInForce);
          return [state, answer, "partChanged" in reason && reason.partChanged === fact];
        });
        return { source, id, said, ended: () => dutyEnded(w.obligations, w.ctx.ann, id, today) };
      };
      const over = await under("P.E.B.L. § 221", "repeals", "5", "5(a)");
      assert.deepEqual([over.said, over.ended()], [[], { lastDay: "2025-12-31", exact: true }]);
      await done(w, "amends", by, over.source, "5", "2026-02-01");
      assert.equal(over.ended(), null, "it was changed after that, so it went on");

      const doubt = [["overdue", "undetermined", true]];
      for (const [citation, role, path, of] of [
        ["P.E.B.L. § 222", "amends", "5", "5(a)"],
        ["P.E.B.L. § 223", "repeals", "5(a)", null],
      ] as const) {
        const one = await under(citation, role, path, of);
        assert.deepEqual([one.said, one.ended()], [doubt, null], citation);
      }
      const beside = await under("P.E.B.L. § 224", "repeals", "5(a)", "5(b)");
      assert.deepEqual([beside.said, beside.ended()], [[["overdue", "in_force", false]], null]);
    },
});
