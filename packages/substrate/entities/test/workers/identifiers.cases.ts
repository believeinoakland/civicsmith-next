// Scheme identifiers: recognized in the active profiles' spaces, held in normal form by one entity at a time, withdrawn
// beside what they withdraw, and read back by space, value and date.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { addIdentifier, entityByIdentifier, entityOf, readEntity, withdrawIdentifier } from "../../contract.ts";
import { act, entity, HARBOR, jurisdiction, refusedWith, value, whole, world } from "./support.ts";

const period = (from: string | null, to: string | null) => ({ valid: { from, to, precision: "day" } });

export const Cases = casesObject({
  // canon:k6ra6a — Identifier schemes are profile data, and a scheme identifier resolves a reference at grade A
  // canon:ftqxt0 — A contract is registered as an entity, with aliases and scheme identifiers
  "an identifier is recognized in its space and held in normal form, with its period and the passage it was read from":
    async (s) => {
      const w = await world(s);
      const vendor = await entity(w, "contract", "Paving contract");
      const answer = value(
        await act(w, addIdentifier, {
          entity: vendor,
          space: "vendor",
          value: "v 000123",
          valid: period("2020-01-01", "2024-12-31"),
          basis: whole("DOC-2026-0001"),
        }),
      );
      const held = {
        space: "vendor",
        value: "V-123",
        valid: period("2020-01-01", "2024-12-31"),
        basis: whole("DOC-2026-0001"),
      };
      assert.deepEqual(answer.written, { entity: vendor, identifier: held });
      assert.deepEqual(value(await act(w, readEntity, { entity: vendor })).identifiers, [held]);
      const again = value(
        await act(w, addIdentifier, { entity: vendor, space: "vendor", value: "V-123", valid: null, basis: null }),
      );
      assert.deepEqual(again.written.identifier, held, "the entity's own identifier given again is answered as held");
      assert.equal(value(await act(w, readEntity, { entity: vendor })).identifiers.length, 1);
    },

  "adding refuses a malformed period or passage, an unknown entity, a space the profiles do not supply, then a value of no form":
    async (s) => {
      const w = await world(s);
      const e = await entity(w, "fund", "Sewer Fund");
      const base = { entity: e, space: "fund", value: "2310", valid: null, basis: null };
      refusedWith(
        await act(w, addIdentifier, { ...base, valid: { valid: { from: "not a date", to: null } } }),
        "arguments_malformed",
      );
      refusedWith(await act(w, addIdentifier, { ...base, valid: "2020" }), "arguments_malformed");
      refusedWith(
        await act(w, addIdentifier, { ...base, basis: { document: "DOC-2026-0001" } }),
        "arguments_malformed",
      );
      refusedWith(await act(w, addIdentifier, { ...base, entity: "ENT-2026-0404" }), "entity_unknown");
      refusedWith(await act(w, addIdentifier, { ...base, space: "galaxy" }), "space_unknown");
      refusedWith(
        await act(w, addIdentifier, { ...base, space: "parcel" }),
        "space_unknown",
        undefined,
        "a space with no form",
      );
      refusedWith(await act(w, addIdentifier, { ...base, value: "23 10 X" }), "identifier_unrecognized");
      refusedWith(await act(w, addIdentifier, { ...base, space: "body", value: "B1" }), "identifier_unrecognized");
      assert.deepEqual(value(await act(w, readEntity, { entity: e })).identifiers, []);
    },

  // canon:k6ra6a — Identifier schemes are profile data, and a scheme identifier resolves a reference at grade A
  "another entity holding the identifier over a period that meets the one given is refused, naming it; periods apart may share it":
    async (s) => {
      const w = await world(s);
      const first = await entity(w, "person", "First holder");
      const second = await entity(w, "person", "Second holder");
      value(
        await act(w, addIdentifier, {
          entity: first,
          space: "project",
          value: "C12345",
          valid: period("2019-01-01", "2020-12-31"),
          basis: null,
        }),
      );
      refusedWith(
        await act(w, addIdentifier, { entity: second, space: "project", value: "c12345", valid: null, basis: null }),
        "identifier_held",
        [first],
        "a period not stated meets every other",
      );
      refusedWith(
        await act(w, addIdentifier, {
          entity: second,
          space: "project",
          value: "C12345",
          valid: period("2020-12-31", null),
          basis: null,
        }),
        "identifier_held",
        [first],
      );
      value(
        await act(w, addIdentifier, {
          entity: second,
          space: "project",
          value: "C12345",
          valid: period("2021-01-01", null),
          basis: null,
        }),
      );
      refusedWith(
        await act(w, addIdentifier, {
          entity: first,
          space: "project",
          value: "C12345",
          valid: period("2022-01-01", null),
          basis: whole("DOC-2026-0001"),
        }),
        "identifier_held",
        [second],
        "given again to its first holder, from another document",
      );
    },

  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  "an identifier's basis must name a document the caller may see, and is read only by a call that may see it": async (
    s,
  ) => {
    const w = await world(s);
    const e = await entity(w, "fund", "Sewer Fund");
    const base = { entity: e, space: "fund", value: "2310", valid: null, basis: whole("DOC-2026-0002") };
    refusedWith(
      await act(w, addIdentifier, { ...base, basis: whole("DOC-2099-0001") }),
      "document_unknown",
      undefined,
      "a document the record does not hold",
    );
    w.hidden.add("DOC-2026-0002");
    refusedWith(await act(w, addIdentifier, base, w.ctx.bo), "document_unknown", undefined, "an unseen document");
    value(await act(w, addIdentifier, base));
    const seen = { space: "fund", value: "2310", valid: null, basis: whole("DOC-2026-0002") };
    assert.deepEqual(value(await act(w, readEntity, { entity: e })).identifiers, [seen]);
    assert.deepEqual(value(await act(w, readEntity, { entity: e }, w.ctx.bo)).identifiers, [{ ...seen, basis: null }]);
    assert.deepEqual(value(entityOf(w.entities, w.ctx.bo, e)).identifiers, [{ ...seen, basis: null }]);
    assert.deepEqual(value(entityOf(w.entities, w.ctx.ann, e)).identifiers, [seen]);
  },

  "a withdrawn identifier is kept out of the entity and of every read by value; withdrawing refuses in order": async (
    s,
  ) => {
    const w = await world(s);
    const e = await entity(w, "fund", "Sewer Fund");
    value(await act(w, addIdentifier, { entity: e, space: "fund", value: "2310", valid: null, basis: null }));
    const base = { entity: e, space: "fund", value: "2310", reason: "a typo" };
    refusedWith(await act(w, withdrawIdentifier, { entity: e, space: "fund", value: "2310" }), "arguments_malformed");
    refusedWith(await act(w, withdrawIdentifier, { ...base, entity: "ENT-2026-0404" }), "entity_unknown");
    refusedWith(await act(w, withdrawIdentifier, { ...base, space: "galaxy" }), "space_unknown");
    refusedWith(await act(w, withdrawIdentifier, { ...base, value: "9999" }), "identifier_absent");
    refusedWith(await act(w, withdrawIdentifier, { ...base, reason: " " }), "text_malformed");
    assert.deepEqual(value(await act(w, withdrawIdentifier, base)).written, { entity: e });
    assert.deepEqual(value(await act(w, readEntity, { entity: e })).identifiers, []);
    assert.deepEqual(value(await act(w, entityByIdentifier, { space: "fund", value: "2310", at: "2026-06-01" })), {
      found: "none",
      removed: [],
    });
    refusedWith(await act(w, withdrawIdentifier, base), "identifier_absent");
  },

  "the scheduler's class reads who holds an identifier, for analysis' background writes of a table's rows": async (
    s,
  ) => {
    const w = await world(s);
    const e = await entity(w, "fund", "Sewer Fund");
    value(await act(w, addIdentifier, { entity: e, space: "fund", value: "2310", valid: null, basis: null }));
    assert.deepEqual(
      value(await act(w, entityByIdentifier, { space: "fund", value: "2310", at: "2026-06-01" }, w.ctx.scheduler)),
      { found: "entity", entity: e, removed: [] },
    );
  },

  // canon:wwwc20 — A "no" always says which kind it is
  "an identifier read on a date answers the entity holding it, none, or undetermined where a period cannot settle the date":
    async (s) => {
      const w = await world(s);
      const old = await entity(w, "person", "Old holder");
      const now = await entity(w, "person", "New holder");
      const open = await entity(w, "fund", "Open fund");
      value(
        await act(w, addIdentifier, {
          entity: old,
          space: "project",
          value: "C11111",
          valid: period("2019-01-01", "2020-12-31"),
          basis: null,
        }),
      );
      value(
        await act(w, addIdentifier, {
          entity: now,
          space: "project",
          value: "C11111",
          valid: period("2021-01-01", "2030-12-31"),
          basis: null,
        }),
      );
      value(await act(w, addIdentifier, { entity: open, space: "fund", value: "4000", valid: null, basis: null }));
      const read = async (space: string, v: string, at: string) =>
        value(await act(w, entityByIdentifier, { space, value: v, at }));
      assert.deepEqual(await read("project", "C11111", "2020-06-01"), { found: "entity", entity: old, removed: [] });
      assert.deepEqual(await read("project", "c 11111", "2022-06-01T12:00:00Z"), {
        found: "entity",
        entity: now,
        removed: [],
      });
      assert.deepEqual(await read("project", "C11111", "2018-06-01"), { found: "none", removed: [] });
      assert.deepEqual(await read("project", "C99999", "2022-06-01"), { found: "none", removed: [] });
      assert.deepEqual(await read("project", "not one", "2022-06-01"), { found: "none", removed: [] });
      assert.deepEqual(
        await read("fund", "4000", "1990-01-01"),
        { found: "entity", entity: open, removed: [] },
        "a period not stated holds",
      );
      const undated = await entity(w, "person", "Undated");
      value(
        await act(w, addIdentifier, {
          entity: undated,
          space: "vendor",
          value: "V-1",
          valid: period(null, null),
          basis: null,
        }),
      );
      assert.deepEqual(await read("vendor", "V-1", "2022-06-01"), { found: "undetermined", removed: [] });
      refusedWith(
        await act(w, entityByIdentifier, { space: "project", value: "C11111", at: "June 2022" }),
        "arguments_malformed",
      );
      refusedWith(await act(w, entityByIdentifier, { space: "project", value: "C11111" }), "arguments_malformed");
      refusedWith(
        await act(w, entityByIdentifier, { space: "galaxy", value: "C11111", at: "2022-06-01" }),
        "space_unknown",
      );
    },

  // canon:w836t9 — Where a city publishes no contract or PO numbers, that space reads "unpublished at source"
  "in a space the profiles mark unpublished, a value no entity holds reads unpublished at source, never none or undetermined":
    async (s) => {
      const w = await world(s);
      assert.deepEqual(value(await act(w, entityByIdentifier, { space: "body", value: "B-7", at: "2022-06-01" })), {
        found: "unpublished_at_source",
        removed: [],
      });
      const marked = {
        ...HARBOR,
        spaces: {
          ...HARBOR.spaces,
          vendor: { ...HARBOR.spaces.vendor, publication: { published: false, basis: "TEST" } },
        },
      };
      w.setJurisdiction(jurisdiction(marked));
      const undated = await entity(w, "person", "Undated");
      value(
        await act(w, addIdentifier, {
          entity: undated,
          space: "vendor",
          value: "V-1",
          valid: period(null, null),
          basis: null,
        }),
      );
      assert.deepEqual(value(await act(w, entityByIdentifier, { space: "vendor", value: "V-9", at: "2022-06-01" })), {
        found: "unpublished_at_source",
        removed: [],
      });
      assert.deepEqual(value(await act(w, entityByIdentifier, { space: "vendor", value: "V-1", at: "2022-06-01" })), {
        found: "unpublished_at_source",
        removed: [],
      });
      const held = await entity(w, "person", "Holder");
      value(await act(w, addIdentifier, { entity: held, space: "vendor", value: "V-2", valid: null, basis: null }));
      assert.deepEqual(value(await act(w, entityByIdentifier, { space: "vendor", value: "V-2", at: "2022-06-01" })), {
        found: "entity",
        entity: held,
        removed: [],
      });
    },

  "with no zone in the profiles, a calendar date cannot settle a dated period, and an instant still can": async (s) => {
    const w = await world(s);
    const { time_zone: _zone, ...zoneless } = HARBOR;
    w.setJurisdiction(jurisdiction(zoneless));
    const e = await entity(w, "person", "Holder");
    value(
      await act(w, addIdentifier, {
        entity: e,
        space: "project",
        value: "C22222",
        valid: { valid: { from: "2020-01-01", to: "2020-12-31", precision: "day", zone: "UTC" } },
        basis: null,
      }),
    );
    assert.deepEqual(value(await act(w, entityByIdentifier, { space: "project", value: "C22222", at: "2020-06-01" })), {
      found: "undetermined",
      removed: [],
    });
    assert.deepEqual(
      value(await act(w, entityByIdentifier, { space: "project", value: "C22222", at: "2020-06-01T00:00:00Z" })),
      { found: "entity", entity: e, removed: [] },
    );
  },
});
