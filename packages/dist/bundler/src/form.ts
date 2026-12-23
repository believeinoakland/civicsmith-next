// The form of what this package reads from a file: a program's settings, and what a release is made from. Both are held
// whole to their types, by hand, since nothing typed them where they come from. Nothing here is Node's.
import { releaseNoticeStatement } from "@civicsmith/found-signatures";
import type {
  ContainerSettings,
  GatewaySettings,
  InstalledSecret,
  InstalledValue,
  InterfaceSettings,
  Making,
  ProgramBinding,
  ProgramSettings,
  PublishedImage,
  ReleasedImage,
  ReleaseGiven,
  Source,
} from "../contract.ts";
import { PROGRAM_NAMES } from "./names.ts";

type Is = (value: unknown) => boolean;
/** A check for each field of a type, so that the compiler asks for one where a field is added. */
type Fields<T> = Readonly<Record<keyof T, Is>>;

const text: Is = (value) => typeof value === "string";
const flag: Is = (value) => typeof value === "boolean";
const count: Is = (value) => Number.isSafeInteger(value) && (value as number) >= 0;
const only =
  (...values: readonly unknown[]): Is =>
  (value) =>
    values.includes(value);
const like =
  (pattern: RegExp): Is =>
  (value) =>
    typeof value === "string" && pattern.test(value);
const orNull =
  (is: Is): Is =>
  (value) =>
    value === null || is(value);
const each =
  (is: Is): Is =>
  (value) =>
    Array.isArray(value) && value.every(is);
const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const valuesOf =
  (is: Is): Is =>
  (value) =>
    isObject(value) && Object.values(value).every(is);
/** An object with these fields and no other: one that is not known here says what this version would pass over. */
const shape =
  <T>(fields: Fields<T>): Is =>
  (value) =>
    isObject(value) &&
    Object.keys(value).length === Object.keys(fields).length &&
    Object.entries<Is>(fields).every(([name, is]) => Object.hasOwn(value, name) && is(value[name]));
/** One of several shapes, by what the field named says it is. */
const byField =
  (field: string, shapes: Readonly<Record<string, Is>>): Is =>
  (value) => {
    const which = isObject(value) ? value[field] : undefined;
    return typeof which === "string" && Object.hasOwn(shapes, which) && shapes[which]?.(value) === true;
  };
const namesOf = (names: Readonly<Record<string, true>>): Is => only(...Object.keys(names));

// ---- a program's settings ----

const installedValue = namesOf({
  version: true,
  short_name: true,
  store_location: true,
  store_generation: true,
  address: true,
  keyholder_address: true,
  own_hosts: true,
  profiles: true,
  fetch_appetite: true,
  federated_accounts: true,
  accounts: true,
  registrations: true,
  ai_gateway: true,
  search_gateway: true,
  key_store: true,
  installed_programs: true,
  sheet_recompute: true,
} satisfies Record<InstalledValue, true>);
const installedSecret = namesOf({
  drawn: true,
  operator: true,
  one_time_password: true,
  signing_key: true,
  given: true,
} satisfies Record<InstalledSecret, true>);
const program = only(...PROGRAM_NAMES);

type Bound<K extends ProgramBinding["is"]> = Extract<ProgramBinding, { is: K }>;
const bound = <K extends ProgramBinding["is"]>(is: K, its: Omit<Fields<Bound<K>>, "name" | "needed" | "is">): Is =>
  shape({ name: text, needed: flag, is: only(is), ...its });
const binding = byField("is", {
  object: bound("object", { class: text }),
  files: bound("files", { store: only("captured", "published") }),
  program: bound("program", { program, entrypoint: orNull(text) }),
  value: bound("value", { value: installedValue }),
  text: bound("text", { text }),
  secret: bound("secret", { secret: installedSecret }),
  ai: bound("ai", {}),
  private_network: bound("private_network", {}),
} satisfies Record<ProgramBinding["is"], Is>);

const containerFields = { class: text, images: each(text), shell: only(false), logs: only(false) };
const container = byField("policy", {
  default: shape<Extract<ContainerSettings, { policy: "default" }>>({
    ...containerFields,
    policy: only("default"),
    machine: text,
    most: count,
  }),
  "durable-object": shape<Extract<ContainerSettings, { policy: "durable-object" }>>({
    ...containerFields,
    policy: only("durable-object"),
  }),
} satisfies Record<ContainerSettings["policy"], Is>);

