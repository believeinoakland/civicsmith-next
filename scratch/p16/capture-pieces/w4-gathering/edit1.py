import re
def sub(f, pairs):
    s=open(f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90])
        s=s.replace(a,b)
    open(f,'w').write(s)

sub('src/requests.ts',[
("""/** What a request holds that is not filed yet. */
export type Held =
""","""/** What a request holds that is not filed yet. `isOver` marks what came otherwise than the call at the request now asks
 *  for it: that call goes on from nothing, and it is let go as that call ends, or is held as before where nothing was
 *  asked. */
export type Held = (
"""),
("""  | { readonly held: "ready"; readonly source: Source; readonly file: FileKept; readonly shown: Shown | null };

export type Request""","""  | { readonly held: "ready"; readonly source: Source; readonly file: FileKept; readonly shown: Shown | null }
) & { readonly isOver?: true };

export type Request"""),
("""export type Shown = Pick<Rendered, "servedFrom" | "hostAlone" | "otherOrigins" | "unprotected" | "made"> & {""",
 """export type Shown = Pick<Rendered, "servedFrom" | "hostAlone" | "otherOrigins" | "unprotected" | "made" | "at"> & {"""),
("""  readonly archives: C.StandingOrder["archives"] | null;
  readonly expires: Instant | null;
""","""  readonly archives: C.StandingOrder["archives"] | null;
"""),
("""  ended: number | null;
  looks:""","""  /** When a run's runs out; `null` for any other. */
  expires: Instant | null;
  ended: number | null;
  looks:"""),
("""refusal = ${json(r.refusal)}, ended = ${r.ended},""","""refusal = ${json(r.refusal)}, expires = ${r.expires}, ended = ${r.ended},"""),
("""  if (to !== "waiting" && to !== "needs_login" && !isGivenUp) r.browser = null;
""","""  // What it waited for is told of one that ran out while it did, and of no other that ended.
  if (to !== "waiting" && to !== "needs_login" && to !== "expired") r.browser = null;
"""),
("""export const work = (r: Pick""","""/** What a call at a request goes on from. */
export const heldFor = ({ held }: Request): Held | null => (held?.isOver === true ? null : held);
export const work = (r: Pick"""),
])

sub('src/tables.ts',[
("""of its parts, its rendering, the opening of an archive or the cutting of a file. */
export const BEGUN""","""of its parts, its rendering, the opening of an archive or the cutting of a file. `browser` is what the team's browser
 *  said, where the parts of a page wait for that (`wait`). */
export const BEGUN"""),
("times INTEGER NOT NULL, until TEXT, PRIMARY KEY (document, work))","times INTEGER NOT NULL, until TEXT, browser TEXT, PRIMARY KEY (document, work))"),
(""" come: a page `read` without one stands in a copy put back, and is read again. */""",""" come: a page `read` without one stands in a copy put back, and is read again. One that would name an address that was
 *  cut back isn't kept: `AGAIN` of `pages.ts` stands in its place, and it is made anew by each call that needs it. */"""),
])

