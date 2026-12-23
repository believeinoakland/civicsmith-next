// What a capture says of how its bytes came: a site with only http, the team's browser down or full, a page that asks
// for a sign-in in a document's place, what came signed in, and which attestations an arrival is owed.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { looksUnder } from "@civicsmith/slice-looks";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  approveRedaction,
  archiveEntries,
  captureAddress,
  captureRequests,
  expungeDocument,
  fileOnItsOwn,
  partsOf,
  type Redactor,
  redactDocument,
  requestCapture,
  retryCaptureRequest,
} from "../../contract.ts";
import { zip } from "./archives.ts";
import {
  bytesOf,
  type CallerName,
  FACT,
  HOUR,
  html,
  isSigned,
  MINUTE,
  NOTHING,
  openedFor,
  PAGE,
  refusedWith,
  rowsOf,
  signedInAt,
  stand,
  value,
  type World,
  world,
} from "./support.ts";

const HTML = { "content-type": "text/html" };
const TEXT = { "content-type": "text/plain" };
const OLD = "http://old.example.gov/minutes";
const OLD_HTTPS = "https://old.example.gov/minutes";
const SIGN_IN = html('<form><input name="who"><input type="password" name="word"></form>');
const SHELL = `<!doctype html><html><head></head><body><div id="root"></div><script>${"window.app=1;".repeat(300)}</script></body></html>`;
const LOGIN_WANTED = { status: 401, headers: { "www-authenticate": "Basic" } };
const DOWN = { ok: false, code: "browser-stopped" } as const;

const mine = async (w: World, who: Parameters<World["done"]>[0]) =>
  (await w.done(who, captureRequests, { which: "all", after: null, limit: 20 })).items;
/** How many places members are remembered at. */
const placesLeft = (w: World): number =>
  [...w.team.members.values()].reduce((count, { places }) => count + places.size, 0);
const looks = async (w: World, who: CallerName) =>
  value(looksUnder(w.looks, await w.as(who), { kind: "capture", document: null, project: null }, null, 10)).items;

