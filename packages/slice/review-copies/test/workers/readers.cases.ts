// Readers: links made and ended, the door they open, what is sent through one, and how a member records it.
import assert from "node:assert/strict";
import { inboxLocked } from "@civicsmith/intake-inbox";
import { instantAt } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "./both.ts";
import { newCase, publish } from "./editions.ts";
import { DAY, DUES, HOUR, id, LEAVES, leftOut, MINUTE, SECOND, TIPS, type World, world } from "./support.ts";

const NOTHING = { ok: false, code: "link_unknown" };
/** What the door answers a stranger who presents a link. */
const opened = (w: World, link: object) => w.atDoor("stranger", "open_review_copy", link);
const comment = (text: string, on: C.DraftPart | null = null) => ({ is: "comment", on, text }) as const;

/** A case's storage that notes every statement run over it. */
function noting(state: DurableObjectState): { readonly state: DurableObjectState; readonly ran: string[] } {
  const ran: string[] = [];
  const over = <T extends object>(target: T, own: Readonly<Record<string, unknown>>): T =>
    new Proxy(target, {
      get: (held, name) => {
        if (typeof name === "string" && Object.hasOwn(own, name)) return own[name];
        const value = Reflect.get(held, name, held) as unknown;
        return typeof value === "function" ? value.bind(held) : value;
      },
    });
  const { sql } = state.storage;
  const exec = (query: string, ...bound: unknown[]) => {
    ran.push(query);
    return sql.exec(query, ...bound);
  };
  return { state: over(state, { storage: over(state.storage, { sql: over(sql, { exec }) }) }), ran };
}

/** A draft with its statement of what was left out, and a live link to it. */
async function shared(w: World) {
  const draft = await w.start({ title: "The harbor lease" });
  await w.write(draft, { left_out: leftOut("We left out the minutes.", "The minutes") });
  const statement = (await w.shown(draft)).parts.left_out.stamp;
  return { draft, statement, link: await w.link(draft) };
}