# ---- asking
s=open('src/asking.ts').read()
a=s.index("/** Whether an address carries a user name"); b=s.index("/** An address from outside as one")
s=s[:a]+'''/** Whether an address carries a user name or a password within another address in it, however often that is escaped. An
 *  address in one parameter ends where the next begins. */
function carriesLogin(text: string): boolean {
  return text.split(/[?#]/).some((part, at) =>
    (at === 0 ? [part] : part.split("&")).some((piece) => {
      if (/[a-z][a-z0-9+.-]*:\\/\\/[^/\\s]*@/i.test(piece)) return true;
      const plain = piece.replace(/(?:%[0-9a-f]{2})+/gi, (escaped) => {
        try {
          return decodeURIComponent(escaped);
        } catch {
          return " ";
        }
      });
      return plain !== piece && carriesLogin(plain);
    }),
  );
}
'''+s[b:]
open('src/asking.ts','w').write(s)
sub('src/asking.ts',[
("""    const { r, before } = up.value;
    return accept({ r: take(state, tx, r, isShort), before });
""","""    const { r, before } = up.value;
    take(state, tx, r, isShort);
    return accept({ r: { ...r, held: heldFor(r) }, before });
"""),
("""  if (before !== null) return write(tx, before);
""","""  if (before !== null) return write(tx, { ...before, looks: now.looks });
"""),
("""    const before = now === null ? null : { ...now };
    const r = now ?? newRequest(state, tx, asked);
    const judged = judgeOrder(state.given.fetching, ctx, orderOf(r, { signIn, isNamed: false }));
    if (!judged.ok) return judged;
    // What was coming publicly is asked for anew.
    if (r.place === null) drop(state, tx, r);
    goOnWith(r, signIn);
    // Its run waits for it again, and is told again as it ends.
    if (r.document === null) r.ended = null;
""","""    const before = now === null ? null : { ...now };
    const r = now ?? newRequest(state, tx, asked);
    const judged = judgeOrder(state.given.fetching, ctx, orderOf(r, { signIn, isNamed: false }));
    if (!judged.ok) return judged;
    // The system's own call at it is at it no more.
    if (r.state === "working") noteCutOff(state, r);
    // What was coming publicly is asked for anew, and let go once the source was asked.
    if (r.place === null) Object.assign(r, { held: r.held === null ? null : { ...r.held, isOver: true }, visit: null });
    goOnWith(r, signIn);
    // Its run waits for it again, for a day from now, and is told again as it ends.
    if (r.state === "refused") r.expires = asked.expires;
    if (r.document === null) r.ended = null;
"""),
("""/** Whether a request of a run goes on by a login: one that is still to bring its document in, or that waits for one.
 *  What a signed-in call brought, and the system is about to file, needs none. */
const takesLogin = (state: State, r: Request): boolean =>
""","""/** Whether a request of a run goes on by a login: one that is still to bring its document in, or that waits for one.
 *  What a signed-in call brought, and the system is about to file, needs none; nor does what such a call is still at. */
const takesLogin = (r: Request): boolean =>
"""),
("""  (r.state === "working" && r.place === null && r.until !== null && Date.parse(r.until) <= state.now());
""","""  (r.state === "working" && r.document === null && r.place === null);
"""),
("!takesLogin(state, held)","!takesLogin(held)"),
("""    // What was tried last was tried for the member who left.
    lookEnded(state, tx, ctx, r, null);
""","""    // What was tried last was tried for the member who left, by a call that may be at it still.
    if (r.state === "working") noteCutOff(state, r);
    lookEnded(state, tx, ctx, r, null);
"""),
("  come,\n  hold,\n","  come,\n  heldFor,\n  hold,\n"),
('import { end, take, type Worked, workAt }','import { end, noteCutOff, take, type Worked, workAt }'),
])

