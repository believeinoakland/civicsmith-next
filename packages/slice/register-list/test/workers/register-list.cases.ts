import assert from "node:assert/strict";
import type { ReadFrom, RegisterBytes } from "@civicsmith/found-register-files";
import type { InformationId } from "@civicsmith/intake-capture";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { focusOf } from "@civicsmith/kernel-record";
import { type Actor, askHold, type PackageDeclaration, transact } from "@civicsmith/kernel-store";
import { askForDate } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, at, bytesOf, HOUR, packageName, START, TIPS, value, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { browserOf } from "@civicsmith/world/intake-fetch";
import { contentsOf, paragraph } from "@civicsmith/world/slice-content";
import {
  correctRegister,
  describedNow,
  fileSaid,
  forgetStatedWords,
  lookAtRegister,
  measureRegister,
  nameRegister,
  noteFileMet,
  openRegisterFile,
  REGISTER_LIST_PACKAGE,
  type Register,
  type RegisterRead,
  type RegisterUse,
  registerOf,
  registerRead,
  registerRegisterUse,
  registers,
} from "../../contract.ts";
import { COLUMNS, CSV, listedOf, listOf, profilesOf, RECORDS, readOf, serve, statedOf, world } from "./world.ts";

const factsOf = (answer: { readonly ok: boolean; readonly facts?: readonly object[] }) =>
  Object.fromEntries(
    (answer.facts ?? []).map((fact) => {
      const { name, value: told, code } = fact as { name: string; value?: unknown; code?: string };
      return [name, code ?? told];
    }),
  );
const all = { which: "all", after: null, limit: 50 } as const;
const HOLDS_NONE: RegisterUse = {
  held: () => ({ held: null, proved: [], imported: false }),
  inUse: () => false,
  moved: () => undefined,
};
const EVENT = { producedBy: { component: REGISTER_LIST_PACKAGE.name, version: "0.1.0" }, actor: "ann" as Actor };
type Sent = { readonly address: string };
/** Has the team's browser answer some addresses otherwise than the pages do. */
function answering(w: World, otherwise: (asked: Sent) => object | null): readonly string[] {
  const browser = browserOf(w) as unknown as { send: (asked: Sent) => Promise<unknown> };
  const asBefore = browser.send;
  const asked: string[] = [];
  browser.send = async (one) => {
    asked.push(one.address);
    const answer = otherwise(one);
    return answer === null ? asBefore(one) : { ok: true, headers: [], body: null, at: at(w.clock.now()), ...answer };
  };
  return asked;
}
const readNow = (w: World, register: string): RegisterRead => value(registerRead(listOf(w), register));
const fec = {
  limit: "federal_contributors",
  law: "52 U.S.C. 30111(a)(4)",
  words: "Not for soliciting contributions or for commercial purposes.",
  hosts: ["fec.example.gov"],
  headings: ["CMTE_ID", "SUB_ID"],
};
const { hosts: _, headings: __, ...fecTold } = fec;

