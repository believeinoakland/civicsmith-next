import re
D='/home/user/w3-ai-use/packages/slice/ai-accounts/test/workers/'
class F:
    def __init__(s,f): s.f=f; s.s=open(D+f).read()
    def r(s,a,b):
        assert a in s.s,(s.f,a); s.s=s.s.replace(a,b); return s
    def x(s,a,b):
        assert re.search(a,s.s,flags=re.S),(s.f,a); s.s=re.sub(a,b,s.s,flags=re.S); return s
    def save(s): open(D+s.f,'w').write(s.s)
p=F('connecting.cases.ts')
p.r('  aiAttention,\n','').r('  aiUse,\n','').r('  myAi,\n','')
p.x(r"/\*\* What an account presents for a call, as a connection's test is given it\. \*/\nasync function presents.*?\n\}\n",'''/** What an account of the founder's or the team's presents for a call. */
const presents = async (w: World, account: AiAccountId) => value(await w.presents(w.fay, account, "fay")).presents;
''')
p.s=re.sub(r'\(await w\.look\((w\.fay|ann), myAi, \{ project: null \}\)\)',r'(await w.mine(\1))',p.s)
p.r('refusedWith(await later.seam.chooseToTest(await later.admit(w.fay), id), "not_connected");','refusedWith(await later.presents(w.fay, id, "fay"), "not_connected");')
p.r('await unnamed.look(w.fay, aiAttention, {})','await unnamed.waits(w.fay)')
p.r('''    await w.account(w.fay, TEAM, { plan: BUILT_IN, given: { way: "built_in" }, told: [CLOUD, SOUTHERN] });
    const { hold } = value(await w.choose(w.fay, w.asked("fay")));
    assert.deepEqual(value(await w.seam.credential(await w.admit(w.fay), hold, true)).presents, { by: "built_in" });''','''    const given = { plan: BUILT_IN, given: { way: "built_in" }, told: [CLOUD, SOUTHERN] } as const;
    const { account } = await w.account(w.fay, TEAM, given);
    assert.deepEqual(await presents(w, account), { by: "built_in" });''')
p.r('value(await w.choose(w.fay, w.asked("fay")));','assert.deepEqual(await presents(w, account), { by: "gateway", place: made.place });')
p.r('  // canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for\n','')
p.r('"an account removed pays for nothing more, by an open hold either, and its use is still its owners\' to see"','"an account removed presents and pays for nothing more, and its owner is told that its key may still be good"')
p.r('''    await w.used(ann, "ann");
    const { hold } = value(await w.choose(ann, w.asked("ann")));
''','''    value(await w.presents(ann, account, "ann"));
''')
p.r('refusedWith(await w.seam.credential(await w.admit(ann), hold, true), "account_absent");\n    refusedWith(await w.choose(ann, w.asked("ann")), "no_account");','refusedWith(await w.presents(ann, account, "ann"), "account_absent");\n    refusedWith(await w.pays("ann"), "no_account");')
p.r('await w.look(ann, myAi, { project: null })','await w.mine(ann)')
p.x(r'    const \[day\] = .*?(?=    // A key the owner\'s own store)','')
p.save()

p=F('owners.cases.ts')
p.r('  aiAttention,\n','').r('  markAttentionSeen,\n','').r('  myAi,\n','').r('  shareCounts,\n','')
p.r('''    const page = await w.look(ann, myAi, { project: null });
    assert.deepEqual(
      page.canAdd''','''    const page = await w.mine(ann);
    assert.deepEqual(
      page.canAdd''')
