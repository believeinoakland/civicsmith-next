// Whether a file that changed while a task ran bears on it: its pass is kept where none does. It goes by what the task's
// hash rests on (README), and where that can't be told the file bears on it.

import { matchesGlob } from "node:path";
import { LIST } from "./beneath.ts";
import { WORDS } from "./changes.ts";
import { FROM_ROOT, type Package, restsOn } from "./packages.ts";
import { TESTS } from "./reaches.ts";
import { packageOf } from "./rests.ts";

/** The tests of what is no package, as the canon's tool: nothing but they themselves rests on them. */
const TESTS_OF_TOOLS = /^tools\/[^/]+\/test\//;

/** What the hash of any program holds without the file being among those it counts (rests.ts): a package.json says which
 *  file an import is. */
const SETTINGS = /^(?:pnpm-lock\.yaml|pnpm-workspace\.yaml|\.npmrc|tsconfig\.json|(?:.+\/)?package\.json)$/;

const isUnder = (file: string, place: string): boolean => file.startsWith(`${place}/`) || matchesGlob(file, place);
const outside = ({ tasks }: Package): string[] =>
  Object.values(tasks)
    .flatMap((task) => task?.inputs ?? [])
    .flatMap((input) => (input.startsWith(FROM_ROOT) ? [input.slice(FROM_ROOT.length)] : []));

export type Bearing = {
  /** Whether the file bears on the task of the package in that folder. */
  readonly onTask: (folder: string, task: string, file: string) => boolean;
  /** Whether it bears on a test file, or a check program, that runs by itself and counts the files given. */
  readonly onFile: (its: { readonly file: string; readonly files: readonly string[] }, file: string) => boolean;
};

/** Tells it of the packages of the checkout at `root`, read, as the lists of what each rests on (beneath.ts), after the
 *  watch began: a package.json or turbo.json that changed since bears on whatever stood above it. With `isWhole` the
 *  tests rest on all the code beneath them. */
// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
export function bearingOn(
  root: string,
  packages: readonly Package[],
  listOf: (folder: string) => string,
  isWhole = false,
): Bearing {
  const byName = new Map(packages.map((each) => [each.manifest.name, each]));
  const byFolder = new Map(packages.map((each) => [each.folder, each]));
  const ownerOf = (file: string): Package | undefined =>
    byFolder.get(file.split("/", 3).join("/")) ?? byFolder.get(file.split("/", 2).join("/"));
  const read = new Map<Package, ReturnType<typeof readOf>>();
  function readOf(own: Package) {
    const declared = outside(own);
    // Whoever declares the whole folder of another counts that one's list as well (rests.ts).
    const lent = packages.filter(
      (other) =>
        other !== own && declared.some((place) => isUnder(`${other.folder}/${LIST.replace(/^\./, "")}`, place)),
    );
    const beneath = new Set([own, ...lent].flatMap((each) => [...restsOn(each, byName)]).concat(lent));
    const lines = [own, ...lent].flatMap(({ folder }) => listOf(folder).split("\n"));
    const named = new Set(lines.map((line) => line.replace(/^\S+ /, "").replace(/, whole$/, "")));
    return { declared, beneath, named, lists: new Set([own, ...lent].map(({ folder }) => `${folder}/${LIST}`)) };
  }
  const onTask = (folder: string, task: string, file: string): boolean => {
    const own = byFolder.get(folder);
    if (own === undefined) return true;
    const its = read.get(own) ?? readOf(own);
    read.set(own, its);
    const { declared, beneath, named, lists } = its;
    if (file.endsWith(`/${LIST}`)) return lists.has(file);
    if (declared.some((place) => isUnder(file, place))) return true;
    const isTest = /^(test(:|$)|walk$)/.test(task);
    // A type check rests on those beneath with all that they declare.
    if (!isTest && [...beneath].some((each) => outside(each).some((at) => isUnder(file, at)))) return true;
    if (WORDS.test(file)) return false;
    const owner = ownerOf(file);
    if (owner === undefined) return !TESTS_OF_TOOLS.test(file);
    if (owner === own) return true;
    if (!beneath.has(owner)) return false;
    if (!isTest || named.has(file)) return true;
    const place = file.slice(owner.folder.length + 1);
    // The code behind a contract counts for no test above it, but for what the contract takes from it, which is named.
    return !place.startsWith("test/") && (isWhole || !owner.hasContract || !place.startsWith("src/"));
  };
  return {
    onTask,
    onFile: ({ file: program, files }, file) => {
      const own = packageOf(root, program, packages);
      // The files that any other program counts are looked at one by one (single.ts).
      if (own === undefined) return SETTINGS.test(file);
      const isOther = TESTS.test(file) && own.files.includes(file) && !files.includes(file);
      return !isOther && onTask(own.folder, "test", file);
    },
  };
}
