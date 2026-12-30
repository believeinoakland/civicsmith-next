// The containers of a program, put up once its Worker is there with their classes.
import type { ContainerSettings, ProgramName } from "@civicsmith/dist-bundler";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { spacesIn } from "../check/there.ts";
import { at, type Said, UNREAD } from "../cloudflare/call.ts";
import { containersOf, nameOf } from "../cloudflare/names.ts";
import { type Fields, isFields, listIn, textIn } from "../read.ts";
import { differs, type Ended, FINISHED, stop, taken } from "../work/ends.ts";
import type { Work } from "../work/work.ts";
import { containersNamed } from "./program.ts";

/** How long a new image may take until containers can be started from it, in seconds. */
const IMAGE_WAITED = 300;

/** What Cloudflare calls the sizes of machine, by the processors and the memory that an answer of its says instead. */
const MACHINES: Readonly<Record<string, readonly [vcpu: number, memory: number]>> = {
  ...{ lite: [0.0625, 256], basic: [0.25, 1024], "standard-1": [0.5, 4096], "standard-2": [1, 6144] },
  ...{ "standard-3": [2, 8192], "standard-4": [4, 12288] },
};

/** No shell into a container, and nothing kept of what one writes out: the platform has both on unless it is told. */
// canon:p762cz — Logs carry codes, keys, ids and measured numbers only
const [SHELL, LOGS] = [{ enabled: false }, { logs: { enabled: false } }];

type Application = {
  readonly name: string;
  /** The class of objects that the containers are for. */
  readonly space: string;
  readonly policy: ContainerSettings["policy"];
  /** Where the image stands, the machine, and the most at once, for a class whose program doesn't choose them. */
  readonly runs: { readonly image: string; readonly machine: string; readonly most: number } | null;
};

const configurationOf = ({ runs }: Application): Readonly<Record<string, JsonValue>> => ({
  wrangler_ssh: SHELL,
  ...(runs === null ? {} : { image: runs.image, instance_type: runs.machine }),
});

/** What is made where nothing is, `durable_object` being Cloudflare's word for a program that chooses for itself. */
const requestOf = (one: Application): JsonValue => ({
  name: one.name,
  scheduling_policy: one.policy === "default" ? "default" : "durable_object",
  durable_objects: { namespace_id: one.space },
  configuration: configurationOf(one),
  observability: LOGS,
  ...(one.runs === null ? {} : { instances: 0, max_instances: one.runs.most }),
});

const isOff = (value: unknown): boolean => !isFields(value) || value["enabled"] !== true;

/** Whether containers are as they should be, `undefined` where Cloudflare doesn't tell their machine. */
function isRight({ runs }: Application, there: Fields): boolean | undefined {
  const configuration = isFields(there["configuration"]) ? there["configuration"] : {};
  const keeps = [there["observability"], configuration["observability"]].some(
    (logs) => isFields(logs) && !(isOff(logs) && isOff(logs["logs"])),
  );
  if (!isOff(configuration["wrangler_ssh"]) || keeps) return false;
  if (runs === null) return true;
  return there["max_instances"] === runs.most ? isRunning(runs, configuration) : false;
}

/** Whether a configuration names the image and the machine that containers are to run, `undefined` where it has the image
 *  and doesn't tell the machine. */
function isRunning(runs: NonNullable<Application["runs"]>, configuration: Fields): boolean | undefined {
  if (configuration["image"] !== runs.image) return false;
  const { instance_type: machine, vcpu, memory_mib: memory } = configuration;
  if (typeof machine === "string") return machine === runs.machine;
  const size = MACHINES[runs.machine];
  if (size === undefined || typeof vcpu !== "number" || typeof memory !== "number") return undefined;
  return vcpu === size[0] && memory === size[1];
}

/** The containers of an account, as Cloudflare lists them. */
async function listed({ permission, reach, plan }: Work): Promise<Said<readonly Fields[]>> {
  const said = await permission.ask(reach, at`/accounts/${plan.account}/containers/applications`);
  if (!said.ok) return said;
  return Array.isArray(said.value) ? { ok: true, value: said.value.filter(isFields) } : UNREAD;
}

const spaceOf = (there: Fields): unknown =>
  isFields(there["durable_objects"]) ? there["durable_objects"]["namespace_id"] : null;

/** The containers that a program is to have, each for its class as the account has it now. */
async function wantedOf(work: Work, program: ProgramName): Promise<Said<readonly Application[]> | string> {
  const { permission, reach, plan, release } = work;
  const { settings } = release.programs[program];
  const named = containersNamed(work, program);
  const classes = settings.containers.filter((one) => named.some(({ class_name: name }) => name === one.class));
  if (classes.length === 0) return { ok: true, value: [] };
  const spaces = await spacesIn({ permission, reach, account: plan.account });
  if (!spaces.ok) return spaces;
  const wanted: Application[] = [];
  for (const one of classes) {
    const worker = nameOf(plan.name, program);
    const space = spaces.value.find((each) => each.worker === worker && each.class === one.class);
    if (space === undefined) return one.class;
    const about = { name: containersOf(plan.name, program, one.class), space: space.id, policy: one.policy };
    if (one.policy === "durable-object") {
      wanted.push({ ...about, runs: null });
      continue;
    }
    const image = settings.images.find(({ name }) => name === one.images[0]);
    if (image?.from !== "published") return one.class;
    wanted.push({ ...about, runs: { image: image.address, machine: one.machine, most: one.most } });
  }
  return { ok: true, value: wanted };
}

