// One document under two fingerprints: plain where it went as it came, sealed where a copy of it travels. An order that
// names it in either form holds it in both, in editions and on dockets, whatever is deleted since; and so does its being
// unlawful to hold, until an owner lets it in again.
import assert from "node:assert/strict";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { sha256 } from "@civicsmith/kernel-grammar";
import {
  append,
  bindPackage,
  declareTable,
  openStore,
  type PackageStore,
  parseStoreName,
  transact,
} from "@civicsmith/kernel-store";
import { caseFilePath } from "@civicsmith/slice-case-document";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  docketEntryAt,
  type EntryBody,
  type EntryRef,
  foreseeEntry,
  letInAgain,
  type OrderedPart,
  orderOver,
  PUBLICATION_PACKAGE,
  type PublishedPosition,
  publishedEdition,
  readPosition,
  readPublishedFile,
  type Stands,
  unlawfulOver,
  whereStands,
} from "../../contract.ts";
import { ENTRIES, PRODUCED_BY, SYSTEM } from "../../src/tables.ts";
import {
  ANA_M,
  at,
  CY_M,
  captured,
  caseOf,
  clearing,
  clearingEntry,
  contentLeg,
  deletion,
  document,
  entryOf,
  file,
  finding,
  id,
  LEASE,
  LEASE_ID,
  LEASE_TEXT,
  MINUTES,
  newCase,
  order,
  own,
  place,
  publish,
  refused,
  response,
  runCaseFiles,
  unseal,
  value,
  type World,
  world,
} from "./support.ts";

const whole = { offset: 0, length: 4_000_000 };

/** A document as one act brings it: what it states of it, and the words an edition then quotes. */
type Form = {
  readonly document: Id<string>;
  readonly material: Sha256Hex;
  readonly file: Sha256Hex;
  readonly text: Sha256Hex;
  readonly container: Sha256Hex | null;
  readonly path: string;
  readonly words: string;
  readonly over: object;
};
/** A document of its own, as it came and with something covered. */
function formsOf(name: string): { readonly plain: Form; readonly sealed: Form } {
  const its = id<string>(`INFO-2026-0042-${name}`);
  const [original, text] = [file(`${name}, as it came`), file(`${name}, as text`)];
  const [container, copy, covered] = [file(`${name}, zipped`), file(`${name}, covered`), file(`${name}, covered text`)];
  const material = sha256(`${name}, sealed`);
  return {
    plain: {
      document: its,
      material: original,
      file: original,
      text,
      container,
      path: caseFilePath({ is: "original", material: original }),
      words: `Plain words of ${name}.`,
      over: { text, travels: { as: "whole", container } },
    },
    sealed: {
      document: its,
      material,
      file: copy,
      text: covered,
      container: null,
      path: caseFilePath({ is: "copy", material }),
      words: `Covered words of ${name}.`,
      over: {
        text: covered,
        sealed: true,
        travels: { as: "covered_copy", copy, covered: ["home_address"], leftOut: [] },
      },
    },
  };
}

/** A case that rests on a document in one form, on a question of its own. */
const caseOn = (of: Id<"CASE">, { document: its, material, words, over }: Form, name: string) =>
  caseOf(
    of,
    {
      title: `The case on ${name}`,
      chain: [finding({ key: "one", inquiry: id(`INQ-2026-0042-${name}`), legs: [contentLeg(material, its, words)] })],
      materials: [document(material, its, over)],
      statements: { ...caseOf(of).statements, says: [own("We looked at one document.")] },
      account: [],
    },
    [{ key: "one" }],
  );
async function published(w: World, form: Form, name: string): Promise<Id<"CASE">> {
  const of = newCase(w);
  await publish(w, caseOn(of, form, name));
  return of;
}

/** What an entry that carries a document in one form says; and one that only states it. */
const bringing = ({ material, file: carried }: Form, says = "We learned more."): EntryBody => ({
  kind: "disclosure",
  shelf: "listed",
  says,
  captured: {
    ...captured("unused"),
    sha256: material,
    sealed: carried !== material,
    copy: carried === material ? null : { as: "cleaned_copy", copy: carried, nothingToClean: false },
  },
});
const stating = (form: Form): EntryBody => {
  const body = bringing(form) as Extract<EntryBody, { kind: "disclosure" }>;
  return { ...body, captured: { ...captured("unused"), ...body.captured, copy: null, carried: false } };
};
const facts = ({ document: brings }: Form) => ({ brings });