# ---- nothing / attempt / body
sub('src/nothing.ts',[
("""  /** The leave its page was served with, where one was fetched here. */
  readonly visit?: Visit;
""","""  /** The leave its page was served with, where one was fetched here. */
  readonly visit?: Visit;
  /** Whether the source gave the file whole in this attempt: what was counted before it is none again. */
  readonly isAnswered?: boolean;
"""),
("""export const browserDown = (state: State, fault: string, held: Held | null): Came =>
  fault === "stopped"
    ? { came: "stopped", said: nothing("browser_stopped"), held }
""","""export const browserDown = (state: State, fault: string, held: Held | null, tried: C.NotCaptured["tried"]): Came =>
  fault === "stopped"
    ? { came: "stopped", said: nothing("browser_stopped", { tried, next: BY_HAND }), held }
"""),
("return browserDown(state, refused.fault, held);","return browserDown(state, refused.fault, held, tried);"),
("""      return ends("source_refused", { reason: "login" });""","""      // An address signed in to is asked over https alone.
      return ends("source_refused", { reason: "login", unprotected: false });"""),
("""/** A file over its kind's limit.""","""/** What is left to a member whom neither a wait nor a sign-in would help. */
// canon:sm9h8n — A refused source is explained in plain words, with what was tried and the one next step a member can take
export const BY_HAND = [{ step: "own_browser" }, { step: "upload" }, { step: "records_request" }] as const;
/** Nothing, for a stop of the team's own copy: the member may bring the document in by another way. */
export const stoppedHere = (why: "capture_stopped" | "files_unavailable"): C.NotCaptured =>
  nothing(why, { next: BY_HAND });
/** A file over its kind's limit."""),
])
sub('src/attempt.ts',[
("""/** What is left to a member whom neither a wait nor a sign-in would help. */
const BY_HAND = [{ step: "own_browser" }, { step: "upload" }, { step: "records_request" }] as const;
""",""),
("import { type Attempted, type Came, LARGEST, nothing, refusedBy }","import { type Attempted, BY_HAND, type Came, LARGEST, nothing, refusedBy, stoppedHere }"),
("""  const { through, observed, made } = served;
  const came = await judged(state, call, r, { through, observed, made }, taken.file, served.visit);
  return { came: came.came, visit: served.visit, source: came.source?.asked === "yes" ? came.source : asked };
""","""  const { through, observed, made } = served;
  // What was counted before the source gave the file counts no more; this call is counted as begun.
  const answered = { ...r, failures: 0, stops: Math.min(r.stops, 1) };
  const came = await judged(state, call, answered, { through, observed, made }, taken.file, served.visit);
  const source = came.source?.asked === "yes" ? came.source : asked;
  return { came: came.came, visit: served.visit, source, isAnswered: true };
"""),
("""came: "stopped", said: nothing(markup.code), held: page""","""came: "stopped", said: stoppedHere("files_unavailable"), held: page"""),
("""  if (value.asksPassword && (shell || !isSame(value.servedFrom, r.address)))
    return { came: asksLogin(page.source, value.servedFrom, value.unprotected), source };
""","""  const isAsked = namesAddress(value.servedFrom, ownAddress(r, page.source));
  if (value.asksPassword && (shell ? !isNamedAgain(state, r) : !isAsked)) {
    // An archive's copy counts as the page it is a copy of.
    const original = readPublicAddress(baseOf(page.source));
    const isIt = original.ok && namesAddress(value.servedFrom, original.value);
    return { came: asksLogin(page.source, isIt ? original.value : value.servedFrom, value.unprotected), source };
  }
"""),
("""said: nothing("files_unavailable"), held: page }, source };
  if (file""","""said: stoppedHere("files_unavailable"), held: page }, source };
  if (file"""),
("""// canon:4wqggq — A captured page that is only an application shell is "looked, indeterminate", never present
async function rendered(""","""/** Whether whoever asks for this address was told of it as that of a page asking for a password, and so named it as the
 *  document itself. An act that is carried out again and again names nothing by that. */
const isNamedAgain = (state: State, r: Request): boolean =>
  state
    .rows(
      sql`SELECT json_extract(refusal, '$.target') AS target FROM ${REQUEST} WHERE request <> ${r.request} AND state = 'refused'
        AND (member = ${r.member} OR run = ${r.run}) AND json_extract(refusal, '$.reason') = 'login'`,
    )
    .some(({ target }) => target !== null && isSame(String(target), r.address));

// canon:4wqggq — A captured page that is only an application shell is "looked, indeterminate", never present
async function rendered("""),
("  type FetchBounds,\n  fetchAddress,\n","  type FetchBounds,\n  fetchAddress,\n  namesAddress,\n"),
('import { PAGE } from "./tables.ts";','import { PAGE, REQUEST } from "./tables.ts";'),
("""  { servedFrom, hostAlone, otherOrigins, unprotected, made, ended }: Rendered,""","""  { servedFrom, hostAlone, otherOrigins, unprotected, made, at: shownAt, ended }: Rendered,"""),
("""  return { servedFrom, hostAlone, otherOrigins, unprotected, made, file, kept: { ended, served: page, loads: loaded } };""",
"""  const kept = { ended, served: page, loads: loaded };
  return { servedFrom, hostAlone, otherOrigins, unprotected, made, at: shownAt, file, kept };"""),
])
sub('src/body.ts',[
("import { browserDown, type Came, LARGEST, nothing, overLimit }","import { BY_HAND, browserDown, type Came, LARGEST, nothing, overLimit, stoppedHere }"),
("""  came: { came: "stopped", said: nothing(why), held },""","""  came: { came: "stopped", said: stoppedHere(why), held },"""),
("""/** How long a file is read whose rest can't be asked for by itself: past it the capture is given up as our own stop. */
""","""/** How long a file is read whose rest can't be asked for by itself, or of which this call has kept no part yet: past it
 *  the capture is given up as our own stop. */
"""),
("""  const last = etag === null && !isShort ? state.now() + WHOLE : stop;
""","""  const most = state.now() + WHOLE;
  const from = parts;
  /** Whether this call kept a part that a later one goes on from. */
  const isFurther = (): boolean => etag !== null && parts > from;
"""),
("""    if (state.now() >= last) {
      await body.stop();
      const held = kept();
      if (held === null) await drop();
      if (held === null && !isShort) return stopped("capture_stopped", null);
      return { came: { came: "more", doing: "fetching", held, isFurther: held !== null } };
""","""    if (state.now() >= (isShort || isFurther() ? stop : most)) {
      await body.stop();
      const held = kept();
      if (held === null) await drop();
      if (!isShort && !isFurther()) return stopped("capture_stopped", held);
      return { came: { came: "more", doing: "fetching", held, isFurther: isFurther() } };
"""),
("""came: browserDown(state, next.fault, held) }""","""came: browserDown(state, next.fault, held, []) }"""),
("""        const said = nothing("source_failed", { reason: "unreachable", status: observed.status });
""","""        const tried = [{ route: through.route, outcome: "source_failed", at: observed.at }] as const;
        const { status } = observed;
        const said = nothing("source_failed", { reason: "unreachable", status, tried, next: BY_HAND });
"""),
])
