// The registry: entities with their kinds, labels and aliases, and the acts that give and withdraw an alias.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { addAlias, createEntity, ENTITY_KINDS, entitiesByAlias, readEntity, withdrawAlias } from "../../contract.ts";
import { act, entity, refusedWith, value, world } from "./support.ts";

export const Cases = casesObject({
  // canon:dnkf6v — Every kind the registry carries is a legal subject
  "the kinds are the closed eleven, proceeding among them, and each registers": async (s) => {
    const w = await world(s);
    assert.deepEqual(ENTITY_KINDS, [
      "source",
      "institution",
      "office",
      "movement",
      "person",
      "body",
      "ordinance",
      "parcel",
      "contract",
      "fund",
      "proceeding",
    ]);
    for (const kind of ENTITY_KINDS) {
      const made = await entity(w, kind, `A ${kind}`);
      assert.equal(value(await act(w, readEntity, { entity: made })).kind, kind);
    }
  },

  // canon:dsh6w2 — An entity has an identity, references that resolve to it, and a grade on each resolution
  "an entity is registered with an ENT id, its label first among its aliases, one per fold, as the caller's act":
    async (s) => {
      const w = await world(s);
      const answer = value(
        await act(w, createEntity, {
          kind: "fund",
          label: " Sewer Service Fund ",
          aliases: ["sewer service fund", "Fund 2310"],
        }),
      );
      assert.match(answer.written.entity, /^ENT-2026-\d{4,}$/);
      assert.deepEqual([answer.by, answer.at], ["ann", "2026-12-21T09:30:00.250Z"]);
      assert.deepEqual(value(await act(w, readEntity, { entity: answer.written.entity })), {
        id: answer.written.entity,
        kind: "fund",
        label: "Sewer Service Fund",
        aliases: ["Sewer Service Fund", "Fund 2310"],
        identifiers: [],
        registered: "2026-12-21T09:30:00.250Z",
      });
      const second = await entity(w, "fund", "Parks Fund");
      assert.notEqual(second, answer.written.entity, "every entity has its own id");
    },

  "creating refuses arguments not of their type, a kind outside the list, then a blank or overlong label or alias, writing nothing":
    async (s) => {
      const w = await world(s);
      refusedWith(await act(w, createEntity, { kind: "fund", label: "x" }), "arguments_malformed");
      refusedWith(await act(w, createEntity, { kind: "fund", label: 3, aliases: [] }), "arguments_malformed");
      refusedWith(
        await act(w, createEntity, { kind: "fund", label: "x", aliases: [], extra: 1 }),
        "arguments_malformed",
      );
      refusedWith(
        await act(w, createEntity, {
          kind: "fund",
          label: "x",
          aliases: Array.from({ length: 101 }, (_, i) => `a${i}`),
        }),
        "arguments_malformed",
      );
      refusedWith(await act(w, createEntity, { kind: "theme", label: "Housing", aliases: [] }), "kind_unknown");
      refusedWith(await act(w, createEntity, { kind: "Fund", label: "Housing", aliases: [] }), "kind_unknown");
      refusedWith(
        await act(w, createEntity, { kind: "theme", label: " ", aliases: [] }),
        "kind_unknown",
        undefined,
        "kind first",
      );
      refusedWith(await act(w, createEntity, { kind: "fund", label: "  ", aliases: [] }), "text_malformed");
      refusedWith(await act(w, createEntity, { kind: "fund", label: "--", aliases: [] }), "text_malformed");
      refusedWith(await act(w, createEntity, { kind: "fund", label: "x".repeat(201), aliases: [] }), "text_malformed");
      refusedWith(await act(w, createEntity, { kind: "fund", label: "ok", aliases: ["fine", " "] }), "text_malformed");
      assert.deepEqual(value(await act(w, entitiesByAlias, { alias: "ok" })), [], "nothing was written");
    },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address a member leaves visible in a document
  "a person's name or alias with a telephone number or a street address in it is refused; an organization's is not":
    async (s) => {
      const w = await world(s);
      const make = (kind: string, label: string, aliases: readonly string[] = []) =>
        act(w, createEntity, { kind, label, aliases });
      refusedWith(await make("person", "Pat Lee, 12 Quay Street"), "street_address_in_text");
      refusedWith(await make("person", "Pat Lee", ["Pat 510-555-0100"]), "phone_in_text");
      assert.deepEqual(value(await act(w, entitiesByAlias, { alias: "Pat Lee" })), [], "nothing was written");
      const pat = await entity(w, "person", "Pat Lee");
      const held = await entity(w, "institution", "Quay House, 12 Quay Street");
      refusedWith(await act(w, addAlias, { entity: pat, alias: "Pat of 12 Quay Street" }), "street_address_in_text");
      refusedWith(await act(w, addAlias, { entity: pat, alias: "Pat (510) 555-0100" }), "phone_in_text");
      value(await act(w, addAlias, { entity: held, alias: "Quay House (510) 555-0100" }));
    },

  "the assistant may read the registry but never write it": async (s) => {
    const w = await world(s);
    refusedWith(
      await act(w, createEntity, { kind: "fund", label: "Parks", aliases: [] }, w.ctx.assistant),
      "assistant_fenced",
    );
    const made = await entity(w, "fund", "Parks");
    assert.equal(value(await act(w, readEntity, { entity: made }, w.ctx.assistant)).label, "Parks");
  },

  // canon:phsvyt — Alias
  // canon:me5rsg — Registry entries carry aliases and authored, justified relations
  "an alias is added and found folded by case, spacing and punctuation; one name may be held by several entities":
    async (s) => {
      const w = await world(s);
      const one = await entity(w, "ordinance", "Ord One");
      const two = await entity(w, "fund", "Other");
      assert.deepEqual(value(await act(w, addAlias, { entity: one, alias: " 26-2 " })).written, {
        entity: one,
        alias: "26-2",
      });
      value(await act(w, addAlias, { entity: two, alias: "26 2" }));
      const found = value(await act(w, entitiesByAlias, { alias: "26.2" }));
      assert.deepEqual(
        found.map((e) => e.id),
        [one, two].sort(),
        "every entity holding the fold, in id order, the ambiguity kept",
      );
      assert.deepEqual(
        value(await act(w, entitiesByAlias, { alias: "  " })),
        [],
        "a name that folds to nothing finds none",
      );
      assert.deepEqual(
        value(await act(w, entitiesByAlias, { alias: "ORD one" })).map((e) => e.id),
        [one],
        "the label is an alias",
      );
    },

  "adding an alias refuses an unknown entity, then a blank alias, then one the entity already holds folded": async (
    s,
  ) => {
    const w = await world(s);
    const one = await entity(w, "office", "City Clerk");
    refusedWith(await act(w, addAlias, { entity: one }), "arguments_malformed");
    refusedWith(await act(w, addAlias, { entity: "ENT-2026-9999", alias: "Clerk" }), "entity_unknown");
    refusedWith(await act(w, addAlias, { entity: "not an id", alias: " " }), "entity_unknown");
    refusedWith(await act(w, addAlias, { entity: one, alias: " " }), "text_malformed");
    refusedWith(await act(w, addAlias, { entity: one, alias: "city  CLERK!" }), "alias_held");
  },

  // canon:me5rsg — Registry entries carry aliases and authored, justified relations
  "a withdrawn alias stops matching and leaves the entity's other names; it may be given again; the label stays the label":
    async (s) => {
      const w = await world(s);
      const one = await entity(w, "office", "City Clerk", ["Clerk"]);
      refusedWith(await act(w, withdrawAlias, { entity: one, alias: "Clerk", reason: " " }), "text_malformed");
      refusedWith(await act(w, withdrawAlias, { entity: one, alias: "Recorder", reason: "wrong" }), "alias_absent");
      refusedWith(
        await act(w, withdrawAlias, { entity: "ENT-2026-9999", alias: "Clerk", reason: "wrong" }),
        "entity_unknown",
      );
      const gone = value(await act(w, withdrawAlias, { entity: one, alias: "clerk", reason: "too common" }));
      assert.deepEqual(gone.written, { entity: one, alias: "Clerk" });
      assert.deepEqual(value(await act(w, entitiesByAlias, { alias: "Clerk" })), []);
      refusedWith(await act(w, withdrawAlias, { entity: one, alias: "Clerk", reason: "again" }), "alias_absent");
      assert.deepEqual(value(await act(w, readEntity, { entity: one })).aliases, ["City Clerk"]);
      value(await act(w, withdrawAlias, { entity: one, alias: "City Clerk", reason: "renamed" }));
      const read = value(await act(w, readEntity, { entity: one }));
      assert.deepEqual([read.label, read.aliases], ["City Clerk", []]);
      value(await act(w, addAlias, { entity: one, alias: "Clerk" }));
      assert.deepEqual(
        value(await act(w, entitiesByAlias, { alias: "clerk" })).map((e) => e.id),
        [one],
      );
    },

  "reading an entity refuses an id the registry does not hold": async (s) => {
    const w = await world(s);
    refusedWith(await act(w, readEntity, { entity: "ENT-2026-0404" }), "entity_unknown");
    refusedWith(await act(w, readEntity, { entity: "REL-2026-0001" }), "entity_unknown");
    refusedWith(await act(w, readEntity, {}), "arguments_malformed");
  },
});
