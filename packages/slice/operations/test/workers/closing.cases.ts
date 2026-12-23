// What a removed document closes; what rests on one that is to be limited; and what the packages around ask.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  actHistory,
  actsResting,
  addressClosed,
  checkNow,
  draftSweep,
  namedRequests,
  newsAfter,
  plantRequest,
  ratifySweep,
  resumeRequest,
  stopAct,
  sweepRuns,
  takeVersion,
  watchDocument,
  watchedReader,
  watchReader,
} from "../../contract.ts";
import { looks, watchOf } from "./looking.cases.ts";
import { plant } from "./requesting.cases.ts";
import {
  DAY,
  DUES,
  from,
  HOUR,
  HUSH,
  id,
  linksPage,
  MINUTE,
  page,
  request,
  SITE,
  sweep,
  TIPS,
  WEEK,
  world,
} from "./support.ts";
import { list } from "./watching.cases.ts";

const MINUTES = `${SITE}/council/minutes.txt`;
const TEXT = "The council met on 4 May.\n\nThe fee is 40 dollars.\n";
const asked = { page: "as_served", archiveSave: "declined", until: null } as const;

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:m3nb22 — A count is a disclosure
  "expunging a document stops every act that would fetch it again, tells who is behind each, and closes its address":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.fetched("ann", MINUTES, TEXT);
      const team = await watchOf(w, "bo", document);
      const hidden = await watchOf(w, "sam", document, HUSH);
      const { request: planted } = await plant(w, "cy", { addresses: [`${SITE}/first.txt`, MINUTES] }, DUES);
      await w.settle();
      assert.equal(addressClosed(w.operating, MINUTES), false);
      await w.expunge(document);
      for (const address of [MINUTES, MINUTES.replace("https", "http")])
        assert.equal(addressClosed(w.operating, address), true);
      const made = w.asked.length;
      await w.pass(2 * WEEK);
      assert.equal(
        w.asked.filter((one) => one.startsWith(SITE)).length,
        w.asked.slice(0, made).filter((one) => one.startsWith(SITE)).length,
      );

      const [stopped] = (await list(w, "ann")).items;
      assert.deepEqual([stopped?.watch, stopped?.against], [team.watch, null]);
      assert.ok(stopped !== undefined && !stopped.running.runs && stopped.running.why.includes("stopped"));
      const [entry] = (await w.done("sam", actHistory, { act: hidden.watch, after: null, limit: 5 })).items;
      assert.ok(entry?.did === "stopped");
      assert.deepEqual([entry.by, entry.code], [null, "document_removed"]);
      const told = async (who: "ann" | "bo" | "cy" | "sam") =>
        (await w.items(who))
          .filter(({ kind }) => String(kind.name) === "act_stopped_with_document")
          .map(({ subject }) => subject.id);
      assert.deepEqual(
        [await told("ann"), await told("bo"), await told("cy"), await told("sam")],
        [[], [team.watch], [planted], [hidden.watch]],
      );
      // The looks made stay, and name it no longer.
      assert.deepEqual(
        (await looks(w, "bo", team.watch)).map((one) => [one.found.found, one.document]),
        [["unchanged", null]],
      );

      const other = await w.read("Another text.\n", from(`${SITE}/council/other.txt`));
      assert.equal(await w.refused("ann", checkNow, { act: team.watch }), "address_closed");
      assert.equal(await w.refused("cy", resumeRequest, { request: planted }), "address_closed");
      assert.equal(
        await w.refused("ann", plantRequest, { fields: request({ addresses: [MINUTES] }), project: null }),
        "address_closed",
      );
      assert.equal(await w.refused("ann", watchDocument, { document: other, project: null, ...asked }), "accepted");

      // A sweep passes it over.
      w.pages.set(`${SITE}/council/list`, { type: "text/html", body: linksPage([MINUTES, "Minutes"]) });
      const { sweep: name, version } = await w.done("ann", draftSweep, { fields: sweep(), project: TIPS });
      await w.done("ann", ratifySweep, { sweep: name, version });
      await w.settle();
      const [run] = (await w.done("ann", sweepRuns, { sweep: name, after: null, limit: 5 })).items;
      assert.deepEqual([run?.skipped.address_closed, run?.fetched], [1, []]);
      assert.ok(!w.asked.slice(made).includes(MINUTES));

      // A redirect leads to it no more than an act does.
      w.pages.set(`${SITE}/council/other.txt`, { to: MINUTES });
      const [watching] = (await list(w, "ann", { address: `${SITE}/council/other.txt` })).items;
      assert.ok(watching !== undefined);
      const { looks: led } = await w.done("ann", checkNow, { act: watching.watch });
      assert.equal(led[0]?.found.found, "not_followed");

      // A member's own act opens it, and a watch is then of what that brought in.
      const again = await w.fetched("ann", MINUTES, TEXT);
      assert.notEqual(again, document);
      assert.equal(addressClosed(w.operating, MINUTES), false);
      const stands = await w.done("ann", watchDocument, { document: again, project: null, ...asked });
      assert.deepEqual([stands.watch.watch, stands.watch.against, stands.stood], [team.watch, again, false]);
    },
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "expunging a limited document stops only what is judged against it, and closes nothing": async (state, env) => {
    const w = await world(state, env);
    const open = await w.fetched("ann", MINUTES, TEXT);
    const team = await watchOf(w, "ann", open);
    const limited = await w.read("The minutes as they came in confidence.\n", from(MINUTES));
    await w.limit("ann", limited, [DUES]);
    const own = await w.done("ann", watchDocument, { document: limited, project: DUES, ...asked });
    await w.expunge(limited);
    assert.equal(addressClosed(w.operating, MINUTES), false);
    const standing = watchReader(w.operating).standing;
    assert.deepEqual([standing(id(team.watch))?.ended, standing(id(own.watch.watch))?.ended], [false, true]);
    assert.equal(standing(id("NREQ-1")), null);
  },
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "what rests on a document outside its projects is named, a stopped act not among it, which is then shown to who sees the document alone":
    async (state, env) => {
      const w = await world(state, env);
      const address = `${SITE}/council/tip.txt`;
      const document = await w.read("A page a clerk gave.\n", from(address));
      const team = await watchOf(w, "bo", document);
      const own = await watchOf(w, "ann", document, TIPS);
      const resting = actsResting(w.operating);
      assert.deepEqual(resting([document], [TIPS], []), [team.watch]);
      assert.deepEqual(resting([document], [DUES], []), [team.watch, own.watch]);
      assert.deepEqual(resting([id("INFO-2026-aaaaaaaaaaaaaaaa")], [TIPS], []), []);
      await w.done("bo", stopAct, { act: team.watch, reason: null });
      assert.deepEqual(resting([document], [TIPS], []), []);
      await w.limit("ann", document, [TIPS]);
      assert.deepEqual((await list(w, "cy")).items, []);
      assert.equal(await w.refused("cy", actHistory, { act: team.watch, after: null, limit: 1 }), "act_unknown");
      assert.equal(watchReader(w.operating).seen(await w.as("cy"), id(team.watch)), false);
      assert.equal(watchReader(w.operating).seen(await w.as("bo"), id(own.watch)), true);
    },
  // canon:c3bj1m — Contemporaneity is established by four routes, strongest first
  // canon:m3nb22 — A count is a disclosure
  "only the team's own watch says that an address was watched without a break": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, TEXT);
    const watched = watchedReader(w.operating);
    const start = w.clock.now();
    const at = (ms: number) => new Date(start + ms).toISOString() as never;
    await watchOf(w, "ann", document, TIPS);
    await w.pass(3 * WEEK);
    assert.equal(watched(MINUTES, at(DAY), at(8 * DAY)), null, "a project's watch tells nobody");
    const { watch } = await watchOf(w, "ann", document);
    await w.pass(2 * WEEK);
    const since = 3 * WEEK;
    assert.equal(watched(MINUTES, at(since + DAY), at(since + 8 * DAY)), true);
    assert.equal(watched(MINUTES, at(DAY), at(since + 8 * DAY)), null);
    w.pages.set(MINUTES, { status: 403 });
    await w.done("ann", checkNow, { act: watch });
    await w.pass(MINUTE);
    w.pages.set(MINUTES, { type: "text/plain", body: TEXT });
    await w.done("ann", checkNow, { act: watch });
    const end = w.clock.now() - start;
    assert.equal(watched(MINUTES, at(since + DAY), at(end)), null, "a look that did not reach it");
    w.pages.set(MINUTES, { type: "text/plain", body: "The council met on 4 May, and the fee is gone.\n" });
    await w.done("ann", checkNow, { act: watch });
    await w.pass(HOUR);
    await w.done("ann", checkNow, { act: watch });
    assert.equal(watched(MINUTES, at(since + DAY), at(w.clock.now() - start)), false);
  },
  // canon:txwjk4 — Data a step looked for and found later is brought to the step and its questions, and the earlier look stays
  "news is told once, in order, to each that keeps its own place": async (state, env) => {
    const w = await world(state, env);
    w.pages.set(`${SITE}/budget.txt`, { type: "text/plain", body: TEXT });
    const { request: name } = await plant(w, "ann", {}, TIPS);
    await w.settle();
    w.pages.set(`${SITE}/budget.txt`, { type: "text/plain", body: "The budget is 55 dollars and no more.\n" });
    await w.pass(DAY + HOUR);
    const all = newsAfter(w.operating, null, 10);
    assert.deepEqual(
      all.news.map((one) => [one.act, one.project, one.news]),
      [
        [name, TIPS, "first"],
        [name, TIPS, "changed"],
      ],
    );
    const one = newsAfter(w.operating, null, 1);
    assert.deepEqual(newsAfter(w.operating, one.next, 10).news, all.news.slice(1));
    assert.deepEqual(newsAfter(w.operating, all.next, 10), { news: [], next: all.next });
    const changed = String(all.news[1]?.document);
    await w.done("ann", takeVersion, { act: name, document: changed });
    const [held] = (await w.done("ann", namedRequests, page())).items;
    assert.equal(held?.against, changed);
  },
});
