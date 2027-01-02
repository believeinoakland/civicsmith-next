// Who sees a document, whether it can be vouched for, and where it came from, on its own page.
import assert from "node:assert/strict";
import test from "node:test";
import { AT, BROUGHT, drawn, yes } from "./drawing.ts";

const outcome = (ok: boolean) => [{ item: "INFO-1", outcome: ok ? { ok, value: {} } : { ok, code: "cannot_hold" } }];
const CONFIDED = {
  document: "INFO-1",
  limitedTo: ["PROJ-1"],
  receivedBy: "ana",
  at: AT,
  holder: "ana",
  mayOpen: true,
  tells: [],
};
const limited = { ...BROUGHT, limitedTo: ["PROJ-1"] };
const confided = yes({ given: limited, each: [yes({ items: [CONFIDED], next: null, standings: [] })] });

// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
// canon:c9w4tj — A refused item never silently drops out, and nothing in a set half-runs without saying so
test("handing on, or sharing, that was refused leaves its form as it stands, and one that was done closes it", () => {
  const own = [{ project: "PROJ-2", name: "Pier 8", position: "member", sight: "discoverable", active: true }];
  const readings = {
    confided,
    ownProjects: yes(own),
    bearings: yes([]),
    listed: yes({ given: { entries: [], more: false, after: null }, each: [] }),
  };
  for (const [confiding, op] of [
    ["hand", "hand_over_material"],
    ["share", "share_with_projects"],
  ] as const) {
    const after = (ok: boolean) => {
      const { acts, kept } = drawn(limited, { memory: { confiding }, readings });
      const { then } = acts.get(op) ?? assert.fail(op);
      then?.({ written: outcome(ok) });
      return kept;
    };
    assert.deepEqual(after(false), [], op);
    assert.equal((after(true)[0] as { confiding?: unknown }).confiding, null, op);
  }
});

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
test("a document is kept to projects on its own page, among those the member has joined", () => {
  assert.ok(drawn(BROUGHT).keys.includes("screen.document.limit-to"));
  const own = [
    { project: "PROJ-1", name: "Pier 7", position: "member", sight: "discoverable", active: true },
    { project: "PROJ-2", name: "Only invited", position: "invited", sight: "discoverable", active: true },
    { project: "PROJ-3", name: "Closed", position: "owner", sight: "discoverable", active: false },
  ];
  const picking = drawn(BROUGHT, { memory: { confiding: "limit" }, readings: { ownProjects: yes(own) } });
  assert.deepEqual(
    own.map(({ name }) => picking.text.includes(`"${name}"`)),
    [true, false, false],
  );
  const { args } = picking.acts.get("limit_to_projects") ?? assert.fail("not offered");
  const given = (ticked: readonly string[]) => ({ ticked: () => ticked, reason: "In confidence." });
  assert.deepEqual(args(given([])), { missing: "screen.document.share-none" });
  assert.deepEqual(args(given(["PROJ-1"])), {
    documents: ["INFO-1"],
    projects: ["PROJ-1"],
    reason: "In confidence.",
  });
  const none = drawn(BROUGHT, { memory: { confiding: "limit" }, readings: { ownProjects: yes([]) } });
  assert.ok(none.keys.includes("screen.document.limit-none") && !none.acts.has("limit_to_projects"));
  // Once it is limited, its holder is offered what they may do, and not to pick the first projects again.
  const after = drawn(limited, { memory: { confiding: "limit" }, readings: { confided } });
  assert.ok(after.acts.has("open_to_team"));
});
test("what came from a public address is said never to be kept to a project, wherever it was opened from", () => {
  const fetched = { ...BROUGHT, address: "https://town.example/a.pdf", grade: { ...BROUGHT.grade, rests: "fetched" } };
  for (const within of [null, "PROJ-1"]) {
    const { keys, acts } = drawn(fetched, { within });
    assert.ok(keys.includes("screen.document.limit-public") && !acts.has("limit_to_projects"));
  }
  const own = [{ project: "PROJ-1", name: "Pier 7", position: "joined", sight: "discoverable", active: true }];
  const readings = { ownProjects: yes(own) };
  assert.ok(drawn(BROUGHT, { within: "PROJ-1", readings }).acts.has("limit_to_projects"));
});

// canon:1h6m8e — Release a captured document: vouch for it
test("only a copy graded B is offered to be vouched for, and of a lower one it is said why not", () => {
  const review = yes({ cautions: [], seen: "s" });
  const offered = (letter: string) => {
    const { keys, acts } = drawn({ ...BROUGHT, grade: { ...BROUGHT.grade, letter } }, { readings: { review } });
    return [
      acts.has("release_documents"),
      ...["collected-says", "vouch-not"].map((key) => keys.includes(`screen.document.${key}`)),
    ];
  };
  assert.deepEqual(
    [offered("B"), offered("C")],
    [
      [true, true, false],
      [false, false, true],
    ],
  );
});

// canon:20yswe — Declare where a document came from and whether its route can be shown
test("where it came from is chosen among the systems its places name, or it is said that they name none", () => {
  const origins = (...systems: readonly object[]) => ({
    readings: { origins: yes({ origin: null, declared: [], systems }) },
  });
  const some = drawn(BROUGHT, origins({ system: "town.records", name: "Records portal" }));
  assert.ok(some.text.includes('"Records portal"'));
  const { args } = some.acts.get("declare_origin") ?? assert.fail("not offered");
  assert.deepEqual(args({ chosen: () => null, reason: "It says so." }), { missing: "screen.document.origin-needed" });
  assert.deepEqual(args({ chosen: () => "town.records", reason: "It says so." }), {
    document: "INFO-1",
    system: "town.records",
    reason: "It says so.",
  });
  const none = drawn(BROUGHT, origins());
  assert.ok(none.keys.includes("screen.document.origin-none") && !none.acts.has("declare_origin"));
});