/** A court order's entry whose own document is what another entry brings. */
const ordersBy = (body: EntryBody) =>
  ({
    ...order("seal", [{ part: "edition" }]),
    captured: "captured" in body ? body.captured : null,
  }) as EntryBody;

const copyDeletion = (entry: number, by: EntryRef | null): EntryBody => ({
  kind: "copy_deletion",
  shelf: "listed",
  entry,
  ground: by === null ? { is: "unlawful_to_hold" } : { is: "court_order", order: by },
  reason: "Nobody may hold it.",
});

/** Asserts that no edition and no entry brings the document again, in either form, carried or only stated. */
async function neverAgain(
  w: World,
  on: Id<"CASE">,
  forms: readonly Form[],
  code: string,
  detail: object,
  name: string,
) {
  for (const [i, form] of forms.entries()) {
    const acts = [
      await clearing(w, caseOn(newCase(w), form, `${name}-again-${i}`)),
      await clearingEntry(w, entryOf(w, on, bringing(form)), ANA_M, facts(form)),
      await clearingEntry(w, entryOf(w, on, stating(form)), ANA_M, facts(form)),
    ];
    for (const [j, act] of acts.entries()) {
      assert.ok(!act.ok, `${name} ${i} ${j}`);
      const { file: named, ...rest } = act as typeof act & { file?: Sha256Hex };
      assert.deepEqual(rest, { ok: false, code, ...detail }, `${name} ${i} ${j}`);
      assert.ok(named === form.material || named === form.file || named === form.text, "as the act states it");
    }
  }
}

