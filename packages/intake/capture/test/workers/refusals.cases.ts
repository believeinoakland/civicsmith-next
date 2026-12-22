// Refusals and cautions by their codes, each where a member meets it, and archives and files over each limit.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { hasFile } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  approveRedaction,
  archiveEntries,
  beginUpload,
  CAPTURE_LIMITS,
  captureUnder,
  finishUpload,
  type NotCaptured,
  openToTeam,
  putUploadPart,
  redactDocument,
  reviewForRelease,
} from "../../contract.ts";
import { type Put, zip } from "./archives.ts";
import {
  bytesOf,
  FACT,
  id,
  MINUTE,
  NOTHING,
  PAGE,
  refusedWith,
  stand,
  stated,
  TIPS,
  value,
  type World,
  world,
} from "./support.ts";

const MIB = 1024 * 1024;
const DRIVE = "https://docs.google.com/document/d/1AbC_dEf-GhIjKlMnOp";
const text = (body: string) => ({ headers: { "content-type": "text/plain" }, body });
/** The refusal of a capture that brought nothing in. */
async function nothing(w: World, address: string): Promise<NotCaptured> {
  const outcome = await w.capture("ann", address);
  return outcome.outcome === "not_captured" ? outcome : assert.fail(outcome.outcome);
}

