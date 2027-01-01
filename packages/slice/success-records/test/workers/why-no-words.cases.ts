// Why a case gives no words of a rule, as its owners are told: the rule's own document that can't go, with why, before
// anything is said of words that may not be published.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { caseOf, rulesOf } from "./given.ts";
import { breach } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a rule whose own document can't go is told by that document, one whose text is sold by its words, and neither to who may not see it":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const given = caseOf(w, its.found);
      const [rule] = rulesOf(w, its.id);
      const [law] = its.shown.documents;
      assert.ok(rule !== undefined && law !== undefined);
      const told = async (who: "ann" | "bo" = "ann") => (await given.read(who))?.unstated;

      given.kept.add(law);
      const cannotGo = [{ document: law, why: "limited_to_projects" }];
      const why = { is: "not_publishable", cannotGo, unread: [], held: [] };
      assert.deepEqual(await told(), [{ ...rule, none: "held_back", why }]);
      given.hidden.add(law);
      assert.deepEqual(await told("bo"), [{ ...rule, none: "held_back", why: null }]);

      given.hidden.clear();
      given.kept.clear();
      given.sold.add(its.norm);
      assert.deepEqual(await told(), [{ ...rule, none: "held_back", why: { is: "words_not_given" } }]);
    },
});
