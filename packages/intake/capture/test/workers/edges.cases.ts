// What a page, a request and a document say once something behind them stops, changes or goes: parts given up, an end
// told once, a letter kept, a verdict not guessed, and nothing told by a position.
import assert from "node:assert/strict";
import { supplySourceLogin, withdrawSourceLogin } from "@civicsmith/intake-fetch";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { looksUnder } from "@civicsmith/slice-looks";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  admitPulled,
  answerSuggestion,
  approveRedaction,
  archiveEntries,
  askForCapture,
  captureRequests,
  captureUnder,
  companionOf,
  digestsOf,
  expungeDocument,
  fileOnItsOwn,
  heldAt,
  heldCaptures,
  linksOf,
  linkVerdicts,
  observationsOf,
  type Pulled,
  partsOf,
  type Redactor,
  redactDocument,
  redactionsOf,
  repeatsOf,
  requestCapture,
  requestsEnded,
  requestsToPause,
  requestsUnder,
  retryCaptureRequest,
  reviewForRelease,
  suggestHeldCapture,
  waitingFiles,
  withdrawCaptureRequest,
} from "../../contract.ts";
import { zip } from "./archives.ts";
import {
  actor,
  bytesOf,
  type CallerName,
  DAY,
  FACT,
  GIVEN,
  HOUR,
  html,
  id,
  MINUTE,
  NOTHING,
  PAGE,
  refusedWith,
  rowsOf,
  stand,
  TIPS,
  value,
  type World,
  world,
} from "./support.ts";

type Who = CallerName | CallContext;
const SITE = "https://records.example.gov";
const HTML = { "content-type": "text/html" };
const text = (body: string) => ({ headers: { "content-type": "text/plain" }, body });
const LATER = { page: "as_served", weighing: FACT, purpose: NOTHING, archiveSave: "declined" } as const;
const SWEEP = { directed: "act", kind: "sweep", act: id("SWEEP-1") } as const;
const brought = async (w: World, body: string | Uint8Array, given = {}, who: CallerName = "ann"): Promise<string> =>
  value(await w.bring(who, body, given)).document;
const expunge = async (w: World, document: string) =>
  value(await w.ask("ann", expungeDocument, { document, ground: { ground: "unlawful_to_hold" }, reason: "found" }));
const mine = async (w: World, who: Who) =>
  (await w.done(who, captureRequests, { which: "all", after: null, limit: 50 })).items;
const later = (w: World, who: Who, address: string) => w.done(who, askForCapture, { address, ...LATER });
const cautions = async (w: World, document: string) => (await w.done("ann", reviewForRelease, { document })).cautions;

/** A page of so many images, each taking longer to come than an answer waits. */
function slowPage(w: World, images: number): void {
  const body = html(Array.from({ length: images }, (_, i) => `<img src="/p${i}.png">`).join(""));
  w.net.on(PAGE, { headers: HTML, body });
  w.net.on(/\/p\d+\.png$/, ({ address }) => {
    w.clock.advance(9000);
    return { headers: { "content-type": "image/png" }, body: address };
  });
}

const LOGIN_WANTED = { status: 401, headers: { "www-authenticate": "Basic" } };
const isSigned = ({ headers }: { readonly headers: readonly { readonly name: string }[] }) =>
  headers.some(({ name }) => name === "authorization");
/** A member signed in for real, and a login of theirs for the site. */
async function signedIn(w: World) {
  const fay = await w.founder();
  await w.capture(fay, `${SITE}/other`);
  const { id: login } = await w.done(fay, supplySourceLogin, {
    host: "records.example.gov",
    whose: "own",
    login: { kind: "password", name: "ann", password: "opens" },
    charge: null,
  });
  return { fay, login, signIn: { login, chargeShown: null } };
}

/** What an act says that takes every format, and whose looks have not failed. */
const ANY = { formats: null, archives: "not_yet" } as const;

