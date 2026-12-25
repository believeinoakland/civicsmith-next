// Reading another team's pages: what this package gives is what it reads, and whatever else a copy may answer is
// refused by why.
import assert from "node:assert/strict";
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import { CASE_LIMITS } from "@civicsmith/slice-case-document";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  PUBLIC_CASE_LIMITS,
  PUBLIC_PAGE_BYTES,
  PUBLIC_PAGE_DEPTH,
  type PulledTarget,
  readPulledPage,
  showMatterStake,
} from "../../contract.ts";
import {
  act,
  caseOf,
  newCase,
  order,
  PREPARED,
  PROJECT,
  page,
  place,
  publish,
  refused,
  response,
  revised,
  settle,
  value,
  type World,
  withdrawal,
  world,
} from "./support.ts";

/** A case with an entry of each sort a page tells apart, and the team's face set. */
async function published(w: World) {
  const of = newCase(w);
  await publish(w, caseOf(of));
  await place(w, of, response());
  await place(w, of, withdrawal("We misread the minutes."));
  await place(
    w,
    of,
    order("seal", [
      { part: "field", edition: 1, at: "title" },
      { part: "entry", entry: 1 },
    ]),
  );
  await act(w, "set_display_name", { name: "Harbor Watch" });
  await act(w, "declare_team_stake", { says: "We rent two berths." });
  await act(w, "show_account", {
    account: { kinds: ["professional", { inItsWords: "Neighbors" }], focus: null, why: "The port" },
    warned: true,
  });
  value(showMatterStake(w.publicRead, PROJECT, { says: "One of us bid.", since: PREPARED }));
  await settle(w);
  return of;
}

const text = (given: unknown): string => canonicalJson(given as JsonValue);
type Changed = Record<string, JsonValue> & Record<number, JsonValue>;

/** A page's text with what stands at a path changed, or taken out where nothing is given. */
function changed(given: string, path: readonly (string | number)[], to?: JsonValue): string {
  const copy = JSON.parse(given) as Changed;
  const last = path.at(-1) ?? "";
  const holder = path.slice(0, -1).reduce<Changed>((at, step) => at[step] as Changed, copy);
  if (to === undefined) delete holder[last];
  else holder[last] = to;
  return JSON.stringify(copy);
}

