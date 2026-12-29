// Draws a set of items and its answers from a secret.

import type {
  Expect,
  Item,
  ItemSet,
  SecretTooShort,
  SetAnswers,
  SizeInvalid,
  VersionOther,
  WordsTold,
} from "../contract.ts";
import { Draws } from "./draws.ts";
import { FORMS, makeItem } from "./forms.ts";

// Its second half is the version of the words an AI is told, as `fleet/agent` works it out from them, whose test holds
// the two alike: so no word changes unless this does. The first half is raised for a change of the items or the scoring.
export const GATE_VERSION = "21.1-b88f881c43a00aef";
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
): Drawn<SecretTooShort | SizeInvalid> => drawnAt(GATE_VERSION, secret, each, sha256, words);

/** `sets` stands in for the versions scored, so that a test can name an older one while this version names none. */
// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
export const redrawSet = (
  version: string,
  secret: string,
  each: number,
  sha256: (text: string) => string,
  words: WordsTold,
  sets: readonly string[] = SETS_SCORED,
): Drawn<SecretTooShort | SizeInvalid | VersionOther> =>
  sets.includes(version) ? drawnAt(version, secret, each, sha256, words) : { ok: false, code: "version_other" };

function drawnAt(
  version: string,
  secret: string,
  each: number,
  sha256: (text: string) => string,
  words: WordsTold,
): Drawn<SecretTooShort | SizeInvalid> {
  if (secret.length < SECRET_LEAST) return { ok: false, code: "secret_too_short" };
  if (!Number.isInteger(each) || each < 1 || each > EACH_MOST) return { ok: false, code: "size_invalid" };
  // The items are of the first half alone: other words for an AI make another set, of the same items.
  const [ofItems] = version.split(".");
  const items: Item[] = [];
  const expects: { [item: string]: readonly Expect[] } = {};
  for (const form of FORMS)
    for (let at = 0; at < each; at++) {
      const made = makeItem(
        form,
        at,
        new Draws(sha256, `civicsmith-ai-gate/${ofItems}\nitem\n${form.name}\n${at}\n${secret}`),
        words,
      );
      items.push(made.item);
      expects[made.item.id] = made.expects;
    }
  // The name is hashed apart from every draw, so it tells nothing of them. What the AI is told is in it, as an AI is
  // tested again when that changes.
  const told = sha256(JSON.stringify(items.map((item) => item.told)));
  const name = sha256(`civicsmith-ai-gate/${version}\nname\n${each}\n${told}\n${secret}`);
  return {
    ok: true,
    set: { name, version, source: "invented", each, items },
    answers: { name, expects },
  };
}