p.r('const after = await w.look(ann, myAi, { project: null });','const after = await w.mine(ann);')
p.r('await w.look(ann, aiAttention, {})','await w.waits(ann)')
p.r('''      await w.done(bob, agreeToRecipient, NORTH);
''','')
p.r('await w.choose(bob, w.asked("bob"))','await w.pays("bob")')
i=p.s.index('      const [left] = await w.look(bob'); j=p.s.index('      // Made discoverable again')
p.s=p.s[:i]+'''      const [left] = await w.waits(bob);
      assert.ok(left?.about === "left_list");
      assert.deepEqual(left, { about: "left_list", left: left.left, list: { kind: "member", member: "bob" } });
      assert.ok(!JSON.stringify([left, await w.mine(bob)]).includes(harbor.account));
      assert.deepEqual(await w.waits(bob), [left]);

'''+p.s[j:]
i=p.s.index('  "a member\'s page says what serves'); j=p.s.index('  "another owner\'s account on a project\'s list is shown')
p.s=p.s[:i]+'''  "a member's page has what they set and their accounts whole, and the team's are lines to them": async (state) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const team = await w.account(w.fay, TEAM, { name: "Team" });
    const own = await w.account(ann, OWN);
    await w.done(ann, preferAi, { ai: SMALL });
    assert.equal(w.suggests(actor("ann")), false);
    await w.done(ann, switchSuggestions, { on: true });
    assert.equal(w.suggests(actor("ann")), true);
    const page = await w.mine(ann);
    assert.deepEqual([page.prefers, page.suggestions, page.told], [SMALL, true, [NORTH]]);
    assert.deepEqual(page.accounts, [own]);
    // The team's accounts are lines to a member, and whole to an administrator.
    const seen = await w.look(ann, ownersAi, { of: TEAM });
    assert.deepEqual([seen.decide, seen.removed, seen.sharesCounts, seen.retests], [["fay"], null, false, true]);
    const { plan, ais } = team;
    const line = { account: team.account, owner: team.owner, name: "Team", plan, ais, on: true };
    assert.deepEqual(seen.accounts, [line]);
    assert.deepEqual((await w.look(w.fay, ownersAi, { of: TEAM })).accounts, [team]);
    const project = await w.project(w.fay, "The Harbor");
    refusedWith(await w.act(ann, ownersAi, { of: { kind: "project", project } }), "not_a_participant");
  },

'''+p.s[j:]
p.r('"an owner\'s AI and a member\'s page hold what the catalog says is allowed, required and kept away"','"an owner\'s AI holds what the catalog says is allowed, required and kept away"')
p.x(r'    const \[page, there\] = \[.*?\["project"\], kept\]\);\n','')
p.r('await w.done(w.fay, shareCounts, { on: true });','shared();')
p.r('''      const ann = await w.member("ann");
      await w.account(w.fay, TEAM);
      await w.account(ann, OWN);
''','''      const ann = await w.member("ann");
      const shared = () => w.note((tx) => w.held.noteCountsShared(tx, { on: true, by: actor("fay") }));
      await w.account(w.fay, TEAM);
      await w.account(ann, OWN);
''')
p.r('import { at, MINUTE,','import { actor, at, MINUTE,').r('  agreeToRecipient,\n','')
p.save()

p=F('lending.cases.ts')
p.r('  aiAttention,\n','').r('  markAttentionSeen,\n','').r('  myAi,\n','')
p.s=re.sub(r'\bask\((?:cyd|bob|ann|cyds|made\.cyd|await w\.signedIn\("cyd"\)), "(\w+)"',r'ask("\1"',p.s)
p.r('''    const chosen = value(await ask("cyd"));
    assert.deepEqual([chosen.account, chosen.payer], [account, { kind: "member", member: "bob" }]);''','''    const { line, loan } = value(await ask("cyd"));
    assert.deepEqual([line.account, line.owner], [account, { kind: "member", member: "bob" }]);
    assert.deepEqual(loan, { limit: calls(2), measurable: true, lender: "bob" });''')
p.r('value(await w.choose(cyd, w.asked("cyd"))).payer.kind','value(await w.pays("cyd")).line.owner.kind')
i=p.s.index('      const { hold } = value(await ask("cyd"));\n      value(w.trouble(hold, { what: "no_credit" }));'); j=p.s.index('      // Any owner of the project may take it off')
p.s=p.s[:i]+'''      assert.equal(value(await ask("cyd")).line.account, projects.account);
      const own = await w.account(cyd, OWN, { name: "Cyd's" });
      await w.done(cyd, rankAccounts, { accounts: [own.account, account] });
      assert.equal(w.paying("cyd", project), "Cyd's Harbor's Bob's key");
      // For the lender it is their own, wherever the project's own stands, and held to no loan's limit.
      assert.equal(w.paying("bob", project), "Harbor's Bob's key");
      const work = { project, part: "ask", use: "ask", unattended: false } as const;
      assert.equal(w.held.forWork(account, { ...work, member: actor("bob") })?.loan, null);
      assert.ok(w.held.forWork(account, { ...work, member: actor("cyd") })?.loan);
'''+p.s[j:]
p.r('assert.equal((await w.look(cyd, myAi, { project })).paying.length, 2);','assert.equal(w.paying("cyd", project), "Cyd\'s Harbor\'s");')
p.r('  // canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes\n','')
p.r('"it stands last on the project\'s list, a change of payer to it is asked, and it keeps its place in each member\'s order"','"it stands last on the project\'s list, and keeps its place in each member\'s order"')
p.r('"closed while a teammate\'s call runs, the step presents nothing more, and the project\'s owners are told it left"','"closed, it presents nothing more for a teammate\'s work, and the project\'s owners are told it left"')
p.r('''      const { hold } = value(await ask("cyd"));
      const mine = value(await ask("bob")).hold;
      const presents = async (session: string, which: typeof hold) =>
        w.seam.credential(await w.admit(session), which, true);
      value(await presents(cyd, hold));''','''      const presents = (session: string, who: string) => w.presents(session, account, who, project);
      value(await presents(cyd, "cyd"));''')
