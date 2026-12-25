// Rows written before a table's last step, read by this release.
import assert from "node:assert/strict";
import {
  bindPackage,
  declareTable,
  openStore,
  parseStoreName,
  run,
  type Statement,
  sql,
  transact,
} from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { FETCH_PACKAGE, fetchAddress, openVisit, sourceLogins, type Visit } from "../../contract.ts";
import { headerIn } from "./internet.ts";
import { actor, at, bounds, MINUTE, named, PAGE, START, stand, under, value, world } from "./support.ts";

/** Fetch's tables as their first step made them. */
const EARLIER = FETCH_PACKAGE.tables.map(({ migrations, ...table }) =>
  value(declareTable({ ...table, migrations: migrations.slice(0, 1) } as Parameters<typeof declareTable>[0])),
);
const old = (name: string) => EARLIER.find((one) => String(one.name) === name) ?? assert.fail(name);

export const Cases = casesObject({
  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "a browser kept and a page's visit are read as they stood, and no login is": async (state) => {
    const store = value(
      openStore(
        state.storage,
        value(parseStoreName("oakland-team")),
        { now: () => START },
        { fill: (bytes) => void crypto.getRandomValues(bytes) },
      ),
    );
    const earlier = value(bindPackage(store, { ...FETCH_PACKAGE, tables: EARLIER }));
    const until = START + 10 * MINUTE;
    const written: readonly Statement[] = [
      sql`INSERT INTO ${old("browser")} (member, identification, read_at) VALUES ('ann', 'Mozilla/5.0 (earlier)', ${at(START)})`,
      sql`INSERT INTO ${old("login")} (login, host, member, kind, charge, given_by, given, withdrawn) VALUES ('l1', 'records.example.gov', 'ann', 'password', NULL, 'ann', ${at(START)}, NULL)`,
      sql`INSERT INTO ${old("visit")} (visit, address, member, until_ms, copied, original) VALUES ('v1', ${PAGE}, 'ann', ${until}, NULL, NULL)`,
    ];
    const attribution = { producedBy: { component: FETCH_PACKAGE.name, version: "0.1.0" }, actor: actor("ann") };
    value(
      transact(earlier, attribution, (tx) => {
        for (const statement of written) value(run(tx, statement));
        return { ok: true as const, value: true };
      }),
    );

    const w = await world(state);
    stand(w, "sweep", "SWP-1", "ann");
    w.net.on(PAGE, { body: "x" });
    const ann = await w.as("ann", "Mozilla/5.0 (earlier)");
    value(await openVisit(w.fetching, ann, named(), "v1" as Visit));
    value(await fetchAddress(w.fetching, await w.as("scheduler"), under("sweep", "SWP-1"), bounds()));
    assert.equal(headerIn(w.net.sent[0]?.headers ?? [], "user-agent"), "Mozilla/5.0 (earlier)");
    assert.deepEqual(value(await w.ask(ann, sourceLogins, {})), []);
  },
});
