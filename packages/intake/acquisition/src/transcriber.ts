// A model asked for the text of pages' pictures. That they may have gone is written before they go, and what came of it
// with the answer: a call cut off between the two is never made again by itself, since it may have been paid for.
import type { ReadingAnswer, TranscriberStep } from "@civicsmith/found-reading";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { pictureOf } from "./page-pictures.ts";
import { saveBeside, type Transcribed } from "./saved.ts";
import type { FileSource } from "./source.ts";
import { done, runIn, type State } from "./state.ts";
import type { Given } from "./stepping.ts";
import { WORK } from "./tables.ts";
import { CLAIM } from "./trying.ts";
import { after } from "./values.ts";
import { inWork, type Run } from "./work.ts";

/** So many bytes of pictures are held, and sent, at once. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
const HELD = 16 * 1024 * 1024;

type Said = Awaited<ReturnType<C.Transcriber["transcribe"]>>;
/** What a model gave of a step, as the ladder is answered. */
export const givenBy = ({ model, pages, version }: Transcribed) =>
  ({ to: "transcriber", answer: { ok: true, model, version, pages } }) satisfies ReadingAnswer;
const failed = (code: string, again: boolean): Given => ({ failed: { ok: false, code, again, ended: false } });

/** Writes whether the pictures may have gone to the model with no answer kept. */
const noteSent = (state: State, ctx: CallContext, run: Run, isSent: boolean): boolean =>
  inWork(state, ctx, run, (tx) => {
    runIn(tx, sql`UPDATE ${WORK} SET sent = ${isSent ? 1 : 0} WHERE document = ${run.document}`);
    return done;
  }).ok;
/** Keeps what the model gave by now, which was paid for, before it is asked for more. */
function keepGiven(state: State, ctx: CallContext, run: Run, transcribed: Transcribed): boolean {
  const { at, document } = run;
  if (at === null) throw new Error("acquisition: a model is asked for no reading");
  const beside = { ...at.beside, transcribed };
  const kept = inWork(state, ctx, run, (tx) => {
    saveBeside(tx, document, beside);
    const until = after(state.now(), CLAIM);
    runIn(tx, sql`UPDATE ${WORK} SET sent = 0, claimed_until = ${until} WHERE document = ${document}`);
    return done;
  });
  if (kept.ok) run.at = { ...at, beside };
  return kept.ok;
}

/** Asks the model for these pages, as many pictures at once as may be held, and gives what one model at one version read
 *  of them. What each call gave is kept before the next, so that a call that fails is the only one made again. A page
 *  whose picture can't be made is not asked for, and stays unread. */
// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
// canon:t9nges — Text the AI read from a picture of a page is graded undetermined until its accuracy is measured
export async function askTranscriber(
  state: State,
  ctx: CallContext,
  run: Run,
  source: FileSource,
  step: TranscriberStep,
): Promise<Given> {
  const { transcriber } = state;
  const { account, asked, project } = run.work;
  if (asked === null || account === null) throw new Error("acquisition: nobody asked for a transcription");
  if (transcriber === null) return failed("no_transcriber", false);
  let had = run.at?.beside.transcribed ?? null;
  const left = step.pages.filter((page) => had?.asked.includes(page) !== true);
  while (left.length > 0) {
    const pictures: C.PagePicture[] = [];
    for (let size = 0; size < HELD && left.length > 0; ) {
      const picture = await pictureOf(source, left[0] ?? 0);
      const { kept } = source;
      if (kept === "out" || kept === "gone") return { stands: kept };
      if (kept !== null) return { failed: kept };
      left.shift();
      if (picture === null) continue;
      size += picture.bytes.length;
      pictures.push(picture);
    }
    if (pictures.length === 0) break;
    if (!noteSent(state, ctx, run, true)) return { stands: "lost" };
    const ask = { document: run.document, pages: pictures.map(({ page }) => page), project, account };
    const said: Said = await transcriber.transcribe(ctx, { ...ask, member: asked.by }, pictures);
    if (!said.ok) return noteSent(state, ctx, run, false) ? failed(said.code, said.again) : { stands: "lost" };
    const { model, pages, version } = said.value;
    // Another version's words are not kept beside the first one's.
    if (had !== null && (had.model !== model || had.version !== version)) break;
    had = { model, version, asked: [...(had?.asked ?? []), ...ask.pages], pages: [...(had?.pages ?? []), ...pages] };
    if (!keepGiven(state, ctx, run, had)) return { stands: "lost" };
  }
  return had === null ? failed("page_without_picture", false) : { gave: givenBy(had) };
}
