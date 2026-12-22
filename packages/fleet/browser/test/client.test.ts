// What the client makes of answers that are not the browser's, or that a browser of another build gives.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type Browser, type BrowserBinding, browser, type SignInTicket, type Unanswered } from "../contract.ts";
import { documentAt, OWNER, overseen, PLACE, PRESENTING } from "./hands.ts";

const secret = `pbkdf2-sha256-600000.${"a".repeat(43)}` as never;

/** Every method, asked once. */
const each = (at: Browser): Promise<readonly { readonly ok: boolean }[]> =>
  Promise.all([
    at.version(),
    at.send({ address: "https://a.records.test/", method: "GET", headers: [], body: null, answerWithinMs: 1 }),
    at.visit(documentAt("https://a.records.test/"), overseen()),
    at.open({ ...PLACE, owner: OWNER, secret }),
    at.close({ owner: OWNER, opening: null }),
    at.beginSignIn({
      ...PLACE,
      owner: OWNER,
      secret,
      page: null,
      presenting: PRESENTING,
      window: { width: 1, height: 1 },
      told: [],
    }),
    at.joinSignIn(new Request("https://team.example/"), "member-1.a" as SignInTicket, overseen()),
    at.remembered(OWNER),
    at.changeSecret({ owner: OWNER, from: secret, to: secret }),
    at.forgetSaved({ ...PLACE, owner: OWNER }),
    at.forgetPlace({ ...PLACE, owner: OWNER }),
    at.forgetMember(OWNER),
  ]);

const answering = (answer: () => Response): BrowserBinding => ({ fetch: async () => answer() });

const all = async (binding: BrowserBinding | null, expected: Unanswered): Promise<void> => {
  for (const answer of await each(browser(binding))) assert.deepEqual(answer, expected);
};

test("a copy with no browser, a failed call and the platform's own answer are each told as what they are", async () => {
  await all(null, { ok: false, code: "browser-absent" });
  const failing: BrowserBinding = {
    fetch: async () => {
      throw new Error("no such service");
    },
  };
  await all(failing, { ok: false, code: "browser-unreachable", status: null });
  await all(
    answering(() => new Response("error 1101", { status: 500 })),
    {
      ok: false,
      code: "browser-unreachable",
      status: 500,
    },
  );
});

// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
test("an answer this contract does not know is unreadable, and one that knows no such request says its build", async () => {
  await all(
    answering(() => new Response("<html>")),
    { ok: false, code: "answer-unreadable" },
  );
  // Closing and changing a secret answer nothing but that they were done, so of theirs there is no more to know.
  const plain = await each(browser(answering(() => Response.json({ ok: true, unheard: "of" }))));
  for (const [i, answer] of plain.entries())
    if (i !== 4 && i !== 8) assert.deepEqual(answer, { ok: false, code: "answer-unreadable" });
  await all(
    answering(() => Response.json({ ok: false, code: "a-code-of-tomorrow" })),
    {
      ok: false,
      code: "answer-unreadable",
    },
  );
  const unknown = { ok: false, code: "request-unknown", field: null, build: "build-0" } as const;
  await all(
    answering(() => Response.json(unknown, { status: 404 })),
    unknown,
  );
  const full = { ok: false, code: "browser-full", until: "2026-12-22T00:00:00.000Z" } as const;
  await all(
    answering(() => Response.json(full)),
    full,
  );
  const without = { ok: false, code: "not-installed", setting: "PAGES" } as const;
  await all(
    answering(() => Response.json(without)),
    without,
  );
});
