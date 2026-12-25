import re
def sub(path, pairs):
    s=open(path).read()
    for a,b in pairs:
        assert s.count(a)==1,(path,s.count(a),a[:70])
        s=s.replace(a,b)
    open(path,'w').write(s)
P="packages/kernel/provenance/"
sub(P+"contract.ts",[
(""" *  when the archive took the part (`null` for any other). The rest of the fetch, by what directed and signed in as
 *  whom,""",""" *  when the archive took the part, `not_told` where the archive didn't say, which the part's hop to its publisher then
 *  says in place of an instant (`null` for any other arrival). The rest of the fetch, by what directed and signed in as
 *  whom,"""),
("""// canon:1vxe1w — An image addressed by part belongs to an office container's own bytes; a web page's image is its own document
export type ServedWithPage""","""// canon:1vxe1w — An image addressed by part belongs to an office container's own bytes; a web page's image is its own document
// canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
export type ServedWithPage"""),
("  readonly archivedAt: Instant | null;",'  readonly archivedAt: Instant | "not_told" | null;'),
("or a page's part says when an archive took it where no archive served that arrival of the page,","or a page's part says that an archive took it where no archive served that arrival of the page,"),
])
sub(P+"src/chain.ts",[
("  DirectingActKind,\n  Fetch,\n  Hop,","  DirectingActKind,\n  Fetch,\n  FetchedViaArchive,\n  Hop,"),
("  ReceivedSource,\n  StatedGiver,","  ReceivedSource,\n  ServedWithPage,\n  StatedGiver,"),
("/** What a receipt is built of,","""/** A page's part as an archive served it, which is built as any capture through one, but that the archive may not have
 *  said when it took it. */
type PartViaArchive = Omit<FetchedViaArchive, "archivedAt"> & {
  readonly archivedAt: NonNullable<ServedWithPage["archivedAt"]>;
};

/** What a receipt is built of,"""),
("""  capture: Sha256Hex,
  observed: Observation,
  at: Instant,
  caller""","""  capture: Sha256Hex,
  observed: Observation | PartViaArchive,
  at: Instant,
  caller"""),
("""      const { address } = observed.locator;
      return {
        fetched: true,
        fetch: fetchHeld(observed.fetch),
        source: null,
        hops: [
          hop(
            observed.archive,""","""      const { address } = observed.locator;
      const { archive, archivedAt } = observed;
      const [taken, claim] =
        archivedAt === "not_told" ? [null, { archive, archived_at: archivedAt }] : [archivedAt, { archive }];
      return {
        fetched: true,
        fetch: fetchHeld(observed.fetch),
        source: null,
        hops: [
          hop(
            archive,"""),
("""          hop(
            hostOf(address),
            capture,
            observed.locator,
            observed.archivedAt,
            evidence("archive_claim", { archive: observed.archive }),
            "stated",
          ),
        ],
        authority: undetermined([observed.archive], system, at),""","""          hop(hostOf(address), capture, observed.locator, taken, evidence("archive_claim", claim), "stated"),
        ],
        authority: undetermined([archive], system, at),"""),
("      const served: Observation =\n","      const served: Observation | PartViaArchive =\n"),
])
sub(P+"test/workers/made.cases.ts",[
("reaches the publisher by a second hop, and must say when the archive took it\":","reaches the publisher by a second hop, which says when the archive took it or that it isn't known\":"),
("""      refusedWith(file(w, "logo", { ...part, archivedAt: null }), "observation_malformed");
""","""      const untold = value(file(w, "logo", { ...part, archivedAt: "not_told" })).hops;
      assert.deepEqual(
        untold.map(({ who, asserts, evidence, binding }) => [who, asserts.at, JSON.parse(evidence), binding]),
        [
          ["web.archive.org", SERVED, { kind: "served_with_page", page: digest("page") }, "bound"],
          [
            "clerk.example.gov",
            null,
            { kind: "archive_claim", archive: "web.archive.org", archived_at: "not_told" },
            "stated",
          ],
        ],
      );
      refusedWith(file(w, "seal", { ...part, archivedAt: null }), "observation_malformed");
"""),
])
B="packages/fleet/browser/"
sub(B+"contract.ts",[
("""/** One thing a page loaded: its address; the kind the browser gave it; what became of it; its status; and its bytes
 *  where the browser gave them within the bounds. `blocked` is one that was not let out. In a place the address is
""","""/** One thing a page loaded: its address; the kind the browser gave it; what became of it; its status; and its bytes
 *  where the browser gave them within the bounds. `blocked` is one that was not let out. `mementoDatetime` is the value
 *  of the `memento-datetime` header, by which an archive says when it took what it answers with, as the answer that the
 *  load ended in held it: `null` where it held none or nothing answered, and in a place where it holds an address. A
 *  redirect that a load follows is told of as a load of its own, with its own status and header. In a place the address is
"""),
("""  readonly status: number | null;
  readonly bytes: Uint8Array | null;
};""","""  readonly status: number | null;
  readonly mementoDatetime: string | null;
  readonly bytes: Uint8Array | null;
};"""),
])
sub(B+"src/client.ts",[
("  const { address, addressSha256, kind, outcome, status } = load;\n  if (!orNull(isText)(addressSha256) || !orNull(isNumber)(status)) return null;\n  return { address, addressSha256, kind, outcome, status, bytes",
"  const { address, addressSha256, kind, outcome, status, mementoDatetime } = load;\n  if (!orNull(isText)(addressSha256) || !orNull(isNumber)(status) || !orNull(isText)(mementoDatetime)) return null;\n  return { address, addressSha256, kind, outcome, status, mementoDatetime, bytes"),
])
sub(B+"container/page.mts",[
("  status: number | null;\n  /** Whether it was","  status: number | null;\n  /** When an archive took what it was answered with, as the answer's own header says. */\n  mementoDatetime: string | null;\n  /** Whether it was"),
("""      const status = Number(fieldsOf(params.redirectResponse).status) || before.status;
      const hop: Loading = { ...before, outcome: "completed", status, redirected: true };""",
"""      const response = fieldsOf(params.redirectResponse);
      const status = Number(response.status) || before.status;
      const mementoDatetime = mementoIn(response);
      const hop: Loading = { ...before, outcome: "completed", status, mementoDatetime, redirected: true };"""),
("""        this.#tellAnswered(before.address, status, fieldsOf(params.redirectResponse));""","""        this.#tellAnswered(before.address, status, response);"""),
("      status: null,\n      redirected","      status: null,\n      mementoDatetime: null,\n      redirected"),
("""    const headers = headerList(fieldsOf(response.headers));
    this.rules.answered(hostOf(address), status, headers.find(({ name }) => name === "retry-after")?.value ?? null);""",
"""    this.rules.answered(hostOf(address), status, headerIn(response, "retry-after"));"""),
("    load.status = status;\n","    load.status = status;\n    load.mementoDatetime = mementoIn(response);\n"),
("""/** What an answer's headers may have the engine do""","""/** The value of a header of an answer the engine reports, by its name in lower case. */
const headerIn = (response: Fields, name: string): string | null =>
  headerList(fieldsOf(response.headers)).find((header) => header.name === name)?.value ?? null;
const mementoIn = (response: Fields): string | null => headerIn(response, "memento-datetime");

/** What an answer's headers may have the engine do"""),
])
sub(B+"container/visit.mts",[
("  #hand({ address, kind, outcome, status }: Loading,","  #hand({ address, kind, outcome, status, mementoDatetime }: Loading,"),
("{ address, addressSha256: null, kind, outcome, status }","{ address, addressSha256: null, kind, outcome, status, mementoDatetime }"),
("""              outcome,
              status,
            };""","""              outcome,
              status,
              mementoDatetime: mementoDatetime === null || holdsAddress(mementoDatetime) ? null : mementoDatetime,
            };"""),
("(HOLDS_ADDRESS.test(name) || value.includes(\"://\"))","(HOLDS_ADDRESS.test(name) || holdsAddress(value))"),
("\n/** What is told of the document's answer.","const holdsAddress = (value: string): boolean => value.includes(\"://\");\n\n/** What is told of the document's answer."),
])
F="packages/intake/fetch/"
sub(F+"contract.ts",[
(""" *  whose loads is a copy of its own, taken days or years from the page. It is what the archive itself named in leading
 *  this very load to its copy. It is `null` where that isn't known, the archive having led the load nowhere, or while
 *  others were being loaded, whose it could have been: when that copy was taken is then to be stated as unknown, and the
 *  page's own instant never stands in for it. It is `null` too for a load answered with any status but one of success,
 *  since a copy of a refusal can't be told from the archive's own; for one that nothing answered; and for every load of
 *  a page its publisher served. */""",""" *  whose loads is a copy of its own, taken days or years from the page. It is what the archive itself said beside that
 *  copy, one of a source's refusal among them. It is `null` where the archive answered and said no such thing, as with a
 *  refusal of its own: when a copy so served was taken is then to be stated as unknown, and the page's own instant never
 *  stands in for it. It is `null` too for a load that nothing answered, and for every load of a page its publisher
 *  served. */"""),
])
s=open(F+"src/overseer.ts").read()
def cut(a,b=""):
    global s
    assert s.count(a)==1,a[:60]; s=s.replace(a,b)
