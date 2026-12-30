// The maker's Worker in the team's account (`maker/worker.ts`): put up for one image, asked how far it is, and taken away.
import type { ReadFile } from "@civicsmith/dist-bundler";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { type Asked, type MakingFailed, type Told } from "../../maker/wire.ts";
import { workersIn } from "../account.ts";
import { type Asks, addressNameOf, applicationsIn, saysFreePlan, spacesIn } from "../check/there.ts";
import { at, type Said, UNREAD } from "../cloudflare/call.ts";
import { MAKER, MAKER_TAG } from "../cloudflare/names.ts";
import { takeAway } from "../cloudflare/small.ts";
import { askOutside } from "../outside.ts";
import { isFields, jsonIn } from "../read.ts";

/** The two programs, by their names among those that the installer carries (`InstallerBuild.maker`). */
export const [MAKER_WORKER, MAKER_PROGRAM] = ["worker.js", "container.js"] as const;

const CLASS = "Maker";
/** An image of Cloudflare's own, which has Node in it and which no account has to put there; and a machine with room for
 *  the largest image that is made, twice. */
const [BASE, MACHINE] = ["cloudflare/debian-trixie", "standard-3"];

const APPLICATIONS = (account: string): string => at`/accounts/${account}/containers/applications`;

/** Whether the maker's Worker is there, and is the installer's. */
async function helperStands({ permission, reach, account }: Asks): Promise<Said<boolean>> {
  const workers = await workersIn(permission, reach, account);
  if (!workers.ok) return workers;
  const there = workers.value.find(({ name }) => name === MAKER);
  return { ok: true, value: there?.tags.some((tag) => tag.startsWith(MAKER_TAG)) === true };
}

/** Takes the maker's Worker and its containers away, where they are there and are the installer's. */
// canon:hcz2z9 — No install overwrites another instance's fleet
export async function helperGone(asks: Asks): Promise<Said<null>> {
  const { permission, reach, account } = asks;
  const stands = await helperStands(asks);
  if (!stands.ok) return stands;
  if (!stands.value) return { ok: true, value: null };
  const [spaces, applications] = await Promise.all([spacesIn(asks), applicationsIn(asks)]);
  if (!spaces.ok) return spaces;
  // An account that isn't on the paid plan any more tells of no containers. Its Worker goes all the same.
  if (!applications.ok && !saysFreePlan(applications)) return applications;
  const own = new Set(spaces.value.filter(({ worker }) => worker === MAKER).map(({ id }) => id));
  // Its containers first: by the Worker alone they are known to be the installer's.
  for (const { id, space } of applications.ok ? applications.value : []) {
    if (space === null || !own.has(space)) continue;
    const said = await permission.ask(reach, `${APPLICATIONS(account)}${at`/${id}`}`, { method: "DELETE" });
    if (!said.ok && said.status !== 404) return said;
  }
  return takeAway(permission, reach, account, MAKER);
}

/** Takes the maker away, and answers whether it is gone: it isn't where Cloudflare refuses that and it is seen to stand
 *  there still. */
export async function helperCleared(asks: Asks): Promise<Said<boolean>> {
  const gone = await helperGone(asks);
  if (gone.ok) return { ok: true, value: true };
  if (gone.why !== "refused") return gone;
  const stands = await helperStands(asks);
  return stands.ok ? { ok: true, value: !stands.value } : stands;
}

/** Has the maker's Worker be there for the image that `mark` names, reached by whoever has `key`, and answers whether it
 *  can be: not where a Worker of somebody else's has its name. What an earlier request did of it isn't done again. */