export const Cases = casesObject({
  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  // canon:0dzqr5 — A court order addressed to the team is complied with, never silently
  // canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
  "by whichever part an order names a document, both its forms are withheld and refused, in editions and on dockets, before a deletion and after":
    async (state, env) => {
      const w = await world(state, env);
      const naming: Readonly<Record<string, (form: Form, entry: number) => OrderedPart>> = {
        fingerprint: ({ material }) => ({ part: "material", material }),
        carried: ({ file: material }) => ({ part: "material", material }),
        file: ({ path }) => ({ part: "file", edition: 1, path }),
        text: ({ material }) => ({
          part: "file",
          edition: 1,
          path: caseFilePath({ is: "extracted_text", material }),
        }),
        entry: (_, entry) => ({ part: "entry", entry }),
      };
      for (const [how, partOf] of Object.entries(naming))
        for (const is of ["plain", "sealed"] as const) {
          const name = `${how}-${is}`;
          const { plain, sealed } = formsOf(name);
          const [named, other] = is === "plain" ? [plain, sealed] : [sealed, plain];
          const one = await published(w, named, `${name}-one`);
          const two = await published(w, other, `${name}-two`);
          const docket = await published(w, formsOf(`${name}-else`).plain, `${name}-docket`);
          const mine = { case: one, entry: await place(w, one, bringing(named), {}, facts(named)) };
          const theirs = { case: docket, entry: await place(w, docket, bringing(other), {}, facts(other)) };

          const part = partOf(named, mine.entry);
          const by: EntryRef = { case: one, entry: await place(w, one, order("delete", [part])) };
          for (const form of [plain, sealed])
            for (const digest of [form.file, form.text, form.container])
              if (digest !== null)
                refused(await readPublishedFile(w.publication, digest, whole), "file_withheld", { order: by }, name);
          for (const { case: of, entry } of [mine, theirs])
            assert.deepEqual(value(docketEntryAt(w.publication, of, entry)).says, { withheld: by }, name);
          for (const [of, form] of [
            [one, named],
            [two, other],
          ] as const) {
            const its = value(publishedEdition(w.publication, at(of)));
            const isMaterial = part.part === "material";
            assert.equal(its.document.shown, isMaterial ? "in_part" : "whole", name);
            assert.equal(JSON.stringify(its.document).includes(form.words), !isMaterial, name);
            assert.deepEqual(
              its.standing.stamps.map((stamp) => stamp.is === "ordered" && stamp.by),
              [by],
              name,
            );
          }
          assert.deepEqual(orderOver(w.publication, named.document), by, name);
          await neverAgain(w, docket, [plain, sealed], "material_under_order", { order: by }, name);

          const ground = { is: "court_order", order: by } as const;
          for (const of of [one, two]) await place(w, of, deletion(ground, "A judge ordered it."));
          for (const { case: of, entry } of [mine, theirs]) await place(w, of, copyDeletion(entry, by));
          assert.deepEqual(orderOver(w.publication, named.document), by, name);
          await neverAgain(w, docket, [plain, sealed], "material_under_order", { order: by }, `${name}-deleted`);
          // Another court's order over the same document is complied with at once, without its copy, and only so.
          const ordering = (form: EntryBody) =>
            clearingEntry(w, entryOf(w, docket, ordersBy(form)), ANA_M, facts(other));
          assert.ok((await ordering(stating(other))).ok, name);
          assert.equal((await ordering(bringing(other))).ok, false, name);
        }
    },

  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "a whole edition, a field, a container and a signature name no document, which may be published again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { plain, sealed } = formsOf("free");
    const one = await published(w, plain, "free-one");
    const { material, container } = plain;
    assert.ok(container !== null);
    const parts: readonly OrderedPart[] = [
      { part: "edition" },
      { part: "field", edition: 1, at: "materials[0].title" },
      { part: "file", edition: 1, path: caseFilePath({ is: "container", material, sha256: container }) },
      { part: "file", edition: 1, path: caseFilePath({ is: "material_signature", material }) },
    ];
    for (const part of parts) {
      const entry = await place(w, one, order("seal", [part]));
      assert.equal(orderOver(w.publication, plain.document), null);
      for (const form of [plain, sealed])
        value(await clearingEntry(w, entryOf(w, one, bringing(form)), ANA_M, facts(form)));
      await place(w, one, unseal(entry));
    }
  },

  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  // canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
  "an owner is told of the forms an order doesn't give, its end frees each, and where a document stands is told by pages":
    async (state, env) => {
      const w = await world(state, env);
      const { plain, sealed } = formsOf("told");
      const [one, two] = [await published(w, plain, "told-one"), await published(w, sealed, "told-two")];
      const covered = { case: two, entry: await place(w, two, bringing(sealed), {}, facts(sealed)) };
      const sent = { case: two, entry: await place(w, two, bringing(plain), {}, facts(plain)) };
      const all = (): readonly Stands[] => {
        const found: Stands[] = [];
        for (let after: PublishedPosition | null = null; ; ) {
          const { items, next } = whereStands(w.publication, plain.document, after, 1);
          found.push(...items);
          if (next === null) return found;
          after = value(readPosition({ of: "whereStands", document: plain.document }, next));
        }
      };
      const [first, second, third, fourth] = [
        { material: plain.material, file: plain.file, at: at(one) },
        { material: sealed.material, file: sealed.file, at: at(two) },
        { material: sealed.material, file: sealed.file, docket: covered },
        { material: plain.material, file: plain.file, docket: sent },
      ];
      assert.deepEqual(all(), [first, second, third, fourth]);

      const parts = [
        { part: "field", edition: 1, at: "title" },
        { part: "material", material: plain.material },
      ] as const;
      const foreseen = (given: Parameters<typeof order>[1]) => {
        const entry = entryOf(w, one, order("seal", given));
        return value(foreseeEntry(w.publication, entry, ANA_M, { brings: id("INFO-2026-0043-order"), unlawful: [] }));
      };
      const { reaches, entries, otherForms } = foreseen(parts);
      assert.deepEqual(
        [reaches, entries],
        [
          [at(one), at(two)],
          [covered, sent],
        ],
      );
      assert.deepEqual(otherForms, [{ material: sealed.material, part: 1, editions: [at(two)], entries: [covered] }]);

      // Two documents of the same bytes stand under one plain fingerprint, and the owner is told of both.
      const { plain: sent1, sealed: covered1 } = formsOf("alike");
      const { sealed: covered2 } = formsOf("alike-other");
      const sent2 = { ...sent1, document: covered2.document };
      const [alike1, alike2] = [await published(w, sent1, "alike-1"), await published(w, sent2, "alike-2")];
      const docket = await published(w, formsOf("alike-else").plain, "alike-3");
      for (const form of [covered1, covered2]) await place(w, docket, bringing(form), {}, facts(form));
      const alike = entryOf(
        w,
        docket,
        order("seal", [
          { part: "material", material: covered1.material },
          { part: "material", material: covered2.material },
        ]),
      );
      const told = foreseeEntry(w.publication, alike, ANA_M, { brings: id("INFO-2026-0043-order"), unlawful: [] });
      assert.deepEqual(value(told).otherForms, [
        { material: sent1.material, part: 0, editions: [at(alike1), at(alike2)], entries: [] },
      ]);
      const both = [...parts, { part: "material", material: sealed.material }] as const;
      refused(
        await clearingEntry(w, entryOf(w, one, order("seal", both))),
        "order_unmatched",
        { part: 2 },
        "another case's fingerprint is not this one's to give",
      );

      // An order may not carry what it names itself, though the copy it would carry was never published.
      const cut = bringing({ ...sealed, file: file("told, cut otherwise") });
      const path = { part: "file", edition: 1, path: plain.path } as const;
      const itself = { ...ordersBy(cut), order: { effect: "seal", parts: [path] } } as EntryBody;
      refused(await clearingEntry(w, entryOf(w, one, itself), ANA_M, facts(sealed)), "material_under_order", {
        file: sealed.material,
        order: { case: one, entry: 1 },
      });

      const ordered = await place(w, one, order("seal", parts));
      assert.deepEqual(all(), [first, second, third, fourth], "whatever an order withholds");
      await place(w, one, unseal(ordered, [parts[1]]));
      assert.equal(orderOver(w.publication, plain.document), null);
      for (const form of [plain, sealed])
        value(await clearing(w, caseOn(newCase(w), form, `told-${form.material.slice(0, 6)}`)));

      await place(w, one, deletion());
      await place(w, two, copyDeletion(sent.entry, null));
      assert.deepEqual(all(), [second, third, { ...fourth, file: null }]);
    },

  // canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
  // canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
  "a document deleted as unlawful to hold is refused in either form, and what stood beside it isn't, until an owner lets it in":
    async (state, env) => {
      const w = await world(state, env);
      const { plain, sealed } = formsOf("edition");
      const { plain: letter, sealed: letterCovered } = formsOf("letter");
      const docket = await published(w, formsOf("else").plain, "docket");
      const one = newCase(w);
      const doc = caseOn(one, plain, "both");
      const [its] = doc.chain;
      assert.ok(its !== undefined);
      const beside = contentLeg(LEASE, LEASE_ID, "Signed for the Port of Oakland.");
      await publish(
        w,
        caseOf(
          one,
          {
            ...doc,
            findings: undefined as never,
            chain: [{ ...its, legs: [...its.legs, beside] }],
            materials: [...doc.materials, document(LEASE, LEASE_ID, { text: LEASE_TEXT })],
          },
          [{ key: "one" }],
        ),
      );
      const deleting = (unlawful: readonly Sha256Hex[]) =>
        clearingEntry(w, entryOf(w, one, deletion()), ANA_M, { unlawful });
      refused(await deleting([]), "cause_unknown");
      refused(await deleting([plain.file, MINUTES]), "cause_unknown", { cause: MINUTES });
      const by = { case: one, entry: await place(w, one, deletion(), {}, { unlawful: [plain.text] }) };
      const sent = await place(w, docket, bringing(letter), {}, facts(letter));
      const gone = { case: docket, entry: await place(w, docket, copyDeletion(sent, null)) };
      await runCaseFiles(w);

      for (const [forms, order, cause] of [
        [[plain, sealed], by, plain.text],
        [[letter, letterCovered], gone, letter.file],
      ] as const) {
        const document = forms[0].document;
        assert.deepEqual(unlawfulOver(w.publication, document), { by: order, cause });
        await neverAgain(w, docket, forms, "material_unlawful", { order, cause }, document.slice(15));
        const complied = ordersBy(stating(forms[1]));
        assert.ok((await clearingEntry(w, entryOf(w, docket, complied), ANA_M, facts(forms[1]))).ok);
      }
      // The same bytes held as another document are the same file.
      refused(await clearingEntry(w, entryOf(w, docket, bringing(letter))), "material_unlawful", {
        file: letter.file,
        order: gone,
        cause: letter.file,
      });
      assert.equal(unlawfulOver(w.publication, id(LEASE_ID)), null);
      value(await clearing(w, caseOf(newCase(w))));

      refused(letInAgain(w.publication, by, plain.text, CY_M), "signer_not_owner");
      refused(letInAgain(w.publication, by, plain.file, ANA_M), "cause_unknown");
      refused(letInAgain(w.publication, gone, plain.text, ANA_M), "cause_unknown");
      for (let i = 0; i < 2; i++) value(letInAgain(w.publication, by, plain.text, ANA_M));
      assert.equal(unlawfulOver(w.publication, plain.document), null);
      for (const form of [plain, sealed]) {
        value(await clearing(w, caseOn(newCase(w), form, `in-${form.material.slice(0, 6)}`)));
        value(await clearingEntry(w, entryOf(w, docket, bringing(form)), ANA_M, facts(form)));
      }
      assert.deepEqual(unlawfulOver(w.publication, letter.document)?.by, gone, "the other stays refused");
    },

  "what is said of an entry fits its text, or is a defect": async (state, env) => {
    const w = await world(state, env);
    const { plain } = formsOf("fit");
    const of = await published(w, plain, "fit-one");
    const withdrawal: EntryBody = { kind: "withdrawal", shelf: "listed", reason: "We were wrong." };
    for (const [body, given] of [
      [response(), { brings: null }],
      [withdrawal, { brings: plain.document }],
      [withdrawal, { unlawful: [plain.file] }],
      [response(), { unlawful: [plain.file] }],
    ] as const)
      await assert.rejects(clearingEntry(w, entryOf(w, of, body), ANA_M, given), TypeError);
  },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "an entry placed before its document was kept with it is found by its bytes": async (state, env) => {
    const old = value(declareTable({ ...ENTRIES, migrations: ENTRIES.migrations.slice(0, 1) }));
    const tables = PUBLICATION_PACKAGE.tables.map((one) => (one === ENTRIES ? old : one));
    const randomness = { fill: (into: Uint8Array) => void crypto.getRandomValues(into) };
    const opened = () =>
      value(openStore(state.storage, value(parseStoreName("team")), { now: () => Date.now() }, randomness));
    const { plain } = formsOf("old");
    const before: EntryRef = { case: id("CASE-2026-2k7m2p9qa3xtn6bw"), entry: 1 };
    const row = {
      case_id: before.case,
      entry: 1,
      text_sha256: sha256("an entry's text"),
      text_bytes: 15,
      signature: sha256("a signature"),
      signing_key: "a key",
      date: "2026-12-20",
      kind: "disclosure",
      target: null,
      published_at: "2026-12-20T10:00:00.000Z",
      delivered: "by_signer",
      captured_sha256: plain.file,
      captured_bytes: 9,
    };
    const bound = value(bindPackage(opened(), { ...PUBLICATION_PACKAGE, tables })) as PackageStore;
    value(
      transact(bound, { producedBy: PRODUCED_BY, actor: SYSTEM }, (tx) => {
        value(append(tx, old, row));
        return { ok: true as const, value: true };
      }),
    );
    const w = await world(state, env);
    const of = await published(w, plain, "old-one");
    const entry = entryOf(w, of, order("seal", [{ part: "material", material: plain.material }]));
    const foreseen = foreseeEntry(w.publication, entry, ANA_M, { brings: id("INFO-2026-0043-order"), unlawful: [] });
    assert.deepEqual(value(foreseen).entries, [before]);
    assert.deepEqual(
      whereStands(w.publication, plain.document, null, 5).items.map((one) => "at" in one && one.at),
      [at(of)],
    );

    // An order that names the document by a path, or names such an entry, reaches both all the same.
    const later = value(bindPackage(opened(), PUBLICATION_PACKAGE)) as PackageStore;
    const own: EntryRef = { case: of, entry: 1 };
    value(
      transact(later, { producedBy: PRODUCED_BY, actor: SYSTEM }, (tx) => {
        value(append(tx, ENTRIES, { ...row, case_id: of, captured_named: null, captured_document: null }));
        return { ok: true as const, value: true };
      }),
    );
    for (const part of [
      { part: "file", edition: 1, path: plain.path } as const,
      { part: "entry", entry: 1 } as const,
    ]) {
      const named = entryOf(w, of, order("seal", [part]));
      const told = foreseeEntry(w.publication, named, ANA_M, { brings: id("INFO-2026-0043-order"), unlawful: [] });
      assert.deepEqual(new Set(value(told).entries), new Set([before, own]), part.part);
      assert.deepEqual(value(told).otherForms, [], part.part);
      assert.ok(
        value(told).reaches.some((one) => one.case === of),
        part.part,
      );
    }
  },
});
