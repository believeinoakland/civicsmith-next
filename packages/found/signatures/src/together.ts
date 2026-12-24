// One signature over many statements, each of which can still be checked alone. The SHA-256 of each statement, under a
// line that marks it as one, is paired with its neighbor's, the pairs with each other, and so on, one without a
// neighbor going up as it is, until one digest is left; the signature is over a line that states it. What stands after
// a statement's signature is the way up from that statement: the digest to pair with at each step, and on which side it
// stands. It tells of the other statements nothing but digests. The mark keeps a pair from passing for a statement, and
// a statement for a pair.
//
// Every line digested or signed is text, so `sha256sum` and `ssh-keygen -Y verify`, which passes over what follows an
// armored signature, are enough to check one.

import type { Malformed, Together } from "../contract.ts";
import { concat, latin1, toHex, utf8 } from "./bytes.ts";
import { subtle } from "./web-crypto.ts";

const TOKEN = "civicsmith-together";
const PAIR = "civicsmith-pair";
const ONE = "civicsmith-statement";

/** More steps than any number of statements could need, so a hostile text can't ask for endless work. */
const STEPS_MAX = 64;

type Step = { readonly side: "left" | "right"; readonly digest: string };

const digestOf = async (bytes: Uint8Array): Promise<string> =>
  toHex(new Uint8Array(await subtle().digest("SHA-256", bytes)));
const digestOfOne = (statement: Uint8Array): Promise<string> => digestOf(concat(utf8(`${ONE}\n`), statement));
const pairOf = (left: string, right: string): Promise<string> => digestOf(utf8(`${PAIR} ${left} ${right}\n`));
const statementOf = (digest: string): Uint8Array => utf8(`${TOKEN} ${digest}\n`);

/** The steps that follow an armored signature: none where nothing of this form does, null where it is damaged. */
export function readSteps(after: string): readonly Step[] | null {
  const [head, ...lines] = after.trim().split(/\r?\n/);
  if (head !== TOKEN) return [];
  if (lines.length === 0 || lines.length > STEPS_MAX) return null;
  const steps = lines.map((line) => /^(left|right) ([0-9a-f]{64})$/.exec(line));
  return steps.some((step) => step === null)
    ? null
    : steps.map((step) => ({ side: step?.[1] as Step["side"], digest: step?.[2] ?? "" }));
}

/** The statement a signature with these steps is over, from the one it is given for. */
export async function signedOver(message: Uint8Array, steps: readonly Step[]): Promise<Uint8Array> {
  if (steps.length === 0) return message;
  let digest = await digestOfOne(message);
  for (const step of steps)
    digest = await (step.side === "left" ? pairOf(step.digest, digest) : pairOf(digest, step.digest));
  return statementOf(digest);
}

// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
export async function stateTogether(statements: readonly Uint8Array[]): Promise<Together | Malformed> {
  const [only] = statements;
  if (only === undefined) return { ok: false, code: "malformed" };
  if (statements.length === 1) {
    // Signed as it stands, a line of this form would be a signature over statements nobody was shown.
    if (latin1(only.slice(0, TOKEN.length)) === TOKEN) return { ok: false, code: "malformed" };
    return { ok: true, statement: only, after: [""] };
  }
  const ways: string[] = statements.map(() => "");
  let row = await Promise.all(
    statements.map(async (one, place) => ({ digest: await digestOfOne(one), of: [place] as readonly number[] })),
  );
  while (row.length > 1) {
    const above: typeof row = [];
    for (let i = 0; i < row.length; i += 2) {
      const left = row[i];
      const right = row[i + 1];
      if (left === undefined) break;
      if (right === undefined) {
        above.push(left);
        break;
      }
      for (const place of left.of) ways[place] += `right ${right.digest}\n`;
      for (const place of right.of) ways[place] += `left ${left.digest}\n`;
      above.push({ digest: await pairOf(left.digest, right.digest), of: [...left.of, ...right.of] });
    }
    row = above;
  }
  return { ok: true, statement: statementOf(row[0]?.digest ?? ""), after: ways.map((way) => `${TOKEN}\n${way}`) };
}