p.r('refusedWith(await presents(cyd, hold), "account_absent");\n      value(await presents(bob, mine));\n      // The call that was out still counts to whoever paid for it.\n      value(w.seam.count(w.made(hold)));','refusedWith(await presents(cyd, "cyd"), "account_absent");\n      value(await presents(bob, "bob"));')
p.r('(await w.look(ann, aiAttention, {}))','(await w.waits(ann))')
p.r('''    const { hold } = value(await ask("cyd"));
    await w.done(made.ann''','''    value(await w.presents(made.cyd, account, "cyd", project));
    await w.done(made.ann''')
p.r('await w.seam.credential(await w.admit(made.cyd), hold, true)','await w.presents(made.cyd, account, "cyd", project)')
p.r('''      const { hold } = value(await ask("cyd"));
      const which = { for''','''      value(await w.presents(cyd, account, "cyd", project));
      const which = { for''')
p.r('refusedWith(await w.seam.credential(await w.admit(by), hold, true), "account_absent");','refusedWith(await w.presents(by, account, "cyd", project), "account_absent");')
p.r('assert.equal(value(await ask("bob")).account, account);','assert.equal(value(await ask("bob")).line.account, account);')
p.r('assert.equal(value(await ask("cyd")).account, account);','assert.equal(value(await ask("cyd")).line.account, account);')
p.r('const [again, cyds] = [await w.signedIn("bob"), await w.signedIn("cyd")];\n','')
p.r('const { accounts } = await w.look(again, myAi, { project });','const { accounts } = await w.mine(await w.signedIn("bob"));')
p.r('''      const opens = async (session: unknown, hold: Parameters<typeof w.seam.credential>[1]) => {
        const { presents } = value(await w.seam.credential(await w.admit(session), hold, true));''','''      const opens = async (session: unknown, who = "cyd") => {
        const { presents } = value(await w.presents(session, account, who, project));''')
p.r('''      const { hold } = value(await ask("cyd"));
      const mine = value(await ask("bob")).hold;
      for''','''      value(await ask("cyd"));
      for''')
p.r('opens(by, hold)','opens(by)').r('opens(bob, mine)','opens(bob, "bob")').r('opens(cyd, hold)','opens(cyd)').r('opens(cyd, value(await ask("cyd")).hold)','opens(cyd)')
p.r('refusedWith(await w.seam.credential(await w.admit(cyd), hold, true), "account_absent");','refusedWith(await w.presents(cyd, account, "cyd", project), "account_absent");')
p.r('''    const { hold } = value(await w.choose(anns, w.asked("ann", { project: yard })));
    value(await w.seam.credential(await w.admit(anns), hold, true));''','''    value(await w.presents(anns, account, "ann", yard));''')
