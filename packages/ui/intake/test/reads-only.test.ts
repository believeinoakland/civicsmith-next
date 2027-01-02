// That what is added can be kept to the project it is added from only by who has joined it. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { add } from "../src/add.ts";
import { drawn, yes } from "./drawing.ts";

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
test("who hasn't joined the project is told that they can't keep this to it, and isn't offered to", () => {
  const told = (position: string, memory: object) => {
    const project = yes({
      ...{ project: "PROJ-1", name: "Pier 7", position, administrator: true, sight: "discoverable", active: true },
    });
    const { keys } = drawn(add, { subject: "PROJ-1", administrator: true, memory, readings: { project } });
    return [keys.includes("screen.add.who-sees"), keys.includes("screen.add.keep-not-in")];
  };
  for (const memory of [{ way: "saw" }, { way: "file", cameBy: "handed" }]) {
    assert.deepEqual(
      [told("joined", memory), told("owner", memory)],
      [
        [true, false],
        [true, false],
      ],
    );
    assert.deepEqual(
      [told("uninvited", memory), told("invited", memory)],
      [
        [false, true],
        [false, true],
      ],
    );
  }
});