export const Cases = casesObject({
  // canon:mqs8ht — A failed supporting file is recorded as failed
  // canon:61jach — A rendered capture's completeness is stated apart from its grade
  "a page whose act stops before all its parts came says which it lacks, and is made of what is held": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    await w.capture("bo", `${SITE}/other`);
    stand(w, "sweep", "SWEEP-1", "bo");
    slowPage(w, 4);
    const order = {
      address: PAGE,
      directedBy: SWEEP,
      look: { kind: "sweep", act: SWEEP.act },
      ...LATER,
      ...ANY,
    } as const;
    const outcome = value(await captureUnder(w.capturing, await w.as("scheduler"), order));
    if (outcome.outcome !== "captured") assert.fail(outcome.outcome);
    const { document } = outcome;
    assert.equal(outcome.page?.outstanding, 3);
    w.here.acts.clear();
    await w.settle();
    assert.deepEqual((await w.heldBy("bo", document)).page, {
      rendered: null,
      partsHeld: 1,
      partsNotHeld: [{ why: "fetch_failed", count: 3 }],
      outstanding: 0,
      shell: false,
    });
    const { items } = await w.done("bo", partsOf, { document, after: null, limit: 9 });
    assert.deepEqual(
      items.map(({ held }) => held !== null),
      [true, false, false, false],
    );
    assert.ok((await cautions(w, document)).includes("page_incomplete"));
    assert.deepEqual(rowsOf(w, "named_file"), []);
    const made = value(await companionOf(w.capturing, await w.as("bo"), document));
    assert.equal(made.unavailable, 3);
  },

  // canon:gh4hs4 — A captured page's outbound links are evidence, never blanked and never left live
  "a page that names more than a page is read for is held, and says that none of it was taken up": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const body = Array.from({ length: 10_050 }, (_, i) => `<img src="/${i}.png">`).join("");
    w.net.on(PAGE, { headers: HTML, body: html(body) });
    const { document, page } = await w.captured("ann", PAGE);
    assert.deepEqual(page?.partsNotHeld, [{ why: "too_many_references", count: 10_050 }]);
    assert.ok((await cautions(w, document)).includes("page_incomplete"));
    await w.settle();
    const ctx = await w.as("bo");
    refusedWith(await w.ask("bo", linksOf, { document, after: null, limit: 5 }), "page_over_bound");
    refusedWith(await companionOf(w.capturing, ctx, document), "page_over_bound");
    assert.equal(value(digestsOf(w.capturing, ctx, document)).identity, sha256(html(body)));
  },

  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "a page judged while its parts were coming is made once its request is withdrawn": async (state, env) => {
    const w = await world(state, env, { unscanned: true });
    slowPage(w, 3);
    const { document, capture } = await w.captured("ann", PAGE);
    w.here.clear.add(capture);
    // The judgment comes while a call still works on the parts.
    w.state.storage.sql.exec(`UPDATE "${requestTable(w)}" SET due = ${w.clock.now() + HOUR}`);
    await w.judge(document);
    const links = () => w.ask("bo", linksOf, { document, after: null, limit: 5 });
    refusedWith(await links(), "not_derived_yet");
    const [request] = await mine(w, "ann");
    await w.done("ann", withdrawCaptureRequest, { request: request?.request ?? "" });
    await w.settle();
    assert.equal((await links()).ok, true);
  },

  // canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
  "a run's request tried again keeps the end it was told of until it ends anew, and expires as before": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { fay, signIn } = await signedIn(w);
    const { run, ctx } = await w.runFor(fay);
    stand(w, "run", run, "fay");
    w.net.on(PAGE, (request) => (isSigned(request) ? "requests_spent" : LOGIN_WANTED));
    const asking = { address: PAGE, page: "as_served" } as const;
    const asked = await w.done(ctx, requestCapture, { ...asking, signIn: null });
    await w.settle();
    const ended = (after: Parameters<typeof requestsEnded>[1] = null) => requestsEnded(w.capturing, after, 9);
    const told = ended();
    assert.deepEqual(
      told.ended.map((one) => [one.request, one.state]),
      [[asked.request, "refused"]],
    );
    refusedWith(await w.ask(ctx, requestCapture, { ...asking, signIn }), "login_not_directed");
    assert.deepEqual(ended(), told);
    stand(w, "run", run, "fay", { directsLogin: () => true });
    const from = w.clock.now();
    const again = await w.done(ctx, requestCapture, { ...asking, signIn });
    assert.deepEqual([again.request, again.state], [asked.request, "needs_login"]);
    const expires = Date.parse(again.expires ?? "") - DAY;
    assert.ok(from <= expires && expires <= w.clock.now(), again.expires ?? "never");
    assert.deepEqual(ended(), told);
    w.clock.advance(DAY);
    await w.settle();
    assert.equal((await mine(w, ctx))[0]?.state, "expired");
    assert.deepEqual(
      ended(told.next).ended.map((one) => one.state),
      ["expired"],
    );
    assert.equal(ended().ended.length, 1);
  },

  // canon:drdgpk — Supply your own source login so a refused capture can succeed
  "a login refused once the document is in leaves it held, and what is left waits for another": async (state, env) => {
    const w = await world(state, env);
    const { fay, login, signIn } = await signedIn(w);
    w.net.on(PAGE, (request) => {
      if (!isSigned(request)) return LOGIN_WANTED;
      w.net.waits = (async () => {
        await null;
        w.net.waits = null;
        await w.done(fay, withdrawSourceLogin, { login });
      })();
      return { headers: HTML, body: html('<img src="/a.png">') };
    });
    assert.equal((await w.capture(fay, PAGE)).outcome, "not_captured");
    const [refused] = await mine(w, fay);
    const went = await w.done(fay, retryCaptureRequest, { request: refused?.request ?? "", signIn });
    assert.deepEqual([went.state, went.outstanding], ["needs_login", 1]);
    assert.equal((await w.heldBy("ann", went.document ?? "")).address, PAGE);
    await w.settle();
    assert.deepEqual(
      (await mine(w, fay)).find(({ request }) => request === went.request),
      went,
    );
  },

  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  "only what would stand still is told before a member leaves, and it goes on by itself when they are back": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.net.on(PAGE, { headers: { "content-type": "application/zip" }, body: zip({ name: "a.txt", body: "one" }) });
    await w.captured("ann", PAGE);
    w.net.on(`${SITE}/b`, text("b"));
    const asked = await later(w, "ann", `${SITE}/b`);
    const listed = value(requestsToPause(w.capturing, await w.as("bo"), actor("ann"), null, 9)).items;
    assert.deepEqual(
      listed.map(({ request }) => request),
      [asked.request],
    );
    w.here.gone.add("ann");
    await w.settle();
    assert.deepEqual(
      (await mine(w, "bo")).map(({ request, state: stands }) => [request, stands]),
      [[asked.request, "paused"]],
    );
    w.here.gone.delete("ann");
    assert.deepEqual(await mine(w, "bo"), []);
    assert.equal((await mine(w, "ann")).find(({ request }) => request === asked.request)?.state, "waiting");
    // Any act sets the alarm for whatever is owed.
    await later(w, "ann", `${SITE}/other`);
    await w.settle();
    assert.equal((await mine(w, "ann")).find(({ request }) => request === asked.request)?.state, "captured");
  },

  // canon:cxrek2 — One log, one shape for every level, and one place where a row is appended
  "the first look at an address finds nothing changed, whatever a member said was published there": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    await brought(w, "as I was told", { arrival: { ...GIVEN, where: { address: PAGE } } });
    w.net.on(PAGE, text("as it is"));
    const change = async () => {
      const { document } = await w.captured("ann", PAGE);
      const looked = looksUnder(w.looks, await w.as("bo"), { kind: "capture", document }, null, 9);
      return value(looked).items.map((look) => look.change);
    };
    assert.deepEqual(await change(), ["first"]);
    w.net.on(PAGE, text("as it is now"));
    w.clock.advance(MINUTE);
    assert.deepEqual(await change(), ["changed"]);
  },

  "what a member is told of a capture that ended says that it is short only where it is": async (state, env) => {
    const w = await world(state, env);
    const family = '<img src="/a-1.png" srcset="/a-1.png 1x, /a-2.png 2x">';
    w.net.on(PAGE, { headers: HTML, body: html(family) });
    w.net.on(/\/a-\d\.png$/, { headers: { "content-type": "image/png" }, body: "a" });
    const page = await later(w, "ann", PAGE);
    const inner = zip({ name: "torn.txt", body: "x", bad: true });
    const archives = {
      whole: zip({ name: "a.txt", body: "one" }),
      torn: inner,
      deep: zip({ name: "i.zip", body: inner }),
    };
    for (const [name, body] of Object.entries(archives)) {
      w.net.on(`${SITE}/${name}`, { headers: { "content-type": "application/zip" }, body });
      await later(w, "ann", `${SITE}/${name}`);
    }
    await w.settle();
    const told = (await w.items("ann")).map(({ summary }) => [summary.values.address, summary.code]);
    assert.deepEqual(Object.fromEntries(told), {
      [PAGE]: "captured",
      [`${SITE}/whole`]: "captured",
      [`${SITE}/torn`]: "not_whole",
      [`${SITE}/deep`]: "not_whole",
    });
    const [held] = (await mine(w, "ann")).filter(({ request }) => request === page.request);
    assert.equal((await cautions(w, held?.document ?? "")).includes("page_incomplete"), false);
  },

  // canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
  // canon:2r9zeb — Archive
  "a file cut from an archive keeps its letter once the archive goes, and the archive its place once the file does":
    async (state, env) => {
      const w = await world(state, env);
      const body = zip({ name: "in.zip", body: zip({ name: "a.txt", body: "one" }) }, { name: "b.txt", body: "two" });
      w.net.on(PAGE, { headers: { "content-type": "application/zip" }, body });
      const { document } = await w.captured("ann", PAGE);
      await w.settle();
      const entries = (of: string) =>
        w.done("ann", archiveEntries, { document: of, state: null, after: null, limit: 9 });
      const within = async (of: string, name: string): Promise<string> => {
        const found = (await entries(of)).entries.items.find((entry) => entry.name === name)?.state;
        return found?.entry === "filed" && found.document !== null ? found.document : assert.fail(name);
      };
      const inner = await within(document, "in.zip");
      const deep = await within(inner, "a.txt");
      const beside = await within(document, "b.txt");
      await expunge(w, beside);
      const listed = await entries(document);
      assert.equal(listed.counts.filed, 2);
      assert.deepEqual(listed.entries.items.find(({ name }) => name === "b.txt")?.state, {
        entry: "filed",
        document: null,
      });
      await expunge(w, document);
      for (const one of [inner, deep]) {
        const { grade } = await w.heldBy("bo", one);
        assert.deepEqual([grade.letter, grade.rests], ["B", "container"]);
        await w.vouch("ann", one);
      }
      await expunge(w, inner);
      assert.equal((await w.heldBy("bo", deep)).grade.letter, "B");
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:m3nb22 — A count is a disclosure
  "a position never tells that something the caller may not see is there": async (state, env) => {
    const w = await world(state, env);
    const limited = await brought(w, "in confidence", { limitedTo: [TIPS] });
    const open = await brought(w, "for all");
    const held = { of: null, which: "held", limit: 5 } as const;
    for (const after of [limited, "INFO-none"]) {
      refusedWith(await w.ask("cy", heldCaptures, { ...held, after }), "position_malformed");
      refusedWith(await w.ask("cy", repeatsOf, { document: open, after, limit: 5 }), "position_malformed");
    }
    assert.equal((await w.ask("bo", heldCaptures, { ...held, after: limited })).ok, true);
    const theirs = await later(w, "ann", PAGE);
    for (const after of [theirs.request, "CREQ-none"]) {
      refusedWith(await w.ask("bo", captureRequests, { which: "all", after, limit: 5 }), "position_malformed");
      refusedWith(requestsUnder(w.capturing, SWEEP, after, 5), "position_malformed");
      refusedWith(requestsToPause(w.capturing, await w.as("bo"), actor("cy"), after, 5), "position_malformed");
    }
  },

  // canon:c3bj1m — Contemporaneity is established by four routes, strongest first
  // canon:216a0t — Whether the held target is the version the page pointed at has three answers
  "a page a member saved says nothing of when it was retrieved, until its source serves it": async (state, env) => {
    const w = await world(state, env);
    w.net.on(`${SITE}/agenda`, { headers: HTML, body: html("the agenda") });
    await w.captured("ann", `${SITE}/agenda`);
    w.clock.advance(DAY);
    const body = html('<a href="https://records.example.gov/agenda">agenda</a>');
    const arrival = { ...GIVEN, where: { address: PAGE } };
    const document = await brought(w, body, { name: "p.html", mediaType: "text/html", arrival });
    w.clock.advance(DAY);
    await w.capture("bo", `${SITE}/agenda`);
    await w.settle();
    const verdict = async () => {
      const [link] = (await w.done("bo", linksOf, { document, after: null, limit: 5 })).items;
      return [link?.verdict?.verdict, link?.verdict?.basis];
    };
    assert.deepEqual(await verdict(), ["undetermined", null]);
    w.net.on(PAGE, { headers: HTML, body });
    assert.equal((await w.capture("bo", PAGE)).outcome, "already_held");
    w.clock.advance(DAY);
    await w.capture("bo", `${SITE}/agenda`);
    await w.settle();
    assert.deepEqual(await verdict(), ["contemporaneous", "both_sides"]);
  },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "an expunged document's digest is in no row left, the verdicts on links to it included": async (state, env) => {
    const w = await world(state, env);
    w.net.on(`${SITE}/agenda`, { headers: HTML, body: html("the agenda") });
    const target = await w.captured("ann", `${SITE}/agenda`);
    w.clock.advance(DAY);
    w.net.on(PAGE, { headers: HTML, body: html('<a href="/agenda">agenda</a>') });
    const { document } = await w.captured("ann", PAGE);
    w.clock.advance(DAY);
    await w.capture("bo", `${SITE}/agenda`);
    await w.settle();
    const verdicts = () => w.done("bo", linkVerdicts, { document, index: 0 });
    assert.deepEqual((await verdicts()).at(-1)?.rests, [target.capture]);
    await expunge(w, target.document);
    await w.settle();
    assert.deepEqual(await verdicts(), []);
    // The log keeps its looks: they are not capture's to remove.
    const left = rowsOf(w, "").filter((row) => JSON.stringify(row).includes(target.capture));
    assert.deepEqual(left, []);
  },

  "a copy of no source keeps the instant it came into the record, however often it comes again": async (state, env) => {
    const w = await world(state, env);
    const document = await brought(w, "a letter");
    const stated = await brought(w, "a notice", { arrival: { ...GIVEN, where: { address: PAGE } } });
    const at = w.clock.now();
    w.clock.advance(DAY);
    await brought(w, "a letter", {}, "bo");
    await brought(w, "a notice", { arrival: { ...GIVEN, where: { address: PAGE } } }, "bo");
    for (const [one, body, by] of [
      [document, "a letter", "no_address"],
      [stated, "a notice", "stated"],
    ] as const) {
      const { items } = await w.done("bo", heldAt, { at: { capture: sha256(body) }, after: null, limit: 5 });
      const came = new Date(at).toISOString();
      assert.deepEqual(
        items.map((version) => [version.document, version.by, version.at, version.last]),
        [[one, by, came, came]],
      );
    }
  },

  // canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
  "a stranger's note is kept where the bytes were held already, and so is the next one's": async (state, env) => {
    const w = await world(state, env);
    const body = "a letter handed over";
    const document = await brought(w, body);
    value(await waitingFiles(w.capturing).put(sha256(body), bytesOf(body)));
    const pull = async (note: string | null, receipt: string) => {
      const ctx = await w.as("bo");
      const pulled: Pulled = {
        capture: sha256(body),
        bytes: bytesOf(body).length,
        name: null,
        mediaType: null,
        evidence: "document",
        letter: "C",
        weighing: FACT,
        purpose: NOTHING,
        limitedTo: null,
        receipt,
        note,
      };
      return value(w.inTx("bo", (tx) => admitPulled(w.capturing, tx, ctx, pulled)));
    };
    assert.equal((await pull("look at page three", "knock-1")).outcome, "already_held");
    await pull("and at page nine", "knock-2");
    await pull(null, "knock-3");
    assert.equal((await w.heldBy("cy", document)).note, "look at page three");
    const { items } = await w.done("cy", observationsOf, { document, after: null, limit: 9 });
    assert.deepEqual(
      items.map(({ note }) => note),
      [null, "and at page nine", "look at page three"],
    );
  },

  // canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
  // canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
  "a copy the team holds openly already cannot stay limited, and why each was approved is kept": async (state, env) => {
    const w = await world(state, env, { redactor: copying(() => bytesOf("lives at [removed]")) });
    const document = await brought(w, "lives at 12 Elm", { limitedTo: [TIPS] });
    const [one, two] = [await redact(w, document), await redact(w, document)];
    const approve = (redaction: string, copyTo: "team" | "as_original", reason: string) =>
      w.ask("ann", approveRedaction, { redaction, copyTo, reason });
    const open = value(await approve(one, "team", "it is clean now")).approved?.document;
    refusedWith(await approve(two, "as_original", "for us alone"), "held_openly", { items: [open] });
    const { redactions } = await w.done("bo", redactionsOf, { document });
    assert.deepEqual(redactions.map(({ approved }) => approved?.document ?? null).sort(), [open, null].sort());
    assert.deepEqual(
      rowsOf(w, "redaction").flatMap(({ approved }) =>
        approved === null ? [] : [JSON.parse(String(approved)).reason],
      ),
      ["it is clean now"],
    );
  },

  // canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
  "an archive is opened whichever way it became a document: a page's part, or a redacted copy": async (state, env) => {
    const w = await world(state, env, { redactor: copying(() => zip({ name: "left.txt", body: "left" })) });
    w.net.on(PAGE, { headers: HTML, body: html('<img src="/a.zip"><img src="/in.html">') });
    const part = zip({ name: "a.txt", body: "one" });
    w.net.on(`${SITE}/a.zip`, { headers: { "content-type": "application/zip" }, body: part });
    w.net.on(`${SITE}/in.html`, { headers: HTML, body: html("within") });
    const { document: page } = await w.captured("ann", PAGE);
    const file = async (body: string | Uint8Array) =>
      (await w.done("ann", fileOnItsOwn, { page, part: sha256(body), weighing: FACT })).document;
    const filed = await file(part);
    assert.notEqual((await w.heldBy("ann", await file(html("within")))).page, null);
    const original = await brought(w, zip({ name: "left.txt", body: "left" }, { name: "out.txt", body: "out" }));
    const redaction = await redact(w, original);
    const done = await w.done("ann", approveRedaction, { redaction, copyTo: "team", reason: "it is clean" });
    await w.settle();
    for (const document of [filed, done.approved?.document ?? ""]) {
      const { counts } = await w.done("bo", archiveEntries, { document, state: null, after: null, limit: 5 });
      assert.deepEqual([counts.filed + counts.already_held, counts.waiting], [1, 0]);
    }
  },

  // canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
  "a suggestion a member took up is not put to them again, but for something else that connects the two": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await brought(w, "a letter");
    const question = w.question();
    const suggest = (connects: readonly string[]) =>
      w.done("run", suggestHeldCapture, { document, question, reason: "both name the vote", connects });
    const made = await suggest(["vote 7"]);
    await w.done("ann", answerSuggestion, { suggestion: made.suggestion, taken: true });
    assert.deepEqual(await suggest(["vote 7"]), made);
    assert.notEqual((await suggest(["vote 7", "vote 9"])).suggestion, made.suggestion);
  },
});

const requestTable = (w: World): string =>
  String(
    w.state.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%capture%' AND name LIKE '%request'")
      .toArray()[0]?.name,
  );

const redact = async (w: World, document: string): Promise<string> =>
  (
    await w.done("ann", redactDocument, {
      document,
      removals: [{ place: { at: "page", page: 0 }, class: "home_address", reason: "a private person's" }],
      copy: { made: "here", shownElsewhere: "refuse" },
    })
  ).redaction;

/** A redactor whose copy is what it is given. */
function copying(copy: () => Uint8Array): Redactor {
  const told = { leftOut: [], unsought: [], stillShown: [], unread: [] };
  return async () => ({ ok: true, value: { bytes: copy(), mediaType: "text/plain", ...told } });
}
