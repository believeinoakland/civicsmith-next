// The doorbell: what someone with no account may hand over, what they are told, and what is kept of them.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { answerAsSource, doorbell, type KnockReceipt, knock, knocksTurnedAway, source } from "../../contract.ts";
import { at, bytesOf, DAY, HOUR, kept, MINUTE, refusedWith, SECRET, value, type World, world } from "./support.ts";

type Told = { readonly bounds: object; readonly inEffect: { readonly bound: string; readonly until: string } | null };
const toldAtDoor = async (w: World, address?: string): Promise<{ readonly knocks: Told; readonly answers: Told }> =>
  value(await w.atDoor("doorbell", {}, address)) as never;
const codesOf = async (rings: number, ring: (at: number) => Promise<object>): Promise<readonly unknown[]> => {
  const codes: unknown[] = [];
  for (let i = 0; i < rings; i += 1) {
    const { ok, code } = (await ring(i)) as { readonly ok: boolean; readonly code?: string };
    codes.push(ok ? "in" : code);
  }
  return codes;
};

export const Cases = casesObject({
  // canon:k08zk3 — The doorbell is the one route into a team's copy that needs no account, token or session
  // canon:kdt899 — What arrives at the doorbell is material, never an act
  // canon:sx5m84 — Hand the team material through the doorbell
  "a knock is one item and its file, answered with a receipt its sender can check": async (state, env) => {
    const w = await world(state, env);
    const receipt = value(
      await w.atDoor("knock", {
        material: { file: bytesOf("a memo"), name: "memo.txt", mediaType: "text/plain" },
        note: "from the budget office",
        contact: "ask for Sam",
        secret: null,
      }),
    ) as unknown as KnockReceipt;
    const sha = sha256("a memo");
    assert.deepEqual(
      { ...receipt, receipt: receipt.receipt.slice(0, 5), fingerprint: null },
      {
        receipt: "INBX-",
        sha256: sha,
        bytes: 6,
        received: at(w.clock.now()),
        fingerprint: null,
        pseudonym: null,
        secret: null,
      },
    );
    assert.equal(receipt.fingerprint, sha256([receipt.receipt, sha, 6, receipt.received].join("\n")));
    const [item, ...others] = await w.items("bo");
    assert.equal(others.length, 0);
    assert.deepEqual(
      [item?.item, item?.kind, item?.status, item?.file, item?.words, item?.contact, item?.document, item?.handled],
      [
        receipt.receipt,
        "knock",
        "new",
        { capture: sha, bytes: 6, name: "memo.txt", mediaType: "text/plain" },
        "from the budget office",
        "ask for Sam",
        null,
        null,
      ],
    );
    assert.equal(await w.isHeld(sha), true);
  },

  // canon:hd7czd — Hand material to the team
  "words are kept as a plain text file, and a blank name or type states none": async (state, env) => {
    const w = await world(state, env);
    const receipt = await w.knocked("Ask about the parking contract");
    const { file, words } = await w.itemOf("ann", receipt.receipt);
    assert.deepEqual([file?.mediaType, file?.name, words], ["text/plain;charset=utf-8", null, null]);
    const blank = value(
      await w.atDoor("knock", {
        material: { file: bytesOf("x"), name: " ", mediaType: "" },
        note: null,
        contact: null,
        secret: null,
      }),
    ) as unknown as KnockReceipt;
    assert.deepEqual((await w.itemOf("ann", blank.receipt)).file?.name, null);
    assert.equal(typeof (await w.pulled("ann", blank.receipt)), "string");
  },

  // canon:hd7czd — Hand material to the team
  "a knock that holds nothing, too much, or words that are none is turned away and nothing of it is kept": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const file = (bytes: Uint8Array, name: string | null = null) => ({
      material: { file: bytes, name, mediaType: null },
    });
    for (const [given, code] of [
      [{ material: { text: " \n" } }, "knock_empty"],
      [file(new Uint8Array(0)), "knock_empty"],
      [file(new Uint8Array(8_388_609)), "knock_too_large"],
      [file(bytesOf("x"), "n".repeat(2001)), "words_malformed"],
      [{ note: "" }, "words_malformed"],
      [{ note: "n".repeat(2001) }, "words_malformed"],
      [{ contact: "c".repeat(301) }, "words_malformed"],
      [{ secret: { own: "nineteen characters" } }, "secret_weak"],
      [{ secret: { own: " ".repeat(20) } }, "secret_weak"],
      [{ secret: { own: "\u200b".repeat(20) } }, "secret_weak"],
      [{ secret: { own: ` ${"e\u0301".repeat(10)} ` } }, "secret_weak"],
      [{ secret: "another" }, "arguments_malformed"],
    ] as const)
      refusedWith(await w.atDoor("knock", w.knocking("a tip", given)), code);
    assert.deepEqual(await w.items("ann"), []);
    assert.deepEqual((await toldAtDoor(w)).knocks.inEffect, null);
    assert.equal(kept(w).includes("a tip"), false);
    // One just inside each bound is taken.
    const most = { material: { file: new Uint8Array(8_388_608), name: "n".repeat(2000), mediaType: null } };
    const words = { note: "n".repeat(2000), contact: "c".repeat(300), secret: { own: "a secret of twenty l" } };
    value(await w.atDoor("knock", w.knocking("", { ...most, ...words })));
  },

  // canon:by3gze — At most 5 knocks from one source and 10 in total in any 10 minutes
  // canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
  "five knocks from one sender and ten in all are taken in any ten minutes, across the edge of two stretches": async (
    state,
    env,
  ) => {
    // Nine minutes into a stretch.
    const w = await world(state, env, { startedAt: Date.UTC(2026, 11, 22, 9, 39) });
    assert.deepEqual(await codesOf(6, (i) => w.ring(`one ${i}`)), [...Array(5).fill("in"), "bound_reached_sender"]);
    assert.deepEqual(await codesOf(6, (i) => w.ring(`two ${i}`, {}, "192.0.2.2")), [
      ...Array(5).fill("in"),
      "bound_reached_sender",
    ]);
    refusedWith(await w.ring("three", {}, "192.0.2.3"), "bound_reached_all");
    // Two minutes on, in the next stretch, nine tenths of the last ten minutes' knocks still count.
    w.clock.advance(2 * MINUTE);
    assert.deepEqual(await codesOf(2, (i) => w.ring(`late ${i}`)), ["in", "bound_reached_sender"]);
    const { inEffect } = (await toldAtDoor(w)).knocks;
    assert.equal(inEffect?.bound, "bound_reached_sender");
    // The instant told is the first at which one more is let in.
    w.clock.advance(Date.parse(inEffect?.until ?? "") - w.clock.now() - 1);
    refusedWith(await w.ring("too soon"), "bound_reached_sender");
    w.clock.advance(1);
    value(await w.ring("on time"));
  },

  // canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
  "knocks that race are held to the bound, and the file of one turned away is dropped": async (state, env) => {
    const w = await world(state, env);
    const answers = await Promise.all(Array.from({ length: 8 }, (_, i) => w.ring(`racing ${i}`)));
    assert.equal(answers.filter(({ ok }) => ok).length, 5);
    await w.settle();
    await w.wait(2 * HOUR);
    const held = await Promise.all(answers.map((_, i) => w.isHeld(sha256(`racing ${i}`))));
    assert.deepEqual(
      held,
      answers.map(({ ok }) => ok),
    );
  },

  // canon:3w96wr — A would-be knocker is told whenever a limit is in effect
  "someone about to knock or answer is told the bounds and which is in effect, and being told counts as neither":
    async (state, env) => {
      const w = await world(state, env);
      const bounds = { perSender: 5, inAll: 10, minutes: 10 };
      for (let i = 0; i < 12; i += 1) await toldAtDoor(w);
      assert.deepEqual(await toldAtDoor(w), {
        knocks: { bounds, inEffect: null },
        answers: { bounds, inEffect: null },
        bytesMax: 8_388_608,
        secretMin: 20,
      });
      for (let i = 0; i < 5; i += 1) await w.ring(`tip ${i}`);
      assert.equal((await toldAtDoor(w)).knocks.inEffect?.bound, "bound_reached_sender");
      assert.equal((await toldAtDoor(w, "192.0.2.9")).knocks.inEffect, null);
      assert.equal((await toldAtDoor(w)).answers.inEffect, null);
      assert.equal((await w.done("ann", doorbell, {})).secretMin, 20);
    },

  // canon:by3gze — At most 5 knocks from one source and 10 in total in any 10 minutes
  "senders whose address nobody knows are counted as one": async (state, env) => {
    const w = await world(state, env);
    const unknown = (text: string) =>
      w.atDoor("knock", w.knocking(text), "").then((answer) => (answer.ok ? "in" : answer.code));
    const codes = [];
    for (let i = 0; i < 6; i += 1) codes.push(await unknown(`tip ${i}`));
    assert.deepEqual(codes, [...Array(5).fill("in"), "bound_reached_sender"]);
  },

  // canon:hd7czd — Hand material to the team
  // canon:xvmk0h — A source's records are exempt from purge and never leak
  "neither an address nor a sender's mark stands beside an item, and the mark goes once no bound reaches it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    await w.ring("a tip", {}, "203.0.113.77");
    assert.equal(kept(w).includes("203.0.113.77"), false);
    const mark = /"from:([0-9a-f]+)"/.exec(kept(w))?.[1] ?? assert.fail("no sender was counted");
    assert.equal(kept(w).split(mark).length, 2, "the mark stands with its count alone");
    await w.wait(21 * MINUTE);
    assert.equal(kept(w).includes(mark), false);
  },

  // canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
  // canon:m38p0q — Show that several knocks came from one person, without saying who
  "a secret gives one source and one pseudonym, and is kept nowhere": async (state, env) => {
    const w = await world(state, env);
    const first = await w.knocked("one", { secret: { own: SECRET } });
    const again = await w.knocked("two", { secret: { own: SECRET } });
    const other = await w.knocked("three", { secret: { own: `${SECRET}!` } });
    assert.match(String(first.pseudonym), /^[a-z]+(-[a-z]+){4}$/);
    assert.equal(again.pseudonym, first.pseudonym);
    assert.notEqual(other.pseudonym, first.pseudonym);
    assert.equal(first.secret, null);
    const [a, b, c] = await Promise.all([first, again, other].map(({ receipt }) => w.sourceBy(receipt)));
    assert.equal(a, b);
    assert.notEqual(a, c);
    assert.equal((await w.done("ann", source, { source: a ?? "" })).pseudonym, first.pseudonym);
    assert.equal(kept(w).includes(SECRET), false);
  },

  // canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
  "the same secret under another team's key is another pseudonym": async (state, env) => {
    const w = await world(state, env);
    const here = await w.knocked("one", { secret: { own: SECRET } });
    const elsewhere = await world(state, env, { secretKey: "the key of another team, long enough" });
    const there = await elsewhere.knocked("two", { secret: { own: SECRET } });
    assert.notEqual(here.pseudonym, there.pseudonym);
    assert.notEqual(await elsewhere.sourceBy(here.receipt), await elsewhere.sourceBy(there.receipt));
  },

  // canon:hd7czd — Hand material to the team
  "a secret is made for whoever asks, told once, and one that gave none is another source each time": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const made = await w.knocked("one", { secret: "make_one" });
    assert.ok([...String(made.secret)].length >= 20);
    assert.equal(kept(w).includes(String(made.secret)), false);
    const again = await w.knocked("two", { secret: { own: made.secret } });
    assert.equal(again.pseudonym, made.pseudonym);
    const [x, y] = [await w.knocked("three"), await w.knocked("three")];
    assert.notEqual(await w.sourceBy(x.receipt), await w.sourceBy(y.receipt));
  },

  // canon:hd7czd — Hand material to the team
  "nothing a sender is told says whether the bytes or the secret were known before": async (state, env) => {
    const w = await world(state, env);
    await w.bring("ann", "a memo");
    const [first, second] = [
      await w.knocked("a memo", { secret: { own: SECRET } }),
      await w.knocked("a memo", { secret: { own: SECRET } }),
    ];
    assert.deepEqual(Object.keys(first), Object.keys(second));
    assert.deepEqual(
      [first.sha256, first.bytes, first.pseudonym, first.secret],
      [second.sha256, second.bytes, second.pseudonym, second.secret],
    );
  },

  // canon:3w96wr — A would-be knocker is told whenever a limit is in effect
  "where the files can't be reached it says so, takes nothing in, and counts neither a knock nor one turned away":
    async (state, env) => {
      let down = true;
      const w = await world(state, env, {
        files: (waiting) => ({
          ...waiting,
          put: async (digest, bytes) => (down ? { ok: false, code: "files_unavailable" } : waiting.put(digest, bytes)),
        }),
      });
      for (let i = 0; i < 6; i += 1) refusedWith(await w.ring("a tip"), "files_unavailable");
      assert.deepEqual(await w.items("ann"), []);
      assert.deepEqual(await w.done("ann", knocksTurnedAway, {}), []);
      down = false;
      value(await w.ring("a tip"));
    },

  // canon:54cr6t — Knocks turned away are counted as totals only
  "knocks turned away are totals by the day for thirty days, those at a full door apart, with nothing of any": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    refusedWith(await w.ring(" ", {}, "203.0.113.5"), "knock_empty");
    for (let i = 0; i < 10; i += 1) await w.knocked(`tip ${i}`);
    refusedWith(await w.ring("one more", {}, "203.0.113.5"), "bound_reached_all");
    refusedWith(await w.ring("weak", { secret: { own: "short" } }, "203.0.113.5"), "secret_weak");
    assert.deepEqual(await w.done("bo", knocksTurnedAway, {}), [{ day: "2026-12-22", count: 3, whileFull: 2 }]);
    w.clock.advance(DAY);
    refusedWith(await w.ring(""), "knock_empty");
    assert.deepEqual(
      (await w.done("bo", knocksTurnedAway, {})).map(({ day, count }) => [day, count]),
      [
        ["2026-12-23", 1],
        ["2026-12-22", 3],
      ],
    );
    assert.equal(kept(w).includes("one more"), false);
    w.clock.advance(29 * DAY);
    assert.deepEqual(
      (await w.done("bo", knocksTurnedAway, {})).map(({ day }) => day),
      ["2026-12-23"],
    );
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a file put for a knock that was never written, the instance having stopped, is found and dropped": async (
    state,
    env,
  ) => {
    let stops = true;
    const w = await world(state, env, {
      files: (waiting) => ({
        ...waiting,
        put: async (digest, bytes) => {
          const put = await waiting.put(digest, bytes);
          if (stops) throw new Error("the instance stopped");
          return put;
        },
      }),
    });
    await assert.rejects(async () => w.ring("lost"));
    assert.deepEqual(await w.items("ann"), []);
    assert.equal(await w.isHeld(sha256("lost")), true);
    stops = false;
    await w.knocked("another");
    await w.wait(16 * MINUTE);
    await w.wait(2 * HOUR);
    assert.equal(await w.isHeld(sha256("lost")), false);
    assert.equal(await w.isHeld(sha256("another")), true);
  },

  // canon:k08zk3 — The doorbell is the one route into a team's copy that needs no account, token or session
  "nobody signed in, and no machine, knocks or answers as a source": async (state, env) => {
    const w = await world(state, env);
    const answer = { secret: SECRET, ask: null, answer: "withdraw" } as const;
    for (const who of ["ann", "adm", "run", "scheduler", "operator"] as const) {
      refusedWith(
        await w.ask(who, knock, w.knocking("a tip") as never),
        who === "run" ? "assistant_fenced" : "class_refused",
      );
      refusedWith(await w.ask(who, answerAsSource, answer), who === "run" ? "assistant_fenced" : "class_refused");
    }
    refusedWith(await w.ask("run", doorbell, {}), "class_refused");
    assert.deepEqual(await w.items("ann"), []);
  },
});
