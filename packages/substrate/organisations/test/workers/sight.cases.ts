// Sight on every read: a line from a document the caller may not see, or bounded by an event they may not see, is
// answered nowhere to them, counted nowhere and named nowhere; the record's row kinds resolve the same way.
import assert from "node:assert/strict";
import { neighbours } from "@civicsmith/kernel-dimension";
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  careerOf,
  declareTie,
  type HolderAt,
  holderAt,
  importSourceLines,
  type Line,
  linesOf,
  type ProceedingParties,
  partiesOf,
  proceedingLinks,
  readLine,
  type Staffing,
  type Structure,
  staffingAt,
  structureAt,
} from "../../contract.ts";
import {
  act,
  days,
  document,
  entity,
  hiddenEvent,
  legistar,
  line,
  looked,
  onPage,
  pkg,
  refusedWith,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

type Page<T> = { readonly items: readonly T[]; readonly next: string | null };

/** A hidden line's arguments: read from a passage of the document given. */
const from = (doc: string, fields: Record<string, unknown> = {}) => ({ basis: { passage: onPage(doc) }, ...fields });

/** Whether the record answers the id as held and seen by the context. */
const resolves = (w: World, ctx: World["ctx"][keyof World["ctx"]], id: string) =>
  heldAndVisible(w.docs.hold, ctx, id as Id<string>).ok;

export const Cases = casesObject({
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:ttfbje — A member's ties are seen by that member and by administrators
  "a line from a document the caller may not see is in none of the structure reads, nor the dimension read": async (
    s,
  ) => {
    const w = await world(s);
    const hidden = document(w, true);
    const pat = await entity(w, "person", "Pat Lee");
    const clerk = await entity(w, "office", "Town Clerk");
    const town = await entity(w, "body", "Town of Harbor");
    const suit = await entity(w, "proceeding", "Lee v. Harbor");
    const appeal = await entity(w, "proceeding", "Lee v. Harbor (appeal)");
    const when = days("2020-01-01", "2025-12-31");
    await line(w, pat, clerk, from(hidden, { valid: when }));
    await line(w, pat, town, from(hidden, { valid: when }));
    await line(w, pat, suit, from(hidden, { kind: "party_to", capacity: null, valid: when }));
    await line(w, appeal, suit, from(hidden, { kind: "appeal_of", capacity: null, valid: when }));
    const at = "2022-06-01";
    for (const [ctx, sees] of [
      [w.ctx.ann, true],
      [w.ctx.bo, false],
    ] as const) {
      const label = sees ? "Ann sees the document" : "Bo does not";
      const holder = await looked<unknown, HolderAt, string>(w, holderAt, { office: clerk, at }, ctx);
      assert.deepEqual(
        holder.holder === null ? holder : holder.holder,
        sees ? pat : { holder: null, undetermined: "no_line_covers", lines: [], removed: [] },
        label,
      );
      const structure = await looked<unknown, Structure, string>(
        w,
        structureAt,
        { entity: clerk, at, kinds: null },
        ctx,
      );
      assert.equal(structure.held.length + structure.undetermined.length, sees ? 1 : 0, label);
      const staffing = await looked<unknown, Staffing, string>(w, staffingAt, { organisation: town, at }, ctx);
      assert.equal(staffing.staff.length, sees ? 1 : 0, label);
      const career = await looked<unknown, Page<Line>, string>(
        w,
        careerOf,
        { person: pat, after: null, limit: 10 },
        ctx,
      );
      assert.equal(career.items.length, sees ? 2 : 0, label);
      const parties = await looked<unknown, ProceedingParties, string>(w, partiesOf, { proceeding: suit, at }, ctx);
      assert.equal(parties.parties.length, sees ? 1 : 0, label);
      const links = await looked<unknown, { links: readonly JsonValue[] }, string>(
        w,
        proceedingLinks,
        { proceeding: suit },
        ctx,
      );
      assert.equal(links.links.length, sees ? 1 : 0, label);
      const read = value(
        neighbours(w.reader, ctx, pkg("substrate-organisations"), {
          node: clerk,
          kinds: null,
          at: null,
          after: null,
          limit: 100,
        }),
      );
      assert.equal(read.items.length, sees ? 1 : 0, label);
    }
  },

  // canon:az72de — An appointment or a departure is an event, and may bound a "holds" line
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a line bounded by an event the caller may not see is withheld whole, and a source row held so is not named": async (
    s,
  ) => {
    const w = await world(s);
    const pat = await entity(w, "person", "Pat Lee");
    const clerk = await entity(w, "office", "Town Clerk");
    const appointed = await hiddenEvent(w, "appointment", "2021-03-01");
    const bounded = { valid: { from: { event: appointed.id, edge: "start" }, to: null, precision: "day" } };
    const id = await line(w, pat, clerk, { valid: bounded });
    assert.equal((await looked<unknown, Line, string>(w, readLine, { line: id })).id, id);
    refusedWith(await act(w, readLine, { line: id }, w.ctx.bo), "line_unknown");
    const holder = await looked<unknown, HolderAt, string>(w, holderAt, { office: clerk, at: "2021-06-01" }, w.ctx.bo);
    assert.deepEqual(holder, { holder: null, undetermined: "no_line_covers", lines: [], removed: [] });
    await legistar(w, pat, "P-4");
    const row = {
      kind: "holds",
      from: pat,
      to: clerk,
      role: null,
      capacity: "elected",
      valid: bounded,
      system: "person",
      key: "seat-1",
      identifier: "P-4",
    };
    const [written] = (await wrote(w, importSourceLines, { rows: [row] }, w.ctx.scheduler)) as readonly {
      written?: string;
    }[];
    assert.ok(written?.written !== undefined);
    assert.deepEqual(await wrote(w, importSourceLines, { rows: [row] }, w.ctx.ann), [
      { key: "seat-1", held: written.written },
    ]);
    assert.deepEqual(
      await wrote(w, importSourceLines, { rows: [row] }, w.ctx.bo),
      [{ key: "seat-1", refused: "event_unknown", detail: null }],
      "the held line is not named to a caller who may not see it",
    );
  },

  // canon:ttfbje — A member's ties are seen by that member and by administrators
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "linesOf's position is the last line answered, counting nothing the caller may not see": async (s) => {
    const w = await world(s);
    const hidden = document(w, true);
    const pat = await entity(w, "person", "Pat Lee");
    const clerk = await entity(w, "office", "Town Clerk");
    const mayor = await entity(w, "office", "Mayor");
    const first = await line(w, pat, clerk);
    const secret = await line(w, pat, mayor, from(hidden));
    await wrote(w, declareTie, {
      entity: pat,
      kind: "related_to",
      capacity: null,
      note: "My cousin.",
      attribution: "team",
    });
    const last = await line(w, pat, mayor);
    const ask = { entity: pat, kinds: null, direction: "both", withdrawn: false, after: null, limit: 1 };
    const one = await looked<unknown, Page<Line>, string>(w, linesOf, ask, w.ctx.bo);
    assert.deepEqual(
      one.items.map((item) => item.id),
      [first],
    );
    assert.equal(one.next, first, "the position is the line's own opaque id");
    const two = await looked<unknown, Page<Line>, string>(w, linesOf, { ...ask, after: one.next }, w.ctx.bo);
    assert.deepEqual(
      two.items.map((item) => item.id),
      [last],
    );
    assert.equal(two.next, null);
    refusedWith(
      await act(w, linesOf, { ...ask, after: secret }, w.ctx.bo),
      "position_malformed",
      "a line Bo may not see",
    );
    const elsewhere = await line(w, clerk, mayor, { kind: "reports_to", capacity: null });
    refusedWith(await act(w, linesOf, { ...ask, after: elsewhere }), "position_malformed", "another entity's line");
    refusedWith(await act(w, linesOf, { ...ask, after: "2" }), "position_malformed");
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:ttfbje — A member's ties are seen by that member and by administrators
  "the record resolves a line only within the call's sight, and a declared tie to no one": async (s) => {
    const w = await world(s);
    const hidden = document(w, true);
    const pat = await entity(w, "person", "Pat Lee");
    const clerk = await entity(w, "office", "Town Clerk");
    const open = await line(w, pat, clerk);
    const secret = await line(w, pat, clerk, from(hidden));
    const tie = (
      await wrote(w, declareTie, {
        entity: clerk,
        kind: "holds",
        capacity: "employee",
        note: "Mine.",
        attribution: "team",
      })
    ).line;
    assert.equal(resolves(w, w.ctx.bo, open), true);
    assert.deepEqual([resolves(w, w.ctx.ann, secret), resolves(w, w.ctx.bo, secret)], [true, false]);
    assert.equal(resolves(w, w.ctx.ann, tie), false, "not even its own member cites a declared tie");
    assert.equal(resolves(w, w.ctx.admin, tie), false);
  },
});
