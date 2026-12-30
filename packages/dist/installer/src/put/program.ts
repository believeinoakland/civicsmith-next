// Putting one program up: its script and modules, what it is bound to, and what it serves; and reading all of it back.
import type { ProgramName, ReleasedFile } from "@civicsmith/dist-bundler";
import { sha256 } from "@civicsmith/kernel-grammar";
import { bindingsIn } from "../account.ts";
import { at, type Failed, type Said } from "../cloudflare/call.ts";
import { containersOf, nameOf, othersTags, tagsOf } from "../cloudflare/names.ts";
import { base64url, digestOf, type Fields, isFields, listIn } from "../read.ts";
import { differs, type Ended, FINISHED, taken } from "../work/ends.ts";
import type { MadeImage, Work } from "../work/work.ts";
import { fileOf, sendAssets } from "./assets.ts";
import { boundTo } from "./bindings.ts";
import { type Assets, amissIn, type Form, metadataOf, type UploadedContainers } from "./form.ts";
import { valuesFor } from "./values.ts";

const SECRET_BYTES = 32;

const scriptOf = ({ plan }: Work, program: ProgramName): string =>
  at`/accounts/${plan.account}/workers/scripts/${nameOf(plan.name, program)}`;

/** The images made in the account that a program's containers are started from, each by its name with where it stands. */
const imagesMade = ({ release, state }: Work, program: ProgramName): Readonly<Record<string, string>> =>
  Object.fromEntries(
    release.programs[program].settings.images
      .filter((image): image is MadeImage => image.from === "made_in_account")
      .flatMap(({ name }) => {
        const address = state.images[name];
        return address === undefined ? [] : [[name, address]];
      }),
  );

/** The containers that a program's upload names. A class whose program chooses the image has none while no image is. */
export function containersNamed(work: Work, program: ProgramName): readonly UploadedContainers[] {
  const images = imagesMade(work, program);
  return work.release.programs[program].settings.containers.flatMap((one): UploadedContainers[] => {
    const named = { name: containersOf(work.plan.name, program, one.class), class_name: one.class };
    if (one.policy === "default") return [named];
    return Object.keys(images).length === 0 ? [] : [{ ...named, images }];
  });
}

// ---- reading back ----

/** The id of the version of a Worker that answers every request, `null` where that isn't one, or can't be told. */
async function versionOf(work: Work, program: ProgramName): Promise<Said<string | null>> {
  const said = await work.permission.ask(work.reach, `${scriptOf(work, program)}/deployments`);
  if (!said.ok) return said;
  const [latest] = listIn(isFields(said.value) ? said.value["deployments"] : null);
  const [version, ...more] = listIn(isFields(latest) ? latest["versions"] : null);
  const id = isFields(version) && more.length === 0 ? version["version_id"] : null;
  return { ok: true, value: typeof id === "string" ? id : null };
}

/** The name of the first module that isn't in the account as the release has it, or `null`. */
async function alteredIn(work: Work, program: ProgramName): Promise<Said<string | null>> {
  const said = await work.permission.modules(work.reach, `${scriptOf(work, program)}/content/v2`);
  if (!said.ok) return said;
  const wanted = modulesOf(work, program);
  const wrong = wanted.find(({ name, file }) => {
    const bytes = said.value.get(name);
    return bytes === undefined || sha256(bytes) !== file.sha256;
  });
  const more = [...said.value.keys()].find((name) => !wanted.some((one) => one.name === name));
  return { ok: true, value: wrong?.name ?? more ?? null };
}

/** What a program is put up from: its script, and the modules beside it under their own names. */
function modulesOf(
  { release }: Work,
  program: ProgramName,
): readonly { readonly name: string; readonly file: ReleasedFile }[] {
  const { settings, script, files } = release.programs[program];
  const beside = files.filter(({ kind }) => kind === "module_wasm" || kind === "module_data");
  return [{ name: settings.module, file: script }, ...beside.map((file) => ({ name: file.path, file }))];
}
const TYPES: Partial<Readonly<Record<ReleasedFile["kind"], string>>> = {
  script: "application/javascript+module",
  module_wasm: "application/wasm",
  module_data: "application/octet-stream",
};

/** Whether a program's bytes are the release's. They are read once for each of Cloudflare's versions of the Worker. */
// canon:zpfv0m — A deploy verified is not a build serving: each step is read back, not believed
async function bytesAmiss(work: Work, program: ProgramName): Promise<Said<string | null>> {
  const version = await versionOf(work, program);
  if (!version.ok) return version;
  if (version.value !== null && work.state.versions[program] === version.value) return { ok: true, value: null };
  const altered = await alteredIn(work, program);
  if (!altered.ok || altered.value !== null || version.value === null) return altered;
  const noted = await work.note({ versions: { ...work.state.versions, [program]: version.value } });
  return noted.ok ? altered : noted;
}

// ---- putting it up ----

type Prepared = { readonly form: Form; readonly secrets: readonly string[] };

