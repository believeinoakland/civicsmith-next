// What is proposed to follow: by the assistant or a member, taken up as a member's own act or set aside.
import assert from "node:assert/strict";
import { readBundle } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptFollow,
  askForFollow,
  declineFollow,
  FOLLOW_TEAM_TEXT,
  type FollowProposal,
  followHistory,
  follows,
  openFollowProposals,
  proposeFollow,
} from "../../contract.ts";
import {
  type CallerName,
  entity,
  following,
  HOUR,
  HUSH,
  id,
  paged,
  SETTINGS,
  SITE,
  TIPS,
  type World,
  world,
} from "./support.ts";

const DATA = `${SITE}/permits.csv`;
const permits = (given: Partial<FollowProposal> = {}): FollowProposal => ({
  subject: { of: "dataset", address: DATA, key: "number" },
  settings: SETTINGS,
  project: TIPS,
  until: null,
  why: "Permits change each week.",
  ...given,
});
const propose = async (w: World, who: CallerName, proposal = permits()): Promise<string> =>
  (await w.done(who, proposeFollow, { request: null, proposal })).proposal ?? assert.fail("it was not held");
const open = async (w: World, who: CallerName) =>
  (await w.done(who, openFollowProposals, { request: null, after: null, limit: 50 })).items;
const asIs = (proposal: string) => ({ proposal, taken: { uptake: "as_proposed" } }) as never;

/** What a search is told of a follow. */
const told = async (w: World, follow: string) => {
  const held = readBundle(w.start.record, await w.as("bo"), id(follow));
  assert.ok(held.ok && held.value.type === FOLLOW_TEAM_TEXT.type);
  return FOLLOW_TEAM_TEXT.read(held.value);
};

