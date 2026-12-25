import re
def ed(p,*prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)>=1,(p,a)
        s=s.replace(a,b)
    open(p,'w').write(s)
U='ai-use/src/';A='ai-accounts/src/'
ed(U+'counts.ts',('  const counts = state\n    .rows(\n      sql`SELECT ai, ms / ${DAY_MS} AS day','  const counts = state\n    .rows(\n      // A number is bound as a real one, by which the division would not be whole.\n      sql`SELECT ai, ms / CAST(${DAY_MS} AS INTEGER) AS day'))
ed(U+'looks.ts',('ms / ${QUARTER} AS','ms / CAST(${QUARTER} AS INTEGER) AS'),
 ('  // The two reads differ only in the index each goes by.','  // The two reads differ only in the index each goes by. A number is bound as a real one, by which the division would\n  // not be whole.'))
ed(U+'upkeep.ts',('put(sql`DELETE FROM ${USE_HOLD} WHERE owner =','put(sql`UPDATE ${USE_HOLD} SET owner = NULL WHERE owner ='),
 ('/** Does away with what names a project that is no more. The calls its account paid for, or that were made in it, stay\n *  as each member\'s own use. */','/** Does away with what names a project that is no more. The calls its account paid for, or that were made in it, stay\n *  as each member\'s own use; and the steps stay without its name, since what they took still counts to their plan\'s free\n *  amount, and a call reported late to its member. */'))
ed(U+'tables.ts',('owner TEXT NOT NULL, member TEXT, made_by','owner TEXT, member TEXT, made_by'),
 ('Kept after it ends, so that a late call is still counted to it. */','Kept after it ends, so that a late call is still counted to it. `owner` is `NULL` once it was a\n *  project that is purged. */'))
ed(U+'owners.ts',('export const TEAM:','''/** Who paid for a step, by its row; `null` where it was a project whose name went as it was purged. */
export const payerOf = (owner: unknown): AccountOwner | null => (owner === null ? null : ownerOf(String(owner)));

export const TEAM:'''),('export function ownerOf','function ownerOf'))
ed(U+'choose.ts',
 ('/** Who was given the act\'s latest step, where it had one. */\nfunction stepBefore(state: UseState, act: string): Pick<Accounts.AccountLine, "account" | "owner"> | null {',
  '/** Who was given the act\'s latest step, where it had one: its owner is `null` where that was a project since purged. */\nfunction stepBefore(\n  state: UseState,\n  act: string,\n): { readonly account: Accounts.AiAccountId; readonly owner: Accounts.AccountOwner | null } | null {'),
 ('owner: ownerOf(String(row.owner)) }','owner: payerOf(row.owner) }'),
 ('  if (!sameOwner(owner, from.owner) &&','  if ((from.owner === null || !sameOwner(owner, from.owner)) &&'),
 ('const payer = namedTo(state, work.member, from.owner);','const payer = from.owner === null ? null : namedTo(state, work.member, from.owner);'),
 ('isSession, keyOf, ownerOf, placeIn','isSession, keyOf, payerOf, placeIn'))
ed(U+'standing.ts',('''/** An owner as a member may be told of one, or `null` where it is a project hidden from them; for no member's work, any
 *  hidden one. */
// canon:m8v6tg — A refusal never names a project the caller cannot see
''','''/** Whether a member may see a project; for \`null\`, no one member, whether it is hidden from nobody. */
// canon:m8v6tg — A refusal never names a project the caller cannot see
export const maySee = (state: UseState, member: Actor | null, project: ProjectId): boolean =>
  !isHidden(state, project) || (member !== null && state.given.joined(project, member) === true);

/** An owner as a member may be told of one, or `null` where it is a project hidden from them; for no member's work, any
 *  hidden one. */
'''.replace('\\`','`')),
('''  owner.kind !== "project" ||
  !isHidden(state, owner.project) ||
  (member !== null && state.given.joined(owner.project, member) === true)
    ? owner
    : null;''','''  owner.kind !== "project" || maySee(state, member, owner.project) ? owner : null;'''))
ed(U+'explore.ts',
 ('''/** Whether it is put before the account's owners: a question in a project hidden since is not told to
   *  administrators, who may not see it. */''','''/** Whether it is put before the account's owners: a question in a project hidden since is told neither to
   *  administrators nor to a member who is no more in it, who may not see it. A project's owners see their own. */'''),
 ('isTold: owner.kind !== "team" || project === null || !isHidden(state, project),','isTold: owner.kind === "project" || project === null || maySee(state, askerFor(owner), project),'),
 ('import type { UseState } from "./state.ts";','import { maySee } from "./standing.ts";\nimport type { UseState } from "./state.ts";'))
