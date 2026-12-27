// What the record, a search, a hold and a limit on a document are told of a text, and what is worked out anew once a
// copy is put back.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { dependentsOf, readBundle } from "@civicsmith/kernel-record";
import { stateClock } from "@civicsmith/slice-action-dates";
import { casesObject } from "@civicsmith/workers-test/cases";
import { rebuilt } from "@civicsmith/workers-test/copies";
import { DUES, id, MINE, TIPS, value } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { entity } from "@civicsmith/world/substrate-entities";
import { aboveOf } from "@civicsmith/world-actions";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import {
  actionOfFiling,
  expungeFromFilings,
  FILINGS_PACKAGE,
  FILINGS_TEAM_TEXTS,
  filingsExpungedUnderHold,
  filingsRebuild,
  type TextId,
  textsResting,
} from "../../contract.ts";
import { keepRetired, keepSignature, keepTemplateVersion } from "../../src/write.ts";
import { beforeEvent, meetingIn } from "./cited.ts";
import { approved, prepared, versionOf, writing } from "./kept.ts";
import { prepare, readAs } from "./saying.ts";
import { filingsOf, opened, words, world } from "./world.ts";

const citing = (things: readonly (readonly [form: string, thing: string])[]) => ({
  marks: [
    {
      ...{ sentence: "0", as: "fact" as const, resolved: null, covered: [] },
      cites: things.map(([form, thing]) => ({ on: { [form]: thing } as never, thing: id(thing) })),
    },
  ],
});

