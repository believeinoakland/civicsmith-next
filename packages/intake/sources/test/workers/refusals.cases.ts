// What each act refuses, and to whom, and that a refused act writes nothing.
import assert from "node:assert/strict";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { Nature, Op } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as contract from "../../contract.ts";
import {
  at,
  type CallerName,
  DAY,
  id,
  kept,
  refusedWith,
  SECRET,
  STATED,
  TIPS,
  WORDS,
  type World,
  world,
} from "./support.ts";

type AnyOp = Op<unknown, JsonValue, string, Nature>;
const NAME = { kind: "name", value: "Rosa Diaz" } as const;
const JOB = { kind: "attribute", attribute: "occupation", value: "an accountant" } as const;
const HOSTILE = { how: "hostile", claimedBy: "a rival paper", claimedOn: "2026-12-01" } as const;
const PAGE = "https://records.example.gov/budget";
const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const GENUINE = { by: "issuer", who: "the county clerk", how: "it sent the same letter" } as const;
const PSEUDONYM = { detail: "pseudonym", audience: "team" } as const;

/** Every op a member's session alone reaches, with arguments that would be taken but for who asks. */
async function acts(w: World) {
  const { receipt } = await w.knocked("a memo", { secret: { own: SECRET } });
  const source = await w.sourceBy(receipt);
  const document = await w.bring("ann", "a letter");
  const { entry } = await w.disclosed("ann", source);
  const given = at(w.clock.now());
  const paged = { after: null, limit: 9 };
  const item = { item: receipt, reason: "x" };
  const looks: readonly (readonly [unknown, unknown])[] = [
    [contract.inbox, { kind: null, status: null, order: "received", descending: false, ...paged }],
    [contract.inboxItem, { item: receipt }],
    [contract.knocksTurnedAway, {}],
    [contract.gatekeeper, {}],
    [contract.source, { source }],
    [contract.givenBy, { source, ...paged }],
    [contract.sourcesOf, { document }],
    [contract.giversStated, { document, ...paged }],
    [contract.shownGenuineStated, { document, ...paged }],
    [contract.detailReads, { source, ...paged }],
    [contract.consents, { source, ...paged }],
    [contract.mayBeShown, { source, audience: "team" }],
    [contract.paidMarks, { document }],
    [contract.readDetail, { source, entry }],
    [contract.readConsentEvidence, { source, consent: "none" }],
    [contract.setGatekeeper, { on: true }],
  ];
  const acting: readonly (readonly [unknown, unknown])[] = [
    [contract.pullItem, { item: receipt, stated: STATED, reason: "x" }],
    [contract.discardItems, { items: [receipt], reason: "x" }],
    [contract.returnItem, item],
    [contract.recordAnswer, item],
    [contract.recordGiver, { document, arrived: given, giver: "someone_new", reason: "x" }],
    [contract.sayKnowsSource, { source, knows: true }],
    [contract.recordShownGenuine, { document, shown: GENUINE, reason: "x" }],
    [
      contract.recordDisclosure,
      {
        source,
        revealed: NAME,
        revealing: { how: "source" },
        knownTo: "team",
        publicAt: null,
        evidence: WORDS,
        readers: ["ann"],
        supersedes: null,
        confirms: null,
      },
    ],
    [contract.askConsent, { source, to: PSEUDONYM }],
    [contract.recordConsent, { source, to: PSEUDONYM, given, evidence: WORDS }],
    [contract.recordWithdrawal, { source, of: "everything", given, evidence: WORDS }],
    [contract.markPaidResult, { document, arrived: given, service: "Lookup", keep: null }],
    [contract.expungeItem, { item: receipt, ground: UNLAWFUL, reason: "x" }],
    [contract.expungeDetail, { source, entry, ground: UNLAWFUL, reason: "x" }],
  ];
  return { looks, acting, receipt, source, document, entry };
}
const ask = (w: World, who: CallerName, [op, args]: readonly [unknown, unknown]) => w.ask(who, op as AnyOp, args);

