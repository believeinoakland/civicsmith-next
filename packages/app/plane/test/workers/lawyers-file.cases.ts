// A hold's locked copies taken out for a lawyer, over every package for real: two members, a day between, and one part as
// the door would give it out, which stays shut.
import assert from "node:assert/strict";
import { partLocks } from "@civicsmith/found-part-locks";
import { sha256 } from "@civicsmith/kernel-grammar";
import { admitCaller } from "@civicsmith/kernel-ops";
import { openFiles, parseStoreName, putFile } from "@civicsmith/kernel-store";
import { type CasesEnv, casesObject } from "@civicsmith/workers-test/cases";
import { PATHS } from "../../contract.ts";
import { compose } from "../../src/compose.ts";
import { answer } from "../../src/door.ts";
import { heldFiles, openLawyersFile } from "../../src/lawyers-file.ts";
import { CLAIM, HOME, PASSWORD, RELEASE, refusal, settings, told } from "./support.ts";

const HOUR = 3_600_000;

/** Starts the program, and answers what does an op for whoever has the cookie, and what signs a member in. */
async function begun(state: DurableObjectState, env: CasesEnv, page: () => string) {
  const ASSETS = { fetch: async () => new Response(page()) };
  const instance = await compose(state.storage, settings(env, { CLAIM, ASSETS }), RELEASE);
  instance.install();
  await instance.admitWhole();
  const asks = (request: Request) => answer(instance, RELEASE, request, (goingOn) => state.waitUntil(goingOn));
  const post = (op: string, args: object, cookie = "") =>
    asks(
      new Request(`${HOME}${PATHS.ask}`, {
        method: "POST",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({ op, args, password: PASSWORD }),
      }),
    );
  const does = async <T>(op: string, args: object, cookie = ""): Promise<T> => {
    const said = await told(await post(op, args, cookie));
    assert.ok(said.ok, `${op}: ${JSON.stringify(said)}`);
    const value = said.value as { readonly written?: unknown };
    return (value.written ?? value) as T;
  };
  const enter = async (handle: string): Promise<string> => {
    const entered = await post("sign_in", { handle, password: PASSWORD });
    return entered.headers.getSetCookie()[0]?.split(";")[0] ?? "";
  };
  return { instance, asks, does, enter };
}

type Taking = { readonly taking: string; readonly downloads: readonly object[] };
const words = (text: string) => ({ words: text, drafted: null });

export const Cases = casesObject({
  // canon:yeq2a5 — `slice/held-copies`: a litigation hold's locked copies, taken out for a lawyer
  "a part goes to whoever asked for it alone, a day after an administrator agreed, with the fingerprint of what was sent":
    async (state, env) => {
      let page = "the first page, in its place";
      const { instance, asks, does, enter } = await begun(state, env, () => page);
      await does("claim", { oneTime: CLAIM, handle: "fay", password: PASSWORD });
      const capabilities = ["contribute", "create_projects"];
      const { secret } = await does<{ secret: string }>(
        "invite_member",
        { cover: "Bo", capabilities },
        await enter("fay"),
      );
      await does("enroll", { invitation: secret, handle: "bo", password: PASSWORD });
      const bo = await enter("bo");
      const { project } = await does<{ project: string }>("create_project", { name: "The pier", sight: null }, bo);
      const why = words("They threaten to sue.");
      const dispute = words("The lease of the pier.");
      const placed = await does<{ hold: { hold: string } }>(
        "place_hold",
        { on: { project }, why, from: null, dispute, tell: [] },
        bo,
      );
      const reason = "Our lawyer needs them.";
      const { taking } = (
        await does<{ taking: Taking }>("ask_for_locked_copies", { hold: placed.hold.hold, reason }, bo)
      ).taking;
      const lock = await partLocks({ fill: (bytes) => void crypto.getRandomValues(bytes as never) }).drawn();
      await does("agree_to_locked_copies", { taking, lock }, await enter("fay"));

      const now = Date.now;
      Date.now = () => now() + 25 * HOUR;
      try {
        const [asker, administrator] = [await enter("bo"), await enter("fay")];
        const asked = { taking, part: 1 };
        // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
        // Once `slice/held-copies` tells the members who may see a source, this answers the file.
        const address = `${HOME}${PATHS.files}/lawyers_file?asked=${encodeURIComponent(JSON.stringify(asked))}`;
        const shut = await asks(new Request(address, { headers: { cookie: asker } }));
        assert.deepEqual(await refusal(shut), [404, "path_unknown"]);

        const opens = async (cookie: string) => {
          const ctx = await admitCaller(instance.ops, cookie.slice(cookie.indexOf("=") + 1));
          return openLawyersFile(instance.lawyers, ctx.ok ? ctx.value : assert.fail(ctx.code), asked);
        };
        const downloads = async () =>
          (await does<{ takings: readonly Taking[] }>("locked_copies_under_way", {}, administrator)).takings[0]
            ?.downloads.length;
        await assert.rejects(opens(asker), /the page for a lawyer is not among/u);
        page = "<p>before</p><!--sealed--><p>after</p>";
        const others = await opens(administrator);
        assert.equal(others.ok ? "given" : others.code, "not_yours_to_download");
        assert.equal(await downloads(), 0);

        const opened = await opens(asker);
        const { bytes, size, saveAs } = opened.ok ? opened.value : assert.fail(opened.code);
        assert.deepEqual([size, saveAs], [null, "lawyers-file-part-1.html"]);
        let file = "";
        for await (const piece of bytes) file += new TextDecoder().decode(piece);
        assert.ok(file.startsWith("<p>before</p>") && file.endsWith("<p>after</p>"));
        assert.ok(!file.includes("The pier") && !file.includes(reason), "what it is stands sealed");
        const [seen] = (await does<{ takings: readonly Taking[] }>("locked_copies_under_way", {}, administrator))
          .takings;
        const [{ at: _, ...download } = {}, ...more] = (seen?.downloads ?? []) as { at?: string }[];
        assert.deepEqual([download, more], [{ by: "bo", part: 1, fingerprint: sha256(file) }, []]);
      } finally {
        Date.now = now;
      }
    },

  // canon:ddhejm — Three storage roles: the record, blobs and bulk
  "a locked copy's file is found among the captured and then the imported ones, and a store that doesn't answer isn't one that lacks it":
    async (_state, env) => {
      const name = parseStoreName("cases");
      const storeOf = (bucket: unknown, kind: "captured" | "imported") => {
        const store = openFiles(bucket, name.ok ? name.value : assert.fail(name.code), kind);
        return store.ok ? store.value : assert.fail(store.code);
      };
      const bytes = new TextEncoder().encode("an edition");
      const [digest, none] = [sha256(bytes), sha256("nothing")];
      const [captured, imported] = [storeOf(env.FILES, "captured"), storeOf(env.FILES, "imported")];
      assert.ok((await putFile(imported, digest, bytes)).ok);
      const files = heldFiles([captured, imported]);
      assert.deepEqual([await files.sizeOf(digest), await files.sizeOf(none)], [bytes.length, null]);
      assert.deepEqual(await files.read(digest, 3, 100), bytes.slice(3));
      assert.equal(await files.read(none, 0, 1), null);

      const away = async () => {
        throw new Error("no answer");
      };
      const silent = { get: away, head: away, put: away, delete: away, list: away, createMultipartUpload: away };
      const unreached = heldFiles([storeOf({ ...silent, resumeMultipartUpload: away }, "captured"), imported]);
      await assert.rejects(unreached.sizeOf(digest), /files_unavailable/u);
      await assert.rejects(unreached.read(digest, 0, 1), /files_unavailable/u);
    },
});