export const Cases = casesObject({
  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  "a copy from a site with only http says so and is held at C, until one over https gives the same bytes": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.net.on(OLD, { headers: { ...TEXT, etag: '"1"' }, body: "the old minutes" });
    const { document, grade } = await w.captured("ann", OLD);
    assert.deepEqual([grade.letter, grade.rests, grade.unprotected], ["C", "fetched", true]);
    const again = await w.capture("bo", OLD);
    assert.equal(again.outcome === "already_held" && again.grade.unprotected, true);
    w.net.on(OLD_HTTPS, { headers: TEXT, body: "the old minutes" });
    const better = await w.capture("cy", OLD);
    if (better.outcome !== "already_held") assert.fail(better.outcome);
    // canon:h8jsex — A capture with receipts by more than one route takes the strongest grade among them
    assert.deepEqual([better.document, better.grade.letter, better.grade.unprotected], [document, "B", false]);
  },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  "an address named over https whose site has only http is captured, says so and is held at C": async (state, env) => {
    const w = await world(state, env);
    w.net.on(OLD, { headers: TEXT, body: "as posted" });
    const { grade } = await w.captured("ann", OLD_HTTPS);
    assert.deepEqual([grade.letter, grade.rests, grade.unprotected], ["C", "fetched", true]);
    assert.deepEqual(w.net.asked().slice(0, 2), [OLD_HTTPS, OLD]);
  },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  "what lies in, or was served with, what came unprotected is unprotected too, and stays so once that is gone": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.net.on(OLD, { headers: HTML, body: html('<img src="/seal.png">') });
    w.net.on("http://old.example.gov/seal.png", { headers: { "content-type": "image/png" }, body: "a seal" });
    const page = (await w.captured("ann", OLD)).document;
    const part = await w.done("bo", fileOnItsOwn, { page, part: sha256("a seal"), weighing: FACT });
    assert.deepEqual([part.grade.letter, part.grade.unprotected], ["C", true]);
    const packed = "http://old.example.gov/all.zip";
    w.net.on(packed, { headers: { "content-type": "application/zip" }, body: zip({ name: "a.txt", body: "one" }) });
    const archive = (await w.captured("ann", packed)).document;
    await w.settle();
    const { entries } = await w.done("ann", archiveEntries, { document: archive, state: null, after: null, limit: 5 });
    const entry = entries.items[0]?.state;
    const file = (entry?.entry === "filed" && entry.document) || "";
    const noted = async () => {
      const { grade } = await w.heldBy("ann", file);
      return [grade.letter, grade.unprotected];
    };
    assert.deepEqual(await noted(), ["C", true]);
    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", expungeDocument, { document: archive, ground, reason: "found out" });
    assert.deepEqual(await noted(), ["C", true]);
  },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  "a source's refusal says whether it came unprotected, to whoever asked and in the look": async (state, env) => {
    const w = await world(state, env);
    w.net.on(OLD, { status: 404 });
    w.net.on(PAGE, { status: 404 });
    for (const [address, unprotected] of [
      [OLD_HTTPS, true],
      [PAGE, false],
    ] as const) {
      const outcome = await w.capture("ann", address);
      if (outcome.outcome !== "not_captured") assert.fail(outcome.outcome);
      assert.deepEqual([outcome.reason, outcome.unprotected], ["not_found", unprotected]);
      const look = (await looks(w, "ann")).at(-1);
      assert.deepEqual([look?.state, look?.detail?.values], ["looked_absent", { status: 404, unprotected }]);
    }
  },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  "a part that came with pages over http stands in for none of a later page's": async (state, env) => {
    const w = await world(state, env);
    const css = "https://old.example.gov/site.css";
    const styled = (name: string) => ({
      headers: HTML,
      body: html(`<link rel="stylesheet" href="${css}"><p>${name}</p>`),
    });
    const style = (body: string) => ({ headers: { "content-type": "text/css" }, body });
    w.net.on(css.replace("https:", "http:"), style("body{}"));
    for (const name of ["one", "two"]) {
      w.net.on(`http://old.example.gov/${name}`, styled(name));
      assert.equal((await w.captured("ann", `https://old.example.gov/${name}`)).grade.unprotected, true);
    }
    w.net.on("https://old.example.gov/three", styled("three"));
    w.net.on(css, style("body{color:red}"));
    const { document, grade } = await w.captured("ann", "https://old.example.gov/three");
    const { items } = await w.done("ann", partsOf, { document, after: null, limit: 5 });
    assert.deepEqual([grade.letter, grade.unprotected], ["B", false]);
    assert.deepEqual([items[0]?.reused, items[0]?.held?.capture], [false, sha256("body{color:red}")]);
  },

  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  "while the team's browser is down or full a capture waits and says which, and no look says the source failed": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.net.on(PAGE, { headers: TEXT, body: "the minutes" });
    w.team.down = DOWN;
    const first = await w.capture("ann", PAGE);
    if (first.outcome !== "going_on") assert.fail(first.outcome);
    assert.deepEqual([first.doing, first.browser], ["waiting", "browser_down"]);
    assert.equal(first.until, new Date(w.clock.now() + 5 * MINUTE).toISOString());
    w.team.down = { ok: false, code: "browser-absent" };
    w.clock.advance(5 * MINUTE);
    await w.settle();
    const [waits] = await mine(w, "ann");
    assert.deepEqual([waits?.state, waits?.browser], ["waiting", "browser_down"]);
    assert.equal(waits?.until, new Date(w.clock.now() + HOUR).toISOString());
    assert.deepEqual(await looks(w, "ann"), []);
    w.team.down = null;
    w.clock.advance(HOUR);
    await w.settle();
    const [held] = await mine(w, "ann");
    assert.deepEqual([held?.state, held?.browser], ["captured", null]);
  },

  "a browser that stops as a file or a part comes is no failure of the source, which is asked again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const plain = "https://records.example.gov/plain";
    const stops = "browser-stopped";
    w.net.on(plain, { headers: TEXT, body: ["half of"], breaks: stops });
    const outcome = await w.capture("ann", plain);
    assert.equal(outcome.outcome === "going_on" && outcome.browser, "browser_down");
    w.net.on(plain, { headers: TEXT, body: "all of it" });
    w.net.on(PAGE, { headers: HTML, body: html('<img src="/a.png">') });
    w.net.on("https://records.example.gov/a.png", { body: "a", breaks: stops });
    const page = await w.captured("ann", PAGE);
    assert.equal(page.page?.outstanding, 1);
    // What a page still lacks is told with what it waits for, and until when.
    const [waits] = await mine(w, "ann");
    assert.deepEqual([waits?.state, waits?.browser], ["captured", "browser_down"]);
    assert.equal(waits?.until, new Date(w.clock.now() + 5 * MINUTE).toISOString());
    w.net.on("https://records.example.gov/a.png", { body: "a" });
    w.clock.advance(5 * MINUTE);
    await w.settle();
    const { items } = await w.done("ann", partsOf, { document: page.document, after: null, limit: 5 });
    assert.equal(items[0]?.held?.capture, sha256("a"));
    const [whole] = await mine(w, "ann");
    assert.deepEqual([whole?.outstanding, whole?.browser, whole?.until], [0, null, null]);
    const request = (await mine(w, "ann")).find(({ address }) => address === plain);
    assert.equal((await w.heldBy("ann", request?.document ?? "")).capture, sha256("all of it"));
    assert.deepEqual(await looks(w, "ann"), []);
  },

  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  // canon:v4374t — A shell is recognized and not captured as evidence
  "what stops the browser each time is asked for three times and no more, and what was served is kept": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [app, file, page] = ["app", "file", "page"].map((name) => `https://records.example.gov/${name}`) as [
      string,
      string,
      string,
    ];
    const seen = html("<p>one</p><p>two</p>");
    w.net.on(PAGE, { headers: HTML, body: seen });
    w.net.on(app, { headers: HTML, body: SHELL });
    w.net.on(file, { headers: TEXT, body: ["half of"], breaks: "browser-stopped" });
    w.net.on(page, { headers: HTML, body: html('<img src="/a.png"><img src="/b.png">') });
    w.net.on("https://records.example.gov/a.png", { body: "a", breaks: "browser-stopped" });
    w.net.on("https://records.example.gov/b.png", { body: "b" });
    w.team.stopsAt = ({ what }) => what === "rendered";
    await w.capture("ann", PAGE, { page: "as_seen" });
    for (const address of [app, file, page]) await w.capture("ann", address);
    assert.deepEqual(
      (await mine(w, "ann")).map((one) => one.browser),
      Array(4).fill("browser_down"),
    );
    for (const later of [5 * MINUTE, HOUR, 24 * HOUR, 24 * HOUR]) {
      w.clock.advance(later);
      await w.settle();
    }
    assert.equal(w.team.visits.filter(({ what }) => what === "rendered").length, 6);
    assert.equal(w.net.asked().filter((address) => address === file).length, 3);
    const of = async (address: string) => (await mine(w, "ann")).find((one) => one.address === address);
    const kept = await of(PAGE);
    const held = await w.heldBy("ann", kept?.document ?? "");
    assert.deepEqual([kept?.state, held.capture, held.page?.rendered], ["captured", sha256(seen), null]);
    const why = async (address: string) => {
      const refusal = (await of(address))?.refusal;
      return typeof refusal === "object" ? [refusal?.why, refusal?.reason, refusal?.next[0]?.step] : [];
    };
    assert.deepEqual(await why(app), ["application_shell", "browser_stopped", undefined]);
    assert.deepEqual(await why(file), ["browser_stopped", null, "own_browser"]);
    const lacking = await of(page);
    assert.deepEqual([lacking?.state, lacking?.outstanding], ["captured", 0]);
    const parts = await w.done("ann", partsOf, { document: lacking?.document ?? "", after: null, limit: 5 });
    assert.deepEqual(
      parts.items.map((part) => part.held?.capture ?? null),
      [null, sha256("b")],
    );
  },

  "a host whose name leads to a private network brings nothing, and says so": async (state, env) => {
    const w = await world(state, env);
    w.team.privately.add("records.example.gov");
    const outcome = await w.capture("ann", PAGE);
    assert.equal(outcome.outcome === "not_captured" && outcome.why, "private_address");
    assert.equal((await looks(w, "ann"))[0]?.condition, "private_address");
  },

  // canon:sm9h8n — A refused source is explained in plain words, with what was tried and the one next step a member can take
  "a page that asks for a password in a document's place is a refusal, and a sign-in box on the page asked is not":
    async (state, env) => {
      const w = await world(state, env);
      const door = "https://records.example.gov/sign-in";
      w.net.on(PAGE, { status: 302, headers: { location: `${door}?back=1` } });
      w.net.on(`${door}?back=1`, { headers: HTML, body: SIGN_IN });
      const outcome = await w.capture("ann", PAGE);
      if (outcome.outcome !== "not_captured") assert.fail(outcome.outcome);
      assert.deepEqual([outcome.why, outcome.reason, outcome.status], ["source_refused", "login", 200]);
      assert.deepEqual(outcome.next[0], { step: "sign_in" });
      // Where it led is told, since that page is captured when it is named.
      assert.equal(outcome.target, `${door}?back=1`);
      assert.deepEqual(rowsOf(w, "document"), []);
      // The page itself, when it is what a member asks for.
      w.net.on(door, { headers: HTML, body: SIGN_IN });
      assert.equal((await w.captured("ann", door)).capture, sha256(SIGN_IN));
      // A site that only moved to https, with its sign-in box on every page.
      w.net.on("http://www.boxed.example.gov/a", { headers: HTML, body: SIGN_IN });
      w.net.on("https://www.boxed.example.gov/a", {
        status: 301,
        headers: { location: "https://boxed.example.gov/a/" },
      });
      w.net.on("https://boxed.example.gov/a/", { headers: HTML, body: `${SIGN_IN}<p>a` });
      assert.equal((await w.captured("ann", "http://www.boxed.example.gov/a")).grade.letter, "B");
      // One built in the browser, that shows nothing but the box.
      const built = "https://records.example.gov/app";
      w.net.on(built, { headers: HTML, body: SHELL });
      w.team.shown.set(built, { html: `${SIGN_IN}<h1>Sign in</h1><p>Sign in to go on.</p>`, asksPassword: true });
      const shown = await w.capture("ann", built);
      assert.equal(shown.outcome === "not_captured" && shown.reason, "login");
      assert.equal(shown.outcome === "not_captured" && shown.target, null);
    },

  // canon:xvfx4f — Grade C is a capture through a web archive, or a citation with no archived bytes
  // canon:rfv6pz — Capture a page as a visitor saw it, from a web archive, or from a Drive link
  "an archive's copy of the page asked for is captured with its sign-in box, named, rendered or filed by its port":
    async (state, env) => {
      const w = await world(state, env);
      const original = "http://records.example.gov:80/minutes/2026-03";
      const copy = html('<form><input type="password" name="word"></form><p>the minutes of March</p>');
      const drawn = copy.replace("March", "March, drawn");
      w.net.on(/^https:\/\/web\.archive\.org\/web\//, {
        headers: {
          ...HTML,
          "memento-datetime": "Wed, 01 Apr 2026 00:00:00 GMT",
          link: `<${original}>; rel="original"`,
        },
        body: copy,
      });
      const named = await w.captured("ann", `https://web.archive.org/web/20260401000000/${PAGE}`);
      assert.deepEqual([named.capture, named.grade.letter], [sha256(copy), "C"]);
      w.net.on(PAGE, "unreachable");
      for (let i = 0; i < 3; i += 1) await w.capture("ann", PAGE);
      w.net.on(/^https:\/\/web\.archive\.org\/cdx\//, {
        headers: { "content-type": "application/json" },
        body: JSON.stringify([
          ["urlkey", "timestamp", "original", "mimetype", "statuscode", "digest", "length"],
          ["gov,example,records)/minutes/2026-03", "20260401000000", original, "text/html", "200", "AAAA", "11"],
        ]),
      });
      const served = await w.capture("ann", PAGE);
      assert.equal(served.outcome === "already_held" && served.document, named.document);
      w.team.shown.set(original, { html: drawn, asksPassword: true });
      const shown = await w.captured("ann", PAGE, { page: "as_seen" });
      assert.deepEqual([shown.capture, shown.grade.letter], [sha256(drawn), "C"]);
    },

  // canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  "what came signed in keeps no secret, waits where the source asks again, and forgets the place once removed": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const fay = await w.founder();
    const signIn = await signedInAt(w, fay);
    const [data, seal] = ["https://records.example.gov/data?key=1", "https://records.example.gov/seal?of=a"];
    const page = html(`<img src="${seal}"><p>one</p><p>two</p>`);
    w.net.on(PAGE, (request) => (isSigned(request) ? { headers: HTML, body: page } : LOGIN_WANTED));
    w.net.on(data, { body: "{}" });
    w.net.on(seal, { headers: { "content-type": "image/png" }, body: "a seal" });
    w.team.shown.set(PAGE, { html: page, parts: [{ url: data }, { url: seal, kind: "image" }] });
    const owner = [...w.team.members.keys()][0] ?? "";
    w.team.forgottenBySource(owner as Parameters<World["team"]["forgottenBySource"]>[0], `own ${signIn.place.site}`);
    const args = { address: PAGE, page: "as_seen", weighing: FACT, purpose: NOTHING, archiveSave: "declined" } as const;
    const asked = await w.done(fay, captureAddress, { ...args, signIn });
    assert.equal(asked.outcome === "going_on" && asked.doing, "needs_login");
    const [request] = await mine(w, fay);
    refusedWith(
      await w.ask(fay, retryCaptureRequest, {
        request: request?.request ?? "",
        signIn: { ...signIn, secret: `secret-other-${owner}` as typeof signIn.secret },
      }),
      "secret_other",
    );
    const again = await signedInAt(w, fay);
    const went = await w.done(fay, retryCaptureRequest, { request: request?.request ?? "", signIn: again });
    assert.deepEqual([went.state, went.outstanding], ["captured", 0]);
    const document = went.document ?? "";
    const { items } = await w.done(fay, partsOf, { document, after: null, limit: 9 });
    // Each thing the page loaded is one part, the one it names by its whole address.
    assert.deepEqual(items.map(({ address, kind }) => [address, kind]).sort(), [
      ["https://records.example.gov/data", "other"],
      [PAGE, "served_page"],
      [seal, "image"],
    ]);
    assert.equal(JSON.stringify([rowsOf(w, "request"), rowsOf(w, "arrival")]).includes("secret-"), false);
    const part = await w.done("bo", fileOnItsOwn, { page: document, part: sha256("a seal"), weighing: FACT });
    assert.equal(part.outcome, "captured");
    assert.equal(w.team.members.get(owner)?.places.size, 1);
    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done(fay, expungeDocument, { document, ground, reason: "found out" });
    await w.settle();
    assert.equal(w.team.members.get(owner)?.places.size ?? 0, 0);
  },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  "a page whose parts were finished through a second sign-in forgets both places once removed, as does a part of it":
    async (state, env) => {
      const w = await world(state, env);
      const fay = await w.founder();
      const parts = ["https://records.example.gov/a.png", "https://records.example.gov/b.png"];
      w.net.on(PAGE, (request) =>
        isSigned(request)
          ? { headers: HTML, body: html(parts.map((part) => `<img src="${part}">`).join("")) }
          : LOGIN_WANTED,
      );
      // Each part takes longer than a call may run, so each call brings one in.
      for (const part of parts)
        w.net.on(part, () => {
          w.clock.advance(11 * MINUTE);
          return { headers: { "content-type": "image/png" }, body: part };
        });
      const args = { address: PAGE, page: "as_served", weighing: FACT, purpose: NOTHING } as const;
      const bySecond = async () => {
        const own = await signedInAt(w, fay);
        await w.done(fay, captureAddress, { ...args, archiveSave: "declined", signIn: own });
        const [begun] = await mine(w, fay);
        assert.equal(begun?.state, "needs_login");
        const team = await signedInAt(w, fay, "team");
        const went = await w.done(fay, retryCaptureRequest, { request: begun?.request ?? "", signIn: team });
        assert.deepEqual([went.state, went.outstanding, placesLeft(w)], ["captured", 0, 2]);
        return went.document ?? "";
      };
      const expunged = async (document: string) => {
        await w.done(fay, expungeDocument, { document, ground: { ground: "unlawful_to_hold" }, reason: "found out" });
        await w.settle();
        assert.equal(placesLeft(w), 0);
      };
      await expunged(await bySecond());
      const page = await bySecond();
      const part = await w.done(fay, fileOnItsOwn, { page, part: sha256(parts[1] ?? ""), weighing: FACT });
      await expunged(part.document);
    },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  "a page removed while its first part comes through a second sign-in forgets that place too": async (state, env) => {
    const w = await world(state, env);
    const fay = await w.founder();
    const part = "https://records.example.gov/a.png";
    w.net.on(PAGE, (request) => {
      if (!isSigned(request)) return LOGIN_WANTED;
      w.clock.advance(11 * MINUTE);
      return { headers: HTML, body: html(`<img src="${part}">`) };
    });
    const args = { address: PAGE, page: "as_served", weighing: FACT, purpose: NOTHING } as const;
    const own = await signedInAt(w, fay);
    await w.done(fay, captureAddress, { ...args, archiveSave: "declined", signIn: own });
    const [begun] = await mine(w, fay);
    assert.deepEqual([begun?.state, begun?.outstanding], ["needs_login", 1]);
    const team = await signedInAt(w, fay, "team");
    const ground = { ground: "unlawful_to_hold" } as const;
    let removed = false;
    w.net.on(part, () => {
      w.net.waits = (async () => {
        await null;
        w.net.waits = null;
        await w.done(fay, expungeDocument, { document: begun?.document ?? "", ground, reason: "found out" });
        removed = true;
      })();
      return { headers: { "content-type": "image/png" }, body: "a" };
    });
    await w.done(fay, retryCaptureRequest, { request: begun?.request ?? "", signIn: team });
    assert.equal(removed, true);
    await w.settle();
    assert.equal(placesLeft(w), 0);
  },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a page whose first part a second sign-in asked for in vain, or as the call was stopped, forgets that place too":
    async (state, env) => {
      const w = await world(state, env);
      const fay = await w.founder();
      const [part, held] = ["https://records.example.gov/a.png", "https://held.example.org/a.png"];
      w.net.on(PAGE, (request) => {
        if (!isSigned(request)) return LOGIN_WANTED;
        w.clock.advance(11 * MINUTE);
        return { headers: HTML, body: html(`<img src="${part}">`) };
      });
      w.net.on(held, { status: 429 });
      const args = { address: PAGE, page: "as_served", weighing: FACT, purpose: NOTHING } as const;
      for (const answers of ["leads to a host that is held", "stops"] as const) {
        const own = await signedInAt(w, fay);
        await w.done(fay, captureAddress, { ...args, archiveSave: "declined", signIn: own });
        const [begun] = await mine(w, fay);
        assert.deepEqual([begun?.state, begun?.outstanding], ["needs_login", 1]);
        await w.capture("ann", held);
        let asked = 0;
        w.net.on(part, (request) => {
          asked += isSigned(request) ? 1 : 0;
          if (answers === "stops") throw new Error("the call was stopped");
          return { status: 302, headers: { location: held } };
        });
        const request = { request: begun?.request ?? "", signIn: await signedInAt(w, fay, "team") };
        const goesOn = w.done(fay, retryCaptureRequest, request);
        if (answers === "stops") await assert.rejects(goesOn);
        else assert.equal((await goesOn).state, "needs_login");
        assert.deepEqual([asked, placesLeft(w)], [1, 2]);
        const ground = { ground: "unlawful_to_hold" } as const;
        await w.done(fay, expungeDocument, { document: begun?.document ?? "", ground, reason: "found out" });
        await w.settle();
        assert.equal(placesLeft(w), 0);
      }
    },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  "a run's page fetched at a place whose opening ended before it was drawn, and finished at another, forgets both":
    async (state, env) => {
      const w = await world(state, env);
      const fay = await w.founder();
      const { run, ctx } = await w.runFor(fay);
      stand(w, "run", run, "fay", { directsLogin: () => true });
      const page = html("<p>one</p><p>two</p>");
      // Her own browser is known from a call of hers.
      await w.capture(fay, "https://records.example.gov/other");
      let takes = 16 * MINUTE;
      w.net.on(PAGE, (request) => {
        if (!isSigned(request)) return LOGIN_WANTED;
        w.clock.advance(takes);
        return { headers: HTML, body: page };
      });
      const asking = { address: PAGE, page: "as_seen" } as const;
      await w.done(ctx, requestCapture, { ...asking, signIn: null });
      await w.settle();
      const teams = await openedFor(w, fay, run, await signedInAt(w, fay, "team"));
      refusedWith(await w.ask(ctx, requestCapture, { ...asking, signIn: teams }), "opening_over");
      takes = 0;
      const own = await openedFor(w, fay, run, await signedInAt(w, fay));
      await w.done(ctx, requestCapture, { ...asking, signIn: own });
      await w.settle();
      const [held] = (await w.done(ctx, captureRequests, { which: "all", after: null, limit: 5 })).items;
      assert.deepEqual([held?.state, placesLeft(w)], ["captured", 2]);
      const ground = { ground: "unlawful_to_hold" } as const;
      await w.done(fay, expungeDocument, { document: held?.document ?? "", ground, reason: "found out" });
      await w.settle();
      assert.equal(placesLeft(w), 0);
    },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  "a page fetched at one place, and fetched anew at another before it was filed, forgets both places once removed":
    async (state, env) => {
      const w = await world(state, env);
      const fay = await w.founder();
      const page = html("<p>one</p><p>two</p>");
      w.net.on(PAGE, (request) => {
        if (!isSigned(request)) return LOGIN_WANTED;
        w.team.down = DOWN;
        return { headers: HTML, body: page };
      });
      const args = { address: PAGE, page: "as_seen", weighing: FACT, purpose: NOTHING } as const;
      const own = await signedInAt(w, fay);
      await w.done(fay, captureAddress, { ...args, archiveSave: "declined", signIn: own });
      const [begun] = await mine(w, fay);
      assert.deepEqual([begun?.state, begun?.document], ["needs_login", null]);
      w.team.down = null;
      w.net.on(PAGE, (request) => (isSigned(request) ? { headers: HTML, body: page } : LOGIN_WANTED));
      const team = await signedInAt(w, fay, "team");
      const went = await w.done(fay, retryCaptureRequest, { request: begun?.request ?? "", signIn: team });
      assert.deepEqual([went.state, placesLeft(w)], ["captured", 2]);
      const ground = { ground: "unlawful_to_hold" } as const;
      await w.done(fay, expungeDocument, { document: went.document ?? "", ground, reason: "found out" });
      await w.settle();
      assert.equal(placesLeft(w), 0);
    },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  "a file cut from an archive fetched signed in forgets the place too, once it is removed by itself": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const fay = await w.founder();
    const signIn = await signedInAt(w, fay);
    const packed = "https://records.example.gov/all.zip";
    w.net.on(packed, { headers: { "content-type": "application/zip" }, body: zip({ name: "a.txt", body: "one" }) });
    const args = { page: "as_served", weighing: FACT, purpose: NOTHING, archiveSave: "declined" } as const;
    const got = await w.done(fay, captureAddress, { address: packed, ...args, signIn });
    if (got.outcome !== "captured") assert.fail(got.outcome);
    await w.settle();
    const { entries } = await w.done(fay, archiveEntries, {
      document: got.document,
      state: null,
      after: null,
      limit: 5,
    });
    const entry = entries.items[0]?.state;
    const document = (entry?.entry === "filed" && entry.document) || "";
    const places = () => [...w.team.members.values()].map((member) => member.places.size);
    assert.deepEqual(places(), [1]);
    await w.done(fay, expungeDocument, { document, ground: { ground: "unlawful_to_hold" }, reason: "found out" });
    await w.settle();
    assert.deepEqual(
      places().filter((kept) => kept > 0),
      [],
    );
  },

  // canon:bm1s5j — The system's own capture works signed in, on a site with a sign-in form on its page included
  "a part that came with a page signed in to stands in for none of a public page's": async (state, env) => {
    const w = await world(state, env);
    const fay = await w.founder();
    const signIn = await signedInAt(w, fay);
    const css = "https://records.example.gov/site.css";
    w.net.on(css, (request) => ({
      headers: { "content-type": "text/css" },
      body: isSigned(request) ? "body{color:red}" : "body{}",
    }));
    const args = { page: "as_served", weighing: FACT, purpose: NOTHING, archiveSave: "declined" } as const;
    const [one, two, three] = ["one", "two", "three"].map((name) => {
      const address = `https://records.example.gov/${name}`;
      w.net.on(address, { headers: HTML, body: html(`<link rel="stylesheet" href="/site.css"><p>${name}</p>`) });
      return address;
    }) as [string, string, string];
    for (const address of [one, two]) await w.done(fay, captureAddress, { address, ...args, signIn });
    const { document } = await w.captured("ann", three);
    const { items } = await w.done("ann", partsOf, { document, after: null, limit: 5 });
    assert.deepEqual([items[0]?.reused, items[0]?.held?.capture], [false, sha256("body{}")]);
  },

  // canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
  "what a person gave is owed a second timestamp, and so is its redacted copy; what was fetched is not": async (
    state,
    env,
  ) => {
    const redactor: Redactor = async () => ({
      ok: true,
      value: {
        bytes: bytesOf("a cut"),
        mediaType: "text/plain",
        leftOut: [],
        unsought: [],
        stillShown: [],
        unread: [],
      },
    });
    const w = await world(state, env, { redactor });
    w.net.on(PAGE, { headers: TEXT, body: "the minutes" });
    const owes = async (document: string) => (await w.heldBy("ann", document)).grade.owed.includes("day_end_timestamp");
    assert.equal(await owes((await w.captured("ann", PAGE)).document), false);
    // A second sighting that a person gave is owed it too.
    const seen = value(await w.bring("ann", "the minutes"));
    assert.equal(seen.outcome, "already_held");
    assert.equal(await owes(seen.document), true);
    const given = value(await w.bring("ann", "a letter"));
    assert.equal(await owes(given.document), true);
    const site = "http://old.example.gov/posted";
    const posted = value(
      await w.bring("bo", "posted", { arrival: { came: "given", from: "a clerk", where: { address: site } } }),
    );
    assert.equal((await w.heldBy("bo", posted.document)).address, site);
    const { redaction } = await w.done("ann", redactDocument, {
      document: given.document,
      removals: [{ place: { at: "page", page: 0 }, class: "home_address", reason: "a private person's" }],
      copy: { made: "here", shownElsewhere: "refuse" },
    });
    const approved = await w.done("ann", approveRedaction, { redaction, copyTo: "team", reason: "it is clean" });
    assert.equal(await owes(approved.approved?.document ?? ""), true);
  },
});
