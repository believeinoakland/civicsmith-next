// The program's own search takes the ops of `slice/find` and `intake/text` in their own shapes. The compiler is the test.

import type { readText } from "@civicsmith/intake-text";
import type { Op } from "@civicsmith/kernel-ops";
import type { browse, PassageHit, search, Within } from "@civicsmith/slice-find";
import type { Looks, NoTextCode, PageFound } from "../src/searching.ts";

type Yes<T extends true> = T;
type AskOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type ValueOf<O> = O extends Op<infer _A, infer T, infer _C, infer _N> ? T : never;
type CodeOf<O> = O extends Op<infer _A, infer _T, infer C, infer _N> ? C : never;
type Here = Looks<Within>;
type Asks<K extends keyof Here> = Parameters<Here[K]>[0];
type Needs<K extends keyof Here> = Extract<Awaited<ReturnType<Here[K]>>, { readonly ok: true }>["value"];

export type Fences = [
  Yes<Asks<"search"> extends AskOf<typeof search> ? true : false>,
  Yes<ValueOf<typeof search> extends Needs<"search"> ? true : false>,
  Yes<Asks<"browse"> extends AskOf<typeof browse> ? true : false>,
  Yes<ValueOf<typeof browse> extends Needs<"browse"> ? true : false>,
  Yes<Asks<"readText"> extends AskOf<typeof readText> ? true : false>,
  Yes<ValueOf<typeof readText> extends Needs<"readText"> ? true : false>,
  Yes<NoTextCode extends CodeOf<typeof readText> ? true : false>,
  Yes<PassageHit extends Pick<PageFound, "document" | "place"> ? true : false>,
];