const image = byField("from", {
  published: shape<Extract<ReleasedImage, { from: "published" }>>({
    name: text,
    from: only("published"),
    address: text,
  }),
  made_in_account: shape<Extract<ReleasedImage, { from: "made_in_account" }>>({
    name: text,
    from: only("made_in_account"),
    dockerfile: text,
    target: orNull(text),
    arguments: valuesOf(text),
    supplied: flag,
    version: orNull(text),
  }),
} satisfies Record<ReleasedImage["from"], Is>);

const gateway = shape<GatewaySettings>({
  gateway: only("ai_gateway", "search_gateway"),
  settings: valuesOf((value) => typeof value === "boolean" || typeof value === "number"),
  providers: each(shape<GatewaySettings["providers"][number]>({ slug: text, name: text, base: text })),
});

const unknownAddress = only("first_page", "absent");
const settings = shape<ProgramSettings>({
  format: only("civicsmith-settings/1"),
  program,
  module: text,
  compatibilityDate: text,
  compatibilityFlags: each(text),
  cpuMilliseconds: orNull(count),
  subrequests: orNull(count),
  requestLogs: only(false),
  schedules: each(text),
  hasAddress: flag,
  calledAs: orNull(text),
  bindings: each(binding),
  containers: each(container),
  images: each(image),
  gateways: each(gateway),
  interface: orNull(
    shape<InterfaceSettings>({ binding: only("ASSETS"), programFirst: only(true), unknown: unknownAddress }),
  ),
});

/** Whether what a file holds is a program's settings, whole and in the one form this version knows. */
// canon:z4kz1j — Product packages are written in strict TypeScript
export const isSettings = (value: unknown): value is ProgramSettings => settings(value);

// ---- how a release was made ----

const commit = like(/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/);
const making = shape<Making>({ commit: orNull(commit), bundler: only("civicsmith-bundler/1"), esbuild: text });
export const isMaking = (value: unknown): value is Making => making(value);

// ---- what a release is made from ----

/** An `https` address written as it is read, so that no part of one that a reader would drop or change is in it. */
function isAddress(value: unknown): boolean {
  if (typeof value !== "string" || !URL.canParse(value) || /[?#]|\/$/.test(value)) return false;
  const { protocol, username, password, pathname, href } = new URL(value);
  if (protocol !== "https:" || username !== "" || password !== "") return false;
  return href === (pathname === "/" ? `${value}/` : value);
}
const isHost: Is = (value) => isAddress(value) && new URL(value as string).origin === value;

const publishedImage = shape<PublishedImage>({
  name: text,
  digest: like(/^sha256:[0-9a-f]{64}$/),
  builtFrom: like(/^[0-9a-f]{64}$/),
});

/** The first field of what is given that does not have its form, or `null`; `images` are the names there are. */
export function malformedIn(value: unknown, images: readonly string[]): string | null {
  if (!isObject(value)) return "given";
  const given = value as { readonly [Field in keyof ReleaseGiven]?: unknown };
  if (!isObject(given.notes)) return "notes";
  const stated = releaseNoticeStatement({ ...given.notes, manifest: "0".repeat(64) });
  if (!stated.ok) return stated.field;
  if (!isObject(given.interface) || !text(given.interface.folder)) return "interface.folder";
  if (!unknownAddress(given.interface.unknown)) return "interface.unknown";
  if (!orNull(shape<NonNullable<ReleaseGiven["list"]>>({ text, signature: text }))(given.list)) return "list";
  if (given.service !== null) {
    if (!isObject(given.service) || !isHost(given.service.address)) return "service.address";
    if (!like(/^[A-Za-z0-9_-]{43}$/)(given.service.resultsKey)) return "service.resultsKey";
  }
  if (!isAddress(given.publishedAt)) return "publishedAt";
  if (!each(publishedImage)(given.images)) return "images";
  const named = (given.images as readonly PublishedImage[]).map(({ name }) => name);
  if (new Set(named).size !== named.length || !named.every((name) => images.includes(name))) return "images";
  return orNull(shape<Source>({ commit }))(given.source) ? null : "source";
}
