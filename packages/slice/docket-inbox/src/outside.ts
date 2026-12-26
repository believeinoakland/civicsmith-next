// What somebody outside is told and sends, and who has standing on a case's docket.
import { boundOfKind, CONTACT_MAX, type Counted, type Handed, receiveItem } from "@civicsmith/intake-inbox";
import type { CallContext } from "@civicsmith/kernel-ops";
import { DOCKET_TEXT_MAX, type DocketPageOf, subjectsNamed } from "@civicsmith/slice-docket";
import {
  docketOf,
  endOfGrant,
  type PublishedEntry,
  type PublishedPosition,
  readDocketPosition,
} from "@civicsmith/slice-public-docket";
import type * as C from "../contract.ts";
import { type ArgsOf, type Result, SUBMISSION_BYTES_MAX } from "./declare.ts";
import { aboutOf, KIND_OF } from "./sent.ts";
import { caseOf, limitOf, type State } from "./state.ts";
import { accept, must, refuse, textRefused, utf8, wrongField } from "./values.ts";

// ---- what they are told ----

/** Every word of what is told, each named once, so that one left out doesn't compile. */
const told = <W extends string>(all: Readonly<Record<W, true>>): readonly W[] => Object.freeze(Object.keys(all) as W[]);
// canon:qvby4n — Whoever sends a response is told first that it will be listed, and that taking it back is told of too
const RESPONSE: Readonly<Record<C.ResponseTold, true>> = {
  subject_is_listed: true,
  withdrawal_is_told: true,
  stays_listed: true,
  tell_us_to_take_back: true,
};
const RESPONSE_TOLD = told(RESPONSE);
const SENDER_TOLD = told<C.SenderTold>({
  ...RESPONSE,
  listed_whole: true,
  team_decides: true,
  only_you_redact: true,
  private_person: true,
  home_details: true,
  sold_standard: true,
  photo_details: true,
  contact_stays: true,
  not_evidence: true,
});

// ---- standing ----

export async function subjectsRun(
  state: State,
  _ctx: CallContext,
  args: ArgsOf<typeof C.subjectsOf>,
): Promise<Result<typeof C.subjectsOf>> {
  const published = caseOf(state, args.case);
  if (published === null) return refuse("case_unknown");
  const subjects = subjectsNamed(state.given.docket, { case: published.case, edition: args.edition });
  return subjects.ok ? accept({ subjects: subjects.value, told: RESPONSE_TOLD }) : subjects;
}

type Granted = PublishedEntry["says"]["entry"]["body"] & { readonly kind: "standing_granted" };
const grantOf = ({ says }: PublishedEntry): Granted | null =>
  says.entry.body.kind === "standing_granted" ? says.entry.body : null;

/** The entries of a docket that are read at a time as its grants are looked for. */
const READ = 200;

// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
export async function standingRun(
  state: State,
  _ctx: CallContext,
  args: ArgsOf<typeof C.standingOf>,
): Promise<Result<typeof C.standingOf>> {
  const { publicDocket } = state.given;
  const published = caseOf(state, args.case);
  if (published === null) return refuse("case_unknown");
  const of = published.case;
  const after = args.after === null ? null : readDocketPosition(of, args.after);
  if (after !== null && !after.ok) return refuse("position_malformed");
  const limit = limitOf(args.limit);
  const items: C.StandingGiven[] = [];
  let from: PublishedPosition | null = after === null ? null : after.value;
  /** The place just behind the last grant answered: how far into which page of entries it stood. */
  let last: { readonly from: PublishedPosition | null; readonly entries: number } | null = null;
  for (;;) {
    const page = must(docketOf(publicDocket, of, from, READ), "a published case's docket");
    for (const [i, one] of page.items.entries()) {
      const grant = grantOf(one);
      if (grant === null) continue;
      if (last !== null && items.length === limit) {
        const upTo = must(docketOf(publicDocket, of, last.from, last.entries), "a published case's docket");
        return accept({ items, next: upTo.next });
      }
      const ended = must(endOfGrant(publicDocket, { case: of, entry: one.entry }), "a grant");
      items.push({
        grant: one.entry,
        holder: grant.holder,
        reason: grant.reason,
        from: one.date,
        ended: ended === null ? null : { by: ended.by.entry, day: ended.on },
      });
      last = { from, entries: i + 1 };
    }
    if (page.next === null) return accept({ items, next: null } satisfies DocketPageOf<C.StandingGiven>);
    from = page.next;
  }
}

// ---- the door ----

/** What something sent is counted by: where the call came from, whichever case it is on; and the case. */
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
const countedBy = (ctx: CallContext, of: string): Counted => ({ sender: ctx.source ?? "from nowhere told", whole: of });

export async function doorRun(
  state: State,
  ctx: CallContext,
  args: ArgsOf<typeof C.docketDoor>,
): Promise<Result<typeof C.docketDoor>> {
  const published = caseOf(state, args.case);
  if (published === null) return refuse("case_unknown");
  const newest = { case: published.case, edition: Math.max(...published.editions) };
  const counted = countedBy(ctx, published.case);
  return accept({
    editions: published.editions,
    subjects: must(subjectsNamed(state.given.docket, newest), "a published edition"),
    told: SENDER_TOLD,
    bytesMax: SUBMISSION_BYTES_MAX,
    bounds: {
      claimed: boundOfKind(state.sent.docket_response, ctx, counted),
      unclaimed: boundOfKind(state.sent.docket_submission, ctx, counted),
    },
  });
}

/** What was handed over, as the inbox takes a file; `null` for words that say nothing. */
const fileHanded = (handed: Handed) => {
  if ("file" in handed) return handed;
  if (!/[^\s\p{Cc}\p{Cf}]/u.test(handed.text)) return null;
  return { file: utf8(handed.text), name: null, mediaType: "text/plain" };
};

// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:y34vs4 — Only an authenticated member's act writes record state
export async function sendRun(
  state: State,
  ctx: CallContext,
  args: ArgsOf<typeof C.sendToDocket>,
): Promise<Result<typeof C.sendToDocket>> {
  const { edition, as, name, contact } = args;
  const published = caseOf(state, args.case);
  if (published === null) return refuse("case_unknown");
  if (!published.editions.includes(edition)) return refuse("edition_unknown");
  const malformed = textRefused("name", name, DOCKET_TEXT_MAX.name, "line");
  if (malformed !== null) return malformed;
  const file = fileHanded(args.handed);
  if (file === null) return refuse("knock_empty");
  const received = await receiveItem(
    state.sent[KIND_OF[as]],
    ctx,
    aboutOf({ case: published.case, edition, as }),
    { words: name, contact, file },
    countedBy(ctx, published.case),
  );
  // The name was judged here, so of the words that can be refused only the contact is left.
  if (received.ok || received.code !== "words_malformed" || contact === null) return received;
  const size = [...contact].length;
  const over = [
    { name: "size", value: size },
    { name: "bound", value: CONTACT_MAX },
  ];
  return { ...received, facts: [wrongField("contact"), ...(size > CONTACT_MAX ? over : [])] };
}
