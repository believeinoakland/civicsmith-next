import re
def sub(p,*prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:80])
        s=s.replace(a,b)
    open(p,'w').write(s)

s=open('src/history.ts').read()
i=s.index("  /** Whether what the source gave at an instant was taken back since"); j=s.index("  /** The audiences a consent to show a detail stands for. */")
s=s[:i]+'''  /** What the source took back, or consented to since, that says whether something they gave may be shown to an audience:
   *  a withdrawal of everything, of a name or of the pseudonym; and a consent, standing still, that either be shown. */
  // canon:f5684r — A consent covers one entry for one audience
  said(state: SourcesState, audience: Audience): readonly Said[] {
    return this.rows.flatMap((row) => {
      const of = json<ConsentEntry["of"]>(row.given_of);
      const gives = String(row.gives) as Said["gives"];
      const one = { by: this, row, gives };
      if (of === "everything") return [{ ...one, what: "everything" as const }];
      if (!("detail" in of)) return [];
      const { detail } = of;
      if (gives === "consent" && (!opened(row, { detail, audience }) || this.#isOver(row, of))) return [];
      // A withdrawal reaches any wider audience, and a consent any narrower one.
      if (of.audience !== audience && of.audience !== (gives === "consent" ? "public" : "team")) return [];
      if (detail === "pseudonym") return [{ ...one, what: "pseudonym" as const }];
      // One taken back whose entry is in a part still closed may have been a name.
      const kind = entryRow(state, detail.entry)?.kind ?? (gives === "withdrawal" ? "name" : null);
      return kind === "name" ? [{ ...one, what: "name" as const }] : [];
    });
  }

  /** What a consent opens now: the audiences it shows its detail to, or `"confirm"` for one to confirm a claim. */
  opens(row: Row): readonly string[] {
    const of = json<ConsentEntry["of"]>(row.given_of);
    if (row.gives !== "consent" || of === "everything" || this.#isOver(row, of)) return [];
    if ("confirm" in of) return opened(row, of) ? ["confirm"] : [];
    return AUDIENCES.filter((audience) => {
      const to = { detail: of.detail, audience };
      return covers(of, to) && opened(row, to);
    });
  }

'''+s[j:]
s=s.replace('''  #isAfter(consent: Row, withdrawal: Row): boolean {
    const holds = this.#doubts.get(String(consent.consent))?.get(String(withdrawal.consent));
    return holds === "consent" || Number(consent.given_ms) > Number(withdrawal.given_ms);
  }''','''  isAfter(consent: Row, withdrawal: Row): boolean {
    return this.isSaidToHold(consent, withdrawal) || Number(consent.given_ms) > Number(withdrawal.given_ms);
  }

  /** Whether a member said of a consent that was in doubt that it holds against a withdrawal. */
  isSaidToHold(consent: Row, withdrawal: Row): boolean {
    return this.#doubts.get(String(consent.consent))?.get(String(withdrawal.consent)) === "consent";
  }''')
s=s.replace("this.#isAfter(","this.isAfter(")
s=s.replace('''    return (["team", "public"] as const).filter(''','''    return AUDIENCES.filter(''')
s=s.replace('''/** Whether a consent opened a thing where it came from, one recorded here opening all it covers. */
const opened = (row: Row, to: ConsentTo): boolean =>''','''/** Whether a consent, or a public citation, opened a thing where it came from, one recorded here opening all it covers. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
export const opened = (row: Row, to: ConsentTo): boolean =>''')
s=s.replace('''// ---- consents ----

/** A source's''','''// ---- consents ----

const AUDIENCES: readonly Audience[] = ["team", "public"];

/** One thing a source took back or consented to, among all `by` holds of them. */
export type Said = {
  readonly by: Consents;
  readonly row: Row;
  readonly gives: ConsentEntry["gives"];
  readonly what: "everything" | "name" | "pseudonym";
};

/** A source's''')
s=s.replace("SourceRung, Withdrawn }","SourceRung }").replace("import { senderHeld, View }","import { entryRow, senderHeld, View }")
s=s.replace("ORDER BY position LIMIT 1`","ORDER BY at, position LIMIT 1`")
open('src/history.ts','w').write(s)