p.r('w.spoil("sealed")','w.spoilSealed()')
p.s=re.sub(r'await w\.look\(bob, myAi, \{ project(: null)? \}\)','await w.mine(bob)',p.s)
i=p.s.index('    const { w, bob, cyd, project, lend, ask } = await lent(state);\n    const { hold } = value(await ask("bob"));\n    const opening = async'); j=p.s.index('  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used\n  "an objection to either')
p.s=p.s[:i]+'''    const { w, bob, cyd, project, account, lend } = await lent(state);
    const opening = async (session = bob, who = "bob") =>
      value(await w.presents(session, account, who, project)).opening;
    const told = (whom: OpeningFor) => sent(w, account, whom, null, false);
    assert.equal((await opening())?.for, "one_member");
    const first = at(w.now());
    told("one_member");
    assert.equal(await opening(), null);
    value(await lend());
    const statement = openingStatement("group_of_members");
    assert.deepEqual(await opening(), { for: "group_of_members", statement });
    assert.equal((await opening(cyd, "cyd"))?.for, "group_of_members");
    told("group_of_members");
    assert.equal(await opening(), null);
    const [held] = (await w.mine(bob)).accounts;
    assert.deepEqual([held?.opening?.for, held?.opening?.sent], ["group_of_members", first]);
  },

'''+p.s[j:]
i=p.s.index('    const { w, bob, project, lend, ask } = await lent(state);\n    const { hold }'); j=p.s.index('  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used\n  "the statement for a group')
p.s=p.s[:i]+'''    const { w, bob, project, account, lend } = await lent(state);
    const say = (whom: OpeningFor, reply: string, objected: boolean) => sent(w, account, whom, reply, objected);
    const told = async () =>
      (await w.waits(bob)).flatMap((one) =>
        one.about === "objection" ? [[one.connecting, one.opening.for, one.opening.reply]] : [],
      );
    const shown = async () => (await w.mine(bob)).accounts[0]?.opening;
    say("one_member", "Not for one.", true);
    value(await lend());
    say("group_of_members", "Fine", false);
    assert.deepEqual(await told(), [[1, "one_member", "Not for one."]]);
    assert.deepEqual([(await shown())?.for, (await shown())?.objected], ["one_member", true]);
    assert.equal(value(await w.presents(bob, account, "bob", project)).opening, null);
    say("group_of_members", "Not for a group.", true);
    assert.deepEqual(await told(), [
      [1, "one_member", "Not for one."],
      [1, "group_of_members", "Not for a group."],
    ]);
    assert.equal((await shown())?.reply, "Not for a group.");
  },

'''+p.s[j:]
p.r('"an objection to either statement is told, each once, and neither hides the other"','"an objection to either statement is told, each by its own connecting and words, and neither hides the other"')
p.r('export const Cases = casesObject({','''let calls_made = 0;
/** Writes that a call carried a statement, what the AI said to it and whether that was an objection. */
function sent(w: World, account: AiAccountId, whom: OpeningFor, reply: string | null, objected: boolean): void {
  calls_made += 1;
  const connecting = w.held.latestConnecting(account) ?? 0;
  const call = { hold: "hold-1", call: `call-${calls_made}`, at: at(w.now()) };
  w.note((tx) => w.held.noteOpening(tx, { account, connecting, for: whom, reply, objected, ...call }));
}

export const Cases = casesObject({''').r('calls_made','callsMade').r('  openingStatement,\n','  type OpeningFor,\n  openingStatement,\n')
p.save()

p=F('own-ai.cases.ts')
p.r('  aiAttention,\n','').r('  markAttentionSeen,\n','')
p.x(r'const start = \(w: World.*?\n  \}\);\n\n','\n')
p.r('"an administrator is asked for its name at the gateway, and a corrected one has each key given for it entered again"','"a name at the gateway that is corrected has each key given for its accounts entered again"')
p.r('''      assert.deepEqual(await w.look(w.fay, aiAttention, {}), [{ about: "gateway_name", ai: own.ai }]);
      assert.deepEqual(await w.look(ann, aiAttention, {}), []);
''','').r('''      await named("custom-ours");
      assert.deepEqual(await w.look(w.fay, aiAttention, {}), []);

''','''      await named("custom-ours");
''')
p.r('''      const test = async (of = account) => w.seam.chooseToTest(await w.admit(w.fay), of);
      const { hold, door } = value(await test());
      assert.deepEqual(door, { gateway: "custom-ours" });
''','''      const presents = (of = account) => w.presents(w.fay, of, "fay");
      value(await presents());
''')
p.r('''      refusedWith(await test(), "not_connected");
      // A step under way was given the door there was.
      refusedWith(await w.seam.credential(await w.admit(w.fay), hold, true), "no_ai_offered");
      value(await test(keyless.account));''','''      refusedWith(await presents(), "not_connected");
      value(await presents(keyless.account));''')
