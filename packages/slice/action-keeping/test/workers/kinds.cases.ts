// What is said of a kind of action.
import assert from "node:assert/strict";
import type { EntityId } from "@civicsmith/substrate-entities";
import { correctOffice } from "@civicsmith/substrate-organisations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { entity } from "@civicsmith/world/substrate-entities";
import { kindForOffice, kindNow } from "../../contract.ts";
import { heldOf, opened, world } from "./world.ts";

export const Cases = casesObject({
  // canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
  // canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
  "a kind is what the profile says of it, its stages in the words an entry has": (state, env) => {
    const held = heldOf(world(state, env, { jurisdiction: "test-port-ellery" }));
    const asks = kindNow(held, "records_request");
    assert.deepEqual(asks?.stages, ["request", "denial", "reconsideration", "reconsideration_decision"]);
    assert.deepEqual(
      [asks?.tier, asks?.own, asks?.evidenceSeeking, asks?.guide],
      ["file_with_caution", "records_request", true, "missing"],
    );
    assert.equal(kindNow(held, "commitment_claim")?.tier, "not_without_counsel");
    assert.equal(kindNow(held, "recognition_letter")?.recognition, true);
  },
  // canon:d8jx0s — The product's own kinds of action are only records request, request for comment and other
  "the product's own kinds stand where the profile has none, undetermined, and no other does": (state, env) => {
    const held = heldOf(world(state, env, { jurisdiction: "test-port-ellery" }));
    const own = kindNow(held, "request_for_comment");
    assert.deepEqual([own?.tier, own?.evidenceSeeking, own?.stages, own?.guide], ["undetermined", true, null, null]);
    assert.equal(kindNow(held, "other")?.evidenceSeeking, false);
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

    const told = async (kind: string, name: string | null, follows: string | null = null) => {
      const office = name === null ? null : ((await entity(w, "office", name)) as EntityId);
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
    const ofState = "California State Controller's Office";
    assert.deepEqual(await told("records_request", ofState), ["state", null, [[state_, null]]]);
    // A role's title may be another place's.
    const untold = "office_level_unknown";
    const some = [
      [state_, null],
      [city, untold],
    ];
    assert.deepEqual(await told("records_request", "City Council"), [null, { untold, named: null }, some]);
    const [level, venue, laws] = await told("federal_records_request", null);
    assert.deepEqual([level, laws], [null, [["Freedom of Information Act", null]]]);
    assert.equal(venue !== null && typeof venue === "object" && "undetermined" in venue, true);
    assert.deepEqual(await told("federal_records_request", AUDITOR), ["city", null, []]);

    // canon:vrby7r — Reconsideration is a stage on the request; mediation, an ethics complaint and a court petition are new linked actions
    // A petition is judged by the body whose records were asked for, and never by the court.
    const court = { name: "Alameda County Superior Court" };
    const asked = await entity(w, "office", "Controller, Finance Department");
    const request = await opened(w, asked);
    const petition = await told("records_petition", court.name, request);
    assert.deepEqual(petition, ["city", court, [[state_, null]]]);
    const unknown = "request_unknown";
    const named = { ...court, bodies: ["county", "city", "district"] };
    assert.deepEqual(await told("records_petition", court.name), [
      null,
      { untold: unknown, named },
      [[state_, unknown]],
    ]);
    // Corrected, the office asked is the one it really is, and what it was named tells nothing.
    await w.done("ann", correctOffice, { office: asked, to: await entity(w, "office", ofState) });
    assert.deepEqual(await told("records_petition", court.name, request), ["state", null, [[state_, null]]]);
  },
});