ed(U+'calls.ts',
 ('  readonly account: Accounts.AiAccountId;\n  readonly member: Actor | null;\n','  readonly account: Accounts.AiAccountId;\n  readonly payer: Accounts.AccountOwner | null;\n  readonly member: Actor | null;\n'),
 ('        member: textOrNull<Actor>(row.member),\n        madeBy','        payer: payerOf(row.owner),\n        member: textOrNull<Actor>(row.member),\n        madeBy'),
 ('import { ownerOf } from','import { payerOf } from'),
 ('''/** Judges again what''','''/** Whose step it is: the member whose act it was, or the one whose own account explores their own question, which is
 *  counted as nobody's; `null` for no one's. */
const whoseStep = ({ member, payer }: Hold): Actor | null =>
  member ?? (payer?.kind === "member" ? payer.member : null);

/** Judges again what'''),
 ('''// canon:g9d4dd — A member's own subscription serves only that member
function''','''// canon:g9d4dd — A member's own subscription serves only that member
// canon:1yvbjm — The member's account is kept as a secret and used only for their own questions
function'''),
 ('''  if (held === null || (by !== "scheduler" && held.member !== null && held.member !== by)) return refuse("hold_absent");
  const { member, project, part, use } = held;''','''  if (held === null) return refuse("hold_absent");
  const whose = whoseStep(held);
  if (by !== "scheduler" && whose !== null && whose !== by) return refuse("hold_absent");
  const { member, payer, project, part, use } = held;
  // A purged project's account went with it, whether or not its row is cleared yet.
  if (payer === null || (payer.kind === "project" && state.given.projects(payer.project) === null))
    return refuse("account_absent");'''),
 ('  connecting: whole(0),\n','  connecting: whole(1),\n'),
 ('if (whole(0)(connecting)','if (whole(1)(connecting)'),
 (' c LEFT JOIN ',' c JOIN '),
 ('''    // The step is gone with a purged project whose account paid for it, and the call made under it is not.
    payer: row.owner === null ? null : namedTo(state, textOrNull<Actor>(row.member), ownerOf(String(row.owner))),
''','''    payer: payer === null ? null : namedTo(state, textOrNull<Actor>(row.member), payer),
'''),
 ('.map(({ row, totals }) => ({\n    account: row.account as Accounts.AiAccountId,\n','.map(({ row, totals }) => {\n    const payer = payerOf(row.owner);\n    return {\n    account: row.account as Accounts.AiAccountId,\n'),
 ('    ai: row.ai as Catalog.AiId,\n    totals,\n  }));','    ai: row.ai as Catalog.AiId,\n    totals,\n  };\n});'))
# accounts
ed(A+'account.ts',
 ('''/** What a provider was last said to be doing, and the instant from which it is tried again. */
export type HealthHeld = {
  readonly state: "at_provider_limit" | "no_credit" | "down";
  readonly since: Instant;
''','''/** What a provider was said to be doing: since when, when that was last said, and the instant from which it is tried
 *  again. An account holds one of each state, since each ends in its own way and none ends another. */
export type HealthHeld = {
  readonly state: "at_provider_limit" | "no_credit" | "down";
  readonly since: Instant;
  readonly noted: Instant;
'''),
 ('readonly health: HealthHeld | null;','readonly health: readonly HealthHeld[];'),
 ('health: jsonOrNull(row.health),','health: jsonOrNull(row.health) ?? [],'),
 ('''/** How an account's provider stands at an instant: what was said of it holds only until it is tried again. */
export function healthOf(held: Account, now: number): C.AccountHealth {
  if (held.health === null || held.health.over <= now) return { state: "answering" };
  const { state, since, until } = held.health;
''','''/** Of several troubles at once, which is told: the one that waiting for the provider ends last. */
const TOLD_FIRST: readonly HealthHeld["state"][] = ["no_credit", "at_provider_limit", "down"];

/** How an account's provider stands at an instant: what was said of it holds only until it is tried again. */
export function healthOf(held: Account, now: number): C.AccountHealth {
  const [told] = held.health
    .filter(({ over }) => over > now)
    .sort((a, b) => TOLD_FIRST.indexOf(a.state) - TOLD_FIRST.indexOf(b.state));
  if (told === undefined) return { state: "answering" };
  const { state, since, until } = told;
'''))
ed(A+'waits.ts',('''  if (held.health?.state === "no_credit") yield { about: "no_credit", account, since: held.health.since };''','''  const empty = held.health.find(({ state }) => state === "no_credit");
  if (empty !== undefined) yield { about: "no_credit", account, since: empty.since };'''))
