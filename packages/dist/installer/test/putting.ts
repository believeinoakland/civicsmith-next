// The work on a copy as the page has it done: one request after another, in one browser, against Cloudflare as these
// tests keep it.
import assert from "node:assert/strict";
import type { ProgramName } from "@civicsmith/dist-bundler";
import type { CarriedOn, Finished, InstallerReach, Plan, StepName, StepTold, Told } from "../contract.ts";
import { Permission } from "../src/cloudflare/call.ts";
import { marksOf } from "../src/cloudflare/names.ts";
import { isFields } from "../src/read.ts";
import { carryOn } from "../src/work/carry.ts";
import type { ImageMaker } from "../src/work/work.ts";
import type { Worker } from "./platform.ts";
import { planOf, released, type Stated } from "./release.ts";
import { HARBOR, permitted, TOKEN, there, world } from "./world.ts";

const image = { from: "made_in_account", dockerfile: "container/Dockerfile", target: null, arguments: {} } as const;
const drawn = { needed: true, is: "secret", secret: "drawn" } as const;
const gateway = { collect_logs: false, cache_ttl: 0 };

/** What the programs of this release are installed with beside what the check needs of them: one of each kind of thing. */
export const MORE: Partial<Record<ProgramName, Stated>> = {
  main: {
    ...{ calledAs: null, cpuMilliseconds: 40_000, schedules: ["* * * * *"], hasAddress: true },
    interface: { binding: "ASSETS", programFirst: true, unknown: "first_page" },
    gateways: [{ gateway: "search_gateway", settings: gateway, providers: [] }],
    bindings: [
      { name: "STORE", needed: true, is: "object", class: "Store" },
      { name: "STORE_LOCATION", needed: false, is: "value", value: "store_location" },
      { name: "STORE_GENERATION", needed: false, is: "value", value: "store_generation" },
      { name: "STORE_NAME", needed: true, is: "value", value: "short_name" },
      { name: "PROFILES", needed: false, is: "value", value: "profiles" },
      { name: "ADDRESS", needed: false, is: "value", value: "address" },
      { name: "OWN_HOSTS", needed: false, is: "value", value: "own_hosts" },
      { name: "CAPTURES", needed: true, is: "files", store: "captured" },
      { name: "PUBLISHED", needed: true, is: "files", store: "published" },
      { name: "SEAL_KEY", ...drawn },
      { name: "OPERATOR_TOKEN", needed: false, is: "secret", secret: "operator" },
      { name: "CLAIM", needed: false, is: "secret", secret: "one_time_password" },
      { name: "PROBE_TOKEN", needed: false, is: "secret", secret: "probe" },
      { name: "WORK_TOKEN", needed: false, is: "secret", secret: "work" },
      { name: "SEARCH_GATEWAY", needed: false, is: "value", value: "search_gateway" },
      { name: "AGENT", needed: false, is: "program", program: "agent", entrypoint: null },
      { name: "BROWSER", needed: false, is: "program", program: "browser", entrypoint: null },
      { name: "FILE_SCANNER", needed: false, is: "program", program: "file-scanner", entrypoint: null },
      { name: "KEYHOLDER", needed: false, is: "program", program: "keyholder", entrypoint: "Doors" },
      { name: "AI_TESTER", needed: false, is: "program", program: "ai-tester", entrypoint: null },
      { name: "ARCHIVE_WORKER", needed: false, is: "program", program: "archive-worker", entrypoint: null },
      { name: "OCR_WORKER", needed: false, is: "program", program: "ocr-worker", entrypoint: null },
      { name: "PDF_WORKER", needed: false, is: "program", program: "pdf-worker", entrypoint: null },
    ],
  },
  agent: {
    bindings: [
      { name: "GATEWAY_ID", needed: false, is: "value", value: "ai_gateway" },
      { name: "DESK", needed: true, is: "program", program: "main", entrypoint: "Desk" },
      { name: "KEYHOLDER", needed: false, is: "program", program: "keyholder", entrypoint: "Doors" },
    ],
  },
  browser: {
    bindings: [
      { name: "PAGES", needed: true, is: "object", class: "Pages" },
      { name: "SEALING_KEY", ...drawn },
    ],
    containers: [{ class: "Pages", images: [], shell: false, logs: false, policy: "durable-object" }],
    images: [{ ...image, name: "browser", supplied: false, version: null }],
  },
  keyholder: {
    hasAddress: true,
    gateways: [
      {
        ...{ gateway: "ai_gateway", settings: gateway },
        providers: [{ slug: "far-ai", name: "Far AI", base: "https://api.far.example" }],
      },
    ],
    bindings: [
      { name: "PROGRAMS", needed: false, is: "object", class: "Programs" },
      { name: "INSTALLED", needed: false, is: "value", value: "installed_programs" },
      { name: "KEY_STORE", needed: false, is: "value", value: "key_store" },
      { name: "KEY_STORE_TOKEN", needed: false, is: "secret", secret: "given" },
    ],
    containers: [{ class: "Programs", images: [], shell: false, logs: false, policy: "durable-object" }],
    images: [{ ...image, name: "codex", supplied: false, version: "0.1.0" }],
  },
};