export const Cases = casesObject({
  // canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
  // canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
  "the registers of the profiles and those a member names are listed by kind and name, a page at a time": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    profilesOf(w).registers = [
      listedOf(),
      listedOf({ key: "ellery_officers", kind: "company_officers", name: "Company officers" }),
    ];
    const named = await w.done("ann", nameRegister, statedOf());
    assert.equal(named.listed.from === "member" && named.listed.by, "ann");
    assert.deepEqual(named.stated, { useLimit: null, read: readOf() });
    assert.equal(named.bytes.figure, null);
    const { record } = w.holds(REGISTER_LIST_PACKAGE);
    assert.deepEqual(value(focusOf(record(), named.register as string as Id<string>)), []);
    const names: string[] = [];
    let after: string | null = null;
    do {
      const page: { items: readonly Register[]; next: string | null } = await w.done("bo", registers, {
        which: "all",
        after,
        limit: 1,
      });
      names.push(...page.items.map(({ name }) => name));
      after = page.next;
    } while (after !== null);
    assert.deepEqual(names, ["Port Ellery campaign contributions", "Lobbyist directory", "Company officers"]);

    const { items } = await w.done(aiIn(TIPS), registers, all);
    const [, directory, officers] = items;
    assert.deepEqual(directory?.rows, { figure: 12, how: "stated", at: listedOf().read });
    assert.equal(officers?.waits, "officers_wait");
    assert.equal(registerRead(listOf(w), "ellery_officers").ok, false);
    assert.equal(await w.refused("bo", registers, { ...all, after: "0f" }), "position_malformed");
    assert.equal(await w.refused(aiIn(TIPS), nameRegister, statedOf()), "assistant_fenced");
    assert.equal(await w.refused({ unsigned: "bo" }, nameRegister, statedOf()), "not_a_session");
  },

  "what is said of a register is refused with what is wrong with it": async (state, env) => {
    const w = world(state, env);
    profilesOf(w).registers = [listedOf()];
    const [who, amount, filing] = COLUMNS as [(typeof COLUMNS)[0], (typeof COLUMNS)[0], (typeof COLUMNS)[0]];
    const why = async (over: Parameters<typeof statedOf>[0]) => {
      const answer = await w.ask("ann", nameRegister, statedOf(over));
      return answer.ok ? "accepted" : [answer.code, factsOf(answer)];
    };
    const number = { heading: "Amendment", role: { holds: "amendment", says: "number" } } as const;
    const amends = { heading: "Amends", role: { holds: "amendment", says: "of" } } as const;
    const file = readOf().files[0];
    assert.deepEqual(await why({ name: " " }), ["statement_malformed", { field: "name" }]);
    assert.deepEqual(await why({ source: "x".repeat(201) }), [
      "statement_malformed",
      { field: "source", size: 201, bound: 200 },
    ]);
    assert.deepEqual(await why({ useLimit: { law: "The bylaw", words: "" } }), [
      "statement_malformed",
      { field: "limit_words" },
    ]);
    assert.deepEqual(await why({ read: readOf({ columns: [...COLUMNS, { ...amount, heading: "AMOUNT " }] }) }), [
      "statement_malformed",
      { field: "heading", value: "AMOUNT " },
    ]);
    assert.deepEqual(await why({ read: readOf({ key: ["Permit"] }) }), [
      "statement_malformed",
      { field: "key", value: "Permit" },
    ]);
    assert.deepEqual(await why({ read: readOf({ files: [file, file] }) }), [
      "statement_malformed",
      { field: "file", value: file.name },
    ]);
    assert.deepEqual(await why({ read: readOf({ files: [{ ...file, address: null }] }) }), [
      "statement_malformed",
      { field: "file_address", value: file.name },
    ]);
    const family = { holds: "name", part: { of: "giver", is: "family" } } as const;
    assert.deepEqual(
      await why({ read: readOf({ columns: [filing, { ...who, role: family }, { heading: "Last", role: family }] }) }),
      ["statement_malformed", { field: "name_part", value: "giver family" }],
    );
    // canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
    assert.deepEqual(await why({ read: readOf({ columns: [...COLUMNS, number] }) }), [
      "statement_malformed",
      { field: "amendment", value: "Amendment" },
    ]);
    assert.deepEqual(await why({ read: readOf({ columns: [...COLUMNS, amends], key: ["Filing ID", "Amount"] }) }), [
      "statement_malformed",
      { field: "amendment", value: "Amends" },
    ]);
    // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
    const words = { holds: "words" } as const;
    assert.deepEqual(await why({ read: readOf({ columns: [...COLUMNS, { heading: "Phone Number", role: words }] }) }), [
      "column_is_contact",
      { column: "Phone Number", reads: "phone" },
    ]);
    assert.deepEqual(
      await why({ read: readOf({ columns: [...COLUMNS, { heading: "Street Address", role: words }] }) }),
      ["column_is_contact", { column: "Street Address", reads: "address" }],
    );
    const space = { heading: "Filing ID", role: { holds: "identifier", is: "filer", space: "nowhere" } } as const;
    assert.deepEqual(await why({ read: readOf({ columns: [who, space] }) }), ["space_unknown", { value: "nowhere" }]);
    assert.deepEqual(await why({ address: "http://records.example.gov:80/lobbyists#top" }), [
      "register_listed",
      { register: "ellery_lobbyists", name: "Lobbyist directory" },
    ]);
    assert.equal((await why({ address: "https://localhost/x" }))[0], "address_not_public");
    assert.equal((await why({ address: "https://team.example.org/x" }))[0], "own_host");

    const isAccepted = [
      statedOf({
        read: readOf({
          columns: [...COLUMNS, number, { heading: "Street Address", role: { holds: "address" } }],
          key: ["Filing ID", "Amendment"],
        }),
      }),
      statedOf({ address: `${RECORDS}/other`, access: "fee", read: readOf({ files: [{ ...file, address: null }] }) }),
      statedOf({ address: `${RECORDS}/third`, read: readOf({ columns: [...COLUMNS, amends] }) }),
    ];
    for (const stated of isAccepted) await w.done("ann", nameRegister, stated);
  },

  "a correction stands in place of what was said, and one in use keeps its files, its key and its columns": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    profilesOf(w).registers = [listedOf()];
    const moved: string[] = [];
    let inUse = false;
    value(
      registerRegisterUse(listOf(w), {
        ...HOLDS_NONE,
        inUse: () => inUse,
        moved: (_tx, _register, did) => void moved.push(did),
      }),
    );
    assert.equal(registerRegisterUse(listOf(w), HOLDS_NONE).ok, false);
    const { register } = await w.done("ann", nameRegister, statedOf({ read: null }));
    const correct = (over: Parameters<typeof statedOf>[0], who = "bo") =>
      w.ask(who, correctRegister, { register, stated: statedOf(over) });
    const unsaid = registerRead(listOf(w), register);
    assert.equal(unsaid.ok ? null : unsaid.code, "columns_unsaid");

    value(await correct({}));
    assert.deepEqual(moved, []);
    const { stamp } = readNow(w, register);
    inUse = true;
    // What the profiles came to say since of what stays as it was keeps nobody from putting right the rest.
    profilesOf(w).registers = [listedOf(), listedOf({ key: "ellery_campaign", address: statedOf().address })];
    const others = [
      { read: null },
      { read: readOf({ key: ["Filing ID", "Amount"] }) },
      { read: readOf({ files: [{ name: "2025", address: `${RECORDS}/contributions_2025.csv`, inside: null }] }) },
      { read: readOf({ columns: COLUMNS.slice(1) }) },
    ];
    for (const over of others) {
      const answer = await correct(over);
      assert.equal(answer.ok ? "accepted" : answer.code, "register_in_use");
    }
    const limit = { law: "City bylaw 12", words: "Not for soliciting." };
    const renamed = value(await correct({ name: "Contributions to candidates", useLimit: limit }));
    assert.deepEqual(renamed.useLimit, { limit: null, ...limit });
    assert.equal(renamed.listed.from === "member" && renamed.listed.by, "ann");
    assert.deepEqual(moved, ["register_changed", "use_limit_changed"]);
    assert.equal(readNow(w, register).stamp, stamp);
    const date = { heading: "Date", role: { holds: "day", order: null } } as const;
    value(await correct({ read: readOf({ columns: [...COLUMNS, date] }) }));
    assert.notEqual(readNow(w, register).stamp, stamp);

    const there = await correct({ address: listedOf().address });
    assert.equal(there.ok ? null : there.code, "register_listed");
    const [who, amount, filing] = COLUMNS as [(typeof COLUMNS)[0], (typeof COLUMNS)[0], (typeof COLUMNS)[0]];
    const spaced = { ...filing, role: { holds: "identifier", is: "filer", space: "clerk" } } as const;
    const read = readOf({ columns: [who, amount, spaced] });
    profilesOf(w).spaces = { clerk: {} };
    inUse = false;
    value(await correct({ read }));
    inUse = true;
    profilesOf(w).spaces = {};
    assert.equal(value(await correct({ read, name: "Donors" })).name, "Donors");

    assert.equal(
      await w.refused("bo", correctRegister, { register: "ellery_lobbyists", stated: statedOf() }),
      "register_known",
    );
    assert.equal(
      await w.refused("bo", correctRegister, { register: "NREG-1", stated: statedOf() }),
      "register_unknown",
    );
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "the older words of a register go for good, and what stands stays": async (state, env) => {
    const w = world(state, env);
    const registersPackage: PackageDeclaration<"corpus"> = {
      name: packageName("slice-registers"),
      scope: "corpus",
      tables: [],
      idKinds: [],
      dependsOn: [],
    };
    const { store } = w.holds(registersPackage);
    const { register } = await w.done("ann", nameRegister, statedOf({ name: "The Smith donors", source: "J. Smith" }));
    const forget = (ground: "confidential" | "unlawful_to_hold") =>
      askHold(store, { form: "bundle", bundle: register as string as Id<string> }, (hold) =>
        transact(
          store,
          { producedBy: { component: registersPackage.name, version: "0.1.0" }, actor: "ann" as Actor },
          (tx) => forgetStatedWords(listOf(w), tx, register, { ground }, "ann" as Actor, hold),
        ),
      );
    assert.equal(value(await forget("confidential")), null);
    await w.done("bo", correctRegister, { register, stated: statedOf({ name: "Donors" }) });
    await w.done("bo", correctRegister, { register, stated: statedOf() });

    w.here.hold = register;
    const refused = await forget("confidential");
    assert.equal(refused.ok ? null : refused.code, "hold_in_place");
    assert.notDeepEqual(w.keeps(REGISTER_LIST_PACKAGE, "J. Smith"), []);
    w.here.hold = false;
    assert.deepEqual([...(value(await forget("confidential")) ?? [])].sort(), [
      "Donors",
      "J. Smith",
      "The Smith donors",
    ]);
    const everywhere = state.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'").toArray();
    for (const { name } of everywhere)
      assert.ok(
        !JSON.stringify(state.storage.sql.exec(`SELECT * FROM "${String(name)}"`).toArray()).includes("Smith"),
        String(name),
      );
    const ctx = await w.as("bo");
    const stands = registerOf(listOf(w), ctx, register);
    assert.equal(stands?.name, statedOf().name);
    assert.equal(stands?.listed.from === "member" && stands.listed.by, "ann");
    assert.equal(value(await forget("confidential")), null);
  },

  // canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
  "a limit of the profiles holds by the host, by where a redirect leads and by the headings, whatever was said": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    profilesOf(w).limits = [fec];
    const name = async (path: string, over: Parameters<typeof statedOf>[0]) =>
      w.done("ann", nameRegister, statedOf({ address: `${RECORDS}/${path}`, ...over }));
    const own = { law: "none that I know", words: "Free to use." };
    const file = { name: "donors", inside: null };
    const atHost = await name("a", {
      useLimit: own,
      read: readOf({ files: [{ ...file, address: "https://www.fec.example.gov/bulk.csv" }] }),
    });
    assert.deepEqual(atHost.useLimit, fecTold);
    const columns = ["cmte_id", "SUB_ID"].map((heading) => ({ heading, role: { holds: "words" } as const }));
    const byHeadings = await name("b", { useLimit: own, read: readOf({ columns, key: [] }) });
    assert.deepEqual(byHeadings.useLimit, fecTold);

    const led = await name("c", { read: readOf({ files: [{ ...file, address: `${RECORDS}/donors.csv` }] }) });
    assert.equal(led.useLimit, null);
    const target = "https://www.fec.example.gov/donors.csv";
    answering(w, ({ address }) =>
      address === `${RECORDS}/donors.csv` ? { status: 302, headers: [{ name: "location", value: target }] } : null,
    );
    serve(w, target, "Contributor,Amount,Filing ID\nA. Reyes,10,1\n");
    assert.deepEqual((await w.done("bo", measureRegister, { register: led.register })).useLimit, fecTold);
    assert.deepEqual(describedNow(listOf(w), led.register)?.useLimit, fecTold);
    // Another word on how the file is written doesn't end it.
    const form = { ...CSV, encoding: "utf-8" } as const;
    const stated = statedOf({
      address: `${RECORDS}/c`,
      read: readOf({ files: [{ ...file, address: `${RECORDS}/donors.csv` }], form }),
    });
    assert.deepEqual((await w.done("bo", correctRegister, { register: led.register, stated })).useLimit, fecTold);

    // Nor does another answer of the address; and a file's own headings tell of it though the register's are others.
    const plain = { ...file, address: `${RECORDS}/plain.csv` };
    const { register } = await name("d", { read: readOf({ files: [plain] }) });
    const measure = async () => {
      w.clock.advance(HOUR);
      const answer = await w.ask("bo", measureRegister, { register });
      return [answer.ok ? null : factsOf(answer).reason, describedNow(listOf(w), register)?.useLimit];
    };
    serve(w, plain.address, "CMTE_ID,SUB_ID\nC1,1\n");
    assert.deepEqual(await measure(), ["not_that_register", fecTold]);
    serve(w, plain.address, "Contributor,Amount,Filing ID\nA. Reyes,10,1\n");
    assert.deepEqual(await measure(), [null, fecTold]);
  },

  // canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
  "what a reading met a file by brings the limit from then on, and says so once": async (state, env) => {
    const w = world(state, env);
    profilesOf(w).limits = [fec];
    const moved: string[] = [];
    value(
      registerRegisterUse(listOf(w), { ...HOLDS_NONE, moved: (_tx, register, did) => void moved.push(register, did) }),
    );
    const { register } = await w.done("ann", nameRegister, statedOf());
    const read = readNow(w, register);
    const { store } = w.holds({
      ...REGISTER_LIST_PACKAGE,
      name: packageName("slice-registers"),
      tables: [],
      idKinds: [],
    });
    const met = (addresses: readonly string[]) =>
      transact(store, EVENT, (tx) => {
        noteFileMet(listOf(w), tx, read, "contributions_2024", { addresses, headingAddresses: [], told: null });
        return { ok: true, value: true } as const;
      });
    value(met([`${RECORDS}/contributions_2024.csv`]));
    assert.deepEqual([describedNow(listOf(w), register)?.useLimit, moved], [null, []]);
    const led = [`${RECORDS}/contributions_2024.csv`, "https://bulk.fec.example.gov/2024.csv"];
    value(met(led));
    value(met(led));
    assert.deepEqual([describedNow(listOf(w), register)?.useLimit, moved], [fecTold, [register, "use_limit_changed"]]);
  },

  "asking a source tells how big a register is, and says why where it can't be read": async (state, env) => {
    const w = world(state, env);
    const files = ["one", "two"].map((name) => ({ name, address: `${RECORDS}/${name}.csv`, inside: null }));
    const [one, two] = files as [(typeof files)[0], (typeof files)[0]];
    const { register } = await w.done("ann", nameRegister, statedOf({ read: readOf({ files: [one, two] }) }));
    const small = "Contributor,Amount,Filing ID\nA. Reyes,10,1\nB. Chen,20,2\n";
    serve(w, one.address, small);
    const failed = await w.ask("bo", measureRegister, { register });
    assert.equal(failed.ok ? null : failed.code, "source_unread");
    assert.deepEqual([factsOf(failed).reason, factsOf(failed).part], ["source_failed", "two"]);

    serve(w, two.address, "<html>Moved</html>");
    // The pace of a host is another package's, so each asking comes a while after the last.
    w.clock.advance(HOUR);
    assert.equal(factsOf(await w.ask("bo", measureRegister, { register })).reason, "no_rows");
    // What is served in a file's place is not taken for the file, and what is known of it stays.
    serve(w, one.address, "Service unavailable, try later");
    w.clock.advance(HOUR);
    const instead = await w.ask("bo", measureRegister, { register });
    assert.deepEqual([factsOf(instead).reason, factsOf(instead).part], ["not_that_register", "one"]);
    const kept = registerOf(listOf(w), await w.as("bo"), register)?.parts[0];
    assert.deepEqual([kept?.rows.figure, kept?.bytes.figure], [2, small.length]);
    serve(w, one.address, small);
    const line = "A. Reyes of the harbour,10,1\n";
    const large = `Contributor,Amount,Filing ID\n${line.repeat(30_000)}`;
    serve(w, two.address, large);
    const browser = browserOf(w) as unknown as { send: (asked: { address: string }) => Promise<{ headers: object[] }> };
    const asBefore = browser.send;
    browser.send = async (asked) => {
      const answer = await asBefore(asked);
      const stated = { name: "content-length", value: String(large.length) };
      return asked.address === two.address ? { ...answer, headers: [...answer.headers, stated] } : answer;
    };
    w.clock.advance(HOUR);
    const measured = await w.done("bo", measureRegister, { register });
    const [first, second] = measured.parts;
    assert.deepEqual([first?.rows.figure, first?.bytes.figure], [2, small.length]);
    assert.equal(second?.bytes.figure !== null && second?.bytes.how, "stated");
    assert.equal(second?.rows.figure !== null && second?.rows.how, "estimated");
    assert.ok(Math.abs(Number(second?.rows.figure) - 30_000) < 300);
    assert.equal(measured.bytes.figure, small.length + large.length);
    assert.equal(measured.rows.figure !== null && measured.rows.how, "estimated");

    // canon:r449qm — A register behind a member's account or a fee is read only at that member's act
    const paid = await w.done("ann", nameRegister, statedOf({ address: `${RECORDS}/paid`, access: "account" }));
    assert.equal(await w.refused("bo", measureRegister, { register: paid.register }), "act_required");
    const holds = { ...w.here.members.get("bo"), contributes: false } as never;
    w.here.members.set("bo", holds);
    assert.equal(await w.refused("bo", measureRegister, { register }), "capability_missing");
  },

  "a source that gives nothing now keeps none of the other files of a register from being asked": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const busy = "https://busy.example.gov/one.csv";
    const files = [
      { name: "one", address: busy, inside: null },
      { name: "two", address: `${RECORDS}/two.csv`, inside: null },
    ] as const;
    serve(w, files[1].address, "Contributor,Amount,Filing ID\nA. Reyes,10,1\n");
    answering(w, ({ address }) => (address === busy ? { status: 429 } : null));
    const { register } = await w.done("ann", nameRegister, statedOf({ read: readOf({ files }) }));
    const answer = await w.ask("bo", measureRegister, { register });
    assert.deepEqual([factsOf(answer).reason, factsOf(answer).part], ["source_refused", "one"]);
    const parts = registerOf(listOf(w), await w.as("bo"), register)?.parts;
    assert.deepEqual(
      parts?.map(({ rows }) => rows.figure),
      [null, 1],
    );

    // Where each asking takes all its time, the file that gave nothing goes behind the others.
    const slow = ["three", "four"].map((name) => ({
      name,
      address: `https://${name}.example.gov/x.csv`,
      inside: null,
    }));
    const late = await w.done(
      "ann",
      nameRegister,
      statedOf({ address: `${RECORDS}/slow`, read: readOf({ files: slow as never }) }),
    );
    const asked = answering(w, ({ address }) => {
      if (!slow.some((file) => file.address === address)) return null;
      w.clock.advance(41_000);
      return { status: 503 };
    });
    await w.ask("bo", measureRegister, { register: late.register });
    await w.ask("bo", measureRegister, { register: late.register });
    assert.deepEqual([...new Set(asked)], [slow[0]?.address, slow[1]?.address]);
  },

  "a file is looked at, at its address or in a document, and none of its cells is kept": async (state, env) => {
    const w = world(state, env);
    profilesOf(w).limits = [fec];
    const row = "Reyes,902-555-0134,14 Harbour Street,5\n";
    const text = `Name,Reach at,Lives,Sum\n${row.repeat(4)}`;
    const address = `${RECORDS}/people.csv`;
    serve(w, address, text);
    const found = await w.done("ann", lookAtRegister, { file: { address }, inside: null, form: null });
    assert.deepEqual(
      found.columns.map(({ reads }) => reads),
      [null, "phone", "address", null],
    );
    assert.deepEqual([found.rows.figure, found.readsStreets, found.useLimit], [4, true, null]);
    assert.deepEqual(w.keeps(REGISTER_LIST_PACKAGE, "Reyes"), []);

    // The headings stand at an address of their own.
    serve(w, `${RECORDS}/headings.csv`, "CMTE_ID,SUB_ID\n");
    serve(w, `${RECORDS}/bare.csv`, "C1,1\nC2,2\n");
    const form = { ...CSV, headings: { stand: "at_address", address: `${RECORDS}/headings.csv` } } as const;
    const bare = await w.done("ann", lookAtRegister, { file: { address: `${RECORDS}/bare.csv` }, inside: null, form });
    assert.deepEqual([bare.columns.length, bare.rows.figure, bare.useLimit], [2, 2, fecTold]);

    const { document } = await bring(w, text, { name: "people.csv" });
    const inDocument = await w.done("ann", lookAtRegister, { file: { document }, inside: null, form: null });
    assert.deepEqual(inDocument.columns, found.columns);
    const captured = await capture(w, "https://www.fec.example.gov/people.csv", `${text}Diaz,,,7\n`);
    const fetched = { file: { document: captured.document }, inside: null, form: null };
    assert.deepEqual((await w.done("ann", lookAtRegister, fetched)).useLimit, fecTold);
    const other = await bring(w, `${text}Chen,,,6\n`, { name: "people.csv", limitedTo: [TIPS] });
    const limited = { file: { document: other.document }, inside: null, form: null };
    // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
    assert.equal(await w.refused("ann", lookAtRegister, limited), "document_limited");
    assert.equal(await w.refused("dee", lookAtRegister, limited), "document_unknown");
    const nowhere = { file: { address: "https://team.example.org/x" }, inside: null, form: null };
    const refused = await w.ask("ann", lookAtRegister, nowhere);
    assert.deepEqual([refused.ok || refused.code, factsOf(refused).field], ["own_host", "file_address"]);
    const astray = { ...CSV, headings: { stand: "at_address", address: "nonsense" } } as const;
    const unread = await w.ask("ann", lookAtRegister, { file: { address }, inside: null, form: astray });
    assert.deepEqual([unread.ok || unread.code, factsOf(unread).field], ["address_malformed", "headings_address"]);
  },

  "a register's file is opened as the register says it is written, and one of other headings is not that register":
    async (state, env) => {
      const w = world(state, env);
      const { register } = await w.done("ann", nameRegister, statedOf());
      const read = readNow(w, register);
      let asked = 0;
      const places: number[] = [];
      const bytes = (text: string): RegisterBytes => ({
        size: text.length,
        from: async function* (offset) {
          asked += 1;
          places.push(offset);
          yield bytesOf(text).subarray(offset);
        },
      });
      const open = (text: string, from: ReadFrom | null = null, of: "file" | "answer" = "file") =>
        openRegisterFile(listOf(w), read, "contributions_2024", bytes(text), null, from, of);
      const { told, stretch } = value(await open("filing id,Town,amount,Contributor\n1,Ellery,10,A. Reyes\n"));
      const first = value(await stretch(null, 1_000));
      assert.deepEqual([told.headings.length, first.rows.length, first.next, asked], [4, 1, null, 1]);
      // A reading that goes on begins there, and not at the start of the file again.
      const long = `Contributor,Amount,Filing ID\n${"A. Reyes of the harbour,10,1\n".repeat(20_000)}`;
      const { next } = value(await value(await open(long)).stretch(null, 1));
      places.length = 0;
      const further = value(await open(long, next));
      assert.ok(value(await further.stretch(next, 1)).rows.length > 1_000);
      assert.equal(places.length, 1);
      assert.ok((places[0] ?? 0) > 200_000);
      for (const text of ["Contributor,Amount\nA,1\n", "Contributor,Amount,Amount,Filing ID\nA,1,1,2\n"]) {
        const answer = await open(text);
        assert.equal(answer.ok ? null : answer.code, "not_that_register");
      }
      // An answer for one number with the register's headings and no row says that the register has none of it.
      const none = value(
        await value(await open("Contributor,Amount,Filing ID\n", null, "answer")).stretch(null, 1_000),
      );
      assert.deepEqual([none.rows, none.next], [[], null]);
      const other = await open("Contributor,Amount\n", null, "answer");
      assert.equal(other.ok ? null : other.code, "not_that_register");
      for (const text of ["Contributor,Amount,Filing ID\n", ""]) {
        const empty = await open(text);
        assert.equal(empty.ok ? null : empty.code, "no_rows");
      }
      // So does one that names no heading: an empty list in JSON, or blank text where the headings stand elsewhere.
      const as = async (form: RegisterRead["form"], text: string, of: "file" | "answer" = "answer") => {
        const headings = form.as === "delimited" ? ["Contributor", "Amount", "Filing ID"] : null;
        const one = await openRegisterFile(
          listOf(w),
          { ...read, form },
          "contributions_2024",
          bytes(text),
          headings,
          null,
          of,
        );
        return one.ok ? value(await one.value.stretch(null, 1_000)).rows.length : one.code;
      };
      const apart = { ...CSV, headings: { stand: "at_address", address: `${RECORDS}/headings.csv` } } as const;
      assert.deepEqual(
        [
          await as({ as: "json_rows" }, "[]"),
          await as({ as: "json_rows" }, '{"count":0,"results":[]}'),
          await as({ as: "json_rows" }, '{"error":{"code":400,"details":[]}}'),
          await as({ as: "json_rows" }, '{"message":"Not now"}'),
          await as({ as: "json_rows" }, "[]", "file"),
          await as(apart, "\n"),
          await as(apart, "\n", "file"),
        ],
        [0, 0, "no_rows", "not_that_register", "no_rows", 0, "no_rows"],
      );
    },

  // canon:nnapet — The store is accretive
  "a register the profiles list no more is told as it last stood while the team holds rows of it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    let held = true;
    let imports = "";
    value(
      registerRegisterUse(listOf(w), {
        ...HOLDS_NONE,
        held: (ctx) => ({
          held: held ? { rows: 12, lastRead: at(START) as Instant } : null,
          proved: [{ part: "directory", bytes: 1_000, rows: 13, at: at(START) as Instant }],
          imported: ctx.caller === imports,
        }),
      }),
    );
    profilesOf(w).registers = [listedOf()];
    const [listed] = (await w.done("ann", registers, { ...all, which: "held" })).items;
    assert.deepEqual(listed?.rows, { figure: 13, how: "counted", at: at(START) });
    assert.deepEqual((await w.done("ann", registers, { ...all, which: "not_held" })).items, []);

    // What the profiles say while only a reading goes on is kept too.
    profilesOf(w).registers = [listedOf({ name: "Directory of lobbyists" })];
    const file = "Lobbyist\nA. Reyes\n";
    const bytes = {
      size: file.length,
      from: async function* (offset: number) {
        yield bytesOf(file).subarray(offset);
      },
    };
    value(await openRegisterFile(listOf(w), readNow(w, "ellery_lobbyists"), "directory", bytes, null, null));
    profilesOf(w).registers = [];
    const [gone] = (await w.done("ann", registers, all)).items;
    assert.equal(gone?.name, "Directory of lobbyists");
    const since = gone?.listed.from === "no_longer_listed" ? gone.listed.since : null;
    assert.equal(since, at(START));
    w.clock.advance(1_000);
    assert.deepEqual((await w.done("ann", registers, all)).items[0]?.listed, gone?.listed);
    assert.equal(await w.refused("ann", measureRegister, { register: "ellery_lobbyists" }), "no_longer_listed");
    const unread = registerRead(listOf(w), "ellery_lobbyists");
    assert.equal(unread.ok ? null : unread.code, "no_longer_listed");

    // canon:m3nb22 — A count is a disclosure
    held = false;
    imports = "bo";
    assert.equal((await w.done("bo", registers, all)).items.length, 1);
    assert.deepEqual((await w.done("ann", registers, all)).items, []);
    assert.equal(await w.refused("ann", measureRegister, { register: "ellery_lobbyists" }), "register_unknown");
    assert.equal(describedNow(listOf(w), "ellery_lobbyists" as never)?.then.source, "Ethics Commission");
    profilesOf(w).registers = [listedOf()];
    assert.equal((await w.done("ann", registers, all)).items[0]?.listed.from, "profiles");
  },

  "a file is told of its period, its date and its standing only where its words read one way": async (state, env) => {
    const w = world(state, env);
    contentsOf(w);
    const files = ["filings", "contributions_2024"].map((name) => ({
      name,
      address: `${RECORDS}/f.csv`,
      inside: null,
    }));
    const { register } = await w.done(
      "ann",
      nameRegister,
      statedOf({
        read: readOf({
          files: files as never,
          columns: [...COLUMNS, { heading: "Pledged", role: COLUMNS[1]?.role as never }],
        }),
      }),
    );
    const read = readNow(w, register);
    const ctx = await w.as("ann");
    const { document } = await bring(w, "The Clerk's list of filings.\n");
    const served = at(START) as Instant;
    const said = (
      name: string | null,
      over: { address?: string; part?: string; headings?: readonly string[]; changed?: string; document?: string } = {},
    ) => {
      const { address = null, part = "filings", headings, changed = null } = over;
      const told = headings === undefined ? null : { inside: null, form: CSV, headings, size: null, closed: null };
      const from = { document: (over.document ?? null) as InformationId | null, changed, served };
      return fileSaid(listOf(w), ctx, read, part, { told, name, address, ...from });
    };
    const periodOf = (...asked: Parameters<typeof said>) => {
      const { covers } = said(...asked);
      if (covers === null || covers.covers.covers !== "period") return null;
      return `${covers.from} ${covers.covers.period.start}/${covers.covers.period.end}`;
    };

    // canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
    const year = "2024-01-01/2024-12-31";
    assert.equal(periodOf("contributions_2024.csv"), `name ${year}`);
    // The name a member gave a part is no word of its source.
    assert.equal(periodOf(null, { part: "contributions_2024" }), null);
    const nameless = { told: null, name: null, address: null, document: null, changed: null, served: null };
    const ofProfiles = { ...read, listed: "profiles" } as const;
    assert.equal(fileSaid(listOf(w), ctx, ofProfiles, "contributions_2024", nameless).covers?.from, "name");
    assert.equal(periodOf(null, { address: `${RECORDS}/export?year=2024&format=csv` }), `address ${year}`);
    assert.equal(periodOf("export.csv", { address: `${RECORDS}/2024/export.csv` }), `address ${year}`);
    assert.equal(periodOf("contributions 2024-Q1.csv"), "name 2024-01-01/2024-03-31");
    assert.equal(periodOf("January 2024"), "name 2024-01-01/2024-01-31");
    assert.equal(periodOf("20240101-20240630.csv"), "name 2024-01-01/2024-06-30");
    const twoAmounts = (one: string, two: string) => ["Contributor", one, two, "Filing ID"];
    const twoWays = ["2023-2024", "2023-24", "FY2024", "report_2024_01", "2023 and 2024", "Q1 of 2024", "01022024"];
    const unknownWords = ["first half 2024", "contributions since 2020", "winter 2024", "FYE June 2024", "form 2000"];
    for (const name of [...twoWays, ...unknownWords, "export.csv"]) assert.equal(periodOf(name), null, name);
    for (const query of ["$limit=2000", "$where=amount>2000", "amount=2000", "start_date=2024-01-01"]) {
      const address = `${RECORDS}/export.csv?${query}`;
      assert.equal(periodOf("export.csv", { address }), null, query);
      assert.equal(said("export.csv", { address }).dated.dated, "served", query);
    }
    assert.equal(periodOf("20232024.csv", { address: `${RECORDS}/2024/export.csv` }), null);
    assert.equal(periodOf("first half.csv", { address: `${RECORDS}/2024/export.csv` }), null);
    assert.equal(periodOf("contributions_2024.csv", { address: `${RECORDS}/2023/x.csv` }), null);
    assert.equal(periodOf("export", { headings: twoAmounts("Amount", "Pledged") }), null);
    const byYear = { ...read, columns: read.columns.map((one) => ({ ...one, heading: `${one.heading} 2024` })) };
    const headings = byYear.columns.map(({ heading }) => heading);
    const told = { inside: null, form: CSV, headings, size: null, closed: null };
    const nothing = { name: null, address: null, document: null, changed: null, served: null };
    const { covers } = fileSaid(listOf(w), ctx, byYear, "filings", { ...nothing, told });
    assert.deepEqual([covers?.from, covers?.words], ["headings", "2024"]);
    assert.equal(periodOf("export", { headings: ["Census tract 2020", "Amount", "Pledged"] }), null);

    // canon:jfhj0y — A register file whose own date isn't known is dated by a member with a reason, or stands out of order
    const { dated } = said("contributions_2024-06-01.csv", { changed: "Mon, 02 Mar 2026 10:00:00 GMT" });
    assert.deepEqual(dated, {
      dated: "stated",
      on: { value: "2024-06-01", precision: "day", zone: "America/Halifax" },
      words: "2024-06-01",
    });
    const changed = new Date(START - 86_400_000).toUTCString();
    assert.equal(said("export.csv", { changed }).dated.dated, "changed");
    assert.deepEqual(said("contributions 2099-01-01.csv", { document }).dated, { dated: "served", on: served });
    assert.equal(said("fiscal year ended 2024-06-30.csv", { changed }).dated.dated, "changed");
    const published = {
      passage: { document, extent: paragraph(0) },
      kind: "published",
      value: "2025-11-03",
      method: "read",
    };
    await w.done("ann", askForDate, published);
    const byDocument = said("export.csv", { document, changed }).dated;
    assert.deepEqual(byDocument, {
      dated: "stated",
      on: { value: "2025-11-03", precision: "day", zone: "America/Halifax" },
      words: null,
    });
    const unknown = fileSaid(listOf(w), ctx, read, "filings", {
      told: null,
      name: "list.csv",
      address: null,
      document: null,
      changed: "last week",
      served: null,
    });
    assert.deepEqual(unknown.dated, { dated: "undetermined" });

    // canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
    assert.deepEqual(said("Preliminary_results.csv").standing, {
      standing: "preliminary",
      words: "Preliminary",
      passage: { in: "name" },
      by: null,
    });
    const silent = ["results.csv", "not final.csv", "preliminary and final.csv", "finalists.csv", "awaiting final.csv"];
    for (const name of silent) assert.equal(said(name).standing.standing, "undetermined", name);
    for (const query of ["amended=false", "final=0", "include_amended=no"])
      assert.equal(said(null, { address: `${RECORDS}/export?${query}` }).standing.standing, "undetermined", query);
    // canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
    profilesOf(w).words = [];
    assert.equal(said("Preliminary_results.csv").standing.standing, "undetermined");
  },
});