// canon:7bffs7 — Co-attestation's words state the question it answers: when these exact bytes existed
test("a timestamp that could not be had is said beside its own act, and never of the web archive", () => {
  const attested = {
    kind: "timestamp",
    outcome: "failed",
    service: "a service",
    why: "refused",
    asked: "member",
    at: AT,
  };
  const { keys } = drawn(
    { ...BROUGHT, address: "https://town.example/a.pdf" },
    { memory: { attested: attested as never } },
  );
  assert.ok(!keys.includes("screen.document.archive-failed"));
  const at = (key: string) => keys.indexOf(`screen.document.${key}`);
  assert.ok(at("timestamp-says") < at("timestamp-failed") && at("timestamp-failed") < at("archive-says"));
});

// canon:a91wgz — Document
test("a connection in time says which of the two came first, from this document's own side", () => {
  const connection = (from: string, to: string) => ({
    id: "REL-1",
    kind: "asserted_temporal",
    from,
    to,
    through: null,
    basis: "Its number is later.",
    at: AT,
    assertedBy: { by: "member", member: "bo" },
    inferred: false,
    judgment: null,
    references: { from: null, to: null },
    ends: null,
    cites: [],
    grade: { scale: "connection", letter: "D" },
  });
  const says = (from: string, to: string) => {
    const given = { member: [connection(from, to)], source: [], containment: [] };
    const { keys } = drawn(BROUGHT, { readings: { asserted: yes({ given, each: [] }) } });
    // The field that asks how two are connected has both words, so what the row adds is told by their count.
    return ["connect-before", "connect-after"].map(
      (key) => keys.filter((one) => one === `screen.document.${key}`).length,
    );
  };
  assert.deepEqual(
    [says("INFO-1", "INFO-2"), says("INFO-2", "INFO-1")],
    [
      [2, 1],
      [1, 2],
    ],
  );
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("that names couldn't be looked for is told apart from none matched, from waiting, and from nobody having asked", () => {
  /** The first is how all of it stands, `null` where only parts were looked through; each other, how a page does. */
  const says = (whole: object | null = null, ...pages: readonly object[]) => {
    const part = (place: object, state: object) => ({ part: place, kinds: [{ kind: "names", state }], for: [] });
    const items = [
      ...(whole === null ? [] : [part({ kind: "document", ref: "the document" }, whole)]),
      ...pages.map((state, page) => part({ kind: "pdf-page", ref: `page ${page + 1}`, page }, state)),
    ];
    const { keys } = drawn(BROUGHT, {
      readings: {
        names: yes({ given: [], each: [] }),
        interpreted: yes({ items, next: null }),
      },
    });
    return ["none", "none-in-parts", "waiting", "unasked", "not-looked", "in-part"].filter((one) =>
      keys.includes(`screen.document.names-${one}`),
    );
  };
  const unread = { stands: "not_done", why: "no_reader" };
  const done = { stands: "done", found: 0, resolved: 0 };
  const waiting = { stands: "waiting" };
  assert.deepEqual(
    [says(), says(unread), says(done), says(waiting)],
    [["unasked"], ["not-looked"], ["none"], ["waiting"]],
  );
  // What was only cited or opened is looked through by itself, which says nothing of the rest.
  assert.deepEqual(
    [says(null, done), says(unread, done), says(unread, waiting), says(done, unread)],
    [["none-in-parts"], ["none-in-parts", "in-part"], ["waiting", "in-part"], ["none"]],
  );
});
// canon:3f1ekm — Every journey and screen is designed both ways, with and without the assistant
test("a member says whom a passage names by the name as it stands there, where no program found one", () => {
  const passage = {
    key: "p1",
    place: { kind: "pdf-page", ref: "page 1", page: 0 },
    text: "between the City and Tobias\nFenn",
    own: "between the City and Tobias\nFenn",
  };
  const finds = { for: "named", words: "fenn", chosen: { id: "ENT-1", name: "Tobias Fenn" } };
  const readings = {
    names: yes({ given: [], each: [] }),
    subjects: yes({
      items: [
        {
          ...{ id: "ENT-1", kind: "person", label: "Tobias Fenn", aliases: [], identifiers: [] },
          ...{ registered: AT, removed: [] },
        },
      ],
      next: null,
    }),
  };
  const { acts } = drawn(BROUGHT, { memory: { passage, finds }, readings });
  const { args } = acts.get("testify_resolution") ?? assert.fail("not offered");
  const given = (name: string) => ({
    typed: (field: string) => (field.startsWith("named-as") ? name : "I have met them."),
  });
  for (const other of ["Tobias Fen, junior", "tobias fenn"])
    assert.deepEqual(args(given(other)), { missing: "screen.document.names-not-there" });
  assert.deepEqual(args(given("Tobias Fenn")), {
    document: "INFO-1",
    reference: {
      passage: { document: "INFO-1", extent: passage.place },
      text: "Tobias Fenn",
      key: null,
      name: "Tobias Fenn",
    },
    entity: "ENT-1",
    basis: "I have met them.",
  });
  assert.ok(!drawn(BROUGHT, { readings }).acts.has("testify_resolution"));
});
