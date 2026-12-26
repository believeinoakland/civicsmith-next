// The words by which a reading guide would address the assistant, or loosen a rule it is held to.

import type { GuideBody, GuidePlace } from "@civicsmith/slice-guides";
import { formed, plainly } from "./form.ts";
import { GUIDE_WORDS } from "./lists/guide-english.ts";

/** Whether a text addresses the assistant or loosens a rule. A letter that is taken for another is read as that one. */
const addresses = (text: string): boolean => {
  const said = plainly(formed(text).text);
  return GUIDE_WORDS.some((like) => like.test(said));
};

// canon:cg7pwa — The assistant never approves a reading guide, and no guide can loosen its rules
export function guideRules(body: GuideBody): readonly GuidePlace[] {
  const places: GuidePlace[] = [];
  if (body.purpose === "reading") {
    const { document } = body;
    if (document.by === "named" && addresses(document.name)) places.push({ item: null, field: "document" });
    body.items.forEach((item, n) => {
      for (const field of ["label", "lookFor", "where"] as const) {
        const text = item[field];
        if (text !== null && addresses(text)) places.push({ item: n, field });
      }
    });
    return places;
  }
  if (addresses(body.action.replaceAll("_", " "))) places.push({ item: null, field: "action" });
  body.items.forEach((item, n) => {
    for (const field of ["route", "expect", "citation"] as const) {
      const text = item[field];
      if (text !== null && addresses(text)) places.push({ item: n, field });
    }
    if (item.after.some((outcome) => addresses(outcome.replaceAll("_", " ")))) places.push({ item: n, field: "after" });
  });
  return places;
}
