// Whether an address was shown to a run, asked in every order of what may show or send it; the few made from another; and
// a page read, which is judged by the same answer.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { id, MINE, SCHEDULER } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import {
  addressesTried,
  addressStands,
  placesProposed,
  RUN_WEB_LIMITS,
  readWebPage,
  sentByRun,
  showDocument,
  showMembers,
  tryAddress,
} from "../../contract.ts";
import { AI, address, RUN, world } from "./world.ts";

const said = (outcome: { readonly ok: boolean; readonly code?: string }) => (outcome.ok ? "tried" : outcome.code);

export const Cases = casesObject({
  // canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
  "how an address stands follows from what showed it before the run sent it, in every order, to the run and to the scheduler alike":
    async (state, env) => {
      const w = world(state, env);
      const open = await w.open("An open document.");
      const secret = (await bring(w, "A confidential document.")).document;
      await limit(w, secret, [MINE]);
      w.begin();
      const comes = {
        found: (one: string) => w.brings([one]),
        member: (one: string) => showMembers(w.web, RUN, `Look at ${one} please`),
        open: (one: string) => showDocument(w.web, RUN, id(open), [`See ${one}.`]),
        secret: (one: string) => showDocument(w.web, RUN, id(secret), [`See ${one}.`]),
        sent: (one: string) => sentByRun(w.web, RUN, JSON.stringify({ address: one })),
      };
      type Event = keyof typeof comes;
      const events = Object.keys(comes) as Event[];
      const orders = events.flatMap((a) => [[a], ...events.flatMap((b) => [[a, b], ...events.map((c) => [a, b, c])])]);
      const expected = (order: readonly Event[]) => {
        const before = order.includes("sent") ? order.slice(0, order.indexOf("sent")) : order;
        if (before.includes("found") || before.includes("open")) return "found";
        if (before.includes("member")) return "member";
        return before.includes("secret") ? "in_confidence" : "composed";
      };
      const ctx = await w.as(AI);
      const scheduler = await w.as(SCHEDULER);
      for (const order of orders) {
        const one = `https://${order.join("-")}.example.org/a`;
        // Whichever scheme an address is given in, it is one address.
        for (const event of order) await comes[event](event === "member" ? one.replace("https", "http") : one);
        const stands = [ctx, scheduler].map((as) => addressStands(w.web, as, RUN, address(one))?.is);
        assert.deepEqual(stands, [expected(order), expected(order)], order.join(", "));
        const may = (["read", "capture"] as const).map((purpose) =>
          said(tryAddress(w.web, ctx, RUN, address(one), purpose)),
        );
        const allowed = {
          found: ["tried", "tried"],
          member: ["tried", "address_undirected"],
          in_confidence: ["address_in_confidence", "address_in_confidence"],
          composed: ["address_composed", "address_composed"],
        };
        assert.deepEqual(may, allowed[expected(order)], order.join(", "));
      }
      w.end();
      assert.equal(addressStands(w.web, ctx, RUN, address("https://found.example.org/a")), null);
      await w.brings(["https://late.example.org/a"]);
      w.begin(2);
      const again = addressStands(w.web, ctx, RUN, address("https://late.example.org/a"));
      assert.equal(again?.is, "composed", "nothing is shown to an answer that has ended");
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a document counts as confidential as it stands at each asking, and where its source may not be told": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const limited = await w.open("Limited later.");
    const given = await w.open("Given by somebody.");
    w.begin();
    showDocument(w.web, RUN, id(limited), ["https://limited.example.org/a"]);
    showDocument(w.web, RUN, id(given), ["https://given.example.org/a"]);
    showDocument(w.web, RUN, id("INFO-of-nothing-held"), ["https://gone.example.org/a"]);
    const stand = async () => {
      const ctx = await w.as(AI);
      return ["limited", "given", "gone"].map(
        (one) => addressStands(w.web, ctx, RUN, address(`https://${one}.example.org/a`))?.is,
      );
    };
    assert.deepEqual(await stand(), ["found", "found", "in_confidence"]);
    await limit(w, limited, [MINE]);
    await w.givenBySomeone(given);
    assert.deepEqual(await stand(), ["in_confidence", "in_confidence", "in_confidence"]);
  },

  // canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
  "an answer tries few addresses made from one it found, each counted once, and none from another's": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const secret = (await bring(w, "Confidential.")).document;
    await limit(w, secret, [MINE]);
    w.begin();
    await w.brings(["https://city.example.org/minutes/2020.pdf"]);
    showMembers(w.web, RUN, "https://member.example.org/minutes/2020.pdf");
    showDocument(w.web, RUN, id(secret), ["https://secret.example.org/minutes/2020.pdf"]);
    const ctx = await w.as(AI);
    const minutes = (year: number, site = "city") => address(`https://${site}.example.org/minutes/${year}.pdf`);
    const tries = (year: number, purpose: "read" | "capture" = "capture", site = "city") =>
      said(tryAddress(w.web, ctx, RUN, minutes(year, site), purpose));
    // Asking how one stands counts nothing.
    for (let i = 0; i < 9; i += 1) assert.equal(addressStands(w.web, ctx, RUN, minutes(2021))?.is, "varied");
    for (let i = 1; i <= RUN_WEB_LIMITS.varied; i += 1) {
      assert.equal(tries(2020 + i, "read"), "tried");
      assert.equal(tries(2020 + i, "capture"), "tried");
    }
    assert.equal(tries(2030), "varied_spent");
    assert.equal(tries(2021), "tried", "one tried before is tried again");
    assert.deepEqual(addressStands(w.web, ctx, RUN, minutes(2030)), {
      is: "varied_spent",
      from: minutes(2020),
      varied: { from: minutes(2020), changed: [{ was: "2020", now: "2030" }] },
    });
    for (const purpose of ["read", "capture"] as const) {
      assert.equal(tries(2021, purpose, "member"), "address_undirected");
      assert.equal(tries(2021, purpose, "secret"), "address_in_confidence");
    }
    assert.equal(
      said(tryAddress(w.web, ctx, RUN, address("https://city.example.org/other/2020.pdf"), "read")),
      "address_composed",
    );
    // What is made from the member's own is not theirs, so nobody takes it for one that may be read.
    assert.equal(addressStands(w.web, ctx, RUN, minutes(2021, "member"))?.is, "composed");
    assert.deepEqual(
      addressesTried(w.web, ctx, RUN).map((one) => one.address),
      [2021, 2022, 2023, 2024, 2025].map((year) => minutes(year)),
    );
    w.end();
    assert.equal(addressesTried(w.web, ctx, RUN).length, 5, "they outlast the run");
    // The next reading of a standing question has its own few.
    w.begin(2);
    await w.brings([minutes(2020)], {}, 2);
    assert.equal(tries(2030), "tried");
  },

  // canon:sepgak — The assistant may read any public site to plan research, and nothing it reads that way enters the record
  "a page that a search found is read, and what it links to and writes is found by it, but what the run had sent":
    async (state, env) => {
      const w = world(state, env);
      w.serves(
        "https://city.example.org/towing",
        "text/html; charset=windows-1252",
        `<html><head><title>Towing</title><base href="/docs/"></head><body><nav><a href="/home">Home</a></nav>
       <main><p>The contract is at https://city.example.org/written and <a href="contract.pdf#page=2">here</a>.</p>
       <a href="mailto:a@example.org">write</a><a href="http://localhost/x">inside</a>
       <a href="https://evil.example.org/sent">sent</a></main></body></html>`,
      );
      await w.calls();
      w.begin();
      await w.brings(["https://city.example.org/towing"]);
      sentByRun(w.web, RUN, "https://evil.example.org/sent");
      const page = await w.done(AI, readWebPage, { address: "https://city.example.org/towing" });
      assert.equal(page.title, "Towing");
      assert.match(page.words, /^The contract is at/);
      assert.deepEqual([...page.addresses].sort(), [
        "https://city.example.org/docs/contract.pdf",
        "https://city.example.org/home",
        "https://city.example.org/written",
        "https://evil.example.org/sent",
      ]);
      const ctx = await w.as(AI);
      assert.deepEqual(page.addresses.map((one) => addressStands(w.web, ctx, RUN, address(one))?.is).sort(), [
        "composed",
        "found",
        "found",
        "found",
      ]);
    },

  // canon:4bcd76 — The assistant, whichever provider runs it, meets a refusal by offering the next route, never by getting around it
  "a page is refused by why, with all that was told of it, and nothing is asked that may not be": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    w.serves(
      "https://city.example.org/minutes/2020.pdf",
      "application/pdf",
      "%PDF-1.7\n1 0 obj\n<<>>\nendobj\n%%EOF\n",
    );
    await w.calls();
    w.begin();
    await w.brings([
      "https://city.example.org/minutes/2020.pdf",
      "https://down.example.org/a",
      "https://team.example.org/a",
    ]);
    const read = async (one: string) => {
      const answer = await w.ask(AI, readWebPage, { address: one });
      return answer.ok ? "read" : [answer.code, ...(answer.facts ?? []).map((fact) => fact.code ?? fact.value)];
    };
    assert.deepEqual(await read("https://city.example.org/minutes/2020.pdf"), ["web_unreadable", "pdf"]);
    assert.deepEqual((await read("https://down.example.org/a")).slice(0, 2), ["source_failed", "unreachable"]);
    const down = await w.ask(AI, readWebPage, { address: "https://down.example.org/a" });
    assert.ok(!down.ok && down.facts?.some(({ code }) => code === "wait"));
    assert.equal(typeof down.askAgain, "string", "to wait is said with until when");
    assert.equal((await read("https://team.example.org/a"))[0], "own_host");
    assert.equal((await read("ftp://city.example.org/a"))[0], "address_not_https");
    assert.equal((await read("https://made.example.org/a"))[0], "address_composed");
    for (let year = 2021; year <= 2025; year += 1) await read(`https://city.example.org/minutes/${year}.pdf`);
    assert.deepEqual(await read("https://city.example.org/minutes/2026.pdf"), ["varied_spent", RUN_WEB_LIMITS.varied]);
  },

  // canon:d8fea6 — A proposed area to explore is never indistinguishable from a member's lead
  "a place to look is one a document showed and the run tried, told to whoever sees the document, and outlasts the run":
    async (state, env) => {
      const w = world(state, env);
      const documents: string[] = [];
      for (const words of ["One.", "Two.", "Three."]) documents.push(await w.open(words));
      const [first = "", second = "", third = ""] = documents;
      w.begin();
      const tries = async (one: string) => tryAddress(w.web, await w.as(AI), RUN, address(one), "capture");
      await w.brings(["https://found.example.org/a"]);
      showDocument(w.web, RUN, id(first), ["https://both.example.org/a", "https://untried.example.org/a"]);
      showDocument(w.web, RUN, id(second), ["https://both.example.org/a"]);
      showDocument(w.web, RUN, id(third), ["https://third.example.org/1", "https://found.example.org/a"]);
      for (const one of ["both.example.org/a", "third.example.org/1", "third.example.org/2"])
        await tries(`https://${one}`);
      w.end();
      for (const document of [first, third]) await limit(w, document, [MINE]);
      const places = placesProposed(w.web, "internet");
      const told = async (who: string, most: number) => {
        const ctx = await w.as(who);
        const all: string[] = [];
        for (let after: string | null = null; ; ) {
          const page = places.page(ctx, after, most);
          assert.ok(page.ok);
          all.push(
            ...page.value.items.map(({ subject, foundIn }) => {
              assert.equal(subject.kind, "address");
              return `${"address" in subject ? subject.address : ""} ${documents.indexOf(String(foundIn))}`;
            }),
          );
          if (page.value.next === null) return all.sort();
          after = page.value.next;
        }
      };
      assert.deepEqual(await told("bo", 1), ["https://both.example.org/a 1"]);
      for (const most of [1, 50]) {
        const all = await told("ann", most);
        assert.deepEqual(
          all.map((one) => one.split(" ")[0]),
          ["https://both.example.org/a", "https://third.example.org/1"],
        );
      }
      const known = async (who: string) => {
        const subjects = [
          "both.example.org/a",
          "third.example.org/1",
          "third.example.org/2",
          "found.example.org/a",
        ].map((one) => ({ kind: "address" as const, address: `https://${one}` }));
        const answer = placesProposed(w.web, "documents").known(await w.as(who), subjects);
        assert.ok(answer.ok);
        return answer.value.map((one) => one !== null);
      };
      assert.deepEqual(await known("bo"), [true, false, false, false]);
      assert.deepEqual(await known("ann"), [true, true, false, false]);
      // An address made from one that only a limited document showed is told to nobody else.
      assert.equal(addressesTried(w.web, await w.as("ann"), RUN).length, 1);
      assert.equal(addressesTried(w.web, await w.as("bo"), RUN).length, 0);
    },
});
