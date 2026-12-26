// What owners say with a reason, kept first and then told below: the walk of `SAID_MOVES`; and those reasons expunged.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { letInAgain, publicDocketRebuild } from "@civicsmith/slice-public-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import { actor, DUES, id, MINE, TIPS, value } from "@civicsmith/world-docket";
import { fileOf, MINUTES, publish, published } from "@civicsmith/world-docket/cases";
import { held } from "@civicsmith/world-published/publishers";
import {
  expungeReasons,
  letMaterialIn,
  numbersSaid,
  placings,
  settleCaseNumbers,
  settleFindingNumbers,
  signingExpungedUnderHold,
} from "../../contract.ts";
import { deleted, deletionOf, uncited } from "./support.ts";
import { type World, world } from "./world.ts";

const reason = "It was a mistake: anybody may hold it.";
/** Has the owners of projects asked for a second time, as the package below does, answered otherwise. */
async function belowAnswering<T>(w: World, answer: () => readonly string[], work: () => Promise<T>): Promise<T> {
  const owners = w.here.owners;
  let asked = 0;
  w.here.owners = Object.assign(new Map(owners), {
    get: (project: string) => {
      asked += 1;
      return asked === 1 ? owners.get(project) : answer();
    },
  });
  try {
    return await work();
  } finally {
    w.here.owners = owners;
  }
}
const stopping = (): readonly string[] => {
  throw new Error("the instance is stopped");
};
const letInShown = async (w: World, of: string) =>
  (await w.done("dee", placings, { case: of, after: null, limit: 1 })).items[0]?.letIn ?? null;
const saidNow = async (w: World, by: "ann" | "bo" | "dee") =>
  (await w.done(by, numbersSaid, { after: null, limit: 50 })).items;