ed(A+'notes.ts',('''  // A provider that answered since is neither down nor at its limit, whether or not its AI refused the work.
  if (ended !== "failed" && held.health !== null && compareInstants(at, held.health.since) >= 0)
    put(sql`UPDATE ${ACCOUNT} SET health = NULL WHERE account = ${account}`);
}
''','''  // A provider that answered since is neither down nor at its limit, whether or not its AI refused the work.
  if (ended !== "failed" && held.health.length > 0)
    putHealth(
      put,
      account,
      held.health.filter(({ noted }) => compareInstants(at, noted) < 0),
    );
}

const putHealth = (put: Put, account: C.AiAccountId, health: readonly HealthHeld[]): void =>
  put(
    sql`UPDATE ${ACCOUNT} SET health = ${health.length === 0 ? null : JSON.stringify(health)} WHERE account = ${account}`,
  );
'''),('''  const since = held.health?.state === kind ? held.health.since : state.now();
''','''  const before = held.health.find((one) => one.state === kind);
  const since = before?.since ?? state.now();
'''),('''  const health: HealthHeld = { state: kind, since, until, over };
  put(sql`UPDATE ${ACCOUNT} SET health = ${JSON.stringify(health)} WHERE account = ${account}`);
''','''  // Of two limits the one that ends later binds, whichever was said last.
  const ends = before !== undefined && before.over > over ? before : { until, over };
  const health: HealthHeld = { state: kind, since, noted: state.now(), until: ends.until, over: ends.over };
  putHealth(put, account, [...held.health.filter((one) => one !== before), health]);
'''))
ed(A+'tables.ts',('''  (t) => [sql`ALTER TABLE ${t} ADD COLUMN loan_secret TEXT`],
''','''  (t) => [sql`ALTER TABLE ${t} ADD COLUMN loan_secret TEXT`],
  // An account holds each trouble its provider was said to have, where it held the last alone.
  (t) => [
    sql`UPDATE ${t} SET health = json_array(json_set(health, '$.noted', json_extract(health, '$.since'))) WHERE health IS NOT NULL`,
  ],
'''))
ed('../edge/words/src/words/codes/slice-ai-use.ts',('objection: "Somebody objected."','objection: "An account\'s AI objected when it was told how the account is used."'),('term: "Its time is running out."','term: "A provider\'s new term takes effect soon."'))
# tests
T='ai-use/test/workers/'
ed(T+'support.ts',('answers it; 0 for no hold there is. */','answers it; 1 where nobody knows. */'),('return account === undefined ? 0 : (accountsHeld(accounts).latestConnecting(account as AiAccountId) ?? 0);','return (account === undefined ? null : accountsHeld(accounts).latestConnecting(account as AiAccountId)) ?? 1;'))
ed(T+'calls.cases.ts',
 ('''    await w.done(w.fay, shareCounts, { on: true });
    await w.used(w.fay, "fay");
    w.service.receives = false;
''','''    await w.done(w.fay, shareCounts, { on: true });
    await w.used(w.fay, "fay");
    w.pass(777);
    await w.used(w.fay, "fay");
    w.service.receives = false;
'''),('["2026-12-22", 1],\n      ["2027','["2026-12-22", 2],\n      ["2027'),
 ('''      refusedWith(w.seam.count(w.made(hold, { connecting: now.connecting + 1 })), "arguments_malformed");
''','''      for (const none of [0, now.connecting + 1])
        refusedWith(w.seam.count(w.made(hold, { connecting: none })), "arguments_malformed");
'''),
 ('''  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
  "each member goes by one name''','''  // canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
  "an empty credit and a provider's limit last as long as they do though the provider was also said to be down since":
    async (state) => {
      const w = await world(state);
      const { account } = await w.account(w.fay, OWN);
      const { hold } = value(await choose(w));
      const until = from<never>(at(w.now() + 5 * HOUR));
      value(w.trouble(hold, { what: "limit", until }));
      const since = at(w.now());
      value(w.trouble(hold, { what: "no_credit" }));
      value(w.trouble(hold, { what: "limit", until: null }));
      value(w.trouble(hold, { what: "down" }));
      assert.deepEqual(await w.look(w.fay, aiAttention, {}), [{ about: "no_credit", account, since }]);
      w.pass(2 * MINUTE);
      refusedWith(await choose(w), "no_credit");
      // A call that answered before the credit was found empty again says nothing of it, and does of the limit.
      const answered = w.made(hold);
      w.pass(1);
      value(w.trouble(hold, { what: "no_credit" }));
      value(w.seam.count(answered));
      refusedWith(await choose(w), "no_credit");
      value(w.seam.count(w.made(hold)));
      value(w.trouble(hold, { what: "limit", until }));
      value(w.trouble(hold, { what: "down" }));
      w.pass(2 * MINUTE);
      assert.equal(refusedWith(await choose(w), "limit_reached").until, until);
    },

  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
  "each member goes by one name'''),
 ('import { at, DAY, HOUR, LIMITS, refusedWith','import { actor, at, DAY, HOUR, LIMITS, MINUTE, QUESTION, refusedWith'),
 ('  removeAccount,\n  switchAccount,','  removeAccount,\n  setExploring,\n  switchAccount,'),
 ('''      await w.account(ann, OWN);
      const { hold } = value(await w.choose(ann, w.asked("ann")));
      for (const other of [w.fay, await w.assistant(w.fay)])
        refusedWith(await credential(w, hold, other), "hold_absent");
      for (const by of [ann, await w.assistant(ann), w.scheduler]) value(await credential(w, hold, by));
''','''      const { account } = await w.account(ann, OWN);
      await w.done(ann, setExploring, { account, exploring: "yes" });
      const question = { question: QUESTION, asker: actor("ann"), project: null } as const;
      const asked = { account, act: "explore-1", ...question, room: { tokens: 100, calls: 1 } };
      const exploring = await w.seam.chooseToExplore(await w.admit(w.scheduler), asked);
      // Her account's exploring of her own question is hers too, though it is counted as nobody's.
      for (const { hold } of [value(await w.choose(ann, w.asked("ann"))), value(exploring)]) {
        for (const other of [w.fay, await w.assistant(w.fay)])
          refusedWith(await credential(w, hold, other), "hold_absent");
        for (const by of [ann, await w.assistant(ann), w.scheduler]) value(await credential(w, hold, by));
      }
'''))
ed(T+'free.cases.ts',('''  // canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
  // canon:59mdhw''','''  // canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
  // canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
  "what a purged project's account took stays taken of the free amount, and a call of its step under way still counts":
    async (state) => {
      const { w, ann } = await given(state);
      const project = await w.project(ann, "The Harbor");
      const built = { plan: BUILT_IN, given: { way: "built_in" }, told: [CLOUD] } as const;
      await w.account(ann, { kind: "project", project }, built);
      const { hold } = value(await w.choose(ann, w.asked("ann", { project, act: "one act" })));
      await w.purge(project);
      const presents = async () => w.seam.credential(await w.admit(ann), hold, true);
      refusedWith(await presents(), "account_absent");
      await w.fire();
      assert.ok(!w.everything().includes(project));
      refusedWith(await presents(), "account_absent");
      refusedWith(await w.choose(ann, w.asked("ann")), "room_taken");
      for (const _ of ["one", "two"]) value(w.seam.count(w.made(hold)));
      w.seam.end(hold);
      refusedWith(await w.choose(ann, w.asked("ann")), "free_amount_used");
      assert.deepEqual(
        w.seam.costOf("one act").map(({ payer, totals }) => [payer, totals.calls]),
        [[null, 2]],
      );
    },

  // canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
  // canon:59mdhw'''))
ed(T+'waiting.cases.ts',('''  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  "a limit reached waits''','''  // canon:m8v6tg — A refusal never names a project the caller cannot see
  "a question put on a member's own account is told no more once its project is hidden from them": async (state) => {
    const w = await world(state);
    const [ann, bob] = [await w.member("ann"), await w.member("bob")];
    const project = await w.project(ann, "The Harbor", "hidden");
    await w.join(project, ann, "bob", bob);
    const { account } = await w.account(bob, OWN);
    await setting(w, bob, account, "ask_every_day");
    refusedWith(await explore(w, account, { asker: actor("bob"), project }), "not_answered");
    assert.equal((await seen(w, bob))[0]?.about, "exploring");
    w.pass(MINUTE);
    await w.done(ann, removeFromProject, { project, member: actor("bob"), reason: null });
    assert.deepEqual(await seen(w, bob), []);
    const day = from<never>("2026-12-22");
    refusedWith(
      await w.act(bob, answerExploring, { account, question: QUESTION, day, explore: true }),
      "nothing_asked",
    );
  },

  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  "a limit reached waits'''))
