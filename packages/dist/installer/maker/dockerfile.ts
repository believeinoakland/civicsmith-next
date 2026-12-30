// What a release's Dockerfile says, read whole before anything is made: which stages the image needs, and what is done in
// each, every name of a variable already replaced. It knows the eight instructions that a release's Dockerfiles use, in
// the forms they use them in, and refuses any other: what it would pass over would be missing from the image.

export type Mount = { readonly from: number; readonly source: string; readonly target: string };
/** One thing to be done in a stage. Every place in the image is written from its root. */
export type Act =
  | { readonly do: "folder"; readonly path: string }
  | {
      readonly do: "run";
      readonly command: string;
      readonly mounts: readonly Mount[];
      /** The arguments, to which what the base says of the same name yields, and what the Dockerfile says, which doesn't. */
      readonly args: Readonly<Record<string, string>>;
      readonly env: Readonly<Record<string, string>>;
      /** Where it runs, `null` for where its base says. */
      readonly dir: string | null;
    }
  /** Files of the release. `into` says that `to` is a folder, or is to be taken for one where it is one. */
  | { readonly do: "put"; readonly files: readonly Put[]; readonly mode: number | null }
  /** Something of another stage: what a folder holds, or a file. */
  | {
      readonly do: "take";
      readonly from: number;
      readonly source: string;
      readonly to: string;
      readonly isInto: boolean;
      readonly mode: number | null;
    };
export type Put = { readonly from: string; readonly to: string };

/** What an image says of itself beside its files, as far as its Dockerfile does. */
export type Says = {
  readonly env: Readonly<Record<string, string>>;
  readonly dir: string | null;
  readonly command: readonly string[] | null;
  readonly ports: readonly string[];
};
export type Stage = {
  /** The image it begins from, held to its digest, or the stage. */
  readonly from: { readonly image: string; readonly digest: string } | { readonly stage: number };
  readonly acts: readonly Act[];
  readonly says: Says;
};
/** The stages an image needs, by their place in the Dockerfile, in the order they are made in. */
export type Making = { readonly stages: ReadonlyMap<number, Stage>; readonly last: number };

export type DockerfileRefused = { readonly ok: false; readonly code: "dockerfile_refused"; readonly line: string };

class Refused extends Error {}
const refuse = (line: string): never => {
  throw new Refused(line);
};

type Line = { readonly word: string; readonly rest: string; readonly whole: string };
type Written = { readonly name: string | null; readonly from: string; readonly lines: readonly Line[] };

/** The instructions, each on one line: a comment is dropped, within one that goes on too. Of two backslashes at the end
 *  of a line the last doesn't have it go on. */
