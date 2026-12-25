// A complete copy from its signing on: what each act makes of each state it can be in, who may sign for one and how it
// is judged, and who is told.
import assert from "node:assert/strict";
import { NS_RATIFY } from "@civicsmith/found-signatures";
import { partsAsked } from "@civicsmith/intake-source-parts";
import { append, parseStoreName, purge, type Row, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askForCompleteCopy,
  beginExport,
  COPY_LACKS,
  type CopyAsking,
  completeCopyAsked,
  completeExport,
  EXPORT_PACKAGE,
  exportLog,
  exportProgress,
  sourcesUnready,
  takeSourcePage,
  withdrawCompleteCopy,
} from "../../contract.ts";
import { ask, completed, made, nextAsked, OWNER, REASON, signedFor, signer, statement } from "./signing.ts";
import {
  act,
  DAY,
  looked,
  type Options,
  PROBE,
  queued,
  refusedWith,
  TABLES,
  table,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const HELD = table("held", "leaves_locked", ["key"], "key TEXT PRIMARY KEY, words TEXT");
const LOCKED: Options = { tables: [...TABLES, HELD], locked: [OWNER] };

const begin = (w: World) => wrote(w, beginExport, { reason: "The host is closing.", kind: "complete" });
const last = async (w: World): Promise<CopyAsking | null> =>
  (await looked(w, completeCopyAsked, {}, "admin")).last as CopyAsking | null;
/** The copies whose parts the member is asked to choose a passphrase for. */
const chosenFor = async (w: World) =>
  JSON.stringify(value(await act(w, partsAsked, {}, "member"))).match(/EXPT-[A-Za-z0-9-]+/g) ?? [];

/** Writes a row to one of export's own tables, as a copy put back does, or a completion. */
function keep(w: World, name: string, row: Row): void {
  const of = EXPORT_PACKAGE.tables.find((one) => String(one.name) === name) ?? assert.fail(`no table ${name}`);
  const by = { producedBy: { component: PROBE, version: "1.0.0" }, actor: w.ctx.operator.caller };
  value(transact(w.start.store, by, (tx) => append(tx, of, row)));
}

const purged = async (w: World) => value(await purge(w.database, value(parseStoreName("purged")), { form: "whole" }));

type Act = (w: World) => Promise<{ readonly ok: boolean; readonly code?: string }>;
type Stands = CopyAsking["stands"] | "none";

const REACH: Readonly<Record<Stands, (w: World) => Promise<unknown>>> = {
  none: async () => undefined,
  waits: signedFor,
  lapsed: async (w) => {
    const { beginsBy } = await signedFor(w);
    w.clock.advance(Date.parse(beginsBy) - w.clock.now());
    assert.equal((await last(w))?.stands, "waits", "at the last instant it may still begin");
    w.clock.advance(1);
  },
  begun: async (w) => {
    await signedFor(w);
    await begin(w);
  },
  completed: async (w) => {
    await signedFor(w);
    await begin(w);
    await completed(w);
  },
  withdrawn: async (w) => {
    await signedFor(w);
    await begin(w);
    value((await withdraw(w)) as Parameters<typeof value>[0]);
  },
  ended: async (w) => {
    await signedFor(w);
    await begin(w);
    w.clock.advance(14 * DAY);
  },
  elsewhere: async (w) => {
    const signed = {
      signer: "admin",
      at: "2026-12-01T09:30:00.000Z",
      day: "2026-12-30",
      until: "2026-12-31T08:00:00.000Z",
    };
    const by = { reason: REASON, signing_key: "", signature: "", session: "s-earlier" };
    keep(w, "asking", { asking: 7, ...signed, ...by });
    const log = {
      export: "EXPT-2026-abcdefgh12345678",
      began: signed.at,
      ends: signed.until,
      by_actor: "operator",
      reason: "",
    };
    keep(w, "log", { ...log, kind: "complete", asking: 7 });
  },
};

const withdraw: Act = async (w) =>
  act(w, withdrawCompleteCopy, { asking: (await last(w))?.signed.asking ?? 1, reason: "Not this week." }, "admin");

const ACTS: Readonly<Record<string, Act>> = {
  sign: (w) => ask(w),
  begin: (w) => act(w, beginExport, { reason: "The host is closing.", kind: "complete" }),
  withdraw,
  take: async (w) => {
    const asked = await last(w);
    if (asked?.stands === "begun") await made(w);
    return act(w, takeSourcePage, { export: asked?.export ?? NONE, making: 1, part: 0, page: 0 });
  },
  complete: async (w) => {
    const asked = await last(w);
    if (asked?.stands === "begun") await completed(w);
    const [entry] = (await looked(w, exportLog, { after: null }, "admin")).entries;
    const fingerprint = entry?.completed?.fingerprint ?? "";
    return act(w, completeExport, { export: asked?.export ?? NONE, fingerprint });
  },
};
const NONE = "EXPT-2026-aaaaaaaaaaaaaaaa";

const UNBEGUN = { take: "export_unknown", complete: "export_unknown" };
const OVER = { take: "export_ended", complete: "export_ended" };

/** What each act makes of each state: the state after it, or its refusal. */
const MOVES: Readonly<Record<Stands, Readonly<Record<string, string>>>> = {
  none: { sign: "waits", begin: "asking_absent", withdraw: "asking_other", ...UNBEGUN },
  waits: { sign: "waits", begin: "begun", withdraw: "withdrawn", ...UNBEGUN },
  lapsed: { sign: "waits", begin: "asking_absent", withdraw: "asking_over", ...UNBEGUN },
  begun: { sign: "copy_underway", begin: "begun", withdraw: "withdrawn", take: "begun", complete: "completed" },
  completed: {
    sign: "waits",
    begin: "asking_absent",
    withdraw: "asking_over",
    take: "source_page_unknown",
    complete: "completed",
  },
  withdrawn: { sign: "waits", begin: "asking_absent", withdraw: "asking_over", ...OVER },
  ended: { sign: "waits", begin: "asking_absent", withdraw: "asking_over", ...OVER },
  elsewhere: { sign: "waits", begin: "asking_absent", withdraw: "asking_over", ...OVER },
};

export const Cases = casesObject({
  // canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
  "every act makes of a complete copy in every state what that state allows, and a refusal leaves it as it was": async (
    s,
    env,
  ) => {
    for (const [state, moves] of Object.entries(MOVES) as [Stands, Record<string, string>][])
      for (const [name, to] of Object.entries(moves)) {
        await s.storage.deleteAll();
        const w = await world(s, env, { ...LOCKED, name: "walked" });
        await REACH[state](w);
        const stood = await last(w);
        assert.equal(stood?.stands ?? "none", state, state);
        const done = await (ACTS[name] as Act)(w);
        const stands = (await last(w))?.stands ?? "none";
        if (done.ok) assert.equal(stands, to, `${name} of one that is ${state}`);
        else {
          assert.equal(done.code, to, `${name} of one that is ${state}`);
          assert.deepEqual(await last(w), stood, "and nothing has changed");
        }
        // The parts of one whose time ran out are let go of at the next start.
        const now = state === "ended" ? await world(s, env, { ...LOCKED, name: "walked", clock: w.clock }) : w;
        const isChosen = stands === "begun" && name !== "take";
        assert.equal((await chosenFor(now)).length, isChosen ? 1 : 0, `whether members choose for one, now ${stands}`);
      }
  },

  // canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
  // canon:2dg6xp — The record states both the signer and the session that delivered an attested act
  "an administrator signs for one copy, for a day that leaves time to begin it and to choose, and is told before what each kind lacks":
    async (s, env) => {
      const w = await world(s, env, { ...LOCKED, name: "signed" });
      const before = await looked(w, completeCopyAsked, {}, "admin");
      assert.deepEqual(before, {
        last: null,
        next: 1,
        team: "harbor-team",
        days: { first: "2026-12-24", last: "2026-12-31" },
        lacks: COPY_LACKS,
      });
      const { signed, ...rest } = await signedFor(w, { day: "2026-12-24" });
      const { key, signature, ...said } = signed;
      assert.deepEqual(said, {
        asking: 1,
        by: "admin",
        at: "2026-12-22T09:30:00.000Z",
        day: "2026-12-24",
        until: "2026-12-25T08:00:00.000Z",
        reason: REASON,
      });
      assert.ok(w.custody.approved.has(key) && signature.includes("SSH SIGNATURE"));
      assert.deepEqual(rest, {
        accepted: true,
        beginsBy: "2026-12-24T08:00:00.000Z",
        export: null,
        withdrawn: null,
        stands: "waits",
      });
      assert.deepEqual(await queued(w, "admin"), [], "nobody is told before it begins");
      assert.equal((await signedFor(w)).signed.asking, 2, "another takes its place, by the next number");
      w.custody.revoked.add((await last(w))?.signed.key ?? "");
      assert.equal((await last(w))?.accepted, false);
    },

  // canon:9exrp4 — An attested act is delivered only by a person's own signed-in session
  // canon:6va04r — Namespaces keep the meanings of signatures apart: a member's signature ratifying a case can never install software
  // canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
  "a signing is refused that is no administrator's, over other words, for another meaning, or for a day that won't do":
    async (s, env) => {
      const w = await world(s, env, { ...LOCKED, name: "refused" });
      const by = await signer();
      w.custody.approved.add(by.key);
      const asked = await nextAsked(w);
      const signature = await by.sign(statement(asked));
      const refused = async (args: object, who: "admin" | "member" | "operator" = "admin") => {
        const outcome = await act(w, askForCompleteCopy, { ...asked, signature, ...args }, who);
        if (outcome.ok) assert.fail("a complete copy was signed for");
        const { code, facts } = outcome as { readonly code: string; readonly facts?: readonly { value?: unknown }[] };
        return [code, ...(facts ?? []).map(({ value: told }) => told)];
      };
      assert.deepEqual(await refused({}, "operator"), ["session_required"]);
      assert.deepEqual(await refused({}, "member"), ["not_an_administrator"]);
      for (const reason of ["", " ", "\u200b", "x".repeat(1001), "https://news.example/search?q=mayor"])
        assert.deepEqual(await refused({ reason }), ["reason_malformed"]);
      assert.deepEqual(await refused({ asking: 2 }), ["asking_other", 1]);
      for (const day of ["2026-12-23", "2027-01-01", "2026-12-32", "soon"])
        assert.deepEqual(await refused({ day }), ["day_unsuitable", "2026-12-24", "2026-12-31"], day);
      const wrong = ["signature_refused"];
      assert.deepEqual(await refused({ reason: "Another reason." }), wrong);
      assert.deepEqual(await refused({ signature: "none" }), wrong);
      assert.deepEqual(await refused({ signature: await by.sign(statement(asked), NS_RATIFY) }), wrong);
      const stranger = await signer();
      assert.deepEqual(await refused({ signature: await stranger.sign(statement(asked)) }), wrong);
      w.custody.revoked.add(by.key);
      assert.deepEqual(await refused({}), wrong);
      assert.equal(await last(w), null);

      await s.storage.deleteAll();
      const unnamed = await world(s, env, { ...LOCKED, name: "unnamed", team: null });
      refusedWith(await ask(unnamed), "team_unrecorded");
    },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  "while a table that leaves only locked has no owner that locks it, no complete copy is signed for or begun, and a reduced one is":
    async (s, env) => {
      const w = await world(s, env, { ...LOCKED, name: "unlocked", locked: [] });
      assert.deepEqual(sourcesUnready(w.exporting), [{ owner: PROBE, table: "held" }]);
      const told = { ok: false, code: "sources_unready" };
      const facts = [
        { name: "package", value: PROBE },
        { name: "table", value: "held" },
      ];
      for (const refused of [await ask(w), await act(w, beginExport, { reason: "Moving.", kind: "complete" })]) {
        const { ok, code, facts: said } = refused as typeof told & { readonly facts: unknown };
        assert.deepEqual([{ ok, code }, said], [told, facts]);
      }
      const reduced = await wrote(w, beginExport, { reason: "Moving." });
      assert.deepEqual([reduced.kind, reduced.signed], ["reduced", null]);
    },

  // canon:pg8wrt — Every full export is recorded and every administrator is told
  // canon:cvdzrd — A full export of the working record needs the root of trust
  "a complete copy begun is told to administrators with who signed it and how it was withdrawn, and asked for again answers the same":
    async (s, env) => {
      const w = await world(s, env, { ...LOCKED, name: "told" });
      const { signed } = await signedFor(w);
      w.custody.administrators.delete("admin");
      const beginning = { reason: "The host is closing.", kind: "complete" };
      refusedWith(await act(w, beginExport, beginning), "signer_unaccepted");
      w.custody.administrators.add("admin");
      refusedWith(await act(w, beginExport, { ...beginning, kind: "whole" }), "arguments_malformed");
      const begun = await begin(w);
      assert.deepEqual([begun.kind, begun.signed], ["complete", signed]);
      assert.deepEqual(await chosenFor(w), [begun.export]);

      w.clock.advance(1000);
      w.custody.revoked.add(signed.key);
      assert.deepEqual(await wrote(w, beginExport, { reason: "", kind: "complete" }), begun, "whatever changed since");
      const [item] = await queued(w, "admin");
      assert.equal(item?.summary.code, "complete_begun");
      assert.equal((item?.summary.values as { readonly signer: unknown }).signer, "admin");

      const args = { asking: 1, reason: "It was the wrong week." };
      refusedWith(await act(w, withdrawCompleteCopy, args, "member"), "not_an_administrator");
      for (const reason of [" ", "\u200b\u2060\u00ad", "news.example/search?q=mayor"])
        refusedWith(await act(w, withdrawCompleteCopy, { ...args, reason }, "admin"), "reason_malformed");
      value(await act(w, withdrawCompleteCopy, args, "admin"));
      const [entry] = (await looked(w, exportLog, { after: null }, "admin")).entries;
      assert.deepEqual(
        [entry?.export, entry?.signed, entry?.withdrawn],
        [begun.export, signed, { at: "2026-12-22T09:30:01.000Z", by: "admin", reason: args.reason }],
      );
      refusedWith(await act(w, exportProgress, { export: begun.export }), "export_ended");
    },

  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  "a purge of the whole store ends a complete copy being taken and leaves one that waits, and both signings stay":
    async (s, env) => {
      const w = await world(s, env, { ...LOCKED, name: "purged" });
      await signedFor(w);
      await purged(w);
      assert.equal((await last(w))?.stands, "waits");
      const { export: id } = await begin(w);
      await purged(w);
      assert.equal((await last(w))?.stands, "ended");
      assert.deepEqual(await chosenFor(w), []);
      refusedWith(await act(w, exportProgress, { export: id }), "export_ended");
    },
});
