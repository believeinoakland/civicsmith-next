// A member's determination of a captured document's content authority, what still awaits one, and weight.
import assert from "node:assert/strict";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { call, describeOp, dryRun } from "@civicsmith/kernel-ops";
import type { Edge, EdgeKind } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  authoritiesDetermined,
  authoritiesHeld,
  authoritiesRecorded,
  awaitingDetermination,
  type CorroboratingEdge,
  determineAuthority,
  registerTaskJudge,
  weightOf,
} from "../../contract.ts";
import {
  capture,
  digest,
  direct,
  fetchOf,
  id,
  receive,
  refusedWith,
  uploaded,
  value,
  type World,
  world,
} from "./support.ts";

const SYSTEM = "@civicsmith/kernel-provenance";

const determine = (w: World, args: unknown, ctx = w.ctx.ann) =>
  call(w.intakeOps, ctx, determineAuthority, args as Parameters<typeof call>[3] as never);

const edge = (record: string, status: Edge["status"] = "confirmed"): CorroboratingEdge => ({
  record: id(record),
  edge: { kind: "corroborates" as EdgeKind, target: id("DOC-2026-0001"), status, note: "matches what we hold" },
});

export const Cases = casesObject({
  // canon:xpv23x — Who may forward, decide or resolve a task
  // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
  "a determination of a document whose task is another's is refused, naming them, by the act and its preview alike":
    async (s) => {
      const w = await world(s);
      const bytes = digest("letter");
      const { document } = capture(w, bytes, uploaded());
      const judge = (ctx: { readonly caller: string }, about: Id<string>) =>
        about === document && ctx.caller !== "ann" ? w.ctx.ann.caller : null;
      value(registerTaskJudge(w.provenance, judge));
      assert.equal(registerTaskJudge(w.provenance, () => null).ok, false, "there is one judge");
      const args = {
        capture: bytes,
        document: id(document),
        outcome: { status: "determined", issuer: "Clerk" },
      } as const;
      const named = { code: "task_anothers", items: ["ann"] };
      const refused = await determine(w, args, w.ctx.bo);
      assert.deepEqual(refused.ok || { code: refused.code, items: refused.items }, named);
      assert.deepEqual(value(await dryRun(w.intakeOps, w.ctx.bo, determineAuthority, args)), [named]);
      assert.equal(awaitingDetermination(w.provenance, w.ctx.ann, 0, 10).receipts.length, 1, "nothing was recorded");
      value(await determine(w, args));
    },

  // canon:421g38 — A source's address and authority are searchable
  "a document's own authority is told by itself, and a member's determination is followed by its position": async (
    s,
  ) => {
    const w = await world(s);
    const bytes = digest("letter");
    const held = capture(w, bytes, uploaded());
    const other = capture(w, digest("other"), uploaded());
    const document = id(held.document);
    const issuer = () => {
      const [one] = authoritiesHeld(w.provenance, [{ document, capture: bytes }]);
      return one?.status === "determined" ? one.issuer : (one?.status ?? null);
    };
    assert.equal(issuer(), "undetermined");
    assert.deepEqual(authoritiesHeld(w.provenance, [{ document: id(other.document), capture: bytes }]), [null]);
    assert.deepEqual(authoritiesDetermined(w.provenance, null, 10), { documents: [], next: null });

    value(await determine(w, { capture: bytes, document, outcome: { status: "determined", issuer: "The Clerk" } }));
    assert.equal(issuer(), "The Clerk");
    const { documents, next } = authoritiesDetermined(w.provenance, null, 10);
    assert.deepEqual(documents, [document]);
    assert.deepEqual(authoritiesDetermined(w.provenance, next, 10), { documents: [], next });
    assert.deepEqual(
      authoritiesRecorded(w.provenance, { document, capture: bytes }).map(({ status, by }) => [status, by]),
      [
        ["undetermined", SYSTEM],
        ["determined", w.ctx.ann.caller],
      ],
    );
  },

  // canon:z9awmb — Authority is assigned at capture where it can be; otherwise marked for a person to determine
  "what awaits a member is every undetermined receipt the context sees, oldest first, page by page": async (s) => {
    const w = await world(s);
    const a = capture(w, digest("a"), uploaded());
    capture(w, digest("b"));
    const c = capture(w, digest("c"), uploaded());
    const first = awaitingDetermination(w.provenance, w.ctx.ann, 0, 1);
    assert.deepEqual(first.receipts, [a.receipt]);
    const rest = awaitingDetermination(w.provenance, w.ctx.ann, first.next, 10);
    assert.deepEqual(rest.receipts, [c.receipt]);
    assert.deepEqual(awaitingDetermination(w.provenance, w.ctx.ann, rest.next, 10), { receipts: [], next: rest.next });
  },

  // canon:z9awmb — Authority is assigned at capture where it can be; otherwise marked for a person to determine
  // canon:svqks2 — Content authority is determined or undetermined, with a dated basis
  "a member's determination is recorded with the member and the real instant, ends the wait, and is the authority read":
    async (s) => {
      const w = await world(s);
      const bytes = digest("letter");
      const held = capture(w, bytes, uploaded());
      w.clock.advance(60_000);
      const answer = value(
        await determine(w, {
          capture: bytes,
          document: held.document,
          outcome: { status: "determined", issuer: "The City Clerk" },
        }),
      );
      const at = "2026-12-21T09:31:00.250Z" as Instant;
      assert.deepEqual(answer, { written: { status: "determined", issuer: "The City Clerk", at }, by: "ann", at });
      assert.deepEqual(awaitingDetermination(w.provenance, w.ctx.ann, 0, 10).receipts, []);
      assert.deepEqual(value(weightOf(w.provenance, w.ctx.bo, bytes, [])).sourceAuthority, {
        status: "determined",
        issuer: "The City Clerk",
        by: "ann",
        at,
      });
      assert.deepEqual(held.receipt.authority.status, "undetermined", "the receipt keeps what was assigned at capture");
    },

  "a member may determine that the authority stays undetermined, naming the other origins, and the wait ends": async (
    s,
  ) => {
    const w = await world(s);
    const bytes = digest("letter");
    const held = capture(w, bytes, uploaded());
    const answer = value(
      await determine(w, {
        capture: bytes,
        document: held.document,
        outcome: { status: "undetermined", otherOrigins: ["unknown sender"] },
      }),
    );
    assert.deepEqual([answer.written.status, answer.written.issuer], ["undetermined", null]);
    assert.deepEqual(awaitingDetermination(w.provenance, w.ctx.ann, 0, 10).receipts, []);
    assert.deepEqual(value(weightOf(w.provenance, w.ctx.ann, bytes, [])).sourceAuthority, {
      status: "undetermined",
      otherOrigins: ["unknown sender"],
      by: "ann",
      at: answer.at,
    });
  },

  // canon:z9awmb — Authority is assigned at capture where it can be; otherwise marked for a person to determine
  "a new arrival after a determination is assigned afresh at capture, and its authority is the one last recorded":
    async (s) => {
      const w = await world(s);
      const bytes = digest("letter");
      const held = capture(w, bytes, uploaded());
      value(
        await determine(w, {
          capture: bytes,
          document: held.document,
          outcome: { status: "determined", issuer: "The City Clerk" },
        }),
      );
      w.clock.advance(1000);
      const later = value(receive(w, bytes, held.document, uploaded()));
      assert.deepEqual(awaitingDetermination(w.provenance, w.ctx.ann, 0, 10).receipts, [later]);
      assert.deepEqual(value(weightOf(w.provenance, w.ctx.ann, bytes, [])).sourceAuthority, later.authority);
    },

  "the determination is refused for an unseen or unheld document, a capture with no receipt of that document, and malformed arguments":
    async (s) => {
      const w = await world(s);
      const bytes = digest("letter");
      const held = capture(w, bytes, uploaded());
      const other = capture(w, digest("other"), uploaded());
      const outcome = { status: "determined", issuer: "The City Clerk" };
      refusedWith(await determine(w, { capture: bytes, document: id("DOC-2026-9999"), outcome }), "document_unknown");
      refusedWith(await determine(w, { capture: bytes, document: other.document, outcome }), "capture_unknown");
      for (const args of [
        null,
        { capture: "not a digest", document: held.document, outcome },
        { capture: bytes, document: "", outcome },
        { capture: bytes, document: held.document, outcome: { status: "determined", issuer: "   " } },
        { capture: bytes, document: held.document, outcome: { status: "undetermined", otherOrigins: [1] } },
        { capture: bytes, document: held.document, outcome: { status: "guessed" } },
      ]) {
        refusedWith(await determine(w, args), "determine_malformed", JSON.stringify(args));
      }
      assert.deepEqual(awaitingDetermination(w.provenance, w.ctx.ann, 0, 10).receipts.length, 2, "nothing was written");
    },

  // canon:z9awmb — Authority is assigned at capture where it can be; otherwise marked for a person to determine
  "only a member's own session determines: the assistant, the scheduler and the operator are refused before it runs":
    async (s) => {
      const w = await world(s);
      const bytes = digest("letter");
      const held = capture(w, bytes, uploaded());
      const args = { capture: bytes, document: held.document, outcome: { status: "determined", issuer: "Mallory" } };
      refusedWith(await determine(w, args, w.ctx.assistant), "assistant_fenced");
      refusedWith(await determine(w, args, w.ctx.scheduler), "class_refused");
      refusedWith(await determine(w, args, w.ctx.operator), "class_refused");
      assert.deepEqual(describeOp(determineAuthority).classes, ["interface"]);
      assert.equal(awaitingDetermination(w.provenance, w.ctx.ann, 0, 10).receipts.length, 1);
    },

  "the dry run foresees the refusals the determination would meet and writes nothing": async (s) => {
    const w = await world(s);
    const bytes = digest("letter");
    const held = capture(w, bytes, uploaded());
    const outcome = { status: "determined", issuer: "The City Clerk" };
    const preview = (args: unknown) => dryRun(w.intakeOps, w.ctx.ann, determineAuthority, args as never);
    assert.deepEqual(value(await preview({ capture: bytes, document: held.document, outcome })), []);
    assert.deepEqual(value(await preview({ capture: bytes, document: id("DOC-2026-9999"), outcome })), [
      { code: "document_unknown" },
    ]);
    assert.deepEqual(value(await preview({ capture: digest("x"), document: held.document, outcome })), [
      { code: "capture_unknown" },
    ]);
    assert.deepEqual(value(await preview({ capture: bytes })), [{ code: "determine_malformed" }]);
    assert.equal(awaitingDetermination(w.provenance, w.ctx.ann, 0, 10).receipts.length, 1, "nothing was written");
  },

  // canon:2mfdr7 — Weight is source authority, chain integrity and corroboration, side by side and never combined
  // canon:japjnn — A capture's route is a chain of hops, and its grade tracks directness
  "weight reads each receipt's chain as facts, oldest first: its route, whether fetched, its length and its stated hops":
    async (s) => {
      const w = await world(s);
      const bytes = digest("minutes");
      const held = capture(w, bytes, {
        route: "archive",
        locator: { locator: "address", address: "https://clerk.example.gov/minutes.pdf" },
        fetch: fetchOf("https://web.archive.org/web/2024/https://clerk.example.gov/minutes.pdf"),
        archive: "web.archive.org",
        archivedAt: "2024-03-01T12:00:00Z" as Instant,
      });
      w.clock.advance(1000);
      const later = value(receive(w, bytes, held.document, direct()));
      const weight = value(weightOf(w.provenance, w.ctx.ann, bytes, []));
      assert.deepEqual(
        weight.chainIntegrity.map((chain) => [chain.route, chain.fetched, chain.length, chain.stated]),
        [
          ["archive", true, 2, 1],
          ["direct", true, 1, 0],
        ],
      );
      assert.deepEqual(weight.chainIntegrity[1]?.hops, later.hops);
      assert.deepEqual(weight.sourceAuthority, {
        status: "determined",
        issuer: "clerk.example.gov",
        by: SYSTEM,
        at: later.at,
      });
      assert.deepEqual(Object.keys(weight).sort(), ["chainIntegrity", "corroboration", "sourceAuthority"]);
    },

  // canon:drdgpk — Supply your own source login so a refused capture can succeed
  // canon:2mfdr7 — Weight is source authority, chain integrity and corroboration, side by side and never combined
  "weight tells a fetch signed in under an account from one the public could repeat": async (s) => {
    const w = await world(s);
    const bytes = digest("minutes");
    const held = capture(w, bytes, direct(undefined, undefined, { signedInAs: "team" }));
    value(receive(w, bytes, held.document, direct()));
    value(receive(w, bytes, held.document, uploaded()));
    assert.deepEqual(
      value(weightOf(w.provenance, w.ctx.ann, bytes, [])).chainIntegrity.map((chain) => [
        chain.route,
        chain.signedInAs,
      ]),
      [
        ["direct", "team"],
        ["direct", null],
        ["upload", null],
      ],
    );
  },

  // canon:1p9veb — Corroboration is a recorded edge between independent records, never asserted in prose
  // canon:djefh7 — A count of corroboration is over distinct content and distinct authorities
  // canon:v4jmhb — No single confidence score, no ranking by density of connections, and a proposed connection is never presented as a connection
  // canon:75741y — Severing an edge discharges support, never connection
  "corroboration counts confirmed edges only, over distinct content and distinct determined authorities, the rest apart":
    async (s) => {
      const w = await world(s);
      const bytes = digest("minutes");
      const own = capture(w, bytes);
      const sameHost = capture(w, digest("agenda"), direct("https://clerk.example.gov/agenda"));
      const otherHost = capture(
        w,
        digest("press release"),
        direct("https://mayor.example.gov/pr", "mayor.example.gov"),
      );
      const sameAgain = capture(w, digest("agenda, again"), direct("https://clerk.example.gov/agenda-2"));
      const undetermined = capture(w, digest("handout"), uploaded());
      const edges = [
        edge(sameHost.document),
        edge(otherHost.document),
        edge(sameAgain.document),
        edge(undetermined.document),
        edge("DOC-2026-9999"),
        edge(otherHost.document),
        edge(sameHost.document, "proposed"),
        edge(sameHost.document, "severed"),
        edge(own.document),
      ];
      const { corroboration } = value(weightOf(w.provenance, w.ctx.ann, bytes, edges));
      assert.deepEqual(corroboration.edges, [...edges.slice(0, 6), edge(own.document)]);
      assert.equal(corroboration.distinctContent, 4, "the capture's own document is not independent of it");
      assert.equal(corroboration.distinctAuthorities, 1, "only the mayor: the clerk issued the capture itself");
      assert.equal(corroboration.unresolved, 2, "the undetermined record and the unheld one, counted apart");
    },

  "weight is refused for a capture the context sees no receipt of": async (s) => {
    const w = await world(s);
    refusedWith(weightOf(w.provenance, w.ctx.ann, digest("never captured"), []), "capture_unseen");
  },
});