export const Cases = casesObject({
  // canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
  "each page a copy takes is read as it was given": async (state, env) => {
    const w = await world(state, env);
    const of = await published(w);
    for (const asked of [
      { at: "team" },
      { at: "cases", after: null },
      { at: "docket", case: of, after: null },
      { at: "case", case: of, edition: 1 },
      { at: "case", case: of, edition: null },
    ] as const) {
      const given = await page(w, asked);
      assert.deepEqual(value(readPulledPage(asked, text(given))), given);
    }
    // While the copy is new, and once a domain and a logo are shown, the pages are read as well.
    const fresh = await page(w, { at: "team" });
    const identity = {
      team: "team_untold",
      domain: { host: "harbor.example.org", verifiedAt: PREPARED },
      logo: { sha256: "a".repeat(64), media: "image/png" },
      stake: null,
    };
    const keys = { ...fresh.keys, owners: null };
    value(readPulledPage({ at: "team" }, text({ ...fresh, address: null, account: null, identity, keys })));
  },

  // canon:t5sg25 — A citation names an edition, and is never silently redirected
  "a case's page is read at the edition asked, its text held to its digest, whatever else its team may say of it":
    async (state, env) => {
      const w = await world(state, env);
      const of = newCase(w);
      await publish(w, caseOf(of));
      await publish(w, revised(w, of, { title: "The harbor lease, corrected" }));
      const other = newCase(w);
      await publish(w, caseOf(other, { title: "Another case" }));
      await settle(w);
      const first = { at: "case", case: of, edition: 1 } as const;
      const newest = { at: "case", case: of, edition: null } as const;
      const pages = { first: await page(w, first), newest: await page(w, newest) };
      assert.equal(value(readPulledPage(first, text(pages.first))).edition.document.shown, "whole");
      assert.deepEqual(value(readPulledPage(newest, text(pages.newest))), pages.newest);
      const other1 = text(await page(w, { at: "case", case: other, edition: 1 }));
      const differs = (asked: PulledTarget, its: string, at: string) =>
        refused(readPulledPage(asked, its), "public_page_other", { at }, at);
      differs(first, other1, "edition.case");
      differs(first, text(pages.newest), "asked");
      differs(newest, text(pages.first), "asked");
      differs({ ...first, edition: 2 }, text(pages.first), "edition.edition");

      // A day stands for the hour of signing; a link and the archives are read in every state they may be in.
      const at = { case: of, edition: 1 };
      const by = { case: of, entry: 2 };
      const finding = "INQ-2026-0001-harbor-lease";
      const digest = "a".repeat(64);
      for (const [path, to] of [
        [["edition", "signedAt"], "2026-12-20"],
        [
          ["edition", "links"],
          [
            { at, finding, as: "parent", to: { case: other, edition: 1, finding }, linkedAt: PREPARED },
            { at, finding: null, as: "sibling", withheld: by },
            { at, finding, as: "sibling", deletedBy: by },
          ],
        ],
        [["caseFile", "archives"], { state: "being_written" }],
        [["caseFile", "archives"], { state: "written", parts: [{ sha256: digest, bytes: 22 }] }],
        [["caseFile", "archives"], { state: "stopped", lost: digest }],
        [["docketEntries"], 0],
      ] as [(string | number)[], JsonValue][])
        value(readPulledPage(first, changed(text(pages.first), path, to)));

      const long = text(pages.first);
      const padded = (most: number) => long + " ".repeat(most - new TextEncoder().encode(long).length);
      value(readPulledPage(first, padded(PUBLIC_CASE_LIMITS.bytes)));
      refused(readPulledPage(first, `${padded(PUBLIC_CASE_LIMITS.bytes)} `), "public_page_too_large", { at: null });
      const nested = (levels: number) => "[".repeat(levels) + "]".repeat(levels);
      refused(readPulledPage(first, nested(PUBLIC_CASE_LIMITS.depth + 1)), "public_page_too_large", { at: null });
      refused(readPulledPage(first, nested(PUBLIC_CASE_LIMITS.depth)), "public_page_malformed", { at: null });
    },

  // canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
  "a page of an older copy is read, and what it does not tell stays untold": async (state, env) => {
    const w = await world(state, env);
    const of = await published(w);
    const newer = ["documentsTaken", "removed", "laterMissing", "filesDeleted", "why"];
    for (const [asked, untold] of [
      [{ at: "cases", after: null }, ["laterMissing", "why"]],
      [{ at: "docket", case: of, after: null }, ["laterMissing", "why"]],
      [{ at: "case", case: of, edition: 1 }, newer],
    ] as const) {
      const left = new Set<string>();
      const older = JSON.parse(text(await page(w, asked)), function (this: { is?: unknown }, name, value: unknown) {
        // The account a team gives of itself, and an entry's own body, have a reason of the same name.
        if (!newer.includes(name) || (name === "why" && this.is !== "ordered")) return value;
        left.add(name);
        return undefined;
      }) as JsonValue;
      assert.deepEqual([...left].sort(), [...untold].sort());
      assert.deepEqual(value(readPulledPage(asked, text(older))), older);
    }
  },

  // canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
  "a case's page is read with a value withheld at the deepest place a case document may nest": async (state, env) => {
    const w = await world(state, env);
    const asked = { at: "case", case: await published(w), edition: 1 } as const;
    const given = await page(w, asked);
    const [withheld] = given.edition.standing.withheld;
    assert.ok(given.edition.document.shown === "in_part" && withheld !== undefined);
    // No field of the format is known to stand so deep, so the facts are made to.
    const lists = CASE_LIMITS.nesting - 1;
    const facts = `{"deep":${"[".repeat(lists)}${text(withheld)}${"]".repeat(lists)}}`;
    const deepest = changed(text(given), ["edition", "document", "facts"], JSON.parse(facts) as JsonValue);
    assert.equal(text(value(readPulledPage(asked, deepest))), canonicalJson(JSON.parse(deepest) as JsonValue));
  },

  // canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
  "a page of another kind, case, position or format is refused as that, and never read as an empty docket": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const of = await published(w);
    const other = newCase(w);
    await publish(w, caseOf(other, { title: "Another case" }));
    const docket = { at: "docket", case: of, after: null } as const;
    const given = text(await page(w, docket));
    const refusal = (asked: PulledTarget, its: string, code: string, at: string | null) =>
      refused(readPulledPage(asked, its), code, { at }, `${code} ${at}`);
    refusal(docket, text(await page(w, { at: "docket", case: other, after: null })), "public_page_other", "case");
    refusal(docket, text(await page(w, { at: "team" })), "public_page_other", "at");
    refusal(docket, text(await page(w, { at: "feed", case: of })), "public_page_other", "at");
    refusal({ ...docket, after: "an.1" }, given, "public_page_other", "after");
    refusal(
      { at: "cases", after: "an.1" },
      text(await page(w, { at: "cases", after: null })),
      "public_page_other",
      "after",
    );
    refusal(docket, changed(given, ["format"], "civicsmith-public/2"), "public_format_unknown", "civicsmith-public/2");
    refusal(docket, changed(given, ["format"]), "public_format_unknown", null);
    refusal(docket, changed(given, ["at"], "elsewhere"), "public_page_malformed", "at");
    for (const bad of ["", "null", "[]", "<html>", given.slice(0, -1)])
      refusal(docket, bad, "public_page_malformed", null);
  },

  "a field that is not as it must be is refused by its path, and so is one no page has": async (state, env) => {
    const w = await world(state, env);
    const whole = newCase(w);
    const title = "The lease, whole";
    await publish(w, caseOf(whole, { title }));
    await publish(w, revised(w, whole, { title }));
    const of = await published(w);
    const docket = { at: "docket", case: of, after: null } as const;
    const list = { at: "cases", after: null } as const;
    const signed = { at: "case", case: whole, edition: 1 } as const;
    const given = {
      case: text(await page(w, signed)),
      docket: text(await page(w, docket)),
      cases: text(await page(w, list)),
      team: text(await page(w, { at: "team" })),
    };
    const standing = ["cases", 0, "standing"] as const;
    const by = { case: whole, entry: 1 };
    for (const [asked, path, to, at = path] of [
      [docket, ["title"], 4],
      [docket, ["matterStake"], "none"],
      [docket, ["namespace"], "bio-ratify"],
      [docket, ["address"], "javascript:alert(1)"],
      [docket, ["extra"], 1],
      [docket, ["next"], undefined],
      [docket, ["editions", 0, "document"], "abc"],
      [docket, ["entries", 1, "publishedAt"], "yesterday"],
      [docket, ["entries", 1, "key"], "a key"],
      [docket, ["entries", 1, "delivered"], "by_nobody"],
      [docket, ["entries", 1, "date"], "2026-12-20"],
      [docket, ["entries", 1, "kind"], "outcome"],
      [docket, ["entries", 1, "sha256"], "a".repeat(64)],
      [docket, ["entries", 1, "says", "text"], "{}"],
      [docket, ["entries", 1, "says", "entry", "edition"], 2, ["entries", 1, "says", "entry"]],
      [docket, ["entries", 0, "says", "withheld", "entry"], 0],
      [docket, ["entries", 2], JSON.parse(given.docket).entries[1], ["entries", 2, "entry"]],
      [list, [...standing, "stamps", 0, "is"], "erased"],
      [list, [...standing, "stamps", 0, "entry"], "2"],
      [list, [...standing, "withheld", 0, "part", "part"], "all"],
      [list, [...standing, "withheld", 0, "effect"], "unseal"],
      [list, ["cases", 0, "project"], "../elsewhere"],
      // A slug could say what a project is about, so an id with one, or of an older form, is none.
      [list, ["cases", 0, "project"], "PROJ-2026-0001-harbor-lease"],
      [list, ["cases", 0, "project"], "PROJ-2026-0001"],
      [list, ["cases", 0, "project"], "INFO-2026-4k7m2p9qa3xtn6bw"],
      [list, [...standing, "deletedBy"], undefined],
      [list, [...standing, "deletedBy"], { case: "a case", entry: 1 }, [...standing, "deletedBy", "case"]],
      [list, ["cases", 0, "matterStake", "since"], null],
      [{ at: "team" }, ["identity", "team", "slug"], "Harbor Watch"],
      [
        { at: "team" },
        ["identity", "domain"],
        { host: "https://a.org", verifiedAt: PREPARED },
        ["identity", "domain", "host"],
      ],
      [{ at: "team" }, ["account", "kinds"], []],
      [{ at: "team" }, ["account", "kinds", 0], "club"],
      [{ at: "team" }, ["keys", "keys", 0, "revoked"], "no"],
      [list, ["cases", 0, "firstReliedOn"], 4],
      [signed, ["edition", "sha256"], "a".repeat(64)],
      [signed, ["edition", "document", "shown"], "partly"],
      [signed, ["edition", "signedAt"], "2026-13-01"],
      [
        signed,
        ["edition", "links"],
        [{ at: { case: whole, edition: 1 }, finding: null }],
        ["edition", "links", 0, "finding"],
      ],
      [signed, ["findings", 0, "role"], "leading"],
      [signed, ["findings", 0, "bar"], { capture: null, connection: null }],
      [signed, ["findings", 0, "strength", "capture", "letter"], "E"],
      [signed, ["findings", 0, "question"], "a question"],
      [signed, ["signatures", 0, "namespace"], "bio-docket"],
      [signed, ["signatures", 0, "over"], { material: "abc" }, ["signatures", 0, "over", "material"]],
      [signed, ["caseFile", "archives", "state"], "lost"],
      [signed, ["docketEntries"], -1],
      [signed, ["edition", "document"], { shown: "deleted", by }, ["edition", "standing", "deletedBy"]],
      [signed, ["edition", "standing", "deletedBy"], by],
      [signed, ["edition", "document"], { shown: "withheld" }, ["findings"]],
      [signed, ["findings"], { withheld: by }],
      [signed, ["signatures"], { withheld: by }],
      [signed, ["caseFile"], { deleted: by }],
      [signed, ["editions", 0, "standing", "withdrawn"], true, ["editions", 0, "standing"]],
      [signed, ["editions"], []],
      [signed, ["editions", 0, "document"], "a".repeat(64)],
      [signed, ["editions", 1, "edition"], 1],
    ] as [PulledTarget, (string | number)[], JsonValue | undefined, (string | number)[]?][]) {
      const written = at
        .map((step, i) => (typeof step === "number" ? `[${step}]` : i === 0 ? step : `.${step}`))
        .join("");
      refused(
        readPulledPage(asked, changed(given[asked.at], path, to)),
        "public_page_malformed",
        { at: written },
        written,
      );
    }
    // An entry of another case is none of this docket's, though its page says so.
    const other = newCase(w);
    await publish(w, caseOf(other, { title: "Another case" }));
    await place(w, other, response("To another case"));
    const [theirs] = (await page(w, { at: "docket", case: other, after: null })).entries;
    const planted = changed(given.docket, ["entries", 0], theirs as unknown as JsonValue);
    refused(readPulledPage(docket, planted), "public_page_malformed", { at: "entries[0].says.entry.case" });
  },

  "a text past the bytes or the nesting a page may have is refused before it is parsed": async (state, env) => {
    const w = await world(state, env);
    await published(w);
    const given = text(await page(w, { at: "team" }));
    const large = (its: string) => refused(readPulledPage({ at: "team" }, its), "public_page_too_large", { at: null });
    large(" ".repeat(PUBLIC_PAGE_BYTES + 1));
    // Fewer characters than the bound, and more bytes.
    large("\u20ac".repeat(Math.ceil(PUBLIC_PAGE_BYTES / 3) + 1));
    large("[".repeat(PUBLIC_PAGE_DEPTH + 1));
    large('{"a":'.repeat(4_000_000 / 5));
    const padded = given + " ".repeat(PUBLIC_PAGE_BYTES - new TextEncoder().encode(given).length);
    value(readPulledPage({ at: "team" }, padded));
    // A bracket within a text is no nesting, whatever is escaped before it.
    const quoted = changed(given, ["account", "why"], `\\"${"[".repeat(PUBLIC_PAGE_DEPTH + 1)}`);
    value(readPulledPage({ at: "team" }, quoted));
  },

  // canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
  "a docket of long entries is given in pages another copy reads, none lost between them": async (state, env) => {
    const w = await world(state, env);
    const of = newCase(w);
    await publish(w, caseOf(of));
    const says = "A long disclosure. ".repeat(3_200);
    const count = 72;
    for (let i = 0; i < count; i++)
      await place(w, of, { kind: "disclosure", shelf: "listed", says: `${i} ${says}`, captured: null });
    const read: number[] = [];
    let after: string | null = null;
    let pages = 0;
    do {
      const asked = { at: "docket", case: of, after } as const;
      const given = text(await page(w, asked));
      assert.ok(new TextEncoder().encode(given).length <= PUBLIC_PAGE_BYTES);
      const its: { entries: readonly { entry: number }[]; next: string | null } = value(readPulledPage(asked, given));
      read.push(...its.entries.map(({ entry }) => entry));
      after = its.next;
      pages++;
    } while (after !== null);
    assert.equal(pages, 2);
    assert.deepEqual(
      read,
      Array.from({ length: count }, (_, i) => i + 1),
    );
  },
});
