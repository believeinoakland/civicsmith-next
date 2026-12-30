// The form in which a program is put up, and whether one that is there has that form.
import type { ProgramSettings } from "@civicsmith/dist-bundler";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { bindingsIn } from "../account.ts";
import { type Fields, isFields, listIn } from "../read.ts";
import type { Bound } from "./bindings.ts";

/** The containers of one class, as the upload of its program names them: which they are, and the images that the program
 *  chooses among, each by its name and where it stands. */
export type UploadedContainers = {
  readonly name: string;
  readonly class_name: string;
  readonly images?: Readonly<Record<string, string>>;
};

/** The files served beside a program: those that an upload session took, by its token, or those it has already. */
export type Assets = { readonly jwt: string } | "kept";

export type Form = {
  readonly settings: ProgramSettings;
  readonly bindings: readonly Bound[];
  readonly tags: readonly string[];
  readonly containers: readonly UploadedContainers[];
};

/** What Cloudflare is told of a program beside its script. */
// canon:p762cz — Logs carry codes, keys, ids and measured numbers only
export function metadataOf({ settings, bindings, tags, containers }: Form, assets: Assets | null): JsonValue {
  const { cpuMilliseconds, subrequests, interface: files } = settings;
  const classes = settings.bindings.flatMap((one) => (one.is === "object" ? [one.class] : []));
  const config = {
    run_worker_first: true,
    ...(files?.unknown === "first_page" ? { not_found_handling: "single-page-application" } : {}),
  };
  return {
    main_module: settings.module,
    bindings,
    compatibility_date: settings.compatibilityDate,
    compatibility_flags: settings.compatibilityFlags,
    tags,
    observability: { enabled: settings.requestLogs },
    logpush: false,
    ...(cpuMilliseconds === null && subrequests === null
      ? {}
      : {
          limits: {
            ...(cpuMilliseconds === null ? {} : { cpu_ms: cpuMilliseconds }),
            ...(subrequests === null ? {} : { subrequests }),
          },
        }),
    ...(classes.length === 0
      ? {}
      : { exports: Object.fromEntries(classes.map((name) => [name, { type: "durable-object", storage: "sqlite" }])) }),
    ...(containers.length === 0 ? {} : { containers }),
    ...(assets === null
      ? {}
      : assets === "kept"
        ? { keep_assets: true, assets: { config } }
        : { assets: { ...assets, config } }),
  };
}

const sameBinding = (wanted: Bound, there: Fields): boolean =>
  wanted.type === "inherit" ||
  // A secret's text is told by nobody.
  Object.entries(wanted).every(
    ([name, value]) => there[name] === value || (wanted.type === "secret_text" && name === "text"),
  );

/** Takes the form a program should have and how the one there is set, and answers the name of the first thing that is
 *  otherwise, or `null`. */
// canon:ttc9ca — A step is "already done" only when the whole deployed state matches the release
export function amissIn({ settings, bindings, tags }: Form, there: Fields): string | null {
  const said = bindingsIn(there);
  const wrong = bindings.find((one) => !said.some((other) => other["name"] === one.name && sameBinding(one, other)));
  if (wrong !== undefined) return wrong.name;
  const more = said.find(({ name }) => !bindings.some((one) => one.name === name));
  if (more !== undefined) return String(more["name"]);
  if (there["compatibility_date"] !== settings.compatibilityDate) return "compatibility_date";
  const flags = [...listIn(there["compatibility_flags"])].sort().join();
  if (flags !== [...settings.compatibilityFlags].sort().join()) return "compatibility_flags";
  const limits = isFields(there["limits"]) ? there["limits"] : {};
  if (settings.cpuMilliseconds !== null && limits["cpu_ms"] !== settings.cpuMilliseconds) return "cpu_ms";
  if (settings.subrequests !== null && limits["subrequests"] !== settings.subrequests) return "subrequests";
  const logs = there["observability"];
  if (there["logpush"] === true || (isFields(logs) && logs["enabled"] === true)) return "logs";
  const marked = listIn(there["tags"]);
  return tags.every((tag) => marked.includes(tag)) ? null : "tags";
}
