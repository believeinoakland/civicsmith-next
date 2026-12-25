p="packages/intake/fetch/test/workers/render.cases.ts"
s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,a[:80]; s=s.replace(a,b)
r('has the instant of its own copy, or none": async','has the instant the archive says of its own copy, or none": async')
i=s.index('    const rows = "https://data.example.org/rows";\n    w.net.on(`${WEB}/20200102030405id_/${rows}`'); j=s.index('    const visit = await visited(w, order);\n    const { answer, loads } = await render(w, visit, order);\n    assert.deepEqual(\n      loads.map(({ address, status, archivedAt })')
s=s[:i]+'''    const parts = ["rows", "denied", "untold", "refused", "gone"].map((name) => ({
      url: `https://data.example.org/${name}`,
    }));
    const [rows = "", denied = "", untold = "", refused = "", gone = ""] = parts.map(({ url }) => url);
    const nearest = `${WEB}/20200301000000id_/${rows}`;
    w.net.on(`${WEB}/20200102030405id_/${rows}`, { status: 302, headers: { location: nearest } });
    w.net.on(nearest, copy("Sun, 01 Mar 2020 00:00:00 GMT"));
    w.net.on(`${WEB}/20200102030405id_/${denied}`, { ...copy("Thu, 02 Apr 2020 00:00:00 GMT"), status: 403 });
    w.net.on(`${WEB}/20200102030405id_/${untold}`, { body: "x" });
    w.net.on(`${WEB}/20200102030405id_/${refused}`, { status: 404 });
    w.net.on(`${WEB}/20200102030405id_/${gone}`, "unreachable");
    // Loaded side by side, as an ordinary page loads them.
    w.team.shown.set(original, { parts, together: true, movesTo: next });
'''+s[j:]
r('''        [rows, 200, "2020-03-01T00:00:00Z"],
        [plain, 200, null],
        [gone, null, null],
        [refused, 404, null],
''','''        [rows, 200, "2020-03-01T00:00:00Z"],
        [denied, 403, "2020-04-02T00:00:00Z"],
        [untold, 200, null],
        [refused, 404, null],
        [gone, null, null],
''')
i=s.index('\n    // Loaded side by side, a redirect could be of either.'); j=s.index('  },\n\n  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in\n  "what takes the loads may fail')
s=s[:i]+s[j:]
open(p,'w').write(s)
p="packages/fleet/browser/test/visit.test.ts"
s=open(p).read()
r('''test("a load past the bounds is told of without its bytes"''','''// canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
test("each load is told with when an archive says it took it, however many are loaded side by side", async () => {
  const [first, second] = ["Sun, 01 Mar 2020 00:00:00 GMT", "Thu, 02 Apr 2020 00:00:00 GMT"];
  const copy = (taken: string) => ({ "content-type": "text/css", "memento-datetime": taken });
  net.sites.set(HOST_A, (_, response) =>
    page(
      response,
      `${["led", "own", "untold"].map((name) => `<link rel="stylesheet" href="${B}/${name}">`).join("")}<p>x</p>`,
    ),
  );
  net.sites.set(HOST_B, (_, response, { path }) => {
    if (path === "/led") response.writeHead(302, { location: "/nearest" }).end();
    else if (path === "/nearest") setTimeout(() => response.writeHead(200, copy(first)).end("p{}"), 50);
    else response.writeHead(200, path === "/own" ? copy(second) : { "content-type": "text/css" }).end("p{}");
  });
  const told: (readonly [string, number | null, string | null])[] = [];
  const take = async ({ address, status, mementoDatetime }: Load) => {
    if (address.startsWith(B)) told.push([address.slice(B.length), status, mementoDatetime]);
  };
  await visited(browser, pageAt(`${A}/`, { take }));
  assert.deepEqual(told.sort(), [
    ["/led", 302, null],
    ["/nearest", 200, first],
    ["/own", 200, second],
    ["/untold", 200, null],
  ]);
});

test("a load past the bounds is told of without its bytes"''')
open(p,'w').write(s)
