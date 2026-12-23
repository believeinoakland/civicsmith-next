// The first walks over the whole program, as it is deployed: they prove that its parts are wired, and nothing of what
// each part does, which its own package's tests prove.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ownCivicsmith, PATHS } from "@civicsmith/app-plane";
import { CLAIM, type Copy, copyOf, until } from "./copy.ts";
import { folder, run } from "./folder.ts";
import { bundledProgram } from "./program.ts";
import { founded, given, letIn, PASSWORD, signedIn } from "./walks.ts";

const WORDS = "The lease of pier 7 was approved without a vote.";
const MINUTES = `The board met at the pier.\n\n${WORDS}\n`;

/** A question asked by a member, on one passage of a document, and concluded. */
async function concluded(ann: Awaited<ReturnType<typeof letIn>>, document: string, place: object): Promise<string> {
  const { question } = await ann.does<{ question: string }>("open_question", {
    question: "Was the lease of pier 7 put to a vote?",
    project: null,
    about: [],
    requirement: null,
    acknowledged: [],
    drafted: null,
  });
  const { leg } = await ann.does<{ leg: { leg: string } }>("cite_leg", {
    question,
    rests: { document, place },
    role: "supports",
    stated: { capture: null, connection: null },
    hunch: false,
    note: null,
    drafted: null,
    limited: false,
  });
  const { seen } = await ann.does<{ seen: string }>("read_question", { question });
  const written = await ann.does<{ seen: string }>("write_version", {
    question,
    seen,
    derivedFrom: null,
    name: "first",
    description: "What the minutes say.",
    claim: WORDS,
    legs: [leg.leg],
    grounds: [],
    regroupedWhy: null,
    drafted: null,
  });
  await ann.does("conclude_question", {
    question,
    seen: written.seen,
    version: "first",
    falsifier: { stated: "Minutes of a vote on the lease." },
    drafted: null,
  });
  return question;
}

const search = (words: string) => ({
  ask: { query: `"${words}"`, within: { in: "whole", from: null }, only: null, lanes: null, on: null, join: null },
  after: null,
  limit: 20,
});
type Found = {
  readonly lanes: readonly { readonly lane: string; readonly hits: readonly { document?: string; place?: object }[] }[];
};

const stateOf = async (person: Awaited<ReturnType<typeof letIn>>, question: string) => {
  const shown = await person.does<{ state: string; conclusion: { claim?: string } | null }>("read_question", {
    question,
  });
  return shown.state;
};