export const Cases = casesObject({
  // canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
  "an owner lets a document in again with a reason that members read, one deletion at a time": async (state, env) => {
    const w = await world(state, env);
    const { case: of, finding } = await published(w);
    const document = id(finding.papers[0]?.document ?? "");
    const other = await publish(w, { project: DUES, findings: [finding] }, undefined, "cy");
    assert.equal(await w.refused("bo", letMaterialIn, { material: { document }, reason }), "not_refused");
    await deleted(w, deletionOf(of, { material: fileOf(MINUTES), from: 1 }));
    await deleted(w, deletionOf(other.case, { material: fileOf(MINUTES), from: 1 }), "cy");
    const asked = { material: { document }, reason };
    assert.equal(await w.refused("cy", letMaterialIn, asked), "not_an_owner", "the earliest is on bo's case");
    assert.equal(await w.refused("bo", letMaterialIn, { ...asked, reason: " " }), "text_malformed");
    const none = { material: { document: "INFO-none" }, reason };
    assert.equal(await w.refused("bo", letMaterialIn, none), "document_unknown");
    const absent = { material: { case: of, entry: 7 }, reason };
    assert.equal(await w.refused("bo", letMaterialIn, absent), "entry_unknown");

    // What the public docket refuses is kept no more, and what a stop left goes on when it is asked again.
    assert.equal(
      await belowAnswering(
        w,
        () => [],
        () => w.refused("bo", letMaterialIn, asked),
      ),
      "not_an_owner",
    );
    assert.equal(await letInShown(w, of), null);
    await assert.rejects(belowAnswering(w, stopping, () => w.done("bo", letMaterialIn, asked)));
    assert.equal((await letInShown(w, of))?.reason, reason, "why is there to be read before anything is let in");
    const answer = await w.done("bo", letMaterialIn, asked);
    assert.deepEqual(answer.by, { case: of, entry: 1 });
    assert.deepEqual(await letInShown(w, of), { reason, by: "bo", at: answer.at });
    const same = { material: { case: of, entry: 1 }, reason };
    assert.equal(await w.refused("bo", letMaterialIn, same), "not_refused");
    assert.deepEqual((await w.done("cy", letMaterialIn, asked)).by, { case: other.case, entry: 1 });
    assert.equal(await w.refused("bo", letMaterialIn, asked), "not_refused");
  },

  // canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:xx89t3 — Every authored act is attributed
  "the same letting in after a stop goes on with the same deletion, and stays the act of whoever said it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.here.owners.set(TIPS, ["bo", "cy"]);
    const { case: of, finding } = await published(w);
    const document = id(finding.papers[0]?.document ?? "");
    const other = await publish(w, { project: TIPS, findings: [finding] });
    for (const one of [of, other.case]) await deleted(w, deletionOf(one, { material: fileOf(MINUTES), from: 1 }));
    const asked = { material: { document }, reason };
    const [first, second] = [of, other.case].map((one) => ({ case: one, entry: 1 }));
    const stoppedAfter = async (by: typeof first) => {
      await assert.rejects(belowAnswering(w, stopping, () => w.done("bo", letMaterialIn, asked)));
      value(letInAgain(w.publicDocket, by as never, actor("bo")));
    };
    await stoppedAfter(first);
    assert.deepEqual((await w.done("bo", letMaterialIn, asked)).by, first);
    assert.equal(await letInShown(w, other.case), null, "and the other deletion stands");

    await stoppedAfter(second);
    const said = await letInShown(w, other.case);
    const theirs = { material: { case: other.case, entry: 1 }, reason: "I say so too." };
    assert.equal(await w.refused("cy", letMaterialIn, theirs), "not_refused");
    assert.deepEqual([await letInShown(w, other.case), said?.by], [said, "bo"]);
  },

  // canon:krb8v7 — A published case is revised only as a new edition
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "in a copy put back an owner says what was published, and members who may see it read who said so and why": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { case: of, finding } = await published(w);
    publicDocketRebuild(w.publicDocket).rebuild(null);
    const why = "The old address shows an edition we lack.";
    const later = { number: 2, sha256: sha256("the second edition") };
    const asked = { case: of, project: TIPS, edition: later, entry: null, why };
    assert.equal(await w.refused("cy", settleCaseNumbers, asked), "not_an_owner");
    assert.equal(await w.refused("cy", settleCaseNumbers, { ...asked, project: DUES }), "not_an_owner");
    const early = { ...asked, edition: null };
    assert.equal(await w.refused("bo", settleCaseNumbers, early), "numbers_unsure");
    assert.deepEqual(await saidNow(w, "dee"), [], "of what was refused nothing is kept");

    await assert.rejects(belowAnswering(w, stopping, () => w.done("bo", settleCaseNumbers, asked)));
    const [left] = await saidNow(w, "dee");
    assert.deepEqual([left?.of, left?.why, left?.by], [{ case: of, edition: later, entry: null }, why, "bo"]);
    const { said, stand } = await w.done("bo", settleCaseNumbers, asked);
    assert.deepEqual([said, stand], [left?.said, { numbers: "later_lost", edition: 2, entry: 0 }]);
    assert.notEqual((await w.done("bo", settleCaseNumbers, asked)).said, said, "said anew it is another statement");

    const lost = [{ edition: 2, sha256: sha256("its second version") }];
    const ofFinding = { finding: finding.question, project: TIPS, later: lost, why };
    await w.done("bo", settleFindingNumbers, ofFinding);
    // Of a question that nothing published here holds, only those are told who see its project.
    const unpublished = await w.claimed("other", "It is otherwise", "Another paper.\n");
    const hidden = { finding: unpublished.question, project: MINE, later: [], why };
    await w.done("ann", settleFindingNumbers, hidden);
    assert.equal((await saidNow(w, "dee")).length, 3);
    const [newest] = await saidNow(w, "ann");
    assert.deepEqual(newest?.of, { finding: unpublished.question, later: [] });
    const first = await w.done("dee", numbersSaid, { after: null, limit: 1 });
    assert.deepEqual(first.items[0]?.of, { finding: finding.question, later: lost });
    const rest = await w.done("dee", numbersSaid, { after: first.next, limit: 5 });
    assert.deepEqual([rest.items.length, rest.next], [2, null]);
    const beyond = { after: newest?.said ?? "", limit: 1 };
    assert.equal(await w.refused("dee", numbersSaid, beyond), "position_malformed");
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what is said of a published case's numbers is held under that case's own project, whichever was given": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.here.owners.set(DUES, ["cy", "bo"]);
    const { case: of, finding } = await published(w);
    const later = [{ edition: 2, sha256: sha256("its second version") }];
    const why = "Dana Whitfield told me so.";
    const ofCase = { case: of, project: DUES, edition: { number: 2, sha256: sha256("x") }, entry: null, why };
    assert.equal(await w.refused("cy", settleCaseNumbers, ofCase), "not_an_owner");
    const said = [
      (await w.done("bo", settleCaseNumbers, ofCase)).said,
      (await w.done("bo", settleFindingNumbers, { finding: finding.question, project: DUES, later, why })).said,
    ];
    w.here.hold = TIPS;
    for (const one of said) {
      const places = [{ at: "numbers", said: one }] as const;
      const asked = { places, ground: { ground: "confidential" }, reason: "It names somebody." } as const;
      assert.equal(await w.refused("ann", expungeReasons, asked), "hold_in_place");
    }
  },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  "why an archive was let in again is expunged by nobody who may not see that archive": async (state, env) => {
    const w = await world(state, env);
    const BOX = "A box of papers.\n";
    const box = await w.read(BOX);
    const { finding, text } = await uncited(w);
    w.here.archives.set(fileOf(text), [box]);
    w.here.archiveBytes.set(box, fileOf(BOX));
    const { case: of } = await publish(w, {
      project: TIPS,
      findings: [finding],
      over: ({ materials }) => ({
        materials: materials.map((one) => ({ ...one, travels: { as: "whole", container: held(BOX) } })) as never,
      }),
    });
    await deleted(w, deletionOf(of, { material: fileOf(BOX), from: 1 }));
    await w.done("bo", letMaterialIn, { material: { case: of, entry: 1 }, reason });
    await w.limit(box, [DUES]);
    const places = [{ at: "let_in", case: of, entry: 1 }] as const;
    const asked = { places, ground: { ground: "unlawful_to_hold" }, reason: "It names somebody." } as const;
    assert.equal(await w.refused("bo", expungeReasons, asked), "nothing_there");
    assert.equal(await w.refused("ann", expungeReasons, asked), "accepted");
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a reason is expunged and what it was for stands, under a hold on every ground but a confidence": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { finding, text } = await uncited(w);
    const document = finding.papers[0]?.document ?? "";
    const { case: of } = await publish(w, { project: TIPS, findings: [finding] });
    await deleted(w, deletionOf(of, { material: fileOf(text), from: 1 }));
    await w.done("bo", letMaterialIn, { material: { document }, reason });
    const { said } = await w.done("bo", settleCaseNumbers, {
      case: of,
      project: TIPS,
      edition: { number: 2, sha256: sha256("the second edition") },
      entry: { number: 2, sha256: sha256("its second entry") },
      why: "Dana Whitfield told me so.",
    });
    const letIn = { at: "let_in", case: of, entry: 1 } as const;
    const why = "It names somebody.";
    const asked = { places: [letIn], ground: { ground: "confidential" }, reason: why } as const;
    const address = "https://example.org/what";
    assert.equal(await w.refused("ann", expungeReasons, { ...asked, reason: address }), "text_malformed");
    const demanded = { ground: "lawful_demand", demandKind: "nobody's", demand: "7" } as const;
    assert.equal(await w.refused("ann", expungeReasons, { ...asked, ground: demanded }), "demand_kind_unlisted");
    w.here.hold = TIPS;
    assert.equal(await w.refused("ann", expungeReasons, asked), "hold_in_place");
    assert.equal((await letInShown(w, of))?.reason, reason);

    await w.limit(document, [DUES]);
    const unlawful = { ...asked, ground: { ground: "unlawful_to_hold" } } as const;
    assert.equal(await w.refused("bo", expungeReasons, unlawful), "nothing_there", "he may not see the document");
    const numbers = { at: "numbers", said } as const;
    const { at } = await w.done("ann", expungeReasons, { ...unlawful, places: [letIn, numbers, letIn] });
    assert.deepEqual(await letInShown(w, of), { reason: null, by: "bo", at: (await letInShown(w, of))?.at });
    assert.deepEqual(
      (await saidNow(w, "bo")).map((one) => [one.said, one.why]),
      [[said, null]],
    );
    assert.equal(await w.refused("ann", expungeReasons, unlawful), "nothing_there");

    const told = signingExpungedUnderHold(w.signing, null, 1);
    const each = { project: TIPS, over: TIPS, ground: "unlawful_to_hold", by: "ann", at, hold: "in_place" };
    assert.deepEqual(told.expunged, [{ position: told.next, what: { letIn: { case: of, entry: 1 } }, ...each }]);
    const more = signingExpungedUnderHold(w.signing, told.next, 5);
    assert.deepEqual(
      more.expunged.map((one) => one.what),
      [{ numbers: said }],
    );
    assert.deepEqual(signingExpungedUnderHold(w.signing, more.next, 5), { expunged: [], next: more.next });
  },
});