export async function helperUp(
  asks: Asks,
  { mark, key, read }: { readonly mark: string; readonly key: string; readonly read: ReadFile },
): Promise<Said<boolean>> {
  const { permission, reach, account } = asks;
  const workers = await workersIn(permission, reach, account);
  if (!workers.ok) return workers;
  const there = workers.value.find(({ name }) => name === MAKER);
  if (there !== undefined && !there.tags.some((tag) => tag.startsWith(MAKER_TAG))) return { ok: true, value: false };
  const script = at`/accounts/${account}/workers/scripts/${MAKER}`;
  if (there?.tags.includes(`${MAKER_TAG}${mark}`) !== true) {
    // One left there by other work holds another image, or is another's to ask.
    const gone = await helperGone(asks);
    if (!gone.ok) return gone;
    const bytes = await read(MAKER_WORKER);
    if (bytes === null) return UNREAD;
    const metadata: JsonValue = {
      main_module: MAKER_WORKER,
      compatibility_date: "2026-12-01",
      bindings: [
        { type: "secret_text", name: "KEY", text: key },
        { type: "durable_object_namespace", name: "MAKER", class_name: CLASS },
      ],
      exports: { [CLASS]: { type: "durable-object", storage: "sqlite" } },
      containers: [{ name: MAKER, class_name: CLASS }],
      tags: [`${MAKER_TAG}${mark}`],
      observability: { enabled: false },
      logpush: false,
    };
    const body = new FormData();
    body.append("metadata", new Blob([JSON.stringify(metadata)], { type: "application/json" }));
    body.append(MAKER_WORKER, new Blob([bytes.slice()], { type: "application/javascript+module" }), MAKER_WORKER);
    const put = await permission.ask(reach, script, { method: "PUT", body, secrets: [key] });
    if (!put.ok) return put;
  }
  const [spaces, applications] = await Promise.all([spacesIn(asks), applicationsIn(asks)]);
  if (!spaces.ok) return spaces;
  if (!applications.ok) return applications;
  const space = spaces.value.find((one) => one.worker === MAKER && one.class === CLASS);
  // It isn't listed yet: whoever asks next goes on from here.
  if (space === undefined) return { ok: true, value: true };
  if (!applications.value.some((one) => one.space === space.id)) {
    const made = await permission.ask(reach, APPLICATIONS(account), {
      method: "POST",
      body: {
        ...{ name: MAKER, scheduling_policy: "default", durable_objects: { namespace_id: space.id } },
        ...{ instances: 0, max_instances: 1, observability: { logs: { enabled: false } } },
        configuration: { image: BASE, instance_type: MACHINE, wrangler_ssh: { enabled: false } },
      },
    });
    if (!made.ok) return made;
  }
  // Nobody else gets an answer there: it asks for its key.
  const opened = await permission.ask(reach, `${script}/subdomain`, {
    ...{ method: "POST", body: { enabled: true, previews_enabled: false }, again: true },
  });
  return opened.ok ? { ok: true, value: true } : opened;
}

const CODES: Readonly<Record<MakingFailed, true>> = {
  ...{ dockerfile_refused: true, base_unread: true, base_altered: true, base_unusable: true, file_absent: true },
  ...{ command_failed: true, defect: true },
};

function toldIn(text: string): Told | null {
  const told = jsonIn(text);
  if (!isFields(told)) return null;
  const { is, digest, code } = told;
  if (is === "idle" || is === "making" || is === "made" || is === "sending") return { is };
  if (is === "sent" && typeof digest === "string") return { is, digest };
  // Whatever it says of a failure, it failed.
  if (is === "failed")
    return { is, code: (Object.keys(CODES).find((one) => one === code) as MakingFailed) ?? "defect" };
  return null;
}

/** How long the maker has to answer, in milliseconds: the first time its container is started meanwhile. */
const ANSWERS = 30_000;

/** Asks the maker, and answers what it said, or `null` where it isn't reached: a new address takes a moment. */
// canon:c08514 — No credential travels in a URL
export async function helperAsked(asks: Asks, key: string, asked: Asked): Promise<Said<Told | null>> {
  const name = await addressNameOf(asks);
  if (!name.ok) return name;
  if (name.value === null) return { ok: true, value: null };
  const answer = await askOutside(asks.reach, `https://${MAKER}.${name.value}.workers.dev/`, {
    ...{ method: "POST", waits: ANSWERS, body: JSON.stringify(asked) },
    headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
  });
  return { ok: true, value: answer?.status === 200 ? toldIn(answer.text) : null };
}
