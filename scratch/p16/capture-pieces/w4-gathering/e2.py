def sub(f,pairs):
    s=open(f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,a,s.count(a)); s=s.replace(a,b)
    open(f,'w').write(s)
sub('test/workers/capturing.cases.ts',[
("""    assert.equal(await refused(login), "address_not_public");
""","""    assert.equal(await refused(login), "address_not_public");
    // Its name or password may hold what is no text, or a space.
    for (const pass of ["p%E9ss", "%E9", "p%2520ss", "p%20ss"])
      assert.equal(await refused(login.replace("pa%26ss", pass)), "address_not_public", pass);
"""),
])
sub('test/workers/requests.cases.ts',[
("""    // What a page still lacks is given up with the last request that brought it in.
""","""    // Once the browser is what it waits for, our pacing holds it back no more, whoever has it then.
    const later = await ask(w, held);
    await w.settle();
    const { until } = await now(w, later);
    w.stands.browser = "browser-absent";
    await w.pass(Date.parse(until ?? "") - Date.parse(w.now()));
    assert.deepEqual([(await now(w, later)).browser, (await now(w, later)).refusal], ["browser_down", null]);
    w.active.delete("ann");
    await w.done("bo", takeOverCaptureRequest, { request: later.request });
    w.active.add("ann");
    w.stands.browser = null;
    await w.settle();
    const waited = await w.looked("cy", held);
    assert.deepEqual([waited?.governed, waited?.condition], [false, "capture_unfinished"]);
    // What a page still lacks is given up with the last request that brought it in.
"""),
("""  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a call signed in that is cut off at a page's parts""","""  // canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
  // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
  "a run's file that came whole and can't be filed runs out with its day, and doesn't stand in for a login": async (
    state,
    env,
  ) => {
    const files: { stand: (() => Promise<unknown>) | null } = { stand: null };
    const FILES = new Proxy(env.FILES, {
      get: (target, name) => {
        const own = Reflect.get(target, name);
        if (typeof own !== "function") return own;
        return async (...args: unknown[]) => {
          await files.stand?.();
          return own.apply(target, args);
        };
      },
    });
    const w = await world(state, { ...env, FILES });
    await w.done("ann", captureAddress, asking("https://city.example.org/before"));
    await w.signIn("city.example.org");
    w.pages.set(PLAN, pdf);
    const asked = await w.done("assistant", requestCapture, requesting(PLAN));
    files.stand = () => Promise.reject(new Error("the files are out of reach"));
    await w.settle();
    console.log(JSON.stringify(await now(w, asked, "assistant")));
    for (const p of [HOUR, 22 * HOUR, HOUR]) {
      await w.pass(p);
      console.log(p / HOUR, w.sent.length, JSON.stringify(await now(w, asked, "assistant")));
    }
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a call signed in that is cut off at a page's parts"""),
])
sub('test/workers/removed.cases.ts',[
("""    for (const one of [own, act]) assert.deepEqual([one?.state, one?.address], ["withdrawn", FOUND]);
""","""    for (const one of [own, act]) assert.deepEqual([one?.state, one?.address], ["withdrawn", FOUND]);
    // The shorter address names another page, which the run asks for anew.
    const anew = await w.done("assistant", requestCapture, { address: FOUND, page: "as_served", signIn: null });
    assert.deepEqual([anew.request === own?.request, anew.state], [false, "waiting"]);
"""),
("""  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "a public capture of the same address by another""","""  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  // canon:dm07e0 — A part's address resolves against the address of the page it is in
  "a page led to from elsewhere, or an archive's, keeps the parts of the address it is of": async (state, env) => {
    const w = await world(state, env);
    const long = "https://records.example.org/found/the+mayor/";
    const led = "https://city.example.org/moved";
    const copy = `https://web.archive.org/web/20200101000000/${PAGE}`;
    const both = pageOf(`<img src="near.png"><img src="${LATE}">`);
    w.pages.set(long, both);
    w.pages.set(led, { ...both, status: 302, headers: { location: long } });
    const headers = {
      "memento-datetime": "Wed, 01 Jan 2020 00:00:00 GMT",
      link: `<${PAGE}>; rel="original"`,
    };
    for (const at of [copy, copy.replace("000000/", "000000id_/")]) w.pages.set(at, { ...both, headers });
    w.pages.set(LATE, waits);
    const page = await captured(w, long);
    await w.settle();
    for (const address of [led, copy])
      assert.equal((await w.done("ann", captureAddress, asking(address))).outcome, "already_held");
    await cut(w, "ann", page, FOUND);
    await w.pass(HOUR);
    const { items } = await w.done("ann", partsOf, { document: page.document, after: null, limit: 10 });
    assert.deepEqual(
      items.map(({ address }) => address),
      ["https://records.example.org/found/the+mayor/near.png", LATE, "https://city.example.org/near.png"],
    );
    assert.deepEqual(
      holds(state, long).filter((row) => !row.includes("near.png")),
      [],
    );
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "a public capture of the same address by another"""),
])
