import assert from "node:assert/strict";
import { keepBrowser } from "@civicsmith/intake-fetch";
import { registerHeldLater } from "@civicsmith/intake-gathering";
import { sha256 } from "@civicsmith/kernel-grammar";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { createEntity } from "@civicsmith/substrate-entities";
import { eventsFor } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  compareVersions,
  type Followed,
  type FollowLook,
  followLooks,
  followReadings,
  type PortalEntry,
  portalEntries,
  readFollowNow,
  rowsLeftOut,
} from "../../contract.ts";
import {
  at,
  captured,
  DAY,
  follow,
  HOUR,
  handed,
  registerOf,
  released,
  START,
  TIPS,
  value,
  type World,
  world,
} from "./world.ts";

const one = follow(1);
const address = `https://records.example.org/${one}`;
type Reads = Followed["reads"];

async function begun(state: DurableObjectState, env: Parameters<typeof world>[1], reads: Reads, body: string) {
  const w = world(state, env);
  w.fill();
  for (const who of ["ann", "bo"]) keepBrowser(w.fetching, await w.as(who));
  serve(w, body);
  w.moves("made", registerOf(one, { reads }));
  await w.settle();
  return w;
}
const serve = (w: World, body: string, from = address, type = "text/html") => w.here.pages.set(from, { body, type });
/** Lets a day pass, at the end of which the address answers so, and answers the look made and its reading. */
async function next(w: World, body: string, from = address) {
  serve(w, body, from);
  w.clock.advance(DAY);
  await w.settle();
  const [reading] = (await w.done("bo", followReadings, { followed: one, after: null, limit: 1 })).items;
  const looks = (await w.done("bo", followLooks, { followed: one, reading: null, after: null, limit: 9 })).items;
  const look = looks.find((each) => each.address === from) ?? assert.fail();
  return { look, rows: reading?.rows, handed: reading?.handed, judged: judged(look) };
}
const judged = ({ found }: FollowLook): string => (found.found === "changed" ? found.judged : found.found);
const compare = (w: World, look: FollowLook, position: string | null = null, limit = 100) =>
  w.ask("bo", compareVersions, { follow: one, before: look.before ?? "", after: look.document ?? "", position, limit });
const NONE = { added: 0, removed: 0, changed: 0, undetermined: 0 };

/** A docket as a national mirror of courts' registers writes it. */
const docket = (
  rows: readonly (readonly [string, string, string])[],
  number = "3:26-cv-00012",
): string => `<!DOCTYPE html><html><body>
<h1 class="clearfix" data-type="search.Docket" data-id="1"><span class="select-all">A v. B</span></h1>
<p><span class="meta-data-header">Docket Number:</span> <span class="meta-data-value select-all">${number}</span></p>
<div id="docket-entry-table">${rows
  .map(
    ([id, date, text]) =>
      `<div class="row" id="entry-${id}"><div class="col-xs-1">${id}</div><div class="col-xs-3"><p title="${date}">${date}</p></div><div class="col-xs-8">${text}</div></div>`,
  )
  .join("")}</div></body></html>`;

