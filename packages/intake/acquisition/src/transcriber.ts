// A model asked for the text of pages' pictures. That they may have gone is written before they go, and what came of it
// with the answer: a call cut off between the two is never made again by itself, since it may have been paid for.
import type { ReadingAnswer, TranscriberAnswer, TranscriberStep } from "@civicsmith/found-reading";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { pictureOf } from "./page-pictures.ts";
import type { FileSource } from "./source.ts";
import { done, runIn, type State } from "./state.ts";
import type { Given } from "./stepping.ts";
import { WORK } from "./tables.ts";
import { inWork, type Run } from "./work.ts";

/** So many bytes of pictures are held, and sent, at once. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
const HELD = 16 * 1024 * 1024;

type Said = Awaited<ReturnType<C.Transcriber["transcribe"]>>;
const gave = (by: Pick<TranscriberAnswer, "model" | "version">, pages: TranscriberAnswer["pages"]): Given => ({
  gave: { to: "transcriber", answer: { ok: true, ...by, pages } } satisfies ReadingAnswer,
});
const failed = (code: string, again: boolean): Given => ({ failed: { ok: false, code, again, ended: false } });

/** Writes whether the pictures may have gone to the model with no answer kept. */
const noteSent = (state: State, ctx: CallContext, run: Run, isSent: boolean): boolean =>
  inWork(state, ctx, run, (tx) => {
    runIn(tx, sql`UPDATE ${WORK} SET sent = ${isSent ? 1 : 0} WHERE document = ${run.document}`);
    return done;
  }).ok;

/** Asks the model for these pages, as many pictures at once as may be held, and gives what one model at one version read
 *  of them. A page whose picture can't be made is not asked for, and stays unread. */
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
  let by: Pick<TranscriberAnswer, "model" | "version"> | null = null;
  const read: TranscriberAnswer["pages"][number][] = [];
  const left = [...step.pages];
  while (left.length > 0) {
    const pictures: C.PagePicture[] = [];
    for (let size = 0; size < HELD && left.length > 0; ) {
      const picture = await pictureOf(source, left[0] ?? 0);
      const { kept } = source;
      // What was read by now was paid for, and is kept.
      if (kept !== null && by !== null) return gave(by, read);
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
    if (!said.ok) {
      if (by !== null) break;
      return noteSent(state, ctx, run, false) ? failed(said.code, said.again) : { stands: "lost" };
    }
    const { model, pages, version } = said.value;
    if (by !== null && (by.model !== model || by.version !== version)) break;
    by = { model, version };
    read.push(...pages);
  }
  return by === null ? failed("page_without_picture", false) : gave(by, read);
}