async function prepared(work: Work, program: ProgramName, held: Fields | null): Promise<Prepared | Ended> {
  const values = await valuesFor(work);
  if (!("value" in values)) return values;
  const { settings } = work.release.programs[program];
  const { bindings, secrets } = boundTo(settings, {
    copy: work.plan.name,
    values: values.value,
    held: held === null ? [] : bindingsIn(held),
    there: new Set(["main", ...work.members()] as const),
    draw: () => base64url(work.reach.random(SECRET_BYTES)),
  });
  const containers = containersNamed(work, program);
  const own = tagsOf({ copy: work.plan.name, part: program, release: work.release.version, finished: null });
  const marks = [...own, ...othersTags(listIn(held?.["tags"]))];
  // What the containers are started from is told by no reading of a Worker's settings, so the Worker says it itself.
  const images = containers.flatMap((one) => (one.images === undefined ? [] : [one]));
  const tags = images.length === 0 ? marks : [...marks, `civicsmith:images=${await digestOf(JSON.stringify(images))}`];
  return { form: { settings, bindings, tags, containers }, secrets };
}

async function upload(work: Work, program: ProgramName, { form, secrets }: Prepared): Promise<Ended> {
  const marks = work.marksOf(program);
  let assets: Assets | null = null;
  if (form.settings.interface !== null) {
    // Those of this release went up in one upload with the program that says it is of this release.
    const isThere = typeof marks === "object" && marks.release === work.release.version;
    const sent = isThere ? "kept" : await sendAssets(work, program);
    if (sent !== "kept" && !("jwt" in sent)) return sent;
    assets = sent;
  }
  const body = new FormData();
  body.append("metadata", new Blob([JSON.stringify(metadataOf(form, assets))], { type: "application/json" }));
  for (const { name, file } of modulesOf(work, program)) {
    const bytes = await fileOf(work.release, file);
    if (!("byteLength" in bytes)) return bytes;
    body.append(name, new Blob([bytes.slice()], { type: TYPES[file.kind] ?? "application/octet-stream" }), name);
  }
  // `strict`: where a binding that is to be kept isn't there after all, nothing is put up.
  const put = await work.permission.ask(work.reach, `${scriptOf(work, program)}?bindings_inherit=strict`, {
    ...{ method: "PUT", body, secrets: [...secrets, ...(assets === null || assets === "kept" ? [] : [assets.jwt])] },
  });
  if (!put.ok) return put;
  work.didPut(program);
  return FINISHED;
}

/** Has a Worker be reached from outside only where its release says so and it was opened, and never by an address of one
 *  of its versions. Answers whether that was so already. */
async function closed(work: Work, program: ProgramName): Promise<Said<boolean>> {
  const path = `${scriptOf(work, program)}/subdomain`;
  const { hasAddress } = work.release.programs[program].settings;
  const is = await work.permission.ask(work.reach, path);
  if (!is.ok) return is;
  const { enabled, previews_enabled: previews } = isFields(is.value) ? is.value : {};
  if (previews === false && (enabled === false || hasAddress)) return { ok: true, value: true };
  const body = { enabled: enabled === true && hasAddress, previews_enabled: false };
  const put = await work.permission.ask(work.reach, path, { method: "POST", body, again: true });
  return put.ok ? { ok: true, value: false } : put;
}

/** Sets when a Worker runs by itself. Answers whether that was so already. */
async function scheduled(work: Work, program: ProgramName): Promise<Said<boolean>> {
  const path = `${scriptOf(work, program)}/schedules`;
  const { schedules } = work.release.programs[program].settings;
  const said = await work.permission.ask(work.reach, path);
  if (!said.ok) return said;
  const there = listIn(isFields(said.value) ? said.value["schedules"] : said.value).map((one) =>
    isFields(one) ? one["cron"] : null,
  );
  if ([...there].sort().join() === [...schedules].sort().join()) return { ok: true, value: true };
  const put = await work.permission.ask(work.reach, path, { method: "PUT", body: schedules.map((cron) => ({ cron })) });
  return put.ok ? { ok: true, value: false } : put;
}

/** Puts a program up where it isn't there as the release says, and reads it back. Its set times come last, so nothing of
 *  it runs before all of it is right. */
// canon:ttc9ca — A step is "already done" only when the whole deployed state matches the release
// canon:hcz2z9 — No install overwrites another instance's fleet
export async function putProgram(work: Work, program: ProgramName): Promise<Ended> {
  if (work.marksOf(program) === "other") return taken(nameOf(work.plan.name, program));
  const held = await work.settingsOf(program);
  if (!held.ok) return held;
  const all = await prepared(work, program, held.value);
  if (!("form" in all)) return all;
  let isAlready = held.value !== null && amissIn(all.form, held.value) === null;
  if (isAlready) {
    const bytes = await bytesAmiss(work, program);
    if (!bytes.ok) return bytes;
    isAlready = bytes.value === null;
  }
  if (!isAlready) {
    const put = await upload(work, program, all);
    if (!("is" in put) || put.is !== "done") return put;
    const after = await readBack(work, program, all.form);
    if (after !== null) return after;
  }
  for (const set of [closed, scheduled]) {
    const wasSo = await set(work, program);
    if (!wasSo.ok) return wasSo;
    if (wasSo.value) continue;
    work.changed();
    isAlready = false;
    const now = await set(work, program);
    if (!now.ok) return now;
    if (!now.value) return differs(set === closed ? "address" : "schedule");
  }
  return isAlready ? { is: "already" } : FINISHED;
}

async function readBack(work: Work, program: ProgramName, form: Form): Promise<Ended | Failed | null> {
  const now = await work.settingsNow(program);
  if (!now.ok) return now;
  const amiss = amissIn(form, now.value) ?? null;
  if (amiss !== null) return differs(amiss);
  const bytes = await bytesAmiss(work, program);
  if (!bytes.ok) return bytes;
  return bytes.value === null ? null : differs(bytes.value);
}
