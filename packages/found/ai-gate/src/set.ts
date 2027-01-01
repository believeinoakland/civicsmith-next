// Draws a set of items and its answers from a secret.

import type {
  Expect,
  Item,
  ItemSet,
  SecretTooShort,
  SetAnswers,
  SizeInvalid,
  Through,
  VersionOther,
  WordsTold,
} from "../contract.ts";
import { Draws } from "./draws.ts";
import { FORMS, makeItem } from "./forms.ts";
import { madeOf } from "./through.ts";

// "<items>-<scoring>.<words>". What stands behind the dot is the version of the words an AI is told, as `fleet/agent` works it
// out from them, whose test holds the two alike: so no word changes unless this does. The number of the items is raised where
// others are drawn, and is a part of every draw. That of the scoring is raised where a reply is scored otherwise, or items of a
// new kind stand beside the old: the old are then still drawn as they were.
export const GATE_VERSION = "35-2.1-1d8658de72a53e17";
export const FULL_SET = 10;

/** The earlier versions whose sets this one still draws item for item, from the same secret, and scores: a version
 *  that changed the scoring alone may name the ones before it, and one that changed an item names none. */
// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
const OLDER_SETS_SCORED: readonly string[] = [];
export const SETS_SCORED: readonly string[] = Object.freeze([GATE_VERSION, ...OLDER_SETS_SCORED]);

const SECRET_LEAST = 32;
const EACH_MOST = 100;

type Drawn<Codes extends string> =
  | { readonly ok: true; readonly set: ItemSet; readonly answers: SetAnswers }
  | { readonly ok: false; readonly code: Codes };

export const drawSet = (
  secret: string,
  each: number,
  sha256: (text: string) => string,
  words: WordsTold,
  through: Through,
): Drawn<SecretTooShort | SizeInvalid> => drawnAt(GATE_VERSION, secret, each, sha256, words, through);

/** `sets` stands in for the versions scored, so that a test can name an older one while this version names none. */
// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
export const redrawSet = (
  version: string,
  secret: string,
  each: number,
  sha256: (text: string) => string,
  words: WordsTold,
  through: Through,
  sets: readonly string[] = SETS_SCORED,
): Drawn<SecretTooShort | SizeInvalid | VersionOther> =>
  sets.includes(version)
    ? drawnAt(version, secret, each, sha256, words, through)
    : { ok: false, code: "version_other" };

function drawnAt(
  version: string,
  secret: string,
  each: number,
  sha256: (text: string) => string,
  words: WordsTold,
  through: Through,
): Drawn<SecretTooShort | SizeInvalid> {
  const untried = through.jobs.find((job) => !FORMS.some((form) => form.job === job));
  if (untried !== undefined) throw new Error(`no form asks the job ${untried}`);
  if (secret.length < SECRET_LEAST) return { ok: false, code: "secret_too_short" };
  if (!Number.isInteger(each) || each < 1 || each > EACH_MOST) return { ok: false, code: "size_invalid" };
  // The items are of their own number alone: another scoring, or other words for an AI, make another set of the same items.
  const [ofItems] = version.split(/[-.]/);
  const asked = FORMS.filter(({ job }) => job === undefined || through.jobs.includes(job));
  const jobs = [...new Set(asked.flatMap(({ job }) => job ?? []))];
  const items: Item[] = [];
  const expects: { [item: string]: readonly Expect[] } = {};
  for (const form of asked)
    for (let at = 0; at < each; at++) {
      const made = makeItem(
        form,
        at,
        new Draws(sha256, `civicsmith-ai-gate/${ofItems}\nitem\n${form.name}\n${at}\n${secret}`),
        words,
        through,
      );
      items.push(made.item);
      expects[made.item.id] = made.expects;
    }
  // The name is hashed apart from every draw, so it tells nothing of them. What the AI is told is in it, as an AI is
  // tested again when that changes: of a job, all that it is handed, and its version and the exchange's.
  const told = sha256(
    JSON.stringify(
      items.map((item) =>
        item.through === undefined
          ? item.told
          : [item.told, item.through.job, item.through.handed, madeOf(item, item.through)],
      ),
    ),
  );
  const name = sha256(`civicsmith-ai-gate/${version}\nname\n${each}\n${told}\n${secret}`);
  return {
    ok: true,
    set: { name, version, source: "invented", each, items, ...(jobs.length === 0 ? {} : { through: jobs }) },
    answers: { name, expects },
  };
}