export const Cases = casesObject({
  // canon:cx8aw6 — The gap to Grade A is recorded, and a failed capture is recorded as attempted and unavailable
  "each way an address brings nothing in is told by its own code, with what goes with it": async (state, env) => {
    const w = await world(state, env);
    const inside = "https://team.example.org/x";
    w.net.on(PAGE, { status: 302, headers: { location: inside } });
    const led = await nothing(w, PAGE);
    assert.deepEqual([led.why, led.target], ["redirect_refused", inside]);
    assert.notEqual(led.reason, null);
    assert.equal((await nothing(w, "https://docs.google.com/forms/x")).why, "drive_not_a_document");
    w.net.on(`${DRIVE}/export?format=odt`, {
      status: 302,
      headers: { location: "https://accounts.google.com/ServiceLogin" },
    });
    w.net.on("https://accounts.google.com/ServiceLogin", { body: "<html>Sign in" });
    assert.equal((await nothing(w, `${DRIVE}/edit`)).why, "drive_shell");
    const slow = "https://slow.example.gov/a";
    w.net.on(slow, { status: 429, headers: { "retry-after": "600" } });
    await nothing(w, slow);
    const held = await nothing(w, slow);
    assert.equal(held.why, "host_held");
    assert.ok(Date.parse(held.until ?? "") > w.clock.now());
  },

  // canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
  // canon:2nan1z — A CSV is read up to the spreadsheets' limit, and always through the CSV reader's own decode
  "a file over the largest of its kind is refused as its first part comes, by the limit of that kind": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const begins = (head: string, mediaType: string | null, bytes: number) => {
      const part = new Uint8Array(8 * MIB).fill(0x61);
      part.set(bytesOf(head));
      return { part, given: { ...stated(part), bytes, mediaType } };
    };
    const put = async (head: string, mediaType: string | null, bytes: number) => {
      const { part, given } = begins(head, mediaType, bytes);
      const { upload } = await w.done("ann", beginUpload, given);
      return w.ask("ann", putUploadPart, { upload, index: 0, bytes: part });
    };
    for (const [head, mediaType, kind] of [
      ["%PDF-1.7\n", null, "pdf"],
      ["the minutes ", "text/plain", "text"],
      ["name,vote\nroe,aye\n", "text/csv", "sheet"],
      ["SQLite format 3\0", null, "other"],
    ] as const) {
      refusedWith(await put(head, mediaType, CAPTURE_LIMITS[kind] + 1), `over_limit_${kind}`);
      assert.equal((await put(head, mediaType, CAPTURE_LIMITS[kind])).ok, true, kind);
    }
    // What a source serves as a table is held to the same.
    const row = bytesOf("roe,aye\n".repeat(MIB / 8));
    w.net.on(PAGE, { headers: { "content-type": "text/csv" }, body: Array.from({ length: 51 }, () => row) });
    const over = await nothing(w, PAGE);
    assert.deepEqual([over.why, over.limitBytes], ["over_limit_sheet", CAPTURE_LIMITS.sheet]);
  },

  // canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
  // canon:njnvtz — A file that cannot be cut out unambiguously is not filed at all, and the reason is named
  "an archive over what one may hold is refused whole, and a file in it over its own kind's is not filed": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const opened = async (...files: readonly Put[]) => {
      const { document } = value(await w.bring("ann", zip(...files), { name: "z.zip" }));
      await w.settle();
      return w.done("ann", archiveEntries, { document, state: null, after: null, limit: 5 });
    };
    const packed = bytesOf("x".repeat(2 * MIB));
    const half = { body: packed, states: CAPTURE_LIMITS.archiveUnpacked / 2 } as const;
    const large = await opened({ name: "a", ...half }, { name: "b", ...half }, { name: "c", body: "one more" });
    assert.equal(large.refused?.why, "over-limit");
    const many = await opened(...Array.from({ length: CAPTURE_LIMITS.archiveFiles + 1 }, (_, i) => ({ name: `${i}` })));
    assert.equal(many.refused?.why, "over-limit");
    assert.deepEqual(many.entries.items, []);
    const puffed = await opened({ name: "bomb", body: "x", states: 100 * MIB });
    const [bomb] = puffed.entries.items;
    assert.ok(puffed.refused !== null || (bomb?.state.entry === "not_filed" && bomb.state.limit !== null));
    const png = new Uint8Array(CAPTURE_LIMITS.image + 1);
    png.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
    const seal = await opened({ name: "seal.png", body: png }, { name: "a.txt", body: "one" });
    assert.deepEqual(
      seal.entries.items.map(({ state: stands }) => stands.entry),
      ["not_filed", "filed"],
    );
    assert.deepEqual(seal.entries.items[0]?.state, {
      entry: "not_filed",
      why: "over-limit",
      limit: CAPTURE_LIMITS.image,
    });
    assert.equal(await hasFile(w.files, sha256(png)), false);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "a limit to what is no project is refused, and who may open is not guessed while projects cannot be read": async (
    state,
    env,
  ) => {
    const copy = {
      bytes: bytesOf("clean"),
      mediaType: "text/plain",
      leftOut: [],
      unsought: [],
      stillShown: [],
      unread: [],
    };
    const w = await world(state, env, { redactor: async () => ({ ok: true, value: copy }) });
    const { document } = value(await w.bring("bo", "for one project", { limitedTo: [TIPS] }));
    const removals = [{ place: { at: "page", page: 0 }, class: "home_address", reason: "private" }] as const;
    const made = { made: "here", shownElsewhere: "refuse" } as const;
    const { redaction } = await w.done("ann", redactDocument, { document, removals, copy: made });
    w.here.gone.add("bo");
    const { get } = w.here.projects;
    w.here.projects.get = () => {
      throw new Error("the projects cannot be read");
    };
    const [one] = await w.done("ann", openToTeam, { documents: [document], reason: "it may be read" });
    refusedWith(one?.outcome ?? {}, "projects_unreadable");
    const approving = { redaction, copyTo: "team", reason: "it is clean" } as const;
    refusedWith(await w.ask("ann", approveRedaction, approving), "projects_unreadable");
    w.here.projects.get = get;
    // One who sees every project is told of what is none; anyone else, only that they do not see it.
    const upload = await w.uploaded("eve", bytesOf("in confidence"), { limitedTo: [TIPS] });
    w.here.projects.delete(TIPS);
    refusedWith(await w.ask("eve", finishUpload, { upload }), "restriction_not_project");
    refusedWith(
      await w.ask("eve", beginUpload, stated(bytesOf("x"), { limitedTo: [TIPS] })),
      "restriction_not_project",
    );
  },

  // canon:rwrmga — Every submission carries its classification and its criticality
  "a review says that no member has weighed what an act captured": async (state, env) => {
    const w = await world(state, env);
    await w.capture("bo", "https://records.example.gov/other");
    stand(w, "sweep", "SWEEP-1", "bo");
    w.net.on(PAGE, text("the minutes"));
    const act = id("SWEEP-1");
    const outcome = value(
      await captureUnder(w.capturing, await w.as("scheduler"), {
        address: PAGE,
        directedBy: { directed: "act", kind: "sweep", act },
        look: { kind: "sweep", act },
        page: "as_served",
        weighing: null,
        purpose: NOTHING,
        archiveSave: "declined",
      }),
    );
    const document = outcome.outcome === "captured" ? outcome.document : assert.fail(outcome.outcome);
    const cautions = async () => (await w.done("ann", reviewForRelease, { document })).cautions;
    assert.ok((await cautions()).includes("never_weighed"));
    w.clock.advance(MINUTE);
    await w.capture("ann", PAGE, { weighing: FACT });
    assert.equal((await cautions()).includes("never_weighed"), false);
  },
});