s=open('src/arrivals.ts').read()
i=s.index("/** What a recorded withdrawal makes"); j=s.index("// canon:f5684r",i)
s=s[:i]+'''/** Every source who counts as the giver of an arrival, in groups that are one sender under several ids: the one stated,
 *  and one that an opened part of a team's copy says gave it. */
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
function giversOf(state: SourcesState, { gave, beside }: Behind): readonly (readonly string[])[] {
  const known = new Set<string>();
  return [...(typeof gave === "object" ? [gave.by] : []), ...beside].flatMap((giver) => {
    if (known.has(giver)) return [];
    const group = [giver, ...(senderHeld(state, giver)?.same ?? [])];
    for (const one of group) known.add(one);
    return [group];
  });
}

/** What a recorded withdrawal makes of an arrival; and of one that stands, the first day it was made on, or the last
 *  where the arrival was given after that. */
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
function recordedOf(state: SourcesState, behind: Behind, given: Instant | null, audience: Audience): WithdrawnTold {
  const groups = giversOf(state, behind);
  if (groups.length === 0) return without(behind.gave === "unstated" ? "unstated" : "none");
  const since = givenSince(behind, given);
  const said = groups.flatMap((group, at) =>
    group.flatMap((source) => new Consents(state, source).said(state, audience).map((one) => ({ ...one, group: at }))),
  );
  const taken = said.filter(({ gives, row }) => gives === "withdrawal" && Number(row.given_ms) >= since);
  if (taken.length === 0) return without("none");
  // A consent of somebody else ends nothing but what a member said it holds against.
  const standing = taken.filter(
    (one) =>
      !said.some(
        ({ by, row, gives, what, group }) =>
          gives === "consent" &&
          (group === one.group ? by.isAfter(row, one.row) : by.isSaidToHold(row, one.row)) &&
          (what === "name" || what === one.what),
      ),
  );
  if (standing.length === 0) return without("ended");
  const [first] = standing
    .map(({ row }) => String(msOf(String(row.first)) >= since ? row.first : row.given) as Instant)
    .sort((a, b) => msOf(a) - msOf(b)) as [Instant];
  return { withdrawn: "stands", day: state.given.localDay(first) };
}

const without = (withdrawn: Exclude<Withdrawn, "stands">): WithdrawnTold => ({ withdrawn, day: null });

'''+s[j:]
s=s.replace("): Outcome<Withdrawn, DocumentUnknown | ArrivalUnknown> {","): Outcome<WithdrawnTold, DocumentUnknown | ArrivalUnknown> {")
s=s.replace('return accept("unstated");','return accept(without("unstated"));')
s=s.replace('''  return accept(recorded !== "stands" && isHeld(state, waitingSince(state), behind) ? "waits" : recorded);''','''  const isWaiting = recorded.withdrawn !== "stands" && isHeld(state, waitingSince(state), behind);
  return accept(isWaiting ? without("waits") : recorded);''')
s=s.replace('import { sql } from "@civicsmith/kernel-store";\n','').replace('import { ENTRY } from "./tables.ts";\n','')
s=s.replace("Sources, Withdrawn }","Sources, Withdrawn, WithdrawnTold }").replace("import { ownSession, seesHeld, View }","import { ownSession, seesHeld, senderHeld, View }")
s=s.replace("// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone\nexport function withdrawnOf","// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text\n// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone\nexport function withdrawnOf")
open('src/arrivals.ts','w').write(s)

sub('src/attribution.ts',
('''    const where = jsonOrNull<PublicAt>(detail?.public_at);
    if (where === null ||''','''    const where = jsonOrNull<PublicAt>(detail?.public_at);
    if (detail === null || !opened(detail, { detail: { entry }, audience })) continue;
    if (where === null ||'''),
("import { detailRow, History, waitingWithdrawals }","import { detailRow, History, opened, waitingWithdrawals }"),
('''/** The sources a document stands on, none where an arrival of it came from no person. */
function sourcesBehind(state: SourcesState, document: string): readonly string[] {
  const { arrivals } = originOf(state, document);
  if (arrivals.some(({ gave }) => gave === "no_one")) return [];
  return arrivals.flatMap(({ gave }) => (typeof gave === "object" ? [gave.by] : []));
}''','''/** The sources a document stands on, those who gave its bytes untold among them; none where it stands on an arrival
 *  that no person gave. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
function sourcesBehind(state: SourcesState, document: string): readonly string[] {
  if (originOf(state, document).arrivals.some(({ gave }) => gave === "no_one")) return [];
  const { arrivals } = originOf(state, document, { untold: true });
  return arrivals.flatMap(({ gave, beside }) => [...(typeof gave === "object" ? [gave.by] : []), ...beside]);
}'''),
('''/** Everyone whom standing entries say is one person with a source, through any number of others. A hostile party's claim
 *  that two are one is not the team's. */
''','''/** Everyone whom standing entries say is one person with a source, or who presented the same secret, through any number
 *  of others. A hostile party's claim that two are one is not the team's. */
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
'''),
('''    found.add(one);
    const links''','''    found.add(one);
    for (const same of senderHeld(state, one)?.same ?? []) look(same);
    const links'''),
('''    const { arrivals } = originOf(state, document);
    const held = arrivals.map((arrival) => ({ arrival, held: isHeld(state, waiting, arrival) }));
    const isPublic = held.some((one) => one.arrival.gave === "no_one" && !one.held);
    return !isPublic && held.some((one) => one.held);''','''    const held = (arrival: Behind): boolean => isHeld(state, waiting, arrival);
    // Whoever sent the bytes untold holds the document too, and one that came so from no person frees it of nobody.
    const { arrivals } = originOf(state, document);
    if (arrivals.some((arrival) => arrival.gave === "no_one" && !held(arrival))) return false;
    return originOf(state, document, { untold: true }).arrivals.some(held);'''),
)
