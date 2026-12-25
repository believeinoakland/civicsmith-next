// By whose act a fetch may be made, for whom and over which addresses: every refusal of an order, each before anything
// is sent, and what the fetch then presents as.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  archiveRows,
  fetchAddress,
  judgeOrder,
  keepBrowser,
  type Mandate,
  type Order,
  type PublicAddress,
  registerMandateReader,
  registerUnattendedGate,
} from "../../contract.ts";
import { headerIn } from "./internet.ts";
import {
  at,
  BROWSERS,
  bounds,
  type CallerName,
  named,
  PAGE,
  RUN,
  refusedWith,
  START,
  stand,
  under,
  value,
  type World,
  world,
} from "./support.ts";

/** Judges the order and makes the fetch in the same call: both refuse alike, with nothing sent, tried or booked. */
async function refused(w: World, who: CallerName, order: Order, code: string): Promise<void> {
  const ctx = await w.as(who);
  refusedWith(judgeOrder(w.fetching, ctx, order), code);
  refusedWith(await fetchAddress(w.fetching, ctx, order, bounds({ routes: "any" })), code, { tried: [], next: [] });
  assert.deepEqual(w.net.sent, [], `${who} sent nothing`);
}

/** Fetches, answering what the request to the source presented as and for whom it is recorded. */
async function presented(w: World, who: CallerName, order: Order, browser?: string | null) {
  const answer = value(await fetchAddress(w.fetching, await w.as(who, browser), order, bounds()));
  const sent = w.net.sent.at(-1);
  return {
    browser: headerIn(sent?.headers ?? [], "user-agent"),
    told: answer.observed.presented,
    member: answer.made.onBehalfOf as string,
    directedBy: answer.made.directedBy,
  };
}

async function begun(state: DurableObjectState): Promise<World> {
  const w = await world(state);
  w.net.on(PAGE, { body: "minutes" });
  return w;
}