test("a team's first days, over the whole program", async (t) => {
  const script = await bundledProgram();
  const copies: Copy[] = [];
  t.after(() => Promise.all(copies.map((copy) => copy.stop())));
  const old = await copyOf(script, "harbor-old", { CLAIM });
  copies.push(old);

  // canon:mxzd2f — Claim it with the one-time password, choosing your handle and your own password
  const fay = await founded(old);

  await t.test("a founder who claimed the copy administers it, and the claim is spent", async () => {
    const facts = await fay.does<{ member: string; administrator: boolean }>("own_facts");
    assert.equal(facts.member, "fay");
    const again = { oneTime: CLAIM, handle: "mal", password: PASSWORD };
    assert.equal(await old.someone().refused("claim", again), "claim_unusable");
  });

  const ann = await letIn(old, fay, "ann");

  await t.test("a member let in works in a session of their own, which signing out ends", async () => {
    const elsewhere = await signedIn(old, "ann");
    assert.equal((await elsewhere.does<{ member: string }>("own_facts")).member, "ann");
    assert.equal(await elsewhere.refused("roster"), "not_an_administrator");
    await elsewhere.does("sign_out");
    assert.equal(await elsewhere.refused("own_facts"), "class_refused");
    assert.equal((await ann.does<{ member: string }>("own_facts")).member, "ann", "her other session goes on");
  });

  const document = await given(ann, MINUTES);

  await t.test("a file given is scanned, read, and found by its words, by every member", async () => {
    const { lanes } = await fay.does<Found>("search", search("approved without a vote"));
    const hits = lanes.find(({ lane }) => lane === "passages")?.hits ?? [];
    assert.deepEqual(
      hits.map((hit) => [hit.document, hit.place]),
      [[document, { kind: "doc-para", ref: "¶2", para: 1 }]],
    );
  });

  await t.test("a member who takes the original is given its bytes, to save and never to show", async () => {
    const asked = { document, file: null, confirmed: ["own_device", "macros_off"] } as const;
    const original = await ann.file("original", asked);
    assert.match(original.headers.get("content-disposition") ?? "", /^attachment; filename\*=UTF-8''minutes\.txt$/u);
    assert.equal(await original.text(), MINUTES);
    const refused = await old.someone().file("original", asked);
    assert.equal(((await refused.json()) as { ok: boolean }).ok, false);
  });

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  await t.test(
    "a document is not limited afterward while some packages can't say what of theirs rests on it",
    async () => {
      const { project } = await ann.does<{ project: string }>("create_project", { name: "Pier 7", sight: null });
      const asked = { documents: [document], projects: [project], reason: "It was given in confidence." };
      assert.equal(await ann.refused("limit_to_projects", asked), "rests_elsewhere");
    },
  );

  const question = await concluded(ann, document, { kind: "doc-para", ref: "¶2", para: 1 });

  await t.test(
    "a question asked, resting on what was found, is concluded, and another member reads it so",
    async () => {
      assert.equal(await stateOf(fay, question), "concluded");
    },
  );

  await t.test("what waits for a member is put before them, every producer answering", async () => {
    const said = await fay.post(PATHS.items, { limit: 20 });
    assert.ok(said.ok);
    const { producers } = said.value as unknown as {
      producers: readonly { answered: boolean; producer: { name: string } }[];
    };
    assert.ok(producers.length > 10);
    assert.deepEqual(
      producers.filter(({ answered }) => !answered).map(({ producer }) => producer.name),
      [],
    );
  });

  await t.test("the public reads the team's page, and the watchdog finds the alarm alive", async () => {
    const page = await old.at("/?as=data");
    assert.equal(page.status, 200);
    assert.equal(((await page.json()) as { at: string }).at, "team");
    assert.equal(await old.tick(), "ok");
  });

  // canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
  // canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
  await t.test(
    "a copy is taken and put back into a new Civicsmith, where the founder gets in and work goes on",
    async () => {
      const [over, own] = [folder(), ownCivicsmith()];
      const taken = await run(
        ["take", "copy", "--from", "https://team.example.org", "--reason", "The team is moving."],
        old.holder(),
        over,
        own,
      );
      assert.equal(taken.status, 0, taken.lines.join("\n"));

      const back = await copyOf(script, "harbor-new");
      copies.push(back);
      const holder = back.holder();
      // While its rows are written every other caller is told so, the public among them.
      const meanwhile: string[] = [];
      holder.before = async (op) => {
        if (op !== "complete_restoration" || meanwhile.length > 0) return;
        const page = (await (await back.at("/?as=data")).json()) as { code?: string };
        meanwhile.push(await back.someone().refused("own_facts"), page.code ?? "answered", await back.tick());
      };
      const put = ["put-back", "copy", "--to", "https://team.example.org", "--reason", "The team has moved."];
      const written = await run(put, holder, over, own);
      assert.equal(written.status, 0, written.lines.join("\n"));
      assert.deepEqual(meanwhile, ["being_put_back", "being_put_back", "ok"]);

      const letFayIn = ["let-in", "fay", "--to", "https://team.example.org", "--reason", "She founded the team."];
      const entered = await run(letFayIn, holder, over, own);
      const link = entered.lines.find((line) => line.startsWith("program.let_in"))?.split("|")[1];
      assert.ok(link, entered.lines.join("\n"));
      const password = "another long password nobody published 5528";
      await back.someone().does("reset_password", { link, password });
      const again = await signedIn(back, "fay", password);
      assert.equal(await stateOf(again, question), "concluded");

      // The new copy scans and reads by itself, which shows its alarm armed though nothing started it again.
      await until("the minutes read again", async () => {
        const { lanes } = await again.does<Found>("search", search("approved without a vote"));
        const hits = lanes.find(({ lane }) => lane === "passages")?.hits ?? [];
        return hits.length === 1 ? hits : null;
      });
    },
  );
});
