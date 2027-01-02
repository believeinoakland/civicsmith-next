// What an administrator or the founder is told on the page of a project they haven't joined. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { project } from "../src/project.ts";
import { drawn, MEMBER, yes } from "./drawn.ts";

// canon:cpep47 — Administrators and the founder see every discoverable project in full
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
test("who reads a project by administering alone is told that they don't see what is kept to its members", () => {
  const told = (position: string, me: object) => {
    const sets = { administrator: false, sight: "discoverable", active: true };
    const standing = yes({ project: "PROJ-1", name: "The sewer fund", position, ...sets });
    return drawn(project, { subject: "PROJ-1", readings: { standing }, me }).says("screen.project.only-read");
  };
  const [admin, founder] = [
    { ...MEMBER, administrator: true },
    { ...MEMBER, founder: true },
  ];
  assert.deepEqual([told("uninvited", admin), told("invited", founder)], [true, true]);
  assert.deepEqual([told("joined", admin), told("owner", founder), told("uninvited", MEMBER)], [false, false, false]);
});
