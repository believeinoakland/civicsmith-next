// The published lane of the timeline: what the team published, and what was put on the public docket.
import { type DateTime, localDay } from "@civicsmith/found-civil-time";
import { type Id, instantAt } from "@civicsmith/kernel-grammar";
import { questionOf } from "@civicsmith/slice-inquiry";
import { editionAsSigned, editionsOf } from "@civicsmith/slice-publication";
import type { TimelineItem } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { casesOf, entriesOf } from "./entries.ts";
import { State } from "./state.ts";
import { accept } from "./values.ts";

// canon:sqnf2v — No jurisdiction in the product's code
function zoneOf(state: State): string {
  const zone: unknown = state.given.jurisdiction().view.time_zone;
  const value = typeof zone === "object" && zone !== null && "value" in zone ? zone.value : null;
  return typeof value === "string" ? value : "UTC";
}

// canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
// canon:brye5m — A timeline is read over a stated set; bands are shown as bands, and an undated item as "placed nowhere"
export const publishedLane: typeof C.publishedLane = (signing) => {
  const state = State.of(signing);
  return (ctx, { over, from, to }) => {
    const zone = zoneOf(state);
    const items: TimelineItem[] = [];
    for (const { case: of } of casesOf(state, null)) {
      const editions = editionsOf(state.given.publication, of);
      const met = new Set<Id<string>>();
      for (const { edition } of editions) {
        const signed = editionAsSigned(state.given.publication, { case: of, edition });
        if (!signed.ok) continue;
        const { findings, chain } = signed.value.document;
        for (const { inquiry, key } of chain) {
          if (!findings.some((one) => one.key === key)) continue;
          const question = questionOf(state.given.inquiries, ctx, inquiry);
          for (const one of question.ok ? question.value.about : [])
            if ("entity" in one && over.includes(one.entity)) met.add(one.entity);
        }
      }
      if (met.size === 0) continue;
      const put = (id: string, kind: string, day: string): void => {
        if ((from !== null && day < from) || (to !== null && day > to)) return;
        const when: DateTime = { value: day, precision: "day", zone };
        const base = { lane: "what_we_did", cites: [], concerns: [...met].sort(), source: "published" } as const;
        items.push({ ...base, id: `${of}#${id}` as Id<string>, kind, when });
      };
      for (const { edition, publishedAt } of editions) {
        const day = localDay(instantAt(Date.parse(publishedAt), "second"), zone);
        put(`edition-${edition}`, "edition_published", typeof day === "string" ? day : publishedAt.slice(0, 10));
      }
      for (const { entry, date, kind, says } of entriesOf(state, of)) {
        put(`entry-${entry}`, `entry_${kind}`, date);
        const { body } = says.entry;
        if (body.kind === "response") put(`entry-${entry}`, "response_received", body.received);
      }
    }
    return accept(items);
  };
};