/** Has containers that run go over to the image and the machine they are now told of. It is written down as owed before they are told, so
 *  that work broken off in between still does it. */
async function rollOut(work: Work, one: Application, id: string): Promise<Said<unknown>> {
  const { permission, reach, plan } = work;
  const path = at`/accounts/${plan.account}/containers/applications/${id}/rollouts`;
  const before = await permission.ask(reach, `${path}?limit=1`);
  if (!before.ok) return before;
  const [last] = listIn(before.value);
  const target = isFields(last) ? last["target_configuration"] : null;
  if (one.runs !== null && (!isFields(target) || isRunning(one.runs, target) === false)) {
    const put = await permission.ask(reach, path, {
      method: "POST",
      body: {
        ...{ description: "A new release of Civicsmith", strategy: "rolling", kind: "full_auto" },
        ...{ step_percentage: 100, target_configuration: configurationOf(one) },
      },
    });
    if (!put.ok) return put;
  }
  return work.note({ owes: work.state.owes.filter((name) => name !== one.name) });
}

/** Puts up the containers of a program, and answers `without` where their image can't be had. */
// canon:hcz2z9 — No install overwrites another instance's fleet
// canon:ttc9ca — A step is "already done" only when the whole deployed state matches the release
export async function putContainers(work: Work, program: ProgramName): Promise<Ended> {
  const { permission, reach, plan } = work;
  const wanted = await wantedOf(work, program);
  if (typeof wanted === "string") return differs(wanted);
  if (!wanted.ok) return wanted;
  if (wanted.value.length === 0) return { is: "already" };
  const before = await listed(work);
  if (!before.ok) return before;
  const path = at`/accounts/${plan.account}/containers/applications`;
  let isAlready = true;
  for (const one of wanted.value) {
    const there = before.value.find(({ name }) => name === one.name);
    if (there !== undefined && spaceOf(there) !== one.space) return taken(one.name);
    if (there === undefined) {
      const put = await permission.ask(reach, path, { method: "POST", body: requestOf(one) });
      if (!put.ok) return put;
      work.changed();
      isAlready = false;
      continue;
    }
    const id = textIn(there["id"]);
    if (id === null) return stop("cloudflare_refused");
    const isNow = isRight(one, there);
    if (isNow === false) {
      if (one.runs !== null && !work.state.owes.includes(one.name)) {
        const noted = await work.note({ owes: [...work.state.owes, one.name] });
        if (!noted.ok) return noted;
      }
      const body = {
        ...{ configuration: configurationOf(one), observability: LOGS },
        ...(one.runs === null ? {} : { max_instances: one.runs.most }),
      };
      const put = await permission.ask(reach, `${path}${at`/${id}`}`, { method: "PATCH", body, again: true });
      if (!put.ok) return put;
      work.changed();
      isAlready = false;
    }
    if (one.runs === null || !work.state.owes.includes(one.name)) continue;
    const rolled = await rollOut(work, one, id);
    if (!rolled.ok) return rolled;
    work.changed();
    isAlready = false;
  }

  const after = isAlready ? before : await listed(work);
  if (!after.ok) return after;
  const now = wanted.value.map((one) => ({ one, there: after.value.find(({ name }) => name === one.name) }));
  for (const { one, there } of now)
    if (there === undefined || spaceOf(there) !== one.space || isRight(one, there) === false) return differs(one.name);
  const found = now.map(({ there }) => there).filter((there) => there !== undefined);
  return ready(work, program, found, isAlready);
}

/** Whether containers can be started from their image, as Cloudflare says of each application how many it could and
 *  couldn't. */
// canon:r5n5sz — A member whose upload fails is left unbound, never bound to nothing, and no success is reported over it
async function ready(work: Work, program: ProgramName, there: readonly Fields[], isAlready: boolean): Promise<Ended> {
  const counts = there.map(({ health }) =>
    isFields(health) && isFields(health["instances"]) ? health["instances"] : {},
  );
  const count = (of: string): number =>
    counts.reduce((sum, one) => sum + (typeof one[of] === "number" ? one[of] : 0), 0);
  if (count("failed") > 0 && count("active") === 0) return { is: "without", why: "image" };
  const what = `containers:${program}`;
  // What an earlier request of this work put up, and this one waited for, is done now.
  if (count("starting") + count("scheduling") === 0)
    return isAlready && work.state.waits?.for !== what ? { is: "already" } : FINISHED;
  const waited = await work.waitedFor(what);
  if (!waited.ok) return waited;
  if (waited.value >= IMAGE_WAITED) return { is: "without", why: "image" };
  return { is: "working", progress: { waits_for: "image", seconds: waited.value, most: IMAGE_WAITED } };
}