export const Cases = casesObject({
  // canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
  // canon:xpkmpa — Register, of a proceeding
  // canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
  "a proceeding's register is compared entry by entry, and each numbered entry is written as an event of it": async (
    state,
    env,
  ) => {
    const register = { of: "register", address, about: null } as const;
    const rows = [
      ["1", "January 5, 2026", "MOTION to dismiss"],
      ["2", "January 7, 2026", "ORDER on the motion"],
    ] as const;
    const w = await begun(state, env, register, docket(rows));
    // Followed for nothing the registry holds, nothing is handed on, and nobody asks what was left out.
    assert.equal((await next(w, docket(rows))).handed, null);
    assert.deepEqual(await w.ask("bo", rowsLeftOut, { follow: one, after: null, limit: 9 }), {
      ok: false,
      code: "not_of_that_kind",
    });
    const { entity } = await w.done("ann", createEntity, { kind: "proceeding", label: "A v. B", aliases: [] } as never);
    w.moves("changed", registerOf(one, { reads: { ...register, about: { of: "proceeding", id: entity } } }));
    // The page says nothing new, and what it states is handed on for what it is about now.
    const told = await next(w, docket(rows));
    assert.deepEqual([told.judged, told.handed], ["unchanged", { written: 2, moved: 0, lines: 0, leftOut: 0 }]);

    const more = [
      ...rows,
      ["3", "January 9, 2026", "COMPLAINT, amended"],
      ["4", "January 9, 2026", "Minute Entry: a hearing was held"],
    ] as const;
    const added = await next(w, docket(more));
    assert.deepEqual([added.judged, added.rows, added.look.wrote], ["routine", { ...NONE, added: 2 }, null]);
    // The profiles don't tell what kind of event the third entry is.
    assert.deepEqual(added.handed, { written: 1, moved: 0, lines: 0, leftOut: 1 });
    const out = await w.done("bo", rowsLeftOut, { follow: one, after: null, limit: 9 });
    assert.deepEqual(
      out.items.map(({ key, names, why }) => [key, names, why]),
      [["3", null, "word_unread"]],
    );

    const [, second, ...others] = more;
    const amended = await next(
      w,
      docket([["1", "January 6, 2026", "MOTION to dismiss"], second, ...others], "3:26-cv-00012-X"),
    );
    // Another number names the proceeding, and one entry reads another day.
    assert.deepEqual([amended.judged, amended.handed?.moved], ["changed", 1]);
    assert.deepEqual(amended.rows, { ...NONE, changed: 2 });
    const events = await w.done("ann", eventsFor, { entity, kinds: null, from: null, to: null, after: null, limit: 9 });
    assert.deepEqual(events.items.map(({ kind, when }) => [kind, when?.value]).sort(), [
      ["filing", "2026-01-06"],
      ["hearing", "2026-01-09"],
      ["order", "2026-01-07"],
    ]);
  },

  // canon:k96jgc — Following watches and captures, and never says what a change means
  "what differs between two versions is told a page at a time, what a register says of its proceeding first": async (
    state,
    env,
  ) => {
    const page = (filed: string, rows: Parameters<typeof docket>[0]) =>
      docket(rows).replace(
        "</h1>",
        `</h1><p><span class="meta-data-header">Date Filed:</span> <span class="meta-data-value">${filed}</span></p>`,
      );
    const w = await begun(
      state,
      env,
      { of: "register", address, about: null },
      page("January 5th, 2026", [
        ["1", "January 5, 2026", "MOTION"],
        ["2", "January 7, 2026", "ORDER"],
      ]),
    );
    const { look, rows } = await next(
      w,
      page("January 4th, 2026", [
        ["1", "January 5, 2026", "MOTION, corrected"],
        ["3", "January 9, 2026", "REPLY"],
      ]),
    );
    const counts = { added: 1, removed: 1, changed: 2, undetermined: 0 };
    assert.deepEqual([judged(look), rows], ["changed", counts]);
    const all = [];
    for (let position: string | null = null, i = 0; i < 9; i += 1) {
      const some = await compare(w, look, position, 1);
      if (!some.ok) return assert.fail(some.code);
      assert.deepEqual([some.value.counts, some.value.items.length], [counts, 1]);
      all.push(...some.value.items);
      position = some.value.next;
      if (position === null) break;
    }
    assert.deepEqual(
      all.map(({ key, became }) => [key, became]),
      [
        [null, "changed"],
        ["entry:1", "changed"],
        ["entry:3", "added"],
        ["entry:2", "removed"],
      ],
    );
    assert.deepEqual(all[1]?.fields, [{ field: "text", was: "MOTION", now: "MOTION, corrected" }]);
    assert.deepEqual(await compare(w, look, "00", 1), { ok: false, code: "position_malformed" });
    assert.deepEqual(await compare(w, { ...look, before: "INFO-2026-0000000000000000" as never }), {
      ok: false,
      code: "versions_unknown",
    });
    // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
    w.here.kept.add(String(look.document));
    const asked = { follow: one, before: look.before ?? "", after: look.document ?? "", position: null, limit: 9 };
    const told = await w.done("ai", compareVersions, asked);
    assert.deepEqual([told.items, told.next, told.counts, told.membersOnly], [[], null, counts, true]);
    assert.equal((await w.done("bo", compareVersions, asked)).items.length, 4);
  },

  // canon:v4vvtc — What is followed, and how each is read
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a dataset is judged by its rows alone, and an outage is never read as rows gone": async (state, env) => {
    const table = (...rows: string[]) => ["id,name,spent", ...rows].join("\n");
    const w = await begun(state, env, { of: "dataset", address, key: "id" }, table("1,Pier,10", "2,Hall,20"));
    const steps: readonly (readonly [string, string, unknown])[] = [
      [table("2,Hall,20", "1,Pier,10"), "unchanged", NONE],
      [table("1,Pier,10", "2,Hall,20", "3,Quay,30"), "routine", { ...NONE, added: 1 }],
      [table("1,Pier,11", "3,Quay,30"), "changed", { ...NONE, changed: 1, removed: 1 }],
      [table(), "undetermined", { ...NONE, undetermined: 2 }],
      [table("1,Pier,11", "3,Quay,30"), "undetermined", { ...NONE, undetermined: 2 }],
    ];
    for (const [i, [body, found, counts]] of steps.entries()) {
      const { look, rows } = await next(w, body);
      assert.deepEqual([i, judged(look), rows], [i, found, counts]);
    }
  },

  "a dataset of any size is compared, its numbers put away and cleared": async (state, env) => {
    const table = (changed: number) => {
      const rows = Array.from({ length: 450_000 }, (_, i) => `${i},${i === changed ? "x" : "y"}`);
      return `id,v\n${rows.join("\n")}`;
    };
    const w = await begun(state, env, { of: "dataset", address, key: "id" }, table(-1));
    const { rows } = await next(w, table(7));
    assert.deepEqual(rows, { ...NONE, changed: 1 });
    const shelved = state.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE name LIKE '%follow%shelf%' AND type = 'table'")
      .toArray();
    assert.equal(shelved.length, 1);
    const [left] = state.storage.sql.exec(`SELECT count(*) AS n FROM "${shelved[0]?.name}"`).toArray();
    assert.equal(left?.n, 0);
  },

  // canon:b3kt11 — A member may follow a whole policy portal, within each site's terms
  "a portal's entries are listed since when they were, until its page lists others and not them": async (
    state,
    env,
  ) => {
    const second = `${address}/more`;
    const reads = {
      of: "policy_portal",
      listings: [address, second],
      under: ["https://records.example.org/policies/"],
    } as const;
    const page = (...links: readonly (readonly [string, string])[]) =>
      `<html><body><nav><a href="/contact">Contact</a></nav>${links.map(([to, words]) => `<a href="/policies/${to}">${words}</a>`).join("")}</body></html>`;
    const [a, b, c] = [
      ["a.pdf", "Ethics"],
      ["b.pdf", "Records"],
      ["c.pdf", "Travel"],
    ] as const;
    const w = await begun(state, env, reads, page(a, b));
    serve(w, page(c), second);
    const day = (n: number) => at(START + n * DAY).slice(0, 10);
    const entries = async (which: "listed" | "not_held" | "gone") => {
      const all: PortalEntry[] = [];
      for (let after: string | null = null; ; ) {
        const some: { readonly items: readonly PortalEntry[]; readonly next: string | null } = await w.done(
          "bo",
          portalEntries,
          { follow: one, which, after, limit: 1 },
        );
        all.push(...some.items);
        after = some.next;
        if (after === null) return all;
      }
    };
    const told = async (which: "listed" | "not_held" | "gone") =>
      (await entries(which))
        .map(({ address: of, words, since }) => [of.split("/").at(-1), words, since.slice(0, 10)].join(" "))
        .sort();
    // The page that couldn't be reached is asked again by itself.
    w.clock.advance(DAY / 2);
    await w.settle();
    assert.deepEqual(await told("listed"), [
      `a.pdf Ethics ${day(0)}`,
      `b.pdf Records ${day(0)}`,
      `c.pdf Travel ${day(0)}`,
    ]);
    const held = await captured(w, "https://records.example.org/policies/b.pdf", "Records are kept.", "text/plain");
    assert.deepEqual(
      (await entries("listed")).filter((entry) => entry.held !== null).map((entry) => entry.held),
      [held],
    );
    assert.deepEqual((await told("not_held")).length, 2);

    // A page that lists nothing denies nothing.
    const empty = await next(w, page());
    assert.deepEqual([empty.judged, (await told("listed")).length], ["undetermined", 3]);
    const dropped = await next(w, page(b));
    assert.equal(dropped.judged, "undetermined");
    // Its words are read where it was listed last.
    assert.deepEqual(await told("gone"), [`a.pdf Ethics ${day(0)}`]);
    const back = await next(w, page(b, a));
    assert.deepEqual([back.judged, back.rows], ["routine", { ...NONE, added: 1 }]);
    const since = (await entries("listed")).find((entry) => entry.words === "Ethics")?.since ?? "";
    assert.deepEqual([since > at(START + 3 * DAY), await told("gone")], [true, []]);

    // One that only changes its page was listed all along.
    serve(w, page(["d.pdf", "Gifts"]), second);
    const moved = await next(w, page(b, a, c));
    assert.equal(moved.judged, "routine");
    assert.ok((await told("listed")).includes(`c.pdf Travel ${day(0)}`));
    assert.deepEqual(await told("gone"), []);
    // A page taken out of the portal lists nothing any longer.
    w.moves("changed", registerOf(one, { reads: { ...reads, listings: [address] } }));
    assert.deepEqual(
      (await told("gone")).map((entry) => entry.split(" ")[0]),
      ["d.pdf"],
    );
    w.moves("changed", registerOf(one, { reads }));
    await next(w, page(b, a, c));
    assert.deepEqual([(await told("listed")).length, await told("gone")], [4, []]);

    // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
    for (const { listing } of await entries("listed")) w.here.kept.add(listing);
    const shut = await w.done("ai", portalEntries, { follow: one, which: "listed", after: null, limit: 9 });
    assert.deepEqual(
      [shut.items.map(({ words, later }) => words ?? later), shut.membersOnly],
      [[null, null, null, null], true],
    );
    assert.ok((await told("listed")).includes(`c.pdf Travel ${day(0)}`));

    // canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
    const over = await next(w, page(...Array.from({ length: 10_001 }, (_, i) => [`${i}.pdf`, "Rule"] as const)));
    assert.deepEqual([over.judged, over.rows], ["undetermined", { why: "over_limit" }]);
    const refused = (await compare(w, over.look)) as { readonly code?: string; readonly facts?: unknown };
    assert.deepEqual(
      [refused.code, refused.facts],
      [
        "over_limit",
        [
          { name: "size", value: 10_002 },
          { name: "bound", value: 10_000 },
        ],
      ],
    );
  },

  // canon:b7098j — What a search or a standing request finds is listed, not brought in, where the team holds the same data in a later or more final state
  "an entry whose data is held in a final document says so, but to nobody who may not see that document": async (
    state,
    env,
  ) => {
    const under = "https://records.example.org/policies/";
    const reads = { of: "policy_portal", listings: [address], under: [under] } as const;
    const page = `<a href="/policies/draft.csv">Count, preliminary</a><a href="/policies/held.csv">Count, held</a>`;
    const w = await begun(state, env, reads, page);
    await captured(w, `${under}held.csv`, "The count as first given.", "text/plain");
    const final = await handed(w, "ann", null, "The certified count.", [TIPS]);
    value(
      registerHeldLater(w.gathering, async (whom, words) =>
        typeof whom !== "string" && words.startsWith("Count") && heldAndVisible(w.reader, whom, final).ok
          ? [{ document: final as never, standing: "final", words: "certified" }]
          : [],
      ),
    );
    const told = async (who: string) =>
      Object.fromEntries(
        (await w.done(who, portalEntries, { follow: one, which: "listed", after: null, limit: 9 })).items.map(
          ({ words, later }) => [words, later],
        ),
      );
    // Of an entry that is held itself nothing is asked.
    assert.deepEqual(await told("bo"), {
      "Count, preliminary": { document: final, standing: "final", words: "certified" },
      "Count, held": null,
    });
    assert.deepEqual(await told("dee"), { "Count, preliminary": null, "Count, held": null });
  },

  // canon:b3kt11 — A member may follow a whole policy portal, within each site's terms
  "what a portal lists is of its latest page and of the prefixes it names now, though the page is as it was": async (
    state,
    env,
  ) => {
    const portal = (...under: string[]) =>
      ({
        of: "policy_portal",
        listings: [address],
        under: under.map((each) => `https://records.example.org/${each}/`),
      }) as const;
    const page = (...links: string[]) => links.map((to) => `<a href="/${to}">${to}</a>`).join("");
    const w = await begun(state, env, portal("policies"), page("policies/a.pdf", "rules/b.pdf"));
    const listed = async (which: "listed" | "gone") =>
      (await w.done("bo", portalEntries, { follow: one, which, after: null, limit: 50 })).items
        .map(({ address: of, since }) => `${of.split("/").at(-1)} ${since.slice(0, 10)}`)
        .sort();
    const day = (n: number) => at(START + n * DAY).slice(0, 10);
    const older = page("policies/a.pdf", "policies/old.pdf", "rules/b.pdf");
    const latest = page("policies/a.pdf", "policies/new.pdf", "rules/b.pdf");
    w.here.threats.set(sha256(older), ["Win.Test.EICAR_HDB-1"]);
    await next(w, older);
    await next(w, latest);
    await released(w);
    assert.deepEqual(await listed("listed"), [`a.pdf ${day(0)}`, `new.pdf ${day(2)}`]);
    assert.deepEqual(await listed("gone"), [`old.pdf ${day(1)}`]);
    w.moves("changed", registerOf(one, { reads: portal("rules") }));
    assert.deepEqual(await listed("listed"), []);
    await next(w, latest);
    assert.deepEqual(await listed("listed"), [`b.pdf ${day(3)}`]);
  },

  // canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
  // canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
  "a version released late moves no event back, and a stopped register's reading settles, its rows kept for later":
    async (state, env) => {
      const w = await begun(state, env, { of: "register", address, about: null }, docket([]));
      const { entity } = await w.done("ann", createEntity, {
        kind: "proceeding",
        label: "A v. B",
        aliases: [],
      } as never);
      const about = { of: "register", address, about: { of: "proceeding", id: entity } } as const;
      w.moves("changed", registerOf(one, { reads: about }));
      const dated = (n: number) =>
        docket([
          ["1", `January ${n}, 2026`, "ORDER setting a hearing"],
          ["2", "January 9, 2026", "COMPLAINT, amended"],
        ]);
      w.here.threats.set(sha256(dated(6)), ["Win.Test.EICAR_HDB-1"]);
      for (const n of [5, 6, 7]) await next(w, dated(n));
      const days = async () =>
        (
          await w.done("ann", eventsFor, { entity, kinds: null, from: null, to: null, after: null, limit: 9 })
        ).items.map(({ when }) => when?.value);
      await released(w);
      assert.deepEqual(await days(), ["2026-01-07"]);
      const out = async () =>
        (await w.done("bo", rowsLeftOut, { follow: one, after: null, limit: 9 })).items.map(({ key }) => key);
      assert.deepEqual(await out(), ["2"]);

      w.moves("stopped", registerOf(one, { reads: about, stands: "stopped" }));
      for (const n of [7, 8]) {
        serve(w, dated(n));
        w.clock.advance(HOUR);
        await w.done("bo", readFollowNow, { followed: one });
        await w.settle();
        const [reading] = (await w.done("bo", followReadings, { followed: one, after: null, limit: 1 })).items;
        assert.deepEqual([reading?.settled !== null, reading?.whole, reading?.handed], [true, true, null]);
        assert.deepEqual([await days(), await out()], [["2026-01-07"], ["2"]]);
      }
      w.moves("set_going", registerOf(one, { reads: about }));
      await next(w, dated(8));
      assert.deepEqual(await days(), ["2026-01-08"]);
    },
});