/** The maker of images as unit 8 will give it: here every image is there at once. */
export const makes: ImageMaker = async ({ plan, image: { name }, release }) => ({
  ...{ is: "done", address: `registry.cloudflare.com/${plan.account}/${name}:${release.version}` },
});

/** Where the copy of these tests is reached. */
export const ADDRESS = "https://harbor.port.workers.dev";

/** The copy as it answers for itself: which release each part serves, and whether it was claimed, to whoever presents
 *  one of the two credentials that it takes for that. A test has it lag, or claimed. */
function copyOf(workers: ReadonlyMap<string, Worker>) {
  const copy = { isClaimed: false, lags: new Set<string>() };
  const partsOf = (main: Worker) => {
    const buildOf = (name: string) =>
      copy.lags.has(name) ? "1.2.0" : (marksOf(name, workers.get(name)?.tags ?? [])?.release ?? null);
    const members = main.bindings.flatMap((one) =>
      isFields(one) && typeof one["service"] === "string" ? [one["service"]] : [],
    );
    return [
      ...["main", "store", "interface", "front_page"].map((part) => ({ part, build: buildOf("harbor") })),
      ...["captured_files", "published_files"].map((part) => ({ part, build: null })),
      ...members.map((name) => ({ part: "fleet_member", name: name.slice("harbor-".length), build: buildOf(name) })),
    ];
  };
  const answers = async (request: Request): Promise<Response> => {
    const main = workers.get("harbor");
    if (main?.isOpen !== true) throw new TypeError("nobody answers there");
    const { WORK_TOKEN, PROBE_TOKEN } = main.secrets ?? {};
    const bearer = (request.headers.get("authorization") ?? "").slice("Bearer ".length);
    if (bearer === "" || ![WORK_TOKEN, PROBE_TOKEN].includes(bearer))
      return Response.json({ ok: false, code: "credential_unknown" });
    const asked: unknown = await request.json();
    const op = isFields(asked) ? asked["op"] : null;
    if (op === "instance_report") return Response.json({ ok: true, value: partsOf(main) });
    return Response.json(
      op === "copy_claimed" ? { ok: true, value: copy.isClaimed } : { ok: false, code: "op_unknown" },
    );
  };
  return { copy, answers };
}

export type Asked = {
  plan?: Plan;
  release?: ReturnType<typeof released>;
  makeImage?: ImageMaker;
  permission?: Permission;
  reach?: InstallerReach;
};

type Ran = {
  readonly steps: readonly StepTold[];
  readonly stopped: Extract<Told<never>, { readonly ok: false }> | null;
  readonly finished: Finished | null;
};

/** An account that is ready for a copy, and a browser that has the work done there. */
export function founder() {
  const cloud = world();
  cloud.images.add("civicsmith/scanner");
  const account = cloud.account(HARBOR, "Harbor Watch");
  const { copy, answers } = copyOf(account.workers);
  cloud.answers(`${ADDRESS}/api/ask`, answers);
  let credential: string | null = null;
  const release = released("1.3.0", undefined, MORE);

  /** One request of the page's. */
  async function one(asked: Asked = {}): Promise<Told<CarriedOn>> {
    const given = { permission: permitted(), reach: cloud.reach, release, makeImage: makes, ...asked };
    const { told, drawn: fresh } = await carryOn(given, asked.plan ?? planOf(), credential);
    credential ??= fresh;
    return told;
  }
  /** Asks until the work ends or stops, or `until` a step is next, and answers each step as it was told. */
  async function ends(asked: Asked = {}, until: StepName | null = null): Promise<Ran> {
    const steps: StepTold[] = [];
    for (let times = 0; times < 80; times += 1) {
      const said = await one(asked);
      if (!said.ok) return { steps, stopped: said, finished: null };
      if ("finished" in said.value) {
        // The browser forgets the credential with the permission.
        credential = null;
        return { steps, stopped: null, finished: said.value.finished };
      }
      steps.push(said.value.told);
      if (said.value.next === until) return { steps, stopped: null, finished: null };
    }
    throw new Error("the work never ends");
  }
  return {
    cloud,
    account,
    one,
    /** The work until the copy is there and its address is open. */
    all: (asked: Asked = {}) => ends(asked, "serving"),
    ends,
    copy,
    /** The browser is closed, and whoever comes back waits until the lock is held to be left. */
    comesBack: () => {
      credential = null;
      cloud.passes(600_000);
    },
  };
}

/** The permission as somebody gives it who declined what may be declined. */
export const declining = (): Permission =>
  there(Permission.ofCookie(`account.programs.files.containers~${encodeURIComponent(TOKEN)}`));

/** What a Worker is bound to, by name: a text, or what it leads to. */
export const boundIn = (worker: Worker | undefined): Readonly<Record<string, unknown>> =>
  Object.fromEntries(
    there(worker).bindings.map((one) => {
      assert.ok(isFields(one));
      const { name, type, text, service, bucket_name: store, class_name: of } = one;
      return [String(name), text ?? service ?? store ?? of ?? type];
    }),
  );

/** A step in few words: what it is, what it is about, and how it ended. */
export const inShort = (told: StepTold): string =>
  [told.step, told.of, told.is, told.is === "without" ? told.why : null].filter((one) => one !== null).join(" ");