export const Cases = casesObject({
  // canon:r8sy7g — The team's notes and what the documents say are searched by two arms, labeled apart
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  "a search is told of the identifier a follow asks for and whom it concerns, and never of an address": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const body = await entity(w, "body", "The Port Commission");
    const subject = (whose: string | null) =>
      ({
        of: "register_query",
        address: `${SITE}/filers/1376154`,
        identifier: "1376154",
        is: "filer",
        entity: whose,
      }) as const;
    const { follow } = await following(w, "ann", subject(body));
    const part = { part: "identifier", text: "1376154", machineWritten: false };
    assert.deepEqual(await told(w, follow), { title: null, parts: [part], about: [body], values: {} });
    const proposal = await propose(
      w,
      "run",
      permits({ subject: { ...subject(null), address: `${SITE}/filings/1376154` } }),
    );
    const taken = await w.done("bo", acceptFollow, asIs(proposal));
    assert.deepEqual(await told(w, taken.follow), {
      title: null,
      parts: [{ ...part, machineWritten: true }],
      about: [],
      values: {},
    });
    const register = await following(w, "ann", {
      of: "register",
      address: `${SITE}/filers`,
      about: { of: "entity", id: body },
    });
    assert.deepEqual(await told(w, register.follow), { title: null, parts: [], about: [body], values: {} });
  },

  // canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
  // canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  "what the assistant proposes fetches nothing until a member takes it up, and the record keeps how": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.pages.set(DATA, { type: "text/csv", body: "number\n1\n" });
    const proposal = await propose(w, "run");
    await w.wake();
    await w.pass(HOUR);
    assert.deepEqual(w.asked, []);
    const [held] = await open(w, "bo");
    assert.deepEqual([held?.id, held?.machine, held?.by, held?.proposal], [proposal, true, "ai-1", permits()]);
    assert.deepEqual(await open(w, "cy"), []);
    assert.equal(await w.refused("run", acceptFollow, asIs(proposal)), "assistant_fenced");
    assert.equal(await w.refused("ada", acceptFollow, asIs(proposal)), "not_joined");
    assert.equal(await w.refused("cy", acceptFollow, asIs(proposal)), "proposal_unknown");
    const done = await w.done("bo", acceptFollow, asIs(proposal));
    assert.equal(done.stood, false);
    const [follow] = (await w.done("ann", follows, { which: "all", of: null, project: null, about: null, ...paged }))
      .items;
    assert.deepEqual(
      [follow?.follow, follow?.behind.member, follow?.from],
      [done.follow, "bo", { proposal, uptake: "as_proposed", machine: true }],
    );
    const [made] = (await w.done("ann", followHistory, { followed: done.follow, ...paged })).items;
    assert.ok(made?.did === "made" && made.from?.proposal === proposal);
    assert.deepEqual(await told(w, done.follow), { title: null, parts: [], about: [], values: {} });
    assert.equal(await w.refused("bo", acceptFollow, asIs(proposal)), "proposal_unknown");
    await w.wake();
    await w.pass(HOUR);
    assert.equal(w.asked.filter((one) => one === DATA).length, 1);
    const second = await propose(w, "bo", permits({ why: "Again." }));
    assert.deepEqual(await w.done("ann", acceptFollow, asIs(second)), { follow: done.follow, stood: true });
    const [last] = (await w.done("ann", followHistory, { followed: done.follow, ...paged })).items;
    assert.ok(last?.did === "taken_up", JSON.stringify(last));
    assert.deepEqual([last.by, last.from], ["ann", { proposal: second, uptake: "as_proposed", machine: false }]);
  },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:9vkpjy — Every act on a project checks the actor's own position
  "a proposal is taken up edited or set aside for good, each judged as following is": async (state, env) => {
    const w = await world(state, env);
    const refused = async (proposal: Partial<FollowProposal>, who: CallerName = "run") =>
      await w.refused(who, proposeFollow, { request: null, proposal: permits(proposal) });
    assert.equal(await refused({ subject: { of: "dataset", address: DATA, key: "" } }), "key_malformed");
    assert.equal(await refused({ project: HUSH }), "project_unknown");
    assert.equal(await refused({ until: "2020-01-01" }), "day_refused");
    assert.equal(await refused({ why: " " }), "reason_malformed");
    const proposal = await propose(w, "bo");
    assert.equal((await open(w, "ann"))[0]?.machine, false);
    const edited = (content: unknown) => ({ proposal, taken: { uptake: "edited", content } }) as never;
    assert.equal(await w.refused("ann", acceptFollow, edited({ subject: {} })), "arguments_malformed");
    assert.equal(await w.refused("ann", acceptFollow, edited(permits({ project: HUSH }))), "project_unknown");
    assert.equal(await w.refused("ann", acceptFollow, edited(permits({ until: "2020-01-01" }))), "day_refused");
    const weekly = permits({ settings: { ...SETTINGS, every: "weekly" } });
    const { follow } = await w.done("ann", acceptFollow, edited(weekly));
    const [held] = (await w.done("ann", follows, { which: "all", of: null, project: null, about: null, ...paged }))
      .items;
    assert.deepEqual([held?.follow, held?.settings.every, held?.from?.uptake], [follow, "weekly", "edited"]);

    const other = await propose(w, "bo");
    const aside = { proposal: other, reason: "We have them already." } as never;
    assert.equal(await w.refused("cy", declineFollow, aside), "proposal_unknown");
    assert.equal(await w.refused("ada", declineFollow, aside), "not_joined");
    assert.equal(await w.refused("away", declineFollow, aside), "session_required");
    w.here.idle.add("bo");
    assert.equal(await w.refused("bo", declineFollow, aside), "capability_missing");
    assert.equal((await w.done("ann", declineFollow, aside)).by, "ann");
    assert.equal(await w.refused("ann", declineFollow, aside), "proposal_unknown");
    assert.deepEqual(await open(w, "ann"), []);
    const asked = { request: null, after: "proposal-none", limit: 1 };
    assert.equal(await w.refused("ann", openFollowProposals, asked), "position_malformed");
    // canon:yw3b6b — A hidden project answers as an id that names nothing
    const after = { ...asked, after: other as never };
    assert.equal(await w.refused("cy", openFollowProposals, after), "position_malformed");
    assert.deepEqual((await w.done("ann", openFollowProposals, after)).items, []);
  },

  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  "a member asks for a follow to be worked out, and is told where nobody takes such work": async (state, env) => {
    const w = await world(state, env);
    const { request } = await w.done("ann", askForFollow, { want: "Every new permit downtown.", project: TIPS });
    assert.match(request, /^work-/);
    const asks = (more: object, who: CallerName = "ann") =>
      w.refused(who, askForFollow, { want: "Permits.", project: TIPS, ...more });
    assert.equal(await asks({ want: " " }), "reason_malformed");
    assert.equal(await asks({ project: HUSH }), "project_unknown");
    assert.equal(await asks({}, "ada"), "not_joined");
  },

  "where nothing takes a proposal's work, it is refused so": async (state, env) => {
    const w = await world(state, env, { routeless: true });
    assert.equal(await w.refused("ann", askForFollow, { want: "Permits.", project: null }), "route_absent");
  },
});