const linesOf = (text: string): readonly Line[] =>
  text
    .split("\n")
    .filter((line) => !/^\s*(?:#|$)/.test(line))
    .join("\n")
    .replaceAll(/(^|[^\\])\\[ \t]*\n/gm, "$1")
    .split("\n")
    .filter((line) => line.trim() !== "")
    .map((line) => {
      // One that goes on where nothing follows.
      if (/(?:^|[^\\])\\[ \t]*$/.test(line)) return refuse(line.trim());
      const [, word = "", rest = ""] = /^\s*([A-Za-z]+)\s+(.*?)\s*$/.exec(line) ?? refuse(line);
      return { word: word.toUpperCase(), rest, whole: line.trim() };
    });

function writtenIn(text: string): readonly Written[] {
  // Two kinds of comment at the top are none: they have the rest read otherwise.
  const [, otherwise] = /^(?:\s*#[^\n]*\n)*?\s*(#[ \t]*(?:escape|syntax)[ \t]*=[^\n]*)/i.exec(text) ?? [];
  if (otherwise !== undefined) return refuse(otherwise);
  const stages: { name: string | null; from: string; lines: Line[] }[] = [];
  for (const line of linesOf(text)) {
    if (line.word !== "FROM") {
      (stages.at(-1) ?? refuse(line.whole)).lines.push(line);
      continue;
    }
    const [, from = "", name = null] =
      /^([^\s$-]\S*)(?:\s+[Aa][Ss]\s+([a-z][\w.-]*))?$/.exec(line.rest) ?? refuse(line.whole);
    if (name !== null && stages.some((one) => one.name === name)) return refuse(line.whole);
    stages.push({ name, from, lines: [] });
  }
  return stages;
}

/** A place written from the root, without steps that lead nowhere or upward. */
function placeIn(dir: string | null, path: string, line: string): string {
  if (!path.startsWith("/") && dir === null) return refuse(line);
  const steps: string[] = [];
  for (const step of (path.startsWith("/") ? path : `${dir}/${path}`).split("/")) {
    if (step === "..") return refuse(line);
    if (step !== "" && step !== ".") steps.push(step);
  }
  return `/${steps.join("/")}`;
}

/** The flags an instruction begins with, and what follows them. */
function flagsOf(rest: string): { readonly flags: readonly (readonly [string, string])[]; readonly after: string } {
  const flags: (readonly [string, string])[] = [];
  let after = rest;
  for (;;) {
    const found = /^--([a-z-]+)(?:=(\S+))?\s+(.*)$/.exec(after);
    if (found === null) return { flags, after };
    flags.push([found[1] ?? "", found[2] ?? ""]);
    after = found[3] ?? "";
  }
}

const NOTHING: Says = { env: {}, dir: null, command: null, ports: [] };

/** The files of the release that a source names, each with its place below where it goes. */
function sourcesOf(source: string, files: readonly string[], line: string): readonly Put[] {
  const wanted = source.replace(/^\.\//, "").replace(/\/$/, "");
  if (wanted.startsWith("/") || wanted.split("/").includes("..") || /[?[\]\\]/.test(wanted)) return refuse(line);
  const nameOf = (path: string): string => path.slice(path.lastIndexOf("/") + 1);
  if (files.includes(wanted)) return [{ from: wanted, to: nameOf(wanted) }];
  const pattern = new RegExp(
    `^${wanted
      .split("*")
      .map((text) => text.replace(/[.+$()|^{}]/g, "\\$&"))
      .join("[^/]*")}$`,
  );
  // A folder that a pattern names would have to give what it holds, and isn't among the files.
  const isFolders = (path: string): boolean =>
    path.split("/").some((_, at, steps) => at > 0 && pattern.test(steps.slice(0, at).join("/")));
  if (wanted.includes("*") && files.some(isFolders)) return refuse(line);
  const found = wanted.includes("*")
    ? files.filter((path) => pattern.test(path)).map((path) => ({ from: path, to: nameOf(path) }))
    : files
        .filter((path) => path.startsWith(`${wanted}/`))
        .map((path) => ({ from: path, to: path.slice(wanted.length + 1) }));
  return found.length > 0 ? found : refuse(line);
}

/** What a Dockerfile has done for one of its stages, `given` being the arguments and `files` the release's files. */
class Reader {
  readonly #written: readonly Written[];
  readonly #given: Readonly<Record<string, string>>;
  readonly #files: readonly string[];
  readonly stages = new Map<number, Stage>();
  /** The arguments of each stage, which one that begins from it has too. */
  readonly #args = new Map<number, Readonly<Record<string, string>>>();

  constructor(text: string, given: Readonly<Record<string, string>>, files: readonly string[]) {
    this.#written = writtenIn(text);
    this.#given = given;
    this.#files = files;
  }

  placeOf(target: string | null): number {
    const place = target === null ? this.#written.length - 1 : this.#written.findIndex(({ name }) => name === target);
    return place >= 0 ? place : refuse(target ?? "FROM");
  }

  /** Reads a stage, with those that it needs before it. */
  needs(place: number): Stage {
    const known = this.stages.get(place);
    if (known !== undefined) return known;
    const { from: written, lines } = this.#written[place] ?? refuse("FROM");
    const [, image, digest] = /^([a-z0-9][\w./:-]*)@(sha256:[0-9a-f]{64})$/.exec(written) ?? [];
    const from =
      image !== undefined && digest !== undefined
        ? { image, digest }
        : { stage: this.#before(written, place, written) };
    const says = "stage" in from ? this.needs(from.stage).says : NOTHING;
    const stage = this.#read(from, says, lines, place);
    this.stages.set(place, stage);
    return stage;
  }

  /** The place of a stage named, which must stand before the one that names it. */
  #before(name: string, place: number, line: string): number {
    const at = this.#written.findIndex((one) => one.name === name);
    return at >= 0 && at < place ? at : refuse(line);
  }

  #read(from: Stage["from"], base: Says, lines: readonly Line[], place: number): Stage {
    const args: Record<string, string> = { ...("stage" in from ? this.#args.get(from.stage) : {}) };
    const acts: Act[] = [];
    let says = base;
    for (const { word, rest, whole } of lines) {
      const full = (text: string): string => {
        const written = text.replaceAll(/\$(?:\{(\w+)\}|(\w+))/g, (_, one, other) => {
          const name = String(one ?? other);
          return says.env[name] ?? args[name] ?? refuse(whole);
        });
        return /["'`\\$]/.test(written) ? refuse(whole) : written;
      };
      const stageOf = (name: string): number => {
        const at = this.#before(name, place, whole);
        this.needs(at);
        return at;
      };
      switch (word) {
        case "ARG": {
          const [, name = "", , usual] = /^(\w+)(=([^\s"'\\$]*))?$/.exec(rest) ?? refuse(whole);
          // One that nobody gives is empty, or something that Docker gives by itself. And of an argument and a variable of
          // one name the later holds for Docker.
          if (Object.hasOwn(says.env, name)) return refuse(whole);
          args[name] = this.#given[name] ?? usual ?? refuse(whole);
          break;
        }
        case "ENV": {
          const all = rest.split(/\s+/).map((one) => /^(\w+)=(.*)$/.exec(one) ?? refuse(whole));
          const more = Object.fromEntries(all.map(([, name = "", value = ""]) => [name, full(value)]));
          says = { ...says, env: { ...says.env, ...more } };
          break;
        }
        case "WORKDIR": {
          const dir = placeIn(says.dir, full(rest), whole);
          says = { ...says, dir };
          acts.push({ do: "folder", path: dir });
          break;
        }
        case "EXPOSE":
          says = { ...says, ports: [...says.ports, /^\d+$/.test(rest) ? `${rest}/tcp` : refuse(whole)] };
          break;
        case "CMD":
          says = { ...says, command: wordsIn(rest) ?? refuse(whole) };
          break;
        case "RUN": {
          const { flags, after } = flagsOf(rest);
          const mounts = flags.map(([flag, value]): Mount => {
            const its = Object.fromEntries(
              value.split(",").map((one) => /^([^=]*)=([^=]*)$/.exec(one)?.slice(1) ?? refuse(whole)),
            );
            const { type, from: stage, source, target, ...more } = its as Record<string, string | undefined>;
            const isKnown = flag === "mount" && type === "bind" && Object.keys(more).length === 0;
            if (!isKnown || stage === undefined || source === undefined || target === undefined) return refuse(whole);
            return {
              from: stageOf(stage),
              source: placeIn(null, full(source), whole),
              target: placeIn(null, full(target), whole),
            };
          });
          if (after === "" || after.startsWith("[") || /<<-?["']?\w/.test(after)) return refuse(whole);
          acts.push({ do: "run", command: after, mounts, args: { ...args }, env: says.env, dir: says.dir });
          break;
        }
        case "COPY":
          acts.push(...this.#copied(rest, says.dir, full, stageOf, whole));
          break;
        default:
          return refuse(whole);
      }
    }
    this.#args.set(place, args);
    return { from, acts, says };
  }

  #copied(
    rest: string,
    dir: string | null,
    full: (text: string) => string,
    stageOf: (name: string) => number,
    whole: string,
  ): readonly Act[] {
    const { flags, after } = flagsOf(rest);
    const { from, chmod, ...more } = Object.fromEntries(flags) as Record<string, string | undefined>;
    if (Object.keys(more).length > 0 || new Set(flags.map(([flag]) => flag)).size < flags.length) return refuse(whole);
    if (after.startsWith("[") || after.includes("<<")) return refuse(whole);
    if (chmod !== undefined && !/^0?[0-7]{3}$/.test(chmod)) return refuse(whole);
    const mode = chmod === undefined ? null : Number.parseInt(chmod, 8);
    const words = after.split(/\s+/).map(full);
    const [target = "", sources] = [words.at(-1), words.slice(0, -1)];
    if (sources.length === 0) return refuse(whole);
    const to = placeIn(dir, target, whole);
    const isInto = /(?:^|\/)\.?$/.test(target);
    // What may be several goes into a folder, which is written as one.
    if (!isInto && (sources.length > 1 || sources.some((source) => source.includes("*")))) return refuse(whole);
    if (from !== undefined)
      return sources.map((source): Act => {
        if (/[*?[\]]/.test(source)) return refuse(whole);
        return { do: "take", from: stageOf(from), source: placeIn("/", source, whole), to, isInto, mode };
      });
    const files = sources.flatMap((source) => {
      const found = sourcesOf(source, this.#files, whole);
      const isOne = !isInto && this.#files.includes(source.replace(/^\.\//, ""));
      return found.map((one) => ({ from: one.from, to: isOne ? to : `${to === "/" ? "" : to}/${one.to}` }));
    });
    return [{ do: "put", files, mode }];
  }
}

function wordsIn(text: string): readonly string[] | null {
  try {
    const words: unknown = JSON.parse(text);
    return Array.isArray(words) && words.length > 0 && words.every((word) => typeof word === "string") ? words : null;
  } catch {
    return null;
  }
}

/** Takes a Dockerfile, the stage that is the image (`null` for the last), its arguments and the places of the release's
 *  files, and answers what is to be done, or the line that it isn't read by. An argument that no stage asks for is passed
 *  over, as Docker does. */
// canon:ef9gr8 — Each member reaches a team as one bundled, hashed, signed artifact, and the installer never skips its verification
export function makingOf(
  text: string,
  target: string | null,
  given: Readonly<Record<string, string>>,
  files: readonly string[],
): { readonly ok: true; readonly value: Making } | DockerfileRefused {
  try {
    const reader = new Reader(text, given, files);
    const last = reader.placeOf(target);
    reader.needs(last);
    return { ok: true, value: { stages: reader.stages, last } };
  } catch (failure) {
    if (failure instanceof Refused) return { ok: false, code: "dockerfile_refused", line: failure.message };
    throw failure;
  }
}

/** The release's files that the stages of an image are made from. */
export const filesNeeded = ({ stages }: Making): readonly string[] =>
  [
    ...new Set(
      [...stages.values()].flatMap(({ acts }) =>
        acts.flatMap((act) => (act.do === "put" ? act.files.map(({ from }) => from) : [])),
      ),
    ),
  ].sort();
