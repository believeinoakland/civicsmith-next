import re
def sub(f,pairs):
    s=open(f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,a,s.count(a)); s=s.replace(a,b)
    open(f,'w').write(s)
sub('src/working.ts',[
("isSigned(r, r.held) && SIGNED_OUT","isSigned(r, heldFor(r)) && SIGNED_OUT"),
("""/** The first instant at which a run's request runs out, and those that have. One whose file came whole was answered, and
 *  is filed first. */""","""/** The first instant at which a run's request runs out, and those that have. One whose file came whole is filed first, by
 *  the call that is at it or by the turn that it has by then; what waits for longer runs out. */"""),
("""AND state IN ('waiting', 'working', 'needs_login', 'captured') AND NOT (state = 'waiting' AND (coalesce(json_extract(file, '$.held'), '') = 'ready' OR coalesce(json_extract(file, '$.all'), 0) = 1))
""","""AND state IN ('waiting', 'working', 'needs_login', 'captured')
        AND NOT ((state = 'working' OR (state = 'waiting' AND until <= expires)) AND json_extract(file, '$.isOver') IS NULL
          AND (coalesce(json_extract(file, '$.held'), '') = 'ready' OR coalesce(json_extract(file, '$.all'), 0) = 1))
"""),
])
sub('src/address.ts',[
("""    const plain = text.replace(/(?:%[0-9a-f]{2})+/gi, (escaped) => {
      try {
        return decodeURIComponent(escaped);
      } catch {
        return " ";
      }
    });
""","""    // What is no UTF-8 is read as signs that end nothing, and what is escaped beside it as what it is.
    const plain = text.replace(/(?:%[0-9a-f]{2})+/gi, (escaped) =>
      new TextDecoder().decode(Uint8Array.from(escaped.slice(1).split("%"), (byte) => Number.parseInt(byte, 16))),
    );
"""),
])
sub('src/requests.ts',[
("""// canon:c486z7 — A capture attempt made outside any project is shown to the whole team, with who made it
export function noteAsked(state: State, r: Request, source: SourceAsked): void {
""","""// canon:c486z7 — A capture attempt made outside any project is shown to the whole team, with who made it
export function noteAsked(state: State, r: Request, source: SourceAsked): void {
  // A host's hold was the finding of the attempt before, and says nothing of this one.
  if (typeof r.refusal === "object" && r.refusal?.why === "host_held") r.refusal = null;
"""),
])
sub('src/looked.ts',[
("""  const isHeldBack =
    !r.mayHaveAsked && r.browser === null && typeof refusal === "object" && refusal?.why === "host_held";
""","""  const isHeldBack = !r.mayHaveAsked && typeof refusal === "object" && refusal?.why === "host_held";
"""),
("AND document IS NOT NULL ORDER BY n DESC LIMIT 1`","AND address_cut = 0 AND document IS NOT NULL ORDER BY n DESC LIMIT 1`"),
])
sub('src/asking.ts',[
("""  const [held] = requestsOf(state.rows(sql`SELECT * FROM ${REQUEST} WHERE run = ${run} ORDER BY n DESC`)).filter((r) =>
    isSame(r.address, address.value),
  );
""","""  // One whose address was cut back was of another page than the shorter address names.
  const [held] = requestsOf(
    state.rows(sql`SELECT * FROM ${REQUEST} WHERE run = ${run} AND address_cut = 0 ORDER BY n DESC`),
  ).filter((r) => isSame(r.address, address.value));
"""),
])
sub('src/body.ts',[
("browserDown(state, next.fault, held, [])","browserDown(state, next.fault, held, triedBy(source, next.code))"),
])
sub('src/state.ts',[
("""one whose file came   | a day anew, as its run takes it up     |
//   |                         | whole is filed first                                 | from `refused`                         |
""","""one whose file came   | a day anew, as its run takes it up     |
//   |                         | whole is filed first, by the call at it or the turn  | from `refused`                         |
//   |                         | it has by then                                       |                                        |
"""),
])
sub('contract.ts',[
(""" *  the source's name, which its look says too; each route tried that brought nothing usable, and so none beside
 *  `format_not_taken`, whose file was served; and what could be done next, the lightest first.
""",""" *  the source's name, which its look says too; each route tried that brought nothing usable, and so none that served
 *  what came, beside `format_not_taken`, or `application_shell` of a page that shows no more, or where the team's own
 *  copy stopped at the file; and what could be done next, the lightest first.
"""),
("""  /** A run's request was not answered in a day. */
""","""  /** A run's request was not answered in a day. One whose file came whole is filed first, by the call that is at it as
   *  the day ends, or by a turn that it has by then. */
"""),
])
sub('src/forgetting.ts',[
("""  const found = requestsOf(
    runIn(tx, sql`SELECT * FROM ${REQUEST} WHERE instr(lower(address), ${host}) > 0 ORDER BY n`),
  );
""","""  const found = requestsOf(
    runIn(
      tx,
      sql`SELECT * FROM ${REQUEST} WHERE instr(lower(address), ${host}) > 0 OR instr(lower(coalesce(served, '')), ${host}) > 0
        OR instr(lower(coalesce(refusal, '')), ${host}) > 0 ORDER BY n`,
    ),
  );
"""),
("""  for (const { address: at, request, ...one } of found) {
    if (!isIt(at) || !isTheirs({ ...one, address: at, request }) || whole.has(one.document ?? "")) continue;
""","""  for (const one of found) {
    const { address: at, request } = one;
    if (!isTheirs(one) || whole.has(one.document ?? "")) continue;
    if (!isIt(at)) {
      cutLed(tx, one, isIt, kept);
      continue;
    }
"""),
("baseElsewhere(tx, document) ?? kept","baseElsewhere(state, tx, document, isIt) ?? kept"),
])
s=open('src/forgetting.ts').read()
a=s.index("/** The address that a page's own are relative to where"); b=s.index("/** Cuts back the address of each part")
s=s[:a]+"""/** Cuts back in a request of another address where a redirect led it, when that is the very address cut. */
function cutLed(tx: Transaction, r: Request, isIt: (text: unknown) => boolean, kept: string): void {
  const { served, refusal } = r;
  const isServed = isIt(served?.from);
  const isRefused = refusal !== null && typeof refusal !== "string" && isIt(refusal.target);
  if (served !== null && isServed) r.served = { ...served, from: kept };
  if (isRefused) r.refusal = { ...refusal, target: null };
  if (isServed || isRefused) write(tx, r);
}

/** The address that a page's own are relative to where another request still brings in what is to come of it: the one it
 *  has by the first of them that wasn't led to the address cut, an archive's copy by the address it is of. */
function baseElsewhere(
  state: State,
  tx: Transaction,
  document: string,
  isIt: (text: unknown) => boolean,
): string | null {
  const copies = addressServings(state.given.captureHold, { document: document as Id<string> }).filter(
    ({ by, cut }) => by === "archive" && !cut,
  );
  const bases = requestsOf(
    runIn(
      tx,
      sql`SELECT * FROM ${REQUEST} WHERE document = ${document} AND address_cut = 0 AND state NOT IN ('refused', 'expired', 'withdrawn') ORDER BY n`,
    ),
  ).map(({ address, served }) => {
    if (served === null) return address;
    return served.route === "archive" ? copies.find(({ at }) => at === served.at)?.address : served.from;
  });
  return bases.find((base) => base !== undefined && !isIt(base)) ?? null;
}

"""+s[b:]
s=s.replace("type Request, requestOf, requestsOf } from","type Request, requestOf, requestsOf, write } from")
open('src/forgetting.ts','w').write(s)