cut("""/** One part of an archived page asked for and not handed over yet: when the archive took the copy it last led it to, and
 *  whether all it was led to is known to be its own. */
type Loading = { readonly address: string; at: Instant | null; sure: boolean };

""")
cut("  readonly #loading: Loading[] = [];\n")
i=s.index("  /** Told of a part of an archived page as it is handed over"); j=s.index("  /** The refusal that stands behind a request")
s=s[:i]+s[j:]
cut("""    if (this.#rules.archive !== null) {
      this.#loads(address, by);
      return this.#fromArchive(address, false);
    }
""","    if (this.#rules.archive !== null) return this.#fromArchive(address, false);\n")
cut("copyAt, rawCopy, stampInstant }","copyAt, rawCopy }")
open(F+"src/overseer.ts","w").write(s)
sub(F+"src/render.ts",[
("async ({ address, addressSha256, kind, outcome, status, bytes }: Load)","async (load: Load)"),
("""    if (outcome === "completed") {
      this.un""","""    const { address, addressSha256, kind, outcome, status, bytes } = load;
    if (outcome === "completed") {
      this.un"""),
("""    const archivedAt = this.#archived ? this.#overseer.handedOver(address) : null;
    // Led to a copy, the archive may still answer with a refusal of its own, which a copy of a refusal can't be told from.
    const isServed = status !== null && status >= 200 && status < 300;
""",""),
("      archivedAt: isServed ? archivedAt : null,\n","      archivedAt: this.#archived ? httpDate(load.mementoDatetime ?? \"\") : null,\n"),
("  readonly take = async (load","  // canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so\n  readonly take = async (load"),
])
sub(F+"CLAUDE.md",[("rules on each request a visit makes before it leaves, and knows from where the archive leads a part of its page when it took that part;","rules on each request a visit makes before it leaves;")])
sub(F+"test/workers/browser.ts",[("          status: page?.status ?? null,\n","          status: page?.status ?? null,\n          mementoDatetime: page === null ? null : (headerIn(page.headers, \"memento-datetime\") ?? null),\n")])
