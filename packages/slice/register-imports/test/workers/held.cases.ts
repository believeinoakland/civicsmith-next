// Rows planned, brought in and read again from a document that the record holds, by the acts that ask no site: whether any
// was asked is told by what the sources were sent.
import assert from "node:assert/strict";
import type { InformationId } from "@civicsmith/intake-capture";
import type { RegisterRead } from "@civicsmith/slice-registers";
import { casesObject } from "@civicsmith/workers-test/cases";
import type { World } from "@civicsmith/world";
import {
  importHeldRegister,
  importRegister,
  planHeldImport,
  planImport,
  readHeldImportAgain,
  readImportAgain,
  readPlan,
} from "../../contract.ts";
import { ADA, AT, BEN, CID, csv, HEAD, importOf, plans, yearIs, yearOf } from "./bringing.ts";
import { brought, EVERY, named, PART, sourcesOf, world } from "./world.ts";

/** What the register's site was asked; each receipt's stamp is asked of other services, for any document that comes in. */
const sitesAsked = (w: World): readonly string[] =>
  sourcesOf(w).asked.flatMap(({ address }) => (address.startsWith("https://records.example.gov/") ? [address] : []));
const wanted = (read: RegisterRead, document: InformationId, by: "estimate" | "count") =>
  ({
    register: read.register as string,
    parts: null,
    filter: EVERY,
    document: document as string,
    for: "team",
    stated: [yearIs(2024)],
    by,
  }) as const;
const confirmed = [{ part: PART, covers: yearOf(2024) }];
const apartAt = "https://records.example.gov/headings.csv";
/** A register that keeps its headings at an address of their own. */
const apart = (w: World): Promise<RegisterRead> =>
  named(
    w,
    {
      form: {
        as: "delimited",
        encoding: null,
        delimiter: "comma",
        headings: { stand: "at_address", address: apartAt },
      },
    },
    "apart",
  );

export const Cases = casesObject({
  // canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
  "rows from a document are planned, counted, brought in and read again to their end, and no site is asked": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const read = await named(w);
    const document = await brought(w, csv(ADA, BEN));
    const estimated = await w.done("ann", planHeldImport, wanted(read, document, "estimate"));
    assert.equal(estimated.adds.figure, 2);
    const { plan } = await w.done("ann", planHeldImport, wanted(read, document, "count"));
    await w.settle();
    assert.equal((await w.done("ann", readPlan, { plan })).counted.count, "done");
    const { import: one } = await w.done("ann", importHeldRegister, { plan, confirmed, reason: null });
    await w.settle();
    const first = (await importOf(w, one)).last;
    assert.deepEqual([first.doing, first.rows.added], ["done", 2]);
    const newer = await brought(w, csv(ADA, BEN, CID));
    const again = { import: one.import, document: newer, stated: [], reason: null };
    await w.done("ann", readHeldImportAgain, again);
    await w.settle();
    const second = (await importOf(w, one)).last;
    assert.deepEqual([second.doing, second.rows.added], ["done", 1]);
    assert.deepEqual(sitesAsked(w), []);
    for (const { weight, name } of [
      planHeldImport.description,
      importHeldRegister.description,
      readHeldImportAgain.description,
    ])
      assert.equal(weight?.effectOutside, false, name);
    for (const { weight, name } of [planImport.description, importRegister.description, readImportAgain.description])
      assert.equal(weight?.effectOutside, true, name);
  },
  "what would have a register's site asked is refused by the acts that say that none is, before any is asked": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { at } = sourcesOf(w);
    at.set(apartAt, { body: HEAD });
    at.set(AT, { body: csv(ADA), etag: '"a"' });
    const read = await apart(w);
    const document = await brought(w, `${ADA}\n`);
    for (const by of ["estimate", "count"] as const)
      assert.equal(await w.refused("ann", planHeldImport, wanted(read, document, by)), "site_needed");
    assert.equal(sitesAsked(w).length, 0);

    // The act that says that it goes out asks for the headings, and its plan is begun by its like alone.
    const { plan } = await plans(w, read, { document });
    assert.deepEqual([...new Set(sitesAsked(w))], [apartAt]);
    const times = sitesAsked(w).length;
    assert.equal(await w.refused("ann", importHeldRegister, { plan, confirmed, reason: null }), "site_needed");
    await w.settle();
    assert.equal(sitesAsked(w).length, times);
    const { import: one } = await w.done("ann", importRegister, { plan, confirmed, reason: null });
    await w.settle();
    assert.equal((await importOf(w, one)).last.doing, "done");
    const after = sitesAsked(w).length;
    assert.ok(after > times);
    const again = { import: one.import, document, stated: [], reason: null };
    assert.equal(await w.refused("ann", readHeldImportAgain, again), "site_needed");
    await w.settle();
    assert.equal(sitesAsked(w).length, after);

    // A plan whose rows come from the source is no less one that goes out.
    const fromSource = await plans(w, await named(w), {});
    const held = { plan: fromSource.plan, confirmed, reason: null };
    assert.equal(await w.refused("ann", importHeldRegister, held), "site_needed");
  },
});
