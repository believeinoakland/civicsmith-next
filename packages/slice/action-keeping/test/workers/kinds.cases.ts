// What is said of a kind of action.
import assert from "node:assert/strict";
import { combine, get } from "@civicsmith/found-jurisdictions";
import type { EntityId } from "@civicsmith/substrate-entities";
import { seedOffices } from "@civicsmith/substrate-organisations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { entity } from "@civicsmith/world/substrate-entities";
import { kindForOffice, kindNow } from "../../contract.ts";
import { kindNow as kindIn } from "../../src/kinds.ts";
import { heldOf, opened, world } from "./world.ts";

export const Cases = casesObject({
  // canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
  // canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
  "a kind is what the profile says of it, its stages in the words an entry has": async (state, env) => {
    const w = world(state, env, { jurisdiction: "test-port-ellery" });
    const held = heldOf(w);
    const asks = kindNow(held, "records_request");
    assert.deepEqual(asks?.stages, ["request", "denial", "reconsideration", "reconsideration_decision"]);
    assert.deepEqual(
      [asks?.tier, asks?.own, asks?.evidenceSeeking, asks?.guide],
      ["file_with_caution", "records_request", true, "missing"],
    );
    assert.equal(kindNow(held, "commitment_claim")?.tier, "not_without_counsel");
    assert.equal(kindNow(held, "recognition_letter")?.recognition, true);
    assert.equal(asks?.label, "request under the records act");
    const { laws = [] } =
      kindForOffice(held, await w.as("ann"), "records_request", { office: null, follows: null }) ?? {};
    assert.deepEqual(laws[0]?.bases, [{ profile: "test-port-ellery", basis: "TEST" }]);
  },
  // canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
  "a kind that two profiles call differently has the label of neither": () => {
    // The tests' world reads one place.
    const by = (...ids: string[]) => ({ given: { profiles: () => combine(ids as never) } }) as never;
    const called = (...ids: string[]) => kindIn(by(...ids), "records_request")?.label;
    assert.equal(called("oakland-alameda"), "public records request");
    assert.equal(called("oakland-alameda", "test-port-ellery"), null);
    // One that both give alike is no difference, whatever signs it has.
    const alike = ["oakland-alameda", "test-port-ellery"].map((id) => {
      const place = structuredClone(get(id as never)) as unknown as { action_kinds: { kind: string; label: string }[] };
      for (const one of place.action_kinds) if (one.kind === "records_request") one.label = "request; for records";
      return place;
    });
    const both = { given: { profiles: () => combine(alike as never) } } as never;
    assert.equal(kindIn(both, "records_request")?.label, "request; for records");
  },
  // canon:d8jx0s — The product's own kinds of action are only records request, request for comment and other
  "the product's own kinds stand where the profile has none, undetermined, and no other does": (state, env) => {
    const held = heldOf(world(state, env, { jurisdiction: "test-port-ellery" }));
    const own = kindNow(held, "request_for_comment");
    assert.deepEqual([own?.tier, own?.evidenceSeeking, own?.stages, own?.guide], ["undetermined", true, null, null]);
    assert.equal(kindNow(held, "other")?.evidenceSeeking, false);
    assert.equal(own?.label, null);
    assert.equal(kindNow(held, "grand_jury"), null);
  },
  // canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a records request goes by whose body is asked, and what can't be told to be an office's is said so": async (
    state,
    env,
  ) => {
    const w = world(state, env, { jurisdiction: "oakland-alameda" });
    const held = heldOf(w);
    const federal = kindNow(held, "federal_records_request");
    assert.deepEqual([federal?.own, federal?.evidenceSeeking], ["records_request", true]);
    assert.equal(federal?.stages?.includes("reconsideration_decision"), true);

    // The offices made from the profile's entries, by role and body.
    const { created } = await w.done("ann", seedOffices, {});
    const made = new Map(created.map(({ office, rule }) => [rule.entry.split("/").slice(1).join(", "), office]));
    const told = async (kind: string, name: string | null, follows: string | null = null) => {
      const office = name === null ? null : (made.get(name) ?? ((await entity(w, "office", name)) as EntityId));
      const its = kindForOffice(held, await w.as("ann"), kind, { office, follows });
      return [its?.level, its?.venue, its?.laws.map((law) => [law.name, law.untold])];
    };
    const [state_, city] = ["California Public Records Act", "Oakland Sunshine Ordinance"];
    const portal = { name: "the City's public records request portal (NextRequest)" };
    const both = [
      [state_, null],
      [city, null],
    ];
    const AUDITOR = "City Auditor, Office Of The City Auditor";
    assert.deepEqual(await told("records_request", AUDITOR), ["city", portal, both]);
    const ofState = "State Controller, California State Controller's Office";
    assert.deepEqual(await told("records_request", ofState), ["state", null, [[state_, null]]]);
    // A name may be another place's office's.
    const untold = "office_level_unknown";
    const some = [
      [state_, null],
      [city, untold],
    ];
    for (const name of ["City Council", "Finance Department"])
      assert.deepEqual(await told("records_request", name), [null, { untold, named: null }, some]);
    const [level, venue, laws] = await told("federal_records_request", null);
    assert.deepEqual([level, laws], [null, [["Freedom of Information Act", null]]]);
    assert.equal(venue !== null && typeof venue === "object" && "undetermined" in venue, true);
    assert.deepEqual(await told("federal_records_request", AUDITOR), ["city", null, []]);

    // canon:vrby7r — Reconsideration is a stage on the request; mediation, an ethics complaint and a court petition are new linked actions
    // A petition is judged by the body whose records were asked for, and never by the court.
    const court = { name: "Alameda County Superior Court" };
    const request = await opened(w, made.get("Controller, Finance Department") as EntityId);
    const petition = await told("records_petition", court.name, request);
    assert.deepEqual(petition, ["city", court, [[state_, null]]]);
    const unknown = "request_unknown";
    const named = { ...court, bodies: ["county", "city", "district"] };
    assert.deepEqual(await told("records_petition", court.name), [
      null,
      { untold: unknown, named },
      [[state_, unknown]],
    ]);
  },
});