export const Cases = casesObject({
  // canon:m3nb22 — A count is a disclosure
  "the record is told of a text by what it cites that all its readers see, and by nothing else": async (state, env) => {
    const w = world(state, env);
    const mine = await oneOfEach(w);
    const theirs = await oneOfEach(w, { project: DUES });
    const things = citing([
      ["determination", mine.determination],
      ["determination", theirs.determination],
      ["finding", mine.question],
    ]);
    const says = "The lease was not published.";
    const text = await prepared(w, await opened(w, mine.office), says, things);
    await prepared(w, await opened(w, mine.office, {}, { project: null }), says, things);
    const record = w.holds(FILINGS_PACKAGE).record();
    // Ann sees both projects, and learns from neither determination of a text whose other readers may not see it.
    const ann = await w.as("ann");
    const cited = (thing: string) =>
      value(dependentsOf(record, ann, id(thing)))
        .map(({ from }) => from)
        .filter((from) => from.startsWith("OUTG"));
    assert.deepEqual([cited(mine.determination), cited(theirs.determination)], [[text], []]);
  },

  // canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
  "a search is given a text's latest words as filled, and a template's name, words and notes, retired too": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const action = await opened(w, await entity(w, "office", "Harbour Master"));
    const text = await prepared(w, action, "## Of {{account}}\nand no {{remedy}}", {
      fills: [{ name: "account", value: "the {{remedy}} pier", from: "member", acts: [], through: [] }],
    });
    const template = await writing(w, "bo", (held, tx, ctx) => {
      const of = {
        title: "A letter",
        kind: "records_request" as never,
        use: "send",
        purpose: "action",
        profiles: null,
      };
      const says = {
        words: { words: "Send it.", drafted: { draft: "d" as never, edited: false } },
        notes: words("Short."),
      };
      const made = keepTemplateVersion(held, tx, ctx, of as never, {
        ...{ from: null, starterBorn: false, inUse: true },
        ...says,
      });
      keepRetired(held, tx, ctx, { template: made.template, why: words("A better one stands.") });
      return made.template;
    });
    const record = w.holds(FILINGS_PACKAGE).record();
    const ann = await w.as("ann");
    const found = (bundle: Id<string>) => {
      const item = value(readBundle(record, ann, bundle));
      const read = FILINGS_TEAM_TEXTS.find(({ type }) => type === item.type)?.read(item);
      return [String(item.state), read?.title, read?.parts];
    };
    const filled = "## Of the {{remedy}} pier\nand no {{remedy}}";
    assert.deepEqual(found(text), ["prepared", null, [{ part: "words", text: filled, machineWritten: false }]]);
    assert.deepEqual(found(template), [
      ...["retired", "A letter"],
      [
        { part: "words", text: "Send it.", machineWritten: true },
        { part: "notes", text: "Short.", machineWritten: false },
      ],
    ]);
    const filings = filingsOf(w);
    assert.deepEqual([actionOfFiling(filings, text), actionOfFiling(filings, template)], [action, null]);
  },

  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "a document's passage in a text is given to no search, and keeps the words from whom it would tell of a source":
    async (state, env) => {
      const w = world(state, env);
      const action = await opened(w, await entity(w, "office", "Harbour Master"), {}, { project: MINE });
      const { document } = await bring(w, "No lease was published in May.");
      const fill = { value: "No lease was published in May.", acts: [], through: [] };
      const text = await prepared(w, action, "You did: {{act}}", {
        fills: [{ name: "act", from: { changed: [document] }, ...fill }],
      });
      await approved(w, text);
      const ann = await w.as("ann");
      const item = value(readBundle(w.holds(FILINGS_PACKAGE).record(), ann, text));
      const read = FILINGS_TEAM_TEXTS.find(({ type }) => type === item.type)?.read(item);
      assert.deepEqual(read?.parts, [{ part: "words", text: "You did: {{act}}", machineWritten: false }]);

      const { opened: open, tells } = aboveOf(w);
      open.set(MINE, "team");
      const shown = async () => {
        const { words: held, sentences, blanks, approvals } = await readAs(w, text, "dee");
        return [held.gone, sentences.length, blanks.length, approvals.map((one) => one.gone)];
      };
      assert.deepEqual(await shown(), [null, 1, 1, [null]]);
      tells.add(document);
      assert.deepEqual(await shown(), ["source", 0, 0, ["withheld"]]);
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "a text rests on what an exhibit, a blank and a signature hold, for who sees it outside the projects": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document } = await bring(w, "The office publishes each lease.\n");
    const { document: other } = await bring(w, "The office publishes no lease.\n");
    const office = await entity(w, "office", "Harbour Master");
    const exhibit = {
      piece: { document, address: "a" as never },
      grade: null,
      borneOut: false,
      atVenue: "accepted",
    } as const;
    const fills = [{ name: "reference" as const, value: "Lease 4", from: [document], acts: [], through: [] }];
    /** One text of each kind in a project, or in none. */
    const texts = async (project: Id<string> | null): Promise<readonly TextId[]> => {
      const text = async (says?: Parameters<typeof prepared>[3]) =>
        prepared(w, await opened(w, office, {}, { project }), "On {{reference}}.", says);
      const [shows, filled, signed, none] = [await text(), await text({ fills }), await text(), await text()];
      await approved(w, shows, { exhibits: [exhibit] });
      await approved(w, none, { exhibits: [{ ...exhibit, piece: { document: other, address: "b" as never } }] });
      await writing(w, "ann", (held, tx, ctx) =>
        keepSignature(held, tx, ctx, {
          ...{ text: signed, by: office as never, fingerprint: "f" as never },
          held: { document: document as never },
        }),
      );
      return [shows, filled, signed];
    };
    // A day is known by the document that tells of the event it goes by, which the page names and not that.
    const told = await meetingIn(w, "2027-01-15");
    const dated = await opened(w, office, {}, { project: DUES });
    await w.done("ann", stateClock, { action: dated, entry: null, states: beforeEvent(told.event) as never });
    const by = await prepare(w, dated, "We ask for {{dates}}.");
    assert.notEqual(by.blanks[0]?.value, null);
    assert.deepEqual(textsResting(filingsOf(w))([told.document], [TIPS], [TIPS, DUES]), [by.text]);
    const [, dues, open] = [await texts(TIPS), await texts(DUES), await texts(null)];
    const asked = () => textsResting(filingsOf(w))([document], [TIPS], [TIPS, DUES]);
    const outside = [...dues, ...open].sort();
    assert.deepEqual([...(asked() ?? [])].sort(), outside);

    // What it was drawn from is found again once a copy is put back, but for what was removed.
    const [shows] = dues;
    assert.ok(shows !== undefined);
    const act = versionOf(w, shows, 1).act;
    value(
      await w.ask("ann", expungeFromFilings, { what: [{ act }], ground: { ground: "confidential" }, reason: "So." }),
    );
    rebuilt(filingsRebuild(filingsOf(w)));
    assert.deepEqual(
      [...(asked() ?? [])].sort(),
      outside.filter((one) => one !== shows),
    );
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "the feed of what went under a hold goes on, in its order, past what was read before a copy was put back": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const action = await opened(w, await entity(w, "office", "Harbour Master"));
    const text = await prepared(w, action, "Please send every lease.");
    const other = await prepared(w, action, "Please send every permit.");
    w.here.hold = true;
    const remove = async (of: TextId) =>
      value(
        await w.ask("ann", expungeFromFilings, {
          ...{ what: [{ act: versionOf(w, of, 1).act }], ground: { ground: "unlawful_to_hold" }, reason: "So." },
        }),
      );
    await remove(text);
    await remove(other);
    const filings = filingsOf(w);
    const read = (after: string | null) => filingsExpungedUnderHold(filings, after, 1);
    const before = filingsExpungedUnderHold(filings, null, 200);
    rebuilt(filingsRebuild(filings));
    const first = read(before.next);
    assert.deepEqual(
      [first, read(first.next)].map(({ removed }) => removed[0]?.over),
      [text, other],
    );
    const last = read(first.next).next;
    assert.deepEqual(read(last), { removed: [], next: last });
  },

  // canon:6v3f9w — Nothing named in a litigation hold is purged
  "a purge of a text clears all that belongs to it, but that something was removed from it": async (state, env) => {
    const w = world(state, env);
    const { document } = await bring(w, "The office publishes each lease.\n");
    const action = await opened(w, await entity(w, "office", "Harbour Master"));
    const text = await prepared(w, action, "On {{reference}}.", {
      ...citing([["entry", "CORR-2026-aaaaaaaaaaaaaaaa"]]),
      fills: [{ name: "reference", value: "Lease 4", from: [document], acts: [], through: [] }],
    });
    await approved(w, text);
    const { act } = versionOf(w, text, 1);
    value(
      await w.ask("ann", expungeFromFilings, {
        ...{ what: [{ act }], ground: { ground: "confidential" }, reason: "It names a child." },
      }),
    );
    await w.purge(text);
    assert.deepEqual(w.keeps(FILINGS_PACKAGE, text), w.keeps(FILINGS_PACKAGE, "It names a child."));
    assert.deepEqual(w.keeps(FILINGS_PACKAGE, act), []);
  },
});
