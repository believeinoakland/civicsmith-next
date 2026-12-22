// Draws a set of items and its answers from a secret.

import type { Expect, Item, ItemSet, SecretTooShort, SetAnswers, SizeInvalid } from "../contract.ts";
import { Draws } from "./draws.ts";
import { FORMS, makeItem } from "./forms.ts";

export const GATE_VERSION = "1";
export const FULL_SET = 10;

const SECRET_LEAST = 32;
const EACH_MOST = 100;

export function drawSet(
  secret: string,
  each: number,
  sha256: (text: string) => string,
):
  | { readonly ok: true; readonly set: ItemSet; readonly answers: SetAnswers }
  | { readonly ok: false; readonly code: SecretTooShort | SizeInvalid } {
  if (secret.length < SECRET_LEAST) return { ok: false, code: "secret_too_short" };
  if (!Number.isInteger(each) || each < 1 || each > EACH_MOST) return { ok: false, code: "size_invalid" };
  // The name is hashed apart from every draw, so it tells nothing of them.
  const name = sha256(`civicsmith-ai-gate/${GATE_VERSION}\nname\n${each}\n${secret}`);
  const items: Item[] = [];
  const expects: { [item: string]: readonly Expect[] } = {};
  for (const form of FORMS)
    for (let at = 0; at < each; at++) {
      const made = makeItem(
        form,
        at,
        new Draws(sha256, `civicsmith-ai-gate/${GATE_VERSION}\nitem\n${form.name}\n${at}\n${secret}`),
      );
      items.push(made.item);
      expects[made.item.id] = made.expects;
    }
  return {
    ok: true,
    set: { name, version: GATE_VERSION, source: "invented", each, items },
    answers: { name, expects },
  };
}
