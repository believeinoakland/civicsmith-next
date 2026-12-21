import assert from "node:assert/strict";
import { test } from "node:test";
import {
  normalizeObjectType,
  parseObjectTypeName,
  parseSchemaStamp,
  parseTeamSlug,
  writeSchemaStamp,
} from "../contract.ts";
import { refusedWith, value } from "./support.ts";

test("a type name is lower-case words of letters and digits joined by underscores", () => {
  for (const ok of ["inquiry", "action_plan", "success_record", "a1", "x_2_y"]) {
    assert.equal(value(parseObjectTypeName(ok)), ok);
  }
  for (const bad of ["", "Inquiry", "action-plan", "_a", "a_", "a__b", "a b", "é", "toString ", null, 1]) {
    refusedWith(parseObjectTypeName(bad), "type_name_malformed", String(bad));
  }
});

// canon:a7ncz0 — The id grammar
test("the legacy spellings focus and problem are judged as inquiry, and every other name as itself", () => {
  assert.equal(normalizeObjectType(value(parseObjectTypeName("focus"))), "inquiry");
  assert.equal(normalizeObjectType(value(parseObjectTypeName("problem"))), "inquiry");
  const others = ["inquiry", "information", "project", "action", "action_plan", "constructor", "to_string", "proto"];
  for (const name of [...others, "value_of", "has_own_property"]) {
    assert.equal(normalizeObjectType(value(parseObjectTypeName(name))), name);
  }
});

// canon:8hnf6q — Schema stamp
test("a schema stamp is read as its type and its positive version, and written back the same", () => {
  assert.deepEqual(value(parseSchemaStamp("inquiry@1")), { type: "inquiry", version: 1 });
  assert.deepEqual(value(parseSchemaStamp("success_record@12")), { type: "success_record", version: 12 });
  for (const s of ["inquiry@1", "action_plan@3", "x@9007199254740991"]) {
    assert.equal(writeSchemaStamp(value(parseSchemaStamp(s))), s);
  }
});

// canon:8hnf6q — Schema stamp
test("a stamp that is not a type name, an at sign and a positive integer is stamp_malformed", () => {
  for (const bad of [
    "inquiry",
    "inquiry@",
    "inquiry@0",
    "inquiry@01",
    "inquiry@-1",
    "inquiry@1.0",
    "inquiry@v1",
    "Inquiry@1",
    "@1",
    "inquiry@1@2",
    " inquiry@1",
    "inquiry@9007199254740992",
    "",
    null,
    { type: "inquiry", version: 1 },
  ]) {
    refusedWith(parseSchemaStamp(bad), "stamp_malformed", String(bad));
  }
});

test("a team slug is lower-case words of letters and digits joined by hyphens, of any number", () => {
  for (const ok of ["oakland", "believe-in-oakland", "a1-b2", "x"]) assert.equal(value(parseTeamSlug(ok)), ok);
  for (const bad of ["", "Oakland", "-a", "a-", "a--b", "a_b", "a b", "a.b", undefined, null, 0]) {
    refusedWith(parseTeamSlug(bad), "team_slug_malformed", String(bad));
  }
});
