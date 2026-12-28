// What a member does with something sent: files it, or, as an owner, sets its claim aside.
import assert from "node:assert/strict";
import { discardItems, expungeItem, inboxItem, returnItem } from "@civicsmith/intake-inbox";
import type { Id } from "@civicsmith/kernel-grammar";
import { itemReader } from "@civicsmith/kernel-notice";
import type { Op } from "@civicsmith/kernel-ops";
import { fileToDocket, filings, readFiling, takeBackFiling } from "@civicsmith/slice-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type CallerName, TIPS } from "@civicsmith/world-docket";
import { OFFICE, publish, published } from "@civicsmith/world-docket/cases";
import { claimsSetAside, fileSubmission, sentToCase, setClaimAside } from "../../contract.ts";
import { readAll } from "./todos.ts";
import { type World, world } from "./world.ts";

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Filing = ArgsOf<typeof fileSubmission>;
const AS_SENT: Filing["stated"] = {
  evidence: "document",
  letter: "B",
  weighing: { classification: "fact", criticality: "supporting" },
};
const SUBJECT = { who: "subject", name: OFFICE } as const;
const NEIGHBOR = { who: "other", name: "A neighbor" } as const;

/** What a member states of a response to a case's first edition: the subject's, to be public, unless told otherwise. */
const response = (
  w: World,
  of: Id<"CASE">,
  from: typeof SUBJECT | typeof NEIGHBOR = SUBJECT,
  on: "public" | "record_only" = "public",
): Filing["states"] => ({
  case: of,
  edition: 1,
  reason: "They answered the case.",
  kind: "response",
  from,
  received: w.today(),
  origin: null,
  contests: true,
  namesPrivatePerson: false,
  where: { on },
  inPlaceOf: null,
  homeDetails: "none",
});
/** Files an item as stated, answering the filing or the code it is refused with. */
const filed = async (w: World, who: CallerName, item: string, states: Filing["states"]): Promise<string> => {
  const answer = await w.ask(who, fileSubmission, { item, stated: AS_SENT, states });
  return answer.ok ? answer.value.filing : answer.code;
};
const statusOf = async (w: World, item: string) => (await w.done("dee", inboxItem, { item })).status;
/** The things sent that a caller's To-dos are of. */
const waitingFor = async (w: World, who: CallerName) =>
  (await readAll(w, itemReader(w.catalog), who)).map(({ subject }) => subject.id);
/** Makes a call whose instance is stopped after its first commit that writes something. */
async function stopped({ storage }: DurableObjectState, call: () => Promise<unknown>): Promise<void> {
  const written = () => Number(storage.sql.exec("SELECT total_changes() AS n").one().n);
  const usual = storage.transactionSync;
  const before = written();
  let isInside = false;
  Object.defineProperty(storage, "transactionSync", {
    configurable: true,
    value: (work: () => unknown) => {
      if (isInside) return Reflect.apply(usual, storage, [work]);
      if (written() > before) throw new Error("the instance is stopped");
      isInside = true;
      try {
        return Reflect.apply(usual, storage, [work]);
      } finally {
        isInside = false;
      }
    },
  });
  try {
    await assert.rejects(call, /the instance is stopped/);
  } finally {
    Reflect.deleteProperty(storage, "transactionSync");
  }
}
const howMany = async (w: World, of: string) =>
  (await w.done("dee", filings, { case: of, stands: null, after: null, limit: 50 })).items.length;

