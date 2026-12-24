// What a document is, what the reader of its kind finds, and comparing two captures. What this section offers the others
// and the contract; its work stands in the files beside this one.
import type { Handlers } from "../ops.ts";
import type { KINDS_OPS } from "../ops-kinds.ts";
import { comparedNow } from "./comparing.ts";
import { contentShown } from "./telling.ts";

export { judgeProfile, profileRefused, WITHOUT_PDF_WORKER } from "./judging.ts";
export { type KindRead, kindEnded, readersNewer, readKind } from "./reading.ts";
export { contentRead, kindsTold } from "./telling.ts";

export const kindsHandlers: Handlers<typeof KINDS_OPS> = {
  contentOf: async (state, ctx, asked) => contentShown(state, ctx, asked),
  compareCaptures: comparedNow,
};