export const Cases = casesObject({
  // canon:w2wh7f — Anyone with edit permission writes a draft; only the project's owner issues or revokes a grant
  // canon:nehpw2 — A grant is scoped to one case and edition, revocable, read-and-comment only, and attributed
  // canon:v97yv2 — At the export and the grant, the member is told what leaves cannot be revoked, and the grant can
  "an owner alone makes and ends a link, and every member who has joined sees who was given one": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const draft = await w.start();
    const at = { project: TIPS, draft };
    const granting = { ...at, recipient: " Rosa Lind ", lastDay: null };
    assert.equal(await w.refused("bo", C.grantReview, granting), "not_an_owner");
    for (const who of ["cy", "eve"] as const)
      assert.equal(await w.refused(who, C.grantReview, granting), "draft_unknown");
    const made = await w.done("ann", C.grantReview, granting);
    assert.equal(made.told, LEAVES);
    assert.deepEqual(
      [made.grant.recipient, made.grant.by, made.grant.ended, made.grant.lastDay],
      ["Rosa Lind", "ann", null, null],
    );
    const list = (who: "bo" | "cy", after: string | null = null, limit = 10) =>
      w.ask(who, C.grants, { ...at, after, limit });
    assert.deepEqual(await list("bo"), { ok: true, value: { items: [made.grant], next: null } });
    assert.deepEqual(await list("cy"), { ok: false, code: "draft_unknown" });
    assert.deepEqual(await list("bo", "nonsense"), { ok: false, code: "position_malformed" });
    assert.equal(JSON.stringify(await list("bo")).includes(made.secret), false);
    assert.equal((await w.shown(draft)).readers, 1);

    const second = await w.done("ann", C.grantReview, { ...granting, recipient: "Theo Marsh" });
    const page = await w.done("bo", C.grants, { ...at, after: null, limit: 1 });
    assert.deepEqual(page.items, [second.grant]);
    const rest = await w.done("bo", C.grants, { ...at, after: page.next, limit: 1 });
    assert.deepEqual([rest.items, rest.next], [[made.grant], null]);

    const ending = { project: TIPS, grant: made.grant.grant };
    assert.equal(await w.refused("bo", C.revokeReview, ending), "not_an_owner");
    assert.equal(await w.refused("eve", C.revokeReview, ending), "grant_unknown");
    assert.equal(await w.refused("ann", C.revokeReview, { ...ending, project: DUES }), "grant_unknown");
    const ended = await w.done("ann", C.revokeReview, ending);
    assert.deepEqual(ended.ended && "by" in ended.ended && [ended.ended.how, ended.ended.by], ["revoked", "ann"]);
    w.clock.advance(HOUR);
    assert.deepEqual(await w.done("ann", C.revokeReview, ending), ended);
    assert.equal((await w.shown(draft)).readers, 1);
  },

  // canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
  // canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
  "every link that opens nothing answers in the same bytes, whatever is wrong with it": async (state, env) => {
    const w = await world(state, env);
    const { draft, link } = await shared(w);
    const other = await w.link(draft, "Theo Marsh");
    await w.done("ann", C.revokeReview, { project: TIPS, grant: other.grant });
    assert.equal((await opened(w, link)).ok, true);
    const dead = [
      other,
      { ...link, secret: other.secret },
      { ...link, secret: "" },
      { ...link, grant: other.grant },
      { ...link, grant: "RVG-2026-zzzzzzzzzzzzzzzz" },
      { ...link, project: DUES },
      { ...link, project: "PROJ-2026-zzzzzzzzzzzzzzzz" },
      { ...link, project: "" },
    ];
    for (const one of dead) {
      assert.equal(JSON.stringify(await opened(w, one)), JSON.stringify(NOTHING));
      const sent = await w.atDoor("stranger", "send_review_reading", { ...one, sent: comment(" ") });
      assert.equal(JSON.stringify(sent), JSON.stringify(NOTHING));
    }
    const malformed = await opened(w, { ...link, secret: 7 });
    assert.equal(malformed.ok ? "" : malformed.code, "arguments_malformed");
    // No row holds the secret itself.
    const { sql } = state.storage;
    for (const { name } of sql.exec(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'project\\_\\_slice\\_%' ESCAPE '\\'",
    ))
      assert.equal(
        JSON.stringify(sql.exec(`SELECT * FROM "${name}"`).toArray()).includes(link.secret),
        false,
        String(name),
      );
  },

  // canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
  "a link its last day or an edition ended does the work of one that never was, before any act records its end": async (
    state,
    env,
  ) => {
    const noted = noting(state);
    const w = await world(noted.state, env);
    const about = {
      project: TIPS,
      question: await w.question("Was it put to a vote?"),
      papers: [id("INFO-2026-aaaaaaaaaaaaaaaa")],
    };
    const { case: of } = await publish(w, about);
    const [draft, first] = [await w.start({ case: of }), await w.start()];
    const lapsing = await w.link(draft, "Rosa Lind", "2026-12-22");
    const [second, begun] = [await w.link(draft), await w.link(first)];
    const work = async (link: object) => {
      noted.ran.length = 0;
      const answer = JSON.stringify(await opened(w, link));
      return [answer, ...noted.ran];
    };
    const never = await work({ ...second, secret: "0".repeat(64) });
    assert.equal(never[0], JSON.stringify(NOTHING));
    // The grant with its digest, what the draft was named for, and whether one edition is published.
    assert.deepEqual(
      never
        .slice(1)
        .map((one) => /project__slice_(?:review_copies__secret|case_drafts__naming)|slice_publication/.exec(one)?.[0]),
      ["project__slice_review_copies__secret", "project__slice_case_drafts__naming", "slice_publication"],
    );
    assert.ok((await work(lapsing)).length > never.length);
    w.clock.advance(DAY);
    assert.deepEqual(await work(lapsing), never);
    for (const [link, one, as] of [
      [second, draft, { case: of, edition: 2 }],
      [begun, first, { case: newCase(w), edition: 1 }],
    ] as const) {
      assert.equal((await w.name(one, as)).ok, true);
      assert.ok((await work(link)).length > never.length);
      await publish(w, about, as.case);
      assert.deepEqual(await work(link), never);
    }
    assert.deepEqual(await work({ ...second, project: "PROJ-2026-zzzzzzzzzzzzzzzz" }), never);
    const live = await w.link(await w.start());
    w.here.counsel.add(TIPS);
    assert.deepEqual(await work(live), never);
  },

  // canon:krxpqp — A review copy, from outside
  "a link works to the end of its last day where the team is, and never again": async (state, env) => {
    const w = await world(state, env);
    const draft = await w.start();
    const at = { project: TIPS, draft, recipient: "Rosa Lind" };
    // It is the morning of 22 December for the team, by its own zone.
    for (const lastDay of ["2026-12-21", "2026-02-30", "soon", ""])
      assert.equal(await w.refused("ann", C.grantReview, { ...at, lastDay }), "day_malformed", lastDay);
    const link = await w.link(draft, "Rosa Lind", "2026-12-22");
    const reader = await w.done("stranger", C.openReviewCopy, link);
    assert.deepEqual([reader.recipient, reader.lastDay], ["Rosa Lind", "2026-12-22"]);
    const until = async () => (await opened(w, link)).ok;
    let hours = 0;
    for (; hours < 48 && (await until()); hours += 1) w.clock.advance(HOUR);
    assert.ok(hours > 12 && hours < 24, `${hours}`);
    const [ended] = (await w.done("bo", C.grants, { project: TIPS, draft, after: null, limit: 10 })).items;
    assert.equal(ended?.ended?.how, "last_day_passed");
    // Ended by its day, it is not told as ended by a later act.
    const revoked = await w.done("ann", C.revokeReview, { project: TIPS, grant: link.grant });
    assert.deepEqual(revoked.ended, ended?.ended);
    w.clock.advance(-DAY);
    assert.equal(await until(), false);
  },

  "a draft has at most so many live links": async (state, env) => {
    const w = await world(state, env);
    const draft = await w.start();
    const links = [];
    for (let n = 0; n < C.DRAFT_LIMITS.liveGrants; n += 1) links.push(await w.link(draft, `Reader ${n}`));
    const one = { project: TIPS, draft, recipient: "One more", lastDay: null };
    assert.equal(await w.refused("ann", C.grantReview, one), "too_many");
    await w.done("ann", C.revokeReview, { project: TIPS, grant: links[0]?.grant ?? "" });
    assert.equal(await w.refused("ann", C.grantReview, one), "accepted");
  },

  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  "what a reader sent is in the part of a team's copy of a member who has joined, made while they are away, and in no other's":
    async (state, env) => {
      const w = await world(state, env);
      const { link } = await shared(w);
      const item = await w.send(link, comment("Page two is unclear."));
      const { seen } = inboxLocked(w.inbox);
      const part = seen(await w.as("away"));
      assert.deepEqual(part, seen(await w.as("ann")));
      assert.ok(part.some(({ key }) => key === item));
      assert.deepEqual(seen(await w.as("cy")), []);
    },

  // canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
  // canon:y34vs4 — Only an authenticated member's act writes record state
  "what a reader sends waits in the inbox, tells nobody outside of others, and joins by a member's act": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { draft, statement, link } = await shared(w);
    const theo = await w.link(draft, "Theo Marsh");
    const before = await opened(w, link);
    const item = await w.send(link, comment(" The date is wrong. ", "account"));
    await w.send(theo, comment("Theo's own words."));
    const ack = await w.send(theo, { is: "acknowledgment", statement, words: "I read what you leave out." });
    w.clock.advance(MINUTE);
    // Nothing of it stands here, for its own reader or another's.
    assert.deepEqual(await opened(w, link), before);
    assert.deepEqual(
      (await w.done("bo", C.commentsOnDraft, { project: TIPS, draft, after: null, limit: 10 })).items,
      [],
    );

    const told = await w.items("ann");
    assert.deepEqual(
      told.map(({ summary, addressed }) => [summary, addressed]),
      [
        [
          { code: "comment_waits", values: { recipient: "Rosa Lind", on: "account" } },
          [{ to: "owners", project: TIPS }],
        ],
        [{ code: "comment_waits", values: { recipient: "Theo Marsh", on: null } }, [{ to: "owners", project: TIPS }]],
        [
          { code: "acknowledgment_waits", values: { recipient: "Theo Marsh", on: null } },
          [{ to: "owners", project: TIPS }],
        ],
      ],
    );
    assert.deepEqual(typeof told[0]?.door === "object" && told[0].door?.map(({ op }) => String(op.name)), [
      "record_review_reading",
      "discard_items",
    ]);
    for (const who of ["cy", "eve", "run"] as const) assert.deepEqual(await w.items(who), [], who);
    assert.deepEqual((await w.waiting("cy")).length, 0);

    const at = { project: TIPS, item };
    w.here.idle.add("bo");
    assert.equal(await w.refused("bo", C.recordReading, at), "capability_missing");
    w.here.idle.clear();
    assert.equal(await w.refused("cy", C.recordReading, at), "reading_unknown");
    assert.equal(await w.refused("ann", C.recordReading, { ...at, project: DUES }), "reading_unknown");
    assert.equal(
      await w.refused("ann", C.recordReading, { ...at, item: "INBX-2026-zzzzzzzzzzzzzzzz" }),
      "reading_unknown",
    );
    const recorded = await w.record(item);
    assert.deepEqual([recorded.draft, recorded.counts], [draft, null]);
    assert.deepEqual(await w.record(item, "dee"), recorded);
    assert.deepEqual(await w.record(ack, "dee"), { draft, comment: null, counts: true });

    const [mine, ...more] = (await w.done("bo", C.commentsOnDraft, { project: TIPS, draft, after: null, limit: 10 }))
      .items;
    assert.deepEqual(more, []);
    assert.deepEqual(
      [mine?.comment, mine?.text, mine?.on, mine?.included, mine?.by],
      [
        recorded.comment,
        "The date is wrong.",
        "account",
        false,
        { recipient: "Rosa Lind", grant: link.grant, recordedBy: "bo" },
      ],
    );
    assert.ok(String(mine?.at) < String(mine?.joined));
    const { readings } = await w.copy(draft);
    assert.deepEqual(
      readings.read.map(({ by, words }) => [by, words]),
      [[{ recipient: "Theo Marsh", grant: theo.grant, recordedBy: "dee" }, "I read what you leave out."]],
    );
    // Each reader is told their own that was recorded, and of others only that they are left out.
    const [rosa, other] = [
      await w.done("stranger", C.openReviewCopy, link),
      await w.done("stranger", C.openReviewCopy, theo),
    ];
    assert.deepEqual([rosa.comments.map(({ text }) => text), rosa.acknowledged], [["The date is wrong."], false]);
    assert.deepEqual([other.comments, other.acknowledged], [[], true]);
    assert.deepEqual([rosa.leftOut, rosa.told], ["comments_by_others", "may_be_published_by_name"]);
    assert.equal(JSON.stringify(rosa).includes("Theo"), false);
    assert.deepEqual((await w.items("ann")).length, 1);
    assert.equal((await w.held(item)).status, "handled");
  },

  // canon:n55d14 — Who may acknowledge the statement
  "a reader acknowledges the statement they read, and a member who has joined never as somebody outside": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const bare = await w.start();
    const empty = await w.link(bare);
    const reading = (statement: string, words = "I read it.") => ({ is: "acknowledgment", statement, words }) as const;
    const refused = (link: C.LinkPresented, sent: C.ReadingSent, who: Parameters<World["refused"]>[0] = "stranger") =>
      w.refused(who, C.sendReading, { ...link, sent });
    assert.equal(await refused(empty, reading("x")), "statement_missing");
    const { draft, statement, link } = await shared(w);
    assert.equal(await refused(link, reading("x")), "draft_moved");
    // What is wrong with their words is told by the code of the package that keeps a draft's.
    const owner = C.CASE_DRAFTS_PACKAGE.name;
    assert.deepEqual(await w.ask("stranger", C.sendReading, { ...link, sent: reading(statement, " ") }), {
      ok: false,
      code: "text_malformed",
      facts: [{ owner, name: "reason", code: "blank" }],
    });
    assert.equal(await refused(link, comment("x".repeat(C.DRAFT_LIMITS.comment + 1))), "text_malformed");
    for (const who of ["ann", "bo"] as const)
      assert.equal(await refused(link, comment("So."), who), "reader_has_joined");
    assert.equal(await refused(link, comment("So."), "eve"), "accepted");
    assert.equal((await w.done("bo", C.openReviewCopy, link)).recipient, "Rosa Lind");
    // Whoever wrote the statement and has left the project since is still its writer.
    w.here.positions.bo = {};
    assert.equal(await refused(link, comment("So."), "bo"), "accepted");
    assert.equal(await refused(link, reading(statement), "bo"), "own_statement");
    assert.equal(await refused(link, reading(statement), "cy"), "accepted");
    assert.equal(await w.refused("ann", C.commentOnDraft, { project: TIPS, draft, on: null, text: "So." }), "accepted");
  },

  // canon:h5yvqb — Acknowledge the exclusion statement as a second person
  // canon:bf2v5e — Read and comment on a review copy
  "members comment and acknowledge as themselves, once for each statement, and the writer never": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { draft, statement } = await shared(w);
    const bare = await w.start();
    const at = { project: TIPS, draft };
    const say = { ...at, statement, words: "I read it." };
    // It takes no capability to read what a case leaves out, or to say what one thinks of it.
    w.here.idle.add("dee");
    assert.equal(await w.refused("bo", C.acknowledgeStatement, say), "own_statement");
    assert.equal(await w.refused("dee", C.acknowledgeStatement, { ...say, statement: "x" }), "draft_moved");
    assert.equal(await w.refused("dee", C.acknowledgeStatement, { ...say, words: "" }), "text_malformed");
    assert.equal(await w.refused("dee", C.acknowledgeStatement, { ...say, draft: bare }), "statement_missing");
    assert.equal(await w.refused("cy", C.acknowledgeStatement, say), "draft_unknown");
    const first = await w.done("dee", C.acknowledgeStatement, say);
    w.clock.advance(MINUTE);
    assert.deepEqual(await w.done("dee", C.acknowledgeStatement, { ...say, words: "Again." }), first);
    assert.deepEqual((await w.copy(draft)).readings.read, [
      { by: { member: "dee" }, words: "I read it.", removed: null, at: first.at },
    ]);
    // An edited statement starts with none, though it be changed back.
    await w.write(draft, { left_out: leftOut("We left out more.", "The minutes") }, "ann");
    await w.write(draft, { left_out: leftOut("We left out the minutes.", "The minutes") });
    assert.deepEqual((await w.copy(draft)).readings, { writer: "bo", read: [] });

    const comments = async (after: string | null, limit: number) =>
      w.done("bo", C.commentsOnDraft, { ...at, after, limit });
    assert.equal(await w.refused("dee", C.commentOnDraft, { ...at, on: null, text: "\n" }), "text_malformed");
    assert.equal(await w.refused("cy", C.commentOnDraft, { ...at, on: null, text: "So." }), "draft_unknown");
    const one = await w.done("dee", C.commentOnDraft, { ...at, on: "title", text: "Say which\nharbor." });
    const two = await w.done("ann", C.commentOnDraft, { ...at, on: null, text: "It is good." });
    const page = await comments(null, 1);
    assert.deepEqual([page.items, (await comments(page.next, 5)).items], [[one], [two]]);
    assert.equal(await w.refused("bo", C.commentsOnDraft, { ...at, after: "x", limit: 1 }), "position_malformed");
    // A comment travels with the case only where the draft names it.
    // canon:nw5e3w — A published case holds only what the evidence supports, and its project's owners have the final say on what goes in; a reviewer's objection does not travel with it automatically
    assert.equal(await w.refusedWrite(draft, { comments: ["comment-of-no-draft"] }), "comment_unknown");
    assert.equal(await w.refusedWrite(draft, { comments: [one.comment, one.comment] }), "too_many");
    const elsewhere = await w.done("dee", C.commentOnDraft, { ...at, draft: bare, on: null, text: "So." });
    assert.equal(await w.refusedWrite(draft, { comments: [elsewhere.comment] }), "comment_unknown");
    await w.write(draft, { comments: [two.comment] });
    assert.deepEqual(
      (await comments(null, 5)).items.map(({ included }) => included),
      [false, true],
    );
    assert.deepEqual((await w.copy(draft)).carried, [{ ...two, included: true }]);
  },

  "what was sent while a link was live is recorded though it ended, and what was put away is gone": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { draft, link } = await shared(w);
    const [kept, spam] = [await w.send(link, comment("Before it ended.")), await w.send(link, comment("Buy this."))];
    await w.done("ann", C.revokeReview, { project: TIPS, grant: link.grant });
    await w.done("ann", C.setDraftAside, { project: TIPS, draft });
    assert.equal(typeof (await w.record(kept)).comment, "string");
    await w.discard(spam);
    assert.equal(await w.refused("bo", C.recordReading, { project: TIPS, item: spam }), "reading_gone");
  },

  "what readers sent on one draft waits for whoever joined, in pages, until it is recorded or put away": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { draft, statement, link } = await shared(w);
    const theo = await w.link(draft, "Theo Marsh");
    const at = { project: TIPS, draft };
    const read = (after: string | null, limit: number) => w.done("bo", C.readingsWaiting, { ...at, after, limit });
    assert.deepEqual(await read(null, 1), { items: [], next: null });
    const item = await w.send(link, comment(" The date is wrong. ", "account"));
    w.clock.advance(MINUTE);
    const other = await w.start();
    await w.send(await w.link(other), comment("On another draft."));
    const ack = await w.send(theo, { is: "acknowledgment", statement, words: "I read what you leave out." });
    w.clock.advance(MINUTE);
    const last = await w.send(theo, comment("One more."));
    await w.done("ann", C.revokeReview, { project: TIPS, grant: theo.grant });

    // Who may not contribute reads it all the same; who has not joined is told of no such draft.
    w.here.idle.add("bo");
    const first = await read(null, 1);
    assert.deepEqual(
      first.items.map(({ at: _, ...one }) => one),
      [
        {
          ...{ item, is: "comment", on: "account", words: "The date is wrong." },
          by: { recipient: "Rosa Lind", grant: link.grant },
        },
      ],
    );
    w.here.idle.clear();
    assert.equal(await w.refused("cy", C.readingsWaiting, { ...at, after: null, limit: 1 }), "draft_unknown");
    // A position holds though the item it was given at is taken in meanwhile, and for that draft alone.
    await w.record(item);
    const second = await read(first.next, 1);
    assert.deepEqual(
      second.items.map((one) => [one.item, one.is, one.by.recipient]),
      [[ack, "acknowledgment", "Theo Marsh"]],
    );
    const third = await read(second.next, 1);
    assert.deepEqual([third.items.map((one) => one.item), third.next], [[last], null]);
    assert.equal(
      await w.refused("bo", C.readingsWaiting, { ...at, draft: other, after: first.next, limit: 1 }),
      "position_malformed",
    );
    await w.discard(last);
    assert.deepEqual(
      (await read(null, 9)).items.map((one) => one.item),
      [ack],
    );
    // One whose words couldn't be read in a part of a team's copy hides none of the others, and is only put away.
    const { seen, putBack } = inboxLocked(w.inbox);
    const kept = seen(await w.as("ann")).find(({ key, row }) => key === ack && "about" in row);
    assert.ok(kept);
    const lost = `${ack.slice(0, -1)}${ack.endsWith("2") ? "3" : "2"}`;
    assert.equal(
      putBack([{ ...kept, key: lost, row: { ...kept.row, item: lost } }], instantAt(w.clock.now(), "millisecond")),
      0,
    );
    assert.deepEqual(
      new Map((await read(null, 9)).items.map((one) => [one.item, one.words])),
      new Map([
        [ack, "I read what you leave out."],
        [id(lost), null],
      ]),
    );
    assert.equal(await w.refused("bo", C.recordReading, { project: TIPS, item: lost }), "reading_gone");
  },

  "what a reader sent is recorded on a draft published since, and changes nothing of the case": async (state, env) => {
    const w = await world(state, env);
    const question = await w.question("Was it put to a vote?");
    const about = { project: TIPS, question, papers: [id("INFO-2026-aaaaaaaaaaaaaaaa")] };
    const first = await publish(w, about);
    const draft = await w.start({ case: first.case });
    const link = await w.link(draft);
    const item = await w.send(link, comment("Before it was signed."));
    const as = { case: first.case, edition: 2 };
    assert.equal((await w.name(draft, as)).ok, true);
    await publish(w, about, first.case);
    C.draftWasPublished(w.caseDrafts, TIPS, draft as C.CaseDraftId, as);
    assert.equal(typeof (await w.record(item)).comment, "string");
    assert.deepEqual((await w.shown(draft)).stands, { as: "published", ...as });
  },

  // canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
  "one link is held to its own bound and a draft to its own, and a reader is told neither which": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { draft, link } = await shared(w);
    const other = await w.start();
    const elsewhere = await w.link(other);
    const { perSender, inAll, minutes } = C.READING_BOUNDS;
    assert.deepEqual([perSender, inAll, minutes], [20, 100, 60]);
    // However many addresses they come from, what counts is the link.
    const from = (through: C.LinkPresented, n: number) =>
      w.atDoor("stranger", "send_review_reading", { ...through, sent: comment(`Word ${n}.`) }, `192.0.2.${n}`);
    for (let n = 0; n < perSender; n += 1) assert.equal((await from(link, n)).ok, true);
    const full = await from(link, perSender);
    assert.deepEqual(full, { ok: false, code: "readings_full" });
    for (let reader = 1; reader * perSender < inAll; reader += 1) {
      const more = await w.link(draft, `Reader ${reader}`);
      for (let n = 0; n < perSender; n += 1) assert.equal((await from(more, n)).ok, true);
    }
    const late = await w.link(draft, "Too late");
    assert.deepEqual(await from(late, 0), full);
    // Another draft's readers are kept out by none of it.
    assert.equal((await from(elsewhere, 0)).ok, true);
    w.clock.advance(2 * minutes * MINUTE + SECOND);
    assert.equal((await from(late, 0)).ok, true);
  },
});