export const Cases = casesObject({
  // canon:rrsk3k — A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does
  "an address with no act behind it is a member's own to name, in their own call": async (state) => {
    const w = await begun(state);
    for (const who of ["run", "scheduler", "operator", "stranger"] as const)
      await refused(w, who, named(), "fetch_not_callers");
    assert.deepEqual(await presented(w, "ann", named()), {
      browser: BROWSERS.ann,
      told: true,
      member: "ann",
      directedBy: { directed: "none" },
    });
  },

  // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
  "nothing is asked of a source where only a reading is made for a member who is away": async (state) => {
    const w = await begun(state);
    for (const kind of ["request", "run", "sweep", "follow", "import"] as const) stand(w, kind, "ACT-1", "ann");
    const away = await w.as("away");
    keepBrowser(w.fetching, away);
    await refused(w, "scheduler", under("sweep", "ACT-1"), "browser_unread");
    keepBrowser(w.fetching, await w.as("ann"));
    await refused(w, "away", named(), "fetch_not_callers");
    for (const kind of ["request", "run", "sweep", "follow", "import"] as const)
      await refused(w, "away", under(kind, "ACT-1"), "fetch_not_callers");
    refusedWith(await archiveRows(w.fetching, away, under("sweep", "ACT-1"), at(START)), "fetch_not_callers");
    assert.deepEqual(w.net.sent, []);
  },

  "the assistant fetches under its own run alone, and the operator and a stranger under nothing": async (state) => {
    const w = await begun(state);
    stand(w, "run", RUN, "ann");
    stand(w, "run", "RUN-2", "ann");
    stand(w, "sweep", "SWP-1", "ann");
    keepBrowser(w.fetching, await w.as("ann"));
    await refused(w, "run", under("run", "RUN-2"), "fetch_not_callers");
    await refused(w, "run", under("sweep", "SWP-1"), "fetch_not_callers");
    await refused(w, "operator", under("run", RUN), "fetch_not_callers");
    await refused(w, "stranger", under("sweep", "SWP-1"), "fetch_not_callers");
    const act = { directed: "act", kind: "run", act: RUN };
    assert.deepEqual(await presented(w, "run", under("run", RUN)), {
      browser: BROWSERS.ann,
      told: true,
      member: "ann",
      directedBy: act,
    });
  },

  // canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
  // canon:rrsk3k — A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does
  "an address a run made from one it found is fetched with that said, and refused where more than a date changed or the act is no run":
    async (state) => {
      const w = await begun(state);
      keepBrowser(w.fetching, await w.as("ann"));
      const found = "https://records.example.gov/budget2025.pdf" as PublicAddress;
      const given = { covers: (address: PublicAddress) => address === found, variedFrom: () => found };
      stand(w, "run", RUN, "ann", "", given);
      stand(w, "sweep", "SWP-1", "ann", "", given);
      const series = "https://records.example.gov/budget2024.pdf";
      await refused(w, "run", under("run", RUN, "https://records.example.gov/salaries2024.pdf"), "address_not_covered");
      await refused(w, "scheduler", under("sweep", "SWP-1", series), "address_not_covered");
      for (const address of [series, found]) w.net.on(address, { body: "budget" });
      const act = { directed: "act", kind: "run", act: RUN };
      const varied = { from: found, changed: [{ was: "2025", now: "2024" }] };
      assert.deepEqual((await presented(w, "run", under("run", RUN, series))).directedBy, { ...act, varied });
      assert.deepEqual((await presented(w, "run", under("run", RUN, found))).directedBy, act);
    },

  // canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
  "an act is told whether an address is to be read or captured, and only a run's own call why it may not be": async (
    state,
  ) => {
    const w = await begun(state);
    keepBrowser(w.fetching, await w.as("ann"));
    const moved = "https://records.example.gov/minutes/moved.pdf";
    w.net.on(PAGE, { status: 302, headers: { location: moved } });
    w.net.on(moved, { body: "minutes" });
    const told: string[] = [];
    const whyNot: Mandate["whyNot"] = (address, purpose) =>
      address === PAGE && purpose === "capture" ? "address_undirected" : null;
    const covers: Mandate["covers"] = (address, reached, purpose) => {
      told.push(`${reached} ${purpose} ${address}`);
      return purpose === "read";
    };
    stand(w, "run", RUN, "ann", "", { covers, whyNot });
    const order = under("run", RUN);
    await refused(w, "run", order, "address_undirected");
    await refused(w, "run", under("run", RUN, PAGE.replace("https:", "http:")), "address_undirected");
    await refused(w, "run", under("run", RUN, moved), "address_not_covered");
    for (const who of ["ann", "scheduler"] as const) await refused(w, who, order, "address_not_covered");
    told.length = 0;
    assert.equal((await presented(w, "run", { ...order, purpose: "read" })).member, "ann");
    assert.deepEqual(told, [`asked read ${PAGE}`, `by_redirect read ${moved}`]);
  },

  // canon:rsmtt6 — The instance fetches only what the record's own state authorizes
  "an act not in force directs nothing, nor does one whose reader fails": async (state) => {
    const w = await begun(state);
    keepBrowser(w.fetching, await w.as("ann"));
    await refused(w, "scheduler", under("follow", "FLW-1"), "act_not_in_force");
    refusedWith(
      registerMandateReader(w.fetching, "follow", () => null),
      "mandate_reader_registered",
    );
    w.here.acts.get = () => {
      throw new Error("the act could not be read");
    };
    await refused(w, "scheduler", under("follow", "FLW-1"), "act_not_in_force");
  },

  // canon:dmsfv8 — A request's addresses and a sweep's source constraints are explicit allowlists of origins
  "an address the act does not name is refused, and one the act cannot say of": async (state) => {
    const w = await begun(state);
    keepBrowser(w.fetching, await w.as("ann"));
    stand(w, "sweep", "SWP-1", "ann", "https://clerk.example.org/");
    await refused(w, "scheduler", under("sweep", "SWP-1"), "address_not_covered");
    stand(w, "sweep", "SWP-1", "ann", PAGE, {
      covers: () => {
        throw new Error("the scope could not be read");
      },
    });
    await refused(w, "scheduler", under("sweep", "SWP-1"), "address_not_covered");
  },

  // canon:dmsfv8 — A request's addresses and a sweep's source constraints are explicit allowlists of origins
  "an act is asked of the address as it is fetched, wherever its path goes back": async (state) => {
    const w = await begun(state);
    keepBrowser(w.fetching, await w.as("ann"));
    stand(w, "sweep", "SWP-1", "ann", "https://records.example.gov/minutes/");
    for (const back of ["..", "%2e%2E", ".%2e"])
      await refused(
        w,
        "scheduler",
        under("sweep", "SWP-1", `https://records.example.gov/minutes/${back}/private/x`),
        "address_not_covered",
      );
  },

  // canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
  // canon:4ser98 — Unattended fetching can be paused, and the due slate exported to run by hand
  "a pause stops what the scheduler fetches, but for what finishes a member's own request, and no member's own call":
    async (state) => {
      const w = await begun(state);
      keepBrowser(w.fetching, await w.as("ann"));
      stand(w, "sweep", "SWP-1", "ann");
      stand(w, "request", "REQ-1", "ann", "https://", { finishes: true });
      for (const gate of [false, null]) {
        w.here.gate = gate;
        await refused(w, "scheduler", under("sweep", "SWP-1"), "unattended_paused");
      }
      assert.equal((await presented(w, "scheduler", under("request", "REQ-1"))).member, "ann");
      assert.equal((await presented(w, "bo", under("sweep", "SWP-1"))).member, "ann");
      refusedWith(
        registerUnattendedGate(w.fetching, () => true),
        "unattended_gate_registered",
      );
    },

  // canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
  // canon:rsmtt6 — The instance fetches only what the record's own state authorizes
  "a pause stops the watch on an imported case's docket, and not the bringing in a member asked for": async (state) => {
    const w = await begun(state);
    keepBrowser(w.fetching, await w.as("ann"));
    stand(w, "import", "IMP-watch", "ann");
    stand(w, "import", "IMP-case", "ann", "https://", { finishes: true });
    w.here.gate = false;
    await refused(w, "scheduler", under("import", "IMP-watch"), "unattended_paused");
    assert.deepEqual((await presented(w, "scheduler", under("import", "IMP-case"))).directedBy, {
      directed: "act",
      kind: "import",
      act: "IMP-case",
    });
    w.here.gate = true;
    assert.equal((await presented(w, "scheduler", under("import", "IMP-watch"))).member, "ann");
  },

  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  "a fetch for a member who has left is refused, whoever calls": async (state) => {
    const w = await begun(state);
    keepBrowser(w.fetching, await w.as("ann"));
    stand(w, "follow", "FLW-1", "ann");
    w.here.gone.add("ann");
    for (const who of ["scheduler", "bo"] as const) await refused(w, who, under("follow", "FLW-1"), "member_gone");
    await refused(w, "ann", named(), "member_gone");
  },

  // canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
  // canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
  "a fetch presents as its member's browser was last read, whoever calls, and is refused while it never was": async (
    state,
  ) => {
    const w = await begun(state);
    stand(w, "sweep", "SWP-1", "ann");
    const order = under("sweep", "SWP-1");
    await refused(w, "scheduler", order, "browser_unread");
    // Another member's call keeps their own browser, and tells nothing of ann's.
    keepBrowser(w.fetching, await w.as("bo"));
    await refused(w, "bo", order, "browser_unread");
    keepBrowser(w.fetching, await w.as("run"));
    await refused(w, "scheduler", order, "browser_unread");

    keepBrowser(w.fetching, await w.as("ann", "Mozilla/5.0 (first)"));
    assert.equal((await presented(w, "scheduler", order)).browser, "Mozilla/5.0 (first)");
    assert.equal((await presented(w, "bo", order)).browser, "Mozilla/5.0 (first)");
    // Her own call presents what it carries, and keeps it for when she is away.
    assert.equal((await presented(w, "ann", named(), "Mozilla/5.0 (second)")).browser, "Mozilla/5.0 (second)");
    assert.equal((await presented(w, "scheduler", order)).browser, "Mozilla/5.0 (second)");
  },

  "a browser that presents none is kept as presenting none, and nothing is composed for it": async (state) => {
    const w = await begun(state);
    stand(w, "sweep", "SWP-1", "ann");
    const own = await presented(w, "ann", named(), null);
    assert.deepEqual([own.browser, own.told], [undefined, false]);
    const away = await presented(w, "scheduler", under("sweep", "SWP-1"));
    assert.deepEqual([away.browser, away.told], [undefined, false]);
    // Nothing else sent tells of a browser or of a member.
    assert.deepEqual(w.net.sent.at(-1)?.headers, [{ name: "accept", value: "*/*" }]);
  },

  "judging an order keeps no browser and books nothing": async (state) => {
    const w = await begun(state);
    stand(w, "sweep", "SWP-1", "ann");
    const ctx = await w.as("ann");
    value(judgeOrder(w.fetching, ctx, named()));
    await refused(w, "scheduler", under("sweep", "SWP-1"), "browser_unread");
    w.inTx(() => value(judgeOrder(w.fetching, ctx, named())));
  },

  "nothing is fetched from the team's own hosts, nor from anywhere while those cannot be read": async (state) => {
    const w = await begun(state);
    for (const own of [
      "https://team.example.org/x",
      "https://Team.example.org.:8443/x",
      "https://a.workers.example.org/",
    ])
      await refused(w, "ann", named(own), "own_host");
    w.here.ownHosts = null;
    await refused(w, "ann", named(), "own_host");
    w.here.ownHosts = ["other.example.org"];
    // A name under an own host's is another host.
    w.net.on("https://a.team.example.org/x", { body: "x" });
    assert.equal((await presented(w, "ann", named("https://a.team.example.org/x"))).member, "ann");
  },
});
