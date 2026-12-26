// One document under two fingerprints: plain where it went as it came, sealed where a copy of it travels. Deleted in one
// as unlawful to hold, it is kept out in both, in editions and on dockets, until an owner lets it in again.
import assert from "node:assert/strict";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { sha256 } from "@civicsmith/kernel-grammar";
import { caseFilePath } from "@civicsmith/slice-case-judging";
import { type EntryBody, letInAgain, type PublishedPosition, unlawfulOver } from "@civicsmith/slice-public-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import { placesCarrying, readPosition, type Stands, whereStands } from "../../contract.ts";
import {
  ANA_M,
  at,
  CY_M,
  captured,
  caseOf,
  clearing,
  clearingEntry,
  contentLeg,
  copyDeletion,
  document,
  documentDeletion,
  entryOf,
  file,
  finding,
  id,
  LEASE_ID,
  newCase,
  own,
  place,
  publish,
  refused,
  response,
  runCaseFiles,
  value,
  type World,
  world,
} from "./support.ts";

/** A document as one act brings it: what it states of it, and the words an edition then quotes. */
type Form = {
  readonly document: Id<string>;
  readonly material: Sha256Hex;
  readonly file: Sha256Hex;
  readonly text: Sha256Hex;
  readonly words: string;
  readonly over: object;
};
/** A document of its own, as it came and with something covered; the record knows of which bytes it is. */
function formsOf(w: World, name: string): { readonly plain: Form; readonly sealed: Form } {
  const its = id<string>(`INFO-2026-0042-${name}`);
  const [original, text] = [file(`${name}, as it came`), file(`${name}, as text`)];
  const [container, copy, covered] = [file(`${name}, zipped`), file(`${name}, covered`), file(`${name}, covered text`)];
  const material = sha256(`${name}, sealed`);
  w.now.bytes.set(its, original);
  return {
    plain: {
      document: its,
      material: original,
      file: original,
      text,
      words: `Plain words of ${name}.`,
      over: { text, travels: { as: "whole", container } },
    },
    sealed: {
      document: its,
      material,
      file: copy,
      text: covered,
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
  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  "where a document stands, in either form, is told by pages, and is still told once it was deleted there": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { plain, sealed } = formsOf(w, "told");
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

    // The copy is the file that stands there, and the fingerprint of what it was made from is no file's.
    assert.deepEqual(placesCarrying(w.publication, [sealed.file, sealed.material]), [
      {
        file: sealed.file,
        at: [
          { at: at(two), path: caseFilePath({ is: "copy", material: sealed.material }) },
          { docket: covered, as: "captured_copy" },
        ],
      },
      { file: sealed.material, at: [] },
    ]);

    await place(w, one, documentDeletion(plain.material));
    await place(w, two, copyDeletion(sent.entry));
    assert.deepEqual(all(), [{ ...first, file: null }, second, third, { ...fourth, file: null }]);
  },

  // canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
  // canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
  "a document deleted as unlawful to hold is refused in either form until an owner lets it in": async (state, env) => {
    const w = await world(state, env);
    const { plain, sealed } = formsOf(w, "edition");
    const { plain: letter, sealed: letterCovered } = formsOf(w, "letter");
    const docket = await published(w, formsOf(w, "else").plain, "docket");
    const one = await published(w, plain, "both");
    const by = { case: one, entry: await place(w, one, documentDeletion(plain.material)) };
    const sent = await place(w, docket, bringing(letter), {}, facts(letter));
    const gone = { case: docket, entry: await place(w, docket, copyDeletion(sent)) };
    await runCaseFiles(w);

    for (const [forms, deletion] of [
      [[plain, sealed], by],
      [[letter, letterCovered], gone],
    ] as const) {
      const document = forms[0].document;
      assert.deepEqual(unlawfulOver(w.docket, document), deletion);
      await neverAgain(w, docket, forms, "material_unlawful", { by: deletion }, document.slice(15));
    }
    // The same bytes held as another document are the same file.
    refused(await clearingEntry(w, entryOf(w, docket, bringing(letter))), "material_unlawful", {
      file: letter.file,
      by: gone,
    });
    assert.equal(unlawfulOver(w.docket, id(LEASE_ID)), null);
    value(await clearing(w, caseOf(newCase(w))));

    refused(letInAgain(w.docket, by, CY_M), "signer_not_owner");
    for (let i = 0; i < 2; i++) value(letInAgain(w.docket, by, ANA_M));
    assert.equal(unlawfulOver(w.docket, plain.document), null);
    for (const form of [plain, sealed]) {
      value(await clearing(w, caseOn(newCase(w), form, `in-${form.material.slice(0, 6)}`)));
      value(await clearingEntry(w, entryOf(w, docket, bringing(form)), ANA_M, facts(form)));
    }
    assert.deepEqual(unlawfulOver(w.docket, letter.document), gone, "the other stays refused");
  },

  "what is said of an entry fits its text, or is a defect": async (state, env) => {
    const w = await world(state, env);
    const { plain } = formsOf(w, "fit");
    const of = await published(w, plain, "fit-one");
    const withdrawal: EntryBody = { kind: "withdrawal", shelf: "listed", reason: "We were wrong." };
    for (const [body, given] of [
      [response(), { brings: null }],
      [withdrawal, { brings: plain.document }],
    ] as const)
      await assert.rejects(clearingEntry(w, entryOf(w, of, body), ANA_M, given), TypeError);
  },
});