p.r('await w.look(w.fay, aiAttention, {}), [{ about: "reconnect", account, since }]','await w.waits(w.fay), [{ about: "reconnect", account, since }]').r('await w.look(ann, aiAttention, {}), [{ about','await w.waits(ann), [{ about')
p.r('      assert.deepEqual(value(await test()).door, { gateway: "custom-others" });','      value(await presents());')
p.r('    value(await w.seam.chooseToTest(await w.admit(w.fay), account));','    value(await w.presents(w.fay, account, "fay"));')
p.r('"removed, it goes from the gateway once no key of its accounts is left or can still come, and what is left there is told once"','"removed, it goes from the gateway once no key of its accounts is left or can still come"')
i=p.s.index('\n      const two = await saved(w);'); j=p.s.index('    },\n',i); p.s=p.s[:i]+p.s[j:]
p.r('''      const test = async () => w.seam.chooseToTest(await w.admit(w.fay), account);
      const { hold } = value(await test());
      value(w.trouble(hold, { what: "credential_refused" }));
      refusedWith(await test(), "not_connected");
      const told = await w.look(w.fay, aiAttention, {});
      assert.deepEqual(told,''','''      const presents = () => w.presents(w.fay, account, "fay");
      value(await presents());
      w.trouble(account, "credential_refused");
      refusedWith(await presents(), "not_connected");
      assert.deepEqual(await w.waits(w.fay),''').r('      value(await test());\n','      value(await presents());\n')
p.r('refusedWith(await w.choose(ann, w.asked("ann")), "no_account");\n    const [told] = await w.look(ann, aiAttention, {});','refusedWith(await w.pays("ann"), "no_account");\n    const [told] = await w.waits(ann);')
p.r('and each owner is told once','and tells each owner')
p.r('await w.look(w.fay, aiAttention, {}), []','await w.waits(w.fay), []')
p.r('// Accounts on the plan of a team\'s own AI: how it serves them, once its test passed, and their going with it.',"// Accounts on the plan of a team's own AI: how each is connected, what its name at the gateway does to them, and their\n// going with it.")
p.save()

p=F('signing-in.cases.ts')
p.r('  aiAttention,\n','').r('  myAi,\n','')
p.x(r'async function presents\(w: World, session: string, who: string, by: unknown = session\) \{.*?\n\}\n','''async function presents(w: World, session: string, who: string, by: unknown = session) {
  const { line } = value(await w.pays(who));
  return value(await w.presents(by, line.account, who)).presents;
}
''')
p.r('''      const { hold } = value(await w.choose(ann, w.asked("ann")));
      refusedWith(await w.seam.credential(await w.admit(w.fay), hold, true), "hold_absent");
      refusedWith(await w.seam.credential(await w.admit(await w.assistant(w.fay)), hold, true), "hold_absent");
''','''      for (const other of [w.fay, await w.assistant(w.fay)])
        refusedWith(await w.presents(other, account.account, "ann"), "account_absent");
''')
p.r('''      // canon:g9d4dd — A member's own subscription serves only that member
      const { hold } = value(await w.choose(ann, w.asked("ann")));
      for (const other of [w.fay, await w.assistant(w.fay)])
        refusedWith(await w.seam.credential(await w.admit(other), hold, true), "hold_absent");
''','''      // canon:g9d4dd — A member's own subscription serves only that member
      refusedWith(await w.presents(w.fay, account.account, "fay"), "account_absent");
''')
p.s=re.sub(r'await w\.look\((\w+(?:\.\w+)?), myAi, \{ project: null \}\)',r'await w.mine(\1)',p.s)
p.s=re.sub(r'await w\.look\((\w+(?:\.\w+)?), aiAttention, \{\}\)',r'await w.waits(\1)',p.s)
p.r('''      const { hold } = value(await w.choose(w.fay, w.asked("fay")));
      const { signIn } = await begun(w, w.fay);''','''      const { account } = value(await w.pays("fay")).line;
      const { signIn } = await begun(w, w.fay);''')
p.r('await again.seam.credential(await again.admit(w.fay), hold, true)','await again.presents(w.fay, account, "fay")')
p.r('w.spoil("sealed")','w.spoilSealed()')
p.r('await w.seam.credential(await w.admit(w.fay), hold, true)','await w.presents(w.fay, account, "fay")')
p.r('const standing = () => w.choose(w.scheduler, w.asked("ann", { use: "standing" }));','const standing = () => w.pays("ann", { use: "standing", unattended: true });')
p.r('''      const { hold } = value(await standing());
      assert.equal(value(await w.seam.credential(await w.admit(w.scheduler), hold, true)).presents.by, "program");''','''      value(await standing());
      assert.equal((await presents(w, ann, "ann", w.scheduler)).by, "program");''')
p.r('''    const { hold } = value(await w.choose(w.fay, w.asked("fay")));
    value(w.trouble(hold, { what: "credential_refused" }));''','''    value(await w.pays("fay"));
    w.trouble(account.account, "credential_refused");''')
p.s=re.sub(r'await w\.choose\((?:w\.fay|session), w\.asked\("(\w+)"\)\)',r'await w.pays("\1")',p.s)
p.save()
