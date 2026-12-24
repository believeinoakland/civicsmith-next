// The document's own dates in a part, each given to `substrate/time` for every request and finding they are drawn for.
// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
import { matchersOf } from "@civicsmith/found-recognisers";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import { type DatedFactKind, recordDatedFacts } from "@civicsmith/substrate-time";
import { contentRow, factsFound } from "../names.ts";
import { textAt } from "../places.ts";
import { digestOfDate, givenRow, givesOnly, setGiven, type Thing } from "./given.ts";
import { datesOwed, giverOf, kindsHeld, reasonsOf, setDated, setKind } from "./held.ts";
import { isReadAt, type Job, land, leave, notDone, settle, type Went } from "./job.ts";
import { send } from "./sending.ts";

/** The facts that are a document's own dates, by the kind of document, with what each is the date of. A date whose kind no
 *  reader tells is given no kind here, and so is not drawn. */
// canon:gfac3f — A dated fact is one of a closed list of kinds
const DATES: Readonly<Record<string, readonly { readonly at: readonly string[]; readonly kind: DatedFactKind }[]>> = {
  meeting_agenda: [{ at: ["date"], kind: "meeting" }],
  meeting_minutes: [{ at: ["date"], kind: "meeting" }],
  policy: [{ at: ["header", "effective", "date"], kind: "effective" }],
};
/** How a date was read: by the reader of the document's kind, which is no act and nobody's. */
const METHOD = "content_reader";

const DAY = /^\d{4}-\d{2}-\d{2}$/;
function factAt(facts: JsonValue, at: readonly string[]): string | null {
  let value: unknown = facts;
  for (const name of at) value = (value as Readonly<Record<string, unknown>> | null | undefined)?.[name];
  return typeof value === "string" && DAY.test(value) ? value : null;
}
/** The dates that stand in the part. The reader gives a date and not its place: it stands where the part's text first
 *  states that day, and where the text states it nowhere it has no passage to be cited at. */
function datesIn(job: Job): readonly Thing[] {
  const { state, text, part } = job;
  const row = contentRow(state, text);
  const facts = row === null ? null : factsFound(state, text, row.run);
  const wanted = (DATES[row?.content?.type ?? ""] ?? []).flatMap(({ at, kind }) => {
    const value = factAt(facts, at);
    return value === null ? [] : [{ kind, value }];
  });
  if (wanted.length === 0) return [];
  const made = matchersOf(state.given.view());
  if (!made.ok) return [];
  const found = new Map<DatedFactKind, Thing>();
  for (const { unit, text: words } of textAt(state, text, part.place)) {
    if (unit.says === "envelope") continue;
    const days = new Set(made.matchers.dates(words).map(({ date }) => date));
    for (const { kind, value } of wanted) {
      if (found.has(kind) || !days.has(value)) continue;
      const passage = { document: text.document, extent: unit.place as unknown as JsonValue };
      // The letter is computed from receipts that some readers may not see, so none is given.
      const fact = { passage, kind, value, method: METHOD, grade: null };
      found.set(kind, { digest: digestOfDate(unit.place, kind, value), value: fact });
    }
    if (found.size === wanted.length) break;
  }
  return [...found.values()];
}

export async function giveDates(job: Job): Promise<Went> {
  const { state, ctx, text, part } = job;
  const { document } = text;
  const giver = giverOf(part.part);
  if (!isReadAt(job, part.place))
    return land(job, null, (tx) => {
      givesOnly(state, tx, part, "dates", giver, []);
      settle(job, tx, "dates", notDone("no_text"));
    });
  const things = datesIn(job);
  for (;;) {
    const [reason] = datesOwed(state, part);
    if (reason === undefined) break;
    if (state.now() >= job.until) return leave(job);
    const wanted = things.filter(({ digest }) => givenRow(state, document, "dates", digest)?.state !== "refused");
    const sent = await send<string>(job, wanted, {
      kind: "dates",
      giver,
      step: `dates ${reason.n} ${text.reading}`,
      call: async (facts) => {
        const answer = await call(state.given.ops, ctx, recordDatedFacts, {
          document,
          requestedBy: reason.id,
          facts,
        });
        if (!answer.ok) return answer;
        const ids = new Map<string, string>();
        for (const { id, passage, kind, value } of answer.value.written)
          ids.set(digestOfDate(passage.extent, kind, value.value), id);
        return { ok: true, value: ids };
      },
      ofOne: ["date_malformed", "passage_outside", "arguments_malformed"],
      took: (tx, { digest }, id) => setGiven(tx, document, "dates", digest, { state: "given", answered: id }),
      refused: (tx, { digest }, code) => setGiven(tx, document, "dates", digest, { state: "refused", answered: code }),
      // The request is held no longer, or the finding no longer cites the document. The other reasons stand.
      settles: (code) => (code === "document_not_requested" ? (tx) => setDated(tx, reason, "refused") : null),
      spent: (tx, code) => settle(job, tx, "dates", notDone(code)),
    });
    if (sent === "stop") return "stop";
    if (sent === "done" && land(job, null, (tx) => setDated(tx, reason, "given")) === "stop") return "stop";
  }
  return land(job, null, (tx) => {
    givesOnly(state, tx, part, "dates", giver, things);
    const isWaiting = kindsHeld(state, part).some(
      ({ kind, state: now }) => kind === "dates" && now.stands === "waiting",
    );
    // One reason more, asked for meanwhile, is owed by itself.
    if (!isWaiting) return;
    const refused = things
      .map(({ digest }) => givenRow(state, document, "dates", digest))
      .find((one) => one?.state === "refused");
    const isNobodys = reasonsOf(state, part).every(({ dated }) => dated === "refused");
    const why = refused?.answered ?? (isNobodys ? "document_not_requested" : null);
    const done = { stands: "done", found: things.length, resolved: null } as const;
    setKind(tx, part, "dates", why === null ? done : notDone(why), text.reading);
  });
}
