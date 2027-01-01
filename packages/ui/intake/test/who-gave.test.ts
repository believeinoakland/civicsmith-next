// Who gave a member the file they add: asked of one that was handed over, sent or downloaded, with nothing chosen before, and sent with
// the file. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { add } from "../src/add.ts";
import { drawn, type Options } from "./drawing.ts";

/** An act that sends others before it. */
type Filing = Options & {
  readonly first: (args: null, given: object, send: (op: unknown, args: object) => Promise<object>) => Promise<unknown>;
};
/** What the program is told of how the file came, as the member has filled the form in, or what is missing. */
async function told(memory: object, typed: Readonly<Record<string, string>>): Promise<unknown> {
  const { acts } = drawn(add, { memory: { way: "file", ...memory } });
  const filing = acts.get("finish_upload") as Filing;
  const sent: object[] = [];
  const given = {
    typed: (name: string) => typed[name] ?? "",
    chosen: (name: string) => (name === "letter-0" ? "B" : null),
    file: () => new File(["No vote was taken."], "certificate.txt"),
  };
  const came = await filing.first(null, given, async (_, args) => {
    sent.push(args);
    return { written: { upload: "upload-1", partsHeld: 0 } };
  });
  const [begun] = sent as readonly { readonly arrival?: object }[];
  return begun?.arrival ?? came;
}

// canon:170x29 — An upload requires the member's statement of where the file came from
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
test("a member says whether an office, a person or nobody gave them a file, and that goes with it", async () => {
  const typed = { "from-0": "Jane, a friend", "office-0": "the Town Clerk's office", "custody-0": "only me" };
  const where = { custody: "only me" };
  assert.deepEqual(await told({ cameBy: "handed" }, typed), { missing: "screen.add.gave-needed" });
  const by = (gaveBy: string, cameBy = "handed") => told({ cameBy, gaveBy }, typed);
  assert.deepEqual(await by("office"), { came: "given", from: "the Town Clerk's office", where, gave: "office" });
  assert.deepEqual(await by("person"), { came: "given", from: "Jane, a friend", where, gave: "person" });
  assert.deepEqual(await by("no_one", "sent"), { came: "given", from: "Jane, a friend", where: null, gave: "no_one" });
  assert.deepEqual(await told({ cameBy: "handed", gaveBy: "office" }, { ...typed, "office-0": " " }), {
    missing: "screen.add.office-needed",
  });
  const address = "https://port.example.org/minutes";
  // A link that somebody sent is downloaded too.
  const at = { ...typed, "at-0": address };
  assert.deepEqual(await told({ cameBy: "downloaded" }, at), { missing: "screen.add.gave-needed" });
  for (const gave of ["person", "no_one"])
    assert.deepEqual(await told({ cameBy: "downloaded", gaveBy: gave }, at), {
      ...{ came: "given", from: "Jane, a friend", where: { address }, gave },
    });
});