export const Cases = casesObject({
  // canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
  // canon:m3nb22 — A count is a disclosure
  "what was sent to one case and waits is read a page at a time, those who claim standing first, and nothing else is":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of, finding } = await published(w);
      const second = await publish(w, { project: TIPS, findings: [finding] });
      assert.deepEqual(await w.done("dee", sentToCase, { case: of, after: null, limit: 5 }), { items: [], next: null });
      const neighbor = await w.sent(of, "I was there.", "other", "A neighbor", "guest-2");
      const lessee = await w.sent(of, "We hold the lease.", "holder", "Pier One LLC", "guest-3");
      const subject = await w.sent(of, "We voted.");
      const aside = await w.sent(of, "It wasn't us.", "subject", "Somebody", "guest-2");
      await w.sent(second.case, "We voted there too.");
      w.clock.advance(1000);
      const later = await w.sent(of, "So was I.", "other", "Another neighbor", "guest-3");
      const page = (after: string | null, limit: number, who: CallerName = "dee", on: string = of) =>
        w.ask(who, sentToCase, { case: on, after, limit });
      const read = async (after: string | null, limit: number, who?: CallerName) => {
        const answer = await page(after, limit, who);
        assert.ok(answer.ok);
        return { ...answer.value, items: answer.value.items.map(({ item, as, name }) => [item, as, name]) };
      };
      // One that an act was stopped over, before the inbox marked it, waits no more and takes no place on a page.
      await stopped(state, () =>
        w.ask("bo", setClaimAside, { item: aside, because: "not_from_them", reason: "They say so." }),
      );
      assert.equal(await statusOf(w, aside), "new");
      const first = await read(null, 2);
      assert.deepEqual(first.items, [
        [subject, "subject", OFFICE],
        [lessee, "holder", "Pier One LLC"],
      ]);
      const rest = await read(first.next, 1);
      assert.deepEqual(rest.items, [[neighbor, "other", "A neighbor"]]);
      assert.deepEqual(await read(rest.next, 1), { items: [[later, "other", "Another neighbor"]], next: null });
      assert.equal(((await page(first.next, 2, "dee", second.case)) as { code?: string }).code, "position_malformed");
      assert.equal(((await page(null, 2, "stranger")) as { code?: string }).code, "class_refused");

      // The same once more is refused as its file is a document already, which says that nobody can discard it.
      assert.match(await filed(w, "ann", subject, response(w, of)), /^DFIL-/);
      const again = await w.sent(of, "We voted.", "subject", OFFICE, "guest-3");
      assert.equal(await filed(w, "ann", again, response(w, of)), "filed_already");
      const { items } = await w.done("dee", sentToCase, { case: of, after: null, limit: 9 });
      assert.deepEqual(
        items.map(({ item, document }) => [item, document !== null]),
        [
          [again, true],
          [lessee, false],
          [neighbor, false],
          [later, false],
        ],
      );
    },
  // canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
  // canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
  "any member who holds contribute files what the subject sent, once, whoever else files it at the same time or after":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of } = await published(w);
      const item = await w.sent(of, "We put it to a vote.");
      const states = response(w, of);
      w.here.idle.add("cy");
      assert.equal(await filed(w, "cy", item, states), "capability_missing");
      assert.equal(await filed(w, "unsigned", item, states), "not_a_session");
      const both = await Promise.all([filed(w, "dee", item, states), filed(w, "ann", item, states)]);
      assert.match(both[0], /^DFIL-/);
      assert.equal(both[1], both[0]);
      assert.equal(await filed(w, "bo", item, { ...states, reason: "It came again." }), both[0]);
      assert.equal(await howMany(w, of), 1);
      const { status, handled, document } = await w.done("dee", inboxItem, { item });
      assert.deepEqual([status, handled?.act], ["handled", "recorded"]);
      assert.notEqual(document, null);

      const { seen } = await w.done("bo", readFiling, { filing: both[0] });
      await w.done("bo", takeBackFiling, { filing: both[0], seen, reason: "It was filed on the wrong day." });
      assert.equal(await filed(w, "bo", item, states), "submission_standing");
      const again = { states, rests: { document: String(document), came: null } };
      assert.notEqual((await w.done("bo", fileToDocket, again)).filing, both[0]);
    },
  // canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
  // canon:cdnz03 — Anyone without standing may submit; listing it publicly is the team's decision
  "what claims standing is filed as anything but the subject's by an owner alone, and all of it on the case it was sent about":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of } = await published(w);
      const claim = await w.sent(of, "We put it to a vote.");
      const asOther = response(w, of, NEIGHBOR, "record_only");
      assert.equal(await filed(w, "ann", claim, asOther), "owner_decides", "ann administers and owns another project");
      assert.equal(await filed(w, "bo", claim, { ...asOther, edition: 2 }), "submission_other");
      assert.equal(await filed(w, "bo", claim, { ...asOther, reason: " " }), "text_malformed");
      assert.equal((await w.done("dee", inboxItem, { item: claim })).document, null, "it can still be discarded");
      assert.match(await filed(w, "bo", claim, asOther), /^DFIL-/);
      const none = await w.sent(of, "I was there.", "other", "A neighbor", "guest-2");
      assert.match(await filed(w, "dee", none, asOther), /^DFIL-/);
      const knock = "INBX-2026-0123456789abcdef";
      assert.equal(await filed(w, "bo", knock, asOther), "submission_unknown");
    },
  // canon:rmtktn — The consequences of a change are written before the record of the change
  "the same sent twice is found filed: one that claims no standing is over by that, and a claim waits for an owner":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of } = await published(w);
      const send = (as: "subject" | "other", by: CallerName) => w.sent(of, `We voted, says ${as}.`, as, OFFICE, by);
      const asOther = response(w, of, NEIGHBOR, "record_only");
      for (const by of ["guest-1", "guest-2"] as const) {
        const item = await send("other", by);
        if (by === "guest-1") assert.match(await filed(w, "dee", item, asOther), /^DFIL-/);
        else assert.equal(await filed(w, "dee", item, asOther), "filed_already");
        assert.equal(await statusOf(w, item), "handled");
        if (by === "guest-2") assert.equal(await filed(w, "dee", item, asOther), "submission_standing");
      }
      assert.match(await filed(w, "dee", await send("subject", "guest-1"), response(w, of)), /^DFIL-/);
      const again = await send("subject", "guest-2");
      assert.equal(await filed(w, "dee", again, response(w, of)), "filed_already");
      const waits = await w.done("dee", inboxItem, { item: again });
      assert.equal(waits.status, "new");
      assert.notEqual(waits.document, null);
      const aside = { item: again, because: "sent_before", reason: "It is the letter they sent before." } as const;
      await w.done("bo", setClaimAside, aside);
      assert.equal(await statusOf(w, again), "handled");
    },
  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
  "a claim ends by being filed, or by an owner who sets it aside with a reason that members read, and never by a discard":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of } = await published(w);
      const [first, second] = [await w.sent(of, "Buy our pumps."), await w.sent(of, "Buy our cranes.")];
      const none = await w.sent(of, "Buy our boats.", "other", "A seller", "guest-2");
      const aside = (who: CallerName, item: string, over: object = {}) =>
        w.refused(who, setClaimAside, { item, because: "no_response", reason: "It is a sales letter.", ...over });
      const discard = { items: [first, none], reason: "It is a sales letter." };
      const codes = (await w.done("dee", discardItems, discard)).map((one) => (one.outcome.ok ? "" : one.outcome.code));
      assert.deepEqual(codes, ["item_standing", ""]);
      const others = { item: first, because: "no_response", reason: "It is a sales letter." } as const;
      const refused = { ok: false, code: "not_an_owner", items: [first] };
      assert.deepEqual(await w.ask("ann", setClaimAside, others), refused);
      assert.equal(await aside("unsigned", first), "not_a_session");
      assert.equal(await aside("bo", first, { because: "file_stayed" }), "file_there");
      assert.equal(await aside("bo", first, { reason: "" }), "text_malformed");
      assert.equal(await aside("bo", "INBX-2026-0123456789abcdef"), "submission_unknown");
      assert.equal(await aside("bo", none), "no_claim_made");
      assert.equal(await aside("bo", first), "accepted");
      assert.equal(await aside("bo", second, { because: "not_from_them" }), "accepted");
      assert.equal(await aside("bo", first), "submission_standing");
      assert.equal(await filed(w, "bo", first, response(w, of)), "submission_standing");

      const read = (after: string | null) => w.done("dee", claimsSetAside, { case: of, after, limit: 1 });
      const newest = await read(null);
      assert.deepEqual(
        newest.items.map(({ at: _, ...one }) => one),
        [{ item: second, because: "not_from_them", reason: "It is a sales letter.", by: "bo" }],
      );
      const older = await read(newest.next);
      assert.deepEqual([older.items.map((one) => one.item), older.next], [[first], null]);
      assert.equal(await w.refused("dee", claimsSetAside, { case: of, after: "x", limit: 1 }), "position_malformed");

      const states = response(w, of, NEIGHBOR, "record_only");
      assert.equal(await filed(w, "dee", none, states), "submission_standing", "it is discarded");
      await w.done("dee", returnItem, { item: none, reason: "It answers the case after all." });
      assert.match(await filed(w, "dee", none, states), /^DFIL-/);
    },
  // canon:rmtktn — The consequences of a change are written before the record of the change
  // canon:xx89t3 — Every authored act is attributed
  "a claim set aside by a call that was stopped waits no more, is marked by whoever comes to it, and says what was said":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of } = await published(w);
      const item = await w.sent(of, "Buy our pumps.");
      const second = await w.sent(of, "Buy our cranes.");
      const said = { because: "no_response", reason: "It is a sales letter." } as const;
      for (const one of [item, second]) {
        await stopped(state, () => w.ask("bo", setClaimAside, { item: one, ...said }));
        assert.equal(await statusOf(w, one), "new");
      }
      assert.deepEqual(await waitingFor(w, "bo"), []);
      const otherwise = { item, because: "not_from_them", reason: "They never sent it." } as const;
      assert.equal(await w.refused("bo", setClaimAside, otherwise), "submission_standing");
      assert.equal(await filed(w, "dee", second, response(w, of)), "submission_standing");
      assert.deepEqual([await statusOf(w, item), await statusOf(w, second)], ["handled", "handled"]);
      const { items } = await w.done("dee", claimsSetAside, { case: of, after: null, limit: 2 });
      for (const { because, reason } of items) assert.deepEqual({ because, reason }, said);

      const third = await w.sent(of, "Buy our boats.");
      await stopped(state, () => w.ask("bo", setClaimAside, { item: third, ...said }));
      const again = await w.done("bo", setClaimAside, { item: third, ...said });
      const [newest] = (await w.done("dee", claimsSetAside, { case: of, after: null, limit: 1 })).items;
      assert.deepEqual([again.item, again.at], [third, newest?.at]);
      assert.equal(await statusOf(w, third), "handled");
    },
  // canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
  "however something sent stands, it is filed or set aside from where it may be, and from nowhere else": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const asOther = response(w, of, NEIGHBOR, "record_only");
    let sent = 0;
    const send = (as: "subject" | "other", text = `Letter ${sent}.`) => {
      sent += 1;
      // Past the bound on what one sender sends in an hour.
      w.clock.advance(2 * 60 * 60_000);
      return w.sent(of, text, as, OFFICE, "guest-1");
    };
    /** Sends the same twice and files the first; the second is then refused, a document already. */
    const twice = async (as: "subject" | "other") => {
      const text = `The same, ${sent}.`;
      const [first, second] = [await send(as, text), await send(as, text)];
      const states = as === "subject" ? response(w, of) : asOther;
      await filed(w, "bo", first, states);
      assert.equal(await filed(w, "bo", second, states), "filed_already");
      return second;
    };
    const aside = (item: string) =>
      w.refused("bo", setClaimAside, { item, because: "no_response", reason: "It is a sales letter." });
    const after = async (as: "subject" | "other", act: (item: string) => Promise<unknown>) => {
      const item = await send(as);
      await act(item);
      return item;
    };
    const ground = { ground: "unlawful_to_hold" } as const;
    const walk = {
      waits: [() => send("subject"), "accepted", "accepted"],
      waits_as_document: [() => twice("subject"), "accepted", "accepted"],
      filed: [() => after("subject", (item) => filed(w, "bo", item, asOther)), "accepted", "submission_standing"],
      found_filed: [() => twice("other"), "submission_standing", "no_claim_made"],
      set_aside: [() => after("subject", aside), "submission_standing", "submission_standing"],
      discarded: [
        () => after("other", (item) => w.done("dee", discardItems, { items: [item], reason: "It is a sales letter." })),
        "submission_standing",
        "no_claim_made",
      ],
      expunged: [
        () => after("subject", (item) => w.done("dee", expungeItem, { item, ground, reason: "It may not be held." })),
        "submission_standing",
        "submission_standing",
      ],
    } as const;
    for (const [stands, [make, whenFiled, whenSetAside]] of Object.entries(walk)) {
      const outcome = await filed(w, "bo", await make(), asOther);
      assert.equal(outcome.startsWith("DFIL-") ? "accepted" : outcome, whenFiled, `filing one: ${stands}`);
      assert.equal(await aside(await make()), whenSetAside, `setting one aside: ${stands}`);
    }
  },
});
