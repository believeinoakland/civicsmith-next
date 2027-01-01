// What an office gave, and what a member took from a public place: as they said when they brought it in, and as stated
// since; and what is told of it beside whoever else gave the same bytes.
import assert from "node:assert/strict";
import type { Arrival } from "@civicsmith/intake-gathering";
import type { GivenAs } from "@civicsmith/kernel-provenance";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  addressTold,
  giveOffice,
  giversStated,
  isSourceUnnamed,
  mayTellHanded,
  officeGiven,
  type Rests,
  recordConsent,
  recordGiver,
} from "../../contract.ts";
import { at, type CallerName, id, MINUTE, moved, refusedWith, TIPS, WORDS, type World, world } from "./support.ts";

const CLERK = "the Town Clerk's office";
const said = (from: string, gave?: GivenAs): { readonly arrival: Arrival } => ({
  arrival: { came: "given", from, where: { custody: "only me" }, ...(gave !== undefined && { gave }) },
});
const stated = (w: World, who: CallerName, document: string, giver: Parameters<World["given"]>[2], arrived: string) =>
  w.done(who, recordGiver, { document, arrived, giver, reason: "I was there" });

type Kind = "office" | "nobody" | "named" | "withheld" | "unsaid";
type Told = readonly [Rests, "any" | "day_end" | "since"];
/** The table of `Rests`, each pair once. */
const TABLE: Readonly<Record<Kind, Readonly<Partial<Record<Kind, Told>>>>> = {
  office: {
    office: ["no_source", "any"],
    nobody: ["no_source", "any"],
    named: ["no_source", "any"],
    withheld: ["no_source", "since"],
    unsaid: ["no_source", "since"],
  },
  nobody: {
    nobody: ["no_source", "any"],
    named: ["no_source", "any"],
    withheld: ["no_source", "since"],
    unsaid: ["no_source", "since"],
  },
  named: { named: ["named", "any"], withheld: ["named", "day_end"], unsaid: ["named", "day_end"] },
  withheld: { withheld: ["withheld", "day_end"], unsaid: ["undetermined", "day_end"] },
  unsaid: { unsaid: ["undetermined", "day_end"] },
};

/** Has a member bring the bytes in as one kind of arrival, answering its document and instant. */
async function arrive(w: World, who: CallerName, text: string, kind: Kind) {
  w.clock.advance(MINUTE);
  const gave = kind === "office" ? "office" : kind === "nobody" ? "no_one" : undefined;
  const name = `${kind} to ${who}.txt`;
  const from = kind === "office" ? `${CLERK} (${who})` : "Jane, a friend";
  const document = await w.bring(who, text, { ...said(from, gave), name });
  const arrived = at(w.clock.now());
  if (kind === "named" || kind === "withheld") {
    const { source } = await stated(w, who, document, "someone_new", arrived);
    if (kind === "named") {
      const { entry } = await w.disclosed(who, source ?? "", { readers: [who] });
      const to = { detail: { entry }, audience: "public" } as const;
      await w.done(who, recordConsent, { source: source ?? "", to, given: at(w.clock.now()), evidence: WORDS });
    }
  }
  return { document, arrived, kind, who, name };
}

