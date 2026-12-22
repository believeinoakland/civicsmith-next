// The tools that rebuild a file without its active parts, but for Deep CDR, which is MetaDefender's.

import type { RebuildAdapter } from "./adapter.ts";
import { deepCdr } from "./metadefender.ts";
import { accepted, baseOf, form, noAnswer } from "./net.ts";

/** Glasswall Halo: one call answering the rebuilt file, and in a header the list of what it dealt with, which is an
 *  assumption the test's stand-in holds. */
const halo: RebuildAdapter = {
  async rebuild({ deps, tool, net }, file) {
    const { body, headers } = form(deps, {}, "file", file);
    const authorization = `Bearer ${tool.credential("api_token")}`;
    const response = await net.http(`${baseOf(tool)}/api/v3/cdr-file`, {
      method: "POST",
      headers: { ...headers, authorization },
      body,
    });
    if (response.status === 415 || response.status === 422) {
      await response.body?.cancel().catch(() => {});
      throw noAnswer("rebuild-unsupported");
    }
    let removed: unknown;
    try {
      removed = JSON.parse(response.headers.get("x-sanitisation-items") ?? "[]");
    } catch {
      removed = [];
    }
    return { response: await accepted(response), removed: Array.isArray(removed) ? removed.map(String) : [] };
  },
};

export const rebuilders = {
  "opswat-deep-cdr": deepCdr,
  "glasswall-halo": halo,
} satisfies Readonly<Record<string, RebuildAdapter>>;
