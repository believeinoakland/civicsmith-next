// That a document is offered to be kept to the project it was opened from only to who has joined it. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { BROUGHT, drawn, yes } from "./drawing.ts";

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
test("who hasn't joined the project it was opened from picks among those they have joined", () => {
  const offered = (own: readonly (readonly [project: string, position: string])[]) => {
    const ownProjects = yes(
      own.map(([project, position]) => ({
        ...{ project, name: "Pier 7", position, administrator: true, sight: "discoverable", active: true },
      })),
    );
    const { acts, keys } = drawn(BROUGHT, { within: "PROJ-1", readings: { ownProjects } });
    return [acts.has("limit_to_projects"), keys.includes("screen.document.limit-to")];
  };
  assert.deepEqual(offered([["PROJ-1", "owner"]]), [true, false]);
  assert.deepEqual(offered([["PROJ-2", "joined"]]), [false, true]);
  assert.deepEqual(offered([["PROJ-1", "invited"]]), [false, true]);
});