export const Cases = casesObject({
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  // canon:170x29 — An upload requires the member's statement of where the file came from
  "every two kinds of arrival of the same bytes come to what the table says, whichever came first": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const kinds = Object.keys(TABLE) as readonly Kind[];
    for (const one of kinds)
      for (const other of kinds) {
        const label = `${one}, then ${other}`;
        const first = await arrive(w, "ann", label, one);
        const second = await arrive(w, "bo", label, other);
        assert.equal(second.document, first.document, label);
        const [rests, timestamps] = TABLE[one][other] ?? TABLE[other][one] ?? assert.fail(label);
        const impersonal = [first, second].find(({ kind }) => kind === "office" || kind === "nobody");
        const told = await w.attribution(first.document);
        assert.equal(told.rests, rests, label);
        assert.deepEqual(told.timestamps, timestamps === "since" ? { since: impersonal?.arrived } : timestamps, label);
        const office = impersonal?.kind === "office" ? `${CLERK} (${impersonal.who})` : null;
        const told_ = impersonal ?? [first, second].find(({ kind }) => kind === "named");
        const handed = told_ === undefined ? null : { at: told_.arrived, by: told_.who, office, inside: false };
        assert.deepEqual(told.handed, handed, label);
        // A file's name may be that of whoever isn't named only where the case says that it has such a source.
        assert.equal(told.called.name, (told_ ?? first).name, label);
        const unasked = one === "unsaid" && other === "unsaid";
        const may = ["Jane", office ?? CLERK].map((from) => mayTellHanded(w.sources, id(first.document), from));
        assert.deepEqual(
          may,
          [timestamps === "any" || unasked, timestamps === "any" || unasked || office !== null],
          label,
        );
        if (impersonal !== undefined) assert.ok(!JSON.stringify(told).includes("Jane"), label);
      }
  },

  // canon:d5fzkw — Source and disclosure
  // canon:hpw9ba — The capturing member is never recorded as the source
  "an office is stated by name and is no source, and no member's handle is one, stated or as it was brought in": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.bring("ann", "a certificate", said("Jane, a friend", "person"));
    const arrived = at(w.clock.now());
    const wrote = { gave: "person", from: "Jane, a friend", custody: "only me", made: null };
    const seen = async () => (await w.sourcesOf("cy", document)).arrivals;
    const alike = { document, arrived, own: false, source: null, wrote };
    assert.deepEqual(await seen(), [{ ...alike, gave: "unstated", office: null }]);
    const as = (office: string) =>
      w.ask("ann", recordGiver, { document, arrived, giver: { office }, reason: "I was there" });
    refusedWith(await as("@Bo"), "handed_by_member");
    refusedWith(await as(`${CLERK}\nRoom 2`), "words_malformed");
    assert.equal(await w.given("ann", document, { office: CLERK }), null);
    assert.deepEqual(await seen(), [{ ...alike, gave: "office", office: CLERK }]);
    const { items } = await w.done("cy", giversStated, { document, after: null, limit: 9 });
    assert.deepEqual(
      items.map(({ source, office }) => [source, office]),
      [[null, CLERK]],
    );
    const handed = await w.bring("ann", "a note", said("bo", "office"));
    assert.deepEqual(
      (await w.sourcesOf("cy", handed)).arrivals.map(({ gave, office }) => [gave, office]),
      [["unstated", null]],
    );
  },

  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "what a member says of an office elsewhere is kept of their own arrivals alone, undoes no word that a person gave it, and tells nobody of what they may not see":
    async (state, env) => {
      const w = await world(state, env);
      const said_ = { office: CLERK, why: `${CLERK}, 2026-12-20` };
      const ann = await w.as("ann");
      const office = (document: string) => officeGiven(w.sources, ann, id(document));
      const [unasked, asked] = [await w.bring("ann", "a memo"), await w.bring("ann", "a note", said("Jane", "person"))];
      giveOffice(w.sources, await w.as("bo"), id(unasked), said_);
      assert.equal(office(unasked), null);
      for (const document of [unasked, asked]) giveOffice(w.sources, ann, id(document), said_);
      assert.deepEqual([office(unasked), office(asked)], [CLERK, null]);
      assert.deepEqual(
        [isSourceUnnamed(w.sources, ann, id(unasked)), isSourceUnnamed(w.sources, ann, id(asked))],
        [false, true],
      );
      assert.equal((await w.attribution(asked)).rests, "undetermined");

      // Of two arrivals nobody can tell which the words are of; and a person stated for the one isn't named by the other.
      const twice = await w.bring("ann", "a ledger");
      const arrived = at(w.clock.now());
      w.clock.advance(MINUTE);
      assert.equal(await w.bring("ann", "a ledger"), twice);
      giveOffice(w.sources, ann, id(twice), said_);
      assert.deepEqual([office(twice), isSourceUnnamed(w.sources, ann, id(twice))], [null, false]);
      await stated(w, "ann", twice, "someone_new", arrived);
      assert.equal(isSourceUnnamed(w.sources, ann, id(twice)), true);

      const limited = await w.bring("ann", "a letter", { ...said(CLERK, "office"), limitedTo: [TIPS] });
      const copy = await w.redacted("ann", limited, "a let");
      assert.deepEqual([office(copy), officeGiven(w.sources, await w.as("cy"), id(copy))], [CLERK, null]);

      // Whoever may not see the original reads of its copy what they would if nobody had given anything.
      const given = await w.bring("ann", "a diary", { ...said("Jane", "person"), limitedTo: [TIPS] });
      const shared = await w.redacted("ann", given, "a dia");
      const unnamed = async (who: CallerName) => isSourceUnnamed(w.sources, await w.as(who), id(shared));
      assert.deepEqual([await unnamed("ann"), await unnamed("cy")], [true, false]);
      assert.equal(mayTellHanded(w.sources, id(shared), CLERK), false);
    },

  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  // canon:xvmk0h — A source's records are exempt from purge and never leak
  "in a copy put back nothing is taken from what a receipt says until a part is opened, since it may have been put right":
    async (state, env) => {
      const w = await world(state, env);
      const righted = await w.bring("ann", "a memo", said("the counter", "no_one"));
      const one = await w.given("ann", righted, "someone_new");
      const certificate = await w.bring("ann", "a certificate", said("Jane, a friend"));
      await w.given("ann", certificate, { office: CLERK });
      const part = await w.part("ann");
      const back = await moved(w);
      const gave = async (document: string) =>
        (await back.sourcesOf("ann", document)).arrivals.map(({ gave: by, source, office }) => [by, source, office]);
      const nothing = [["unstated", null, null]];
      assert.deepEqual([await gave(righted), await gave(certificate)], [nothing, nothing]);
      assert.equal((await back.attribution(righted)).rests, "undetermined");
      const may = () => [righted, certificate].map((document) => mayTellHanded(back.sources, id(document), CLERK));
      assert.deepEqual(may(), [false, false]);
      assert.equal(back.opens(part), 0);
      assert.deepEqual(
        [await gave(righted), await gave(certificate)],
        [[["person", one, null]], [["office", null, CLERK]]],
      );
      assert.deepEqual(may(), [false, true]);
      // What comes in here since is taken by its receipt again.
      const leaflet = await back.bring("ann", "a leaflet", said("the counter", "no_one"));
      assert.deepEqual(await gave(leaflet), [["no_one", null, null]]);
    },

  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  "the address that goes outside is never one that came with what somebody unnamed gave": async (state, env) => {
    const w = await world(state, env);
    const sent = (address: string, gave: GivenAs) =>
      ({ arrival: { came: "given", from: "the counter", where: { address }, gave } }) as const;
    const bo = await w.as("bo");
    const told = (document: string) => addressTold(w.sources, bo, id(document));
    const document = await w.bring("ann", "a lease", sent("https://files.example.org/Jane/lease", "person"));
    assert.equal(told(document), null);
    w.clock.advance(MINUTE);
    const public_ = "https://port.example.org/lease";
    assert.equal(await w.bring("bo", "a lease", sent(public_, "no_one")), document);
    assert.equal(told(document), public_);
  },
});