export const Cases = casesObject({
  // canon:zy2aav — A stored detail names who may read it, and every read is logged
  // canon:y34vs4 — Only an authenticated member's act writes record state
  "every op is a member's own session's: no machine, no member away, none who has left, and none who may not act":
    async (state, env) => {
      const w = await world(state, env);
      const { looks, acting } = await acts(w);
      const before = kept(w);
      for (const each of [...looks, ...acting]) {
        const { name, nature } = (each[0] as AnyOp).description;
        for (const who of ["scheduler", "operator"] as const) refusedWith(await ask(w, who, each), "class_refused");
        refusedWith(await ask(w, "run", each), nature === "look" ? "class_refused" : "assistant_fenced");
        refusedWith(await ask(w, "away", each), "session_required");
        const stranger = await w.atDoor(String(name), each[1]);
        refusedWith(stranger, "class_refused");
      }
      w.here.gone.add("bo");
      for (const each of [...looks, ...acting]) refusedWith(await ask(w, "bo", each), "not_a_session");
      w.here.gone.delete("bo");
      w.here.idle.add("bo");
      for (const each of acting) refusedWith(await ask(w, "bo", each), "capability_missing");
      assert.equal(kept(w), before);
    },

  // canon:m3nb22 — A count is a disclosure
  "what is not held and what the caller may not see are refused alike, by every op that names one": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { receipt } = await w.knocked("a memo", { secret: { own: SECRET } });
    const hidden = { item: receipt as string, source: await w.sourceBy(receipt) };
    const document = await w.pulled("ann", receipt, [TIPS]);
    const { entry } = await w.disclosed("ann", hidden.source);
    const none = { item: "INBX-none", source: "SRC-none", document: "INFO-none" };
    const paged = { after: null, limit: 9 };
    const reason = "x";
    for (const [item, source, one] of [
      [none.item, none.source, none.document],
      [hidden.item, hidden.source, document],
    ] as const) {
      const given = at(w.clock.now());
      const each: readonly (readonly [unknown, unknown, string])[] = [
        [contract.inboxItem, { item }, "item_unknown"],
        [contract.pullItem, { item, stated: STATED, reason }, "item_unknown"],
        [contract.returnItem, { item, reason }, "item_unknown"],
        [contract.recordAnswer, { item, reason }, "item_unknown"],
        [contract.expungeItem, { item, ground: UNLAWFUL, reason }, "item_unknown"],
        [contract.source, { source }, "source_unknown"],
        [contract.givenBy, { source, ...paged }, "source_unknown"],
        [contract.sayKnowsSource, { source, knows: true }, "source_unknown"],
        [contract.readDetail, { source, entry }, "source_unknown"],
        [contract.detailReads, { source, ...paged }, "source_unknown"],
        [contract.consents, { source, ...paged }, "source_unknown"],
        [contract.readConsentEvidence, { source, consent: "x" }, "source_unknown"],
        [contract.askConsent, { source, to: PSEUDONYM }, "source_unknown"],
        [contract.recordConsent, { source, to: PSEUDONYM, given, evidence: WORDS }, "source_unknown"],
        [contract.recordWithdrawal, { source, of: "everything", given, evidence: WORDS }, "source_unknown"],
        [contract.mayBeShown, { source, audience: "team" }, "source_unknown"],
        [contract.expungeDetail, { source, entry, ground: UNLAWFUL, reason }, "source_unknown"],
        [contract.sourcesOf, { document: one }, "document_unknown"],
        [contract.giversStated, { document: one, ...paged }, "document_unknown"],
        [contract.shownGenuineStated, { document: one, ...paged }, "document_unknown"],
        [contract.recordShownGenuine, { document: one, shown: null, reason }, "document_unknown"],
        [contract.paidMarks, { document: one }, "document_unknown"],
        [contract.recordGiver, { document: one, arrived: given, giver: "no_one", reason }, "document_unknown"],
        [contract.markPaidResult, { document: one, arrived: given, service: "Lookup", keep: null }, "document_unknown"],
      ];
      for (const [op, args, code] of each) refusedWith(await ask(w, "cy", [op, args]), code);
    }
    const letter = await w.bring("cy", "a letter");
    const [arrival] = (await w.sourcesOf("cy", letter)).arrivals;
    const giver = { document: letter, arrived: arrival?.arrived ?? "", giver: { source: hidden.source }, reason };
    refusedWith(await w.ask("cy", contract.recordGiver, giver), "source_unknown");
  },

  // canon:22hhnv — A disclosure says what, how and to whom, with evidence
  // canon:zy2aav — A stored detail names who may read it, and every read is logged
  // canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
  "a disclosure is refused for what it says, its evidence, its readers and its claim, and nothing is written": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const source = await w.sourceBy((await w.knocked("a memo", { secret: { own: SECRET } })).receipt);
    const other = await w.knocked("another");
    const limited = await w.bring("ann", "a letter", { limitedTo: [TIPS] });
    const letter = await w.bring("ann", "an open letter");
    const { entry } = await w.disclosed("cy", source, { readers: ["cy"] });
    const claim = await w.disclosed("cy", source, { revealing: HOSTILE, readers: ["cy"] });
    const before = kept(w);
    const now = w.clock.now();
    const day = (from: number) => at(now + from * DAY).slice(0, 10);
    const cases: readonly (readonly [object, string])[] = [
      [{ revealed: { ...NAME, value: " " } }, "disclosure_malformed"],
      [{ revealed: { ...NAME, value: "n".repeat(401) } }, "disclosure_malformed"],
      [{ revealed: { kind: "link", to: source } }, "disclosure_malformed"],
      [{ revealed: { kind: "link", to: "SRC-none" } }, "source_unknown"],
      [{ revealed: { kind: "mistaken" } }, "disclosure_malformed"],
      [{ revealing: { ...HOSTILE, claimedOn: day(2) } }, "disclosure_malformed"],
      [{ revealing: { ...HOSTILE, claimedOn: "2026-02-30" } }, "disclosure_malformed"],
      [{ revealing: { ...HOSTILE, claimedBy: "" } }, "disclosure_malformed"],
      [{ confirms: entry }, "disclosure_malformed"],
      [{ confirms: claim.entry, revealing: HOSTILE }, "disclosure_malformed"],
      [{ publicAt: { address: PAGE } }, "disclosure_malformed"],
      [{ publicAt: { address: PAGE }, knownTo: "public", revealing: HOSTILE }, "disclosure_malformed"],
      [{ publicAt: { address: PAGE }, knownTo: "public", confirms: claim.entry }, "disclosure_malformed"],
      [{ supersedes: "none" }, "entry_unknown"],
      [{ confirms: "none" }, "entry_unknown"],
      [{ evidence: { words: "", cites: null } }, "evidence_missing"],
      [{ evidence: { words: "w".repeat(2001), cites: null } }, "evidence_missing"],
      [{ evidence: { words: "see", cites: { document: limited } } }, "evidence_missing"],
      [{ evidence: { words: "see", cites: { item: "INBX-none" } } }, "evidence_missing"],
      [{ evidence: { words: "see", cites: { address: "my desk" } } }, "evidence_missing"],
      [{ publicAt: { address: "ftp://a.example.com" }, knownTo: "public" }, "evidence_missing"],
      [{ publicAt: { document: letter }, knownTo: "public" }, "evidence_missing"],
      [{ readers: [] }, "readers_missing"],
      [{ readers: ["cy", "nobody"] }, "readers_missing"],
      [{ confirms: claim.entry }, "consent_missing"],
    ];
    const good = {
      source,
      revealed: NAME,
      revealing: { how: "source" },
      knownTo: "team",
      publicAt: null,
      evidence: WORDS,
      readers: ["cy"],
      supersedes: null,
      confirms: null,
    } as const;
    for (const [given, code] of cases) {
      const answer = await ask(w, "cy", [contract.recordDisclosure, { ...good, ...given }]);
      assert.deepEqual([JSON.stringify(given), answer.ok ? "accepted" : answer.code], [JSON.stringify(given), code]);
    }
    assert.equal(kept(w), before);
    // A consent to confirm one claim confirms no other kind of thing.
    const job = await w.disclosed("cy", source, { revealed: JOB, revealing: HOSTILE, readers: ["cy"] });
    for (const { entry: confirm } of [claim, job])
      await w.done("cy", contract.recordConsent, { source, to: { confirm }, given: at(now), evidence: WORDS });
    for (const [revealed, confirms, code] of [
      [NAME, job.entry, "disclosure_malformed"],
      [{ ...JOB, attribute: "role" }, job.entry, "disclosure_malformed"],
      [JOB, claim.entry, "disclosure_malformed"],
      [{ kind: "link", to: await w.sourceBy(other.receipt) }, claim.entry, "disclosure_malformed"],
    ] as const)
      refusedWith(await ask(w, "cy", [contract.recordDisclosure, { ...good, revealed, confirms }]), code);
    refusedWith(
      await ask(w, "cy", [
        contract.recordDisclosure,
        { ...good, revealed: { kind: "mistaken" }, supersedes: entry, confirms: claim.entry },
      ]),
      "disclosure_malformed",
    );
    assert.equal((await w.disclosed("cy", source, { revealed: JOB, confirms: job.entry })).confirmed, true);
    // Each of these is just inside what is refused.
    await w.disclosed("cy", source, { revealed: { ...JOB, value: "n".repeat(400) }, readers: ["cy", "cy"] });
    await w.disclosed("cy", source, { revealing: { ...HOSTILE, claimedOn: day(0) }, readers: ["cy"] });
    await w.disclosed("cy", source, {
      evidence: { words: "w".repeat(2000), cites: { item: other.receipt } },
      readers: ["cy"],
    });
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:5jebps — The member reads the inbox and moves the material into the record, or discards it, with a reason
  "an act with no reason, or an expunging on a ground that names too little, is refused": async (state, env) => {
    const w = await world(state, env);
    const { acting, receipt, source, document, entry } = await acts(w);
    const before = kept(w);
    // What shows a document genuine stands in the case, so neither whose it is nor how may be left out.
    for (const part of ["who", "how"] as const)
      for (const words of ["", " \n", "r".repeat(2001)])
        refusedWith(
          await w.ask("ann", contract.recordShownGenuine, {
            document,
            shown: { ...GENUINE, [part]: words },
            reason: "x",
          }),
          "words_malformed",
        );
    for (const [op, args] of acting)
      if ("reason" in (args as object))
        for (const reason of ["", " \n", "r".repeat(2001)])
          refusedWith(await ask(w, "ann", [op, { ...(args as object), reason }]), "words_malformed");
    for (const [ground, code] of [
      [{ ground: "court_order", order: " " }, "ground_incomplete"],
      [{ ground: "lawful_demand", demandKind: "records_act_order", demand: "" }, "ground_incomplete"],
      [{ ground: "lawful_demand", demandKind: "", demand: "no. 7" }, "ground_incomplete"],
      [{ ground: "lawful_demand", demandKind: "a_polite_letter", demand: "no. 7" }, "demand_kind_unlisted"],
    ] as const) {
      refusedWith(await w.ask("ann", contract.expungeItem, { item: receipt, ground, reason: "x" }), code);
      refusedWith(await w.ask("ann", contract.expungeDetail, { source, entry, ground, reason: "x" }), code);
    }
    refusedWith(
      await w.ask("ann", contract.expungeDetail, { source, entry: "none", ground: UNLAWFUL, reason: "x" }),
      "entry_unknown",
    );
    assert.equal(kept(w), before);
  },

  "arguments of another type are refused at the door by every op, and nothing is written": async (state, env) => {
    const w = await world(state, env);
    const { looks, acting } = await acts(w);
    const before = kept(w);
    for (const [op, args] of [...looks, ...acting]) {
      const name = String((op as AnyOp).description.name);
      const bad = [null, "text", { ...(args as object), more: 1 }];
      const [first] = Object.keys(args as object);
      if (first !== undefined) bad.push({ ...(args as object), [first]: 7 } as never);
      for (const one of bad)
        assert.deepEqual(
          [name, await w.atDoor(name, one, "192.0.2.1", "ann")],
          [name, { ok: false, code: "arguments_malformed" }],
        );
    }
    assert.equal(kept(w), before);
  },

  // canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
  "sources does not start without a key of its own, nor twice, and names whose registration was refused": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    for (const secretKey of [undefined, null, 7, "", "thirty-one characters, no more.."])
      if (typeof secretKey !== "string" || secretKey.length < 32)
        refusedWith(contract.startSources({ ...w.start, secretKey }), "secret_key_malformed");
    const again = contract.startSources(w.start);
    assert.deepEqual(again, {
      ok: false,
      code: "registration_refused",
      package: "@civicsmith/intake-capture",
      packageCode: "paid_reader_registered",
    });
    assert.throws(() => contract.sameGiver({} as never, [id("INFO-none")]));
    assert.throws(() => contract.boundOfKind({} as never, {} as never, null));
  },
});
