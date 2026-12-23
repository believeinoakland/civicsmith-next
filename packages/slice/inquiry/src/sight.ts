// What a call may see of what a leg names. A thing hidden from the call is withheld; one that nobody can see any more,
// having been removed, is not, unless the call could not have seen it before.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible, purgedBundle, wholeRestriction } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { LegTarget } from "@civicsmith/slice-basis";
import { entityOf } from "@civicsmith/substrate-entities";
import type { Subject } from "../contract.ts";
import type { InquiryState } from "./state.ts";
import type { Stood } from "./stood.ts";
import { STOOD } from "./tables.ts";
import { json } from "./values.ts";
import { restsOn } from "./write.ts";

/** One call's sight of the record, each thing asked for once. */
export class Eyes {
  readonly state: InquiryState;
  readonly ctx: CallContext;
  readonly #hidden = new Map<string, boolean>();

  constructor(state: InquiryState, ctx: CallContext) {
    this.state = state;
    this.ctx = ctx;
  }

  /** Whether the record holds a thing and the context given may see it. */
  held(id: string, ctx: CallContext = this.ctx): boolean {
    if (id.startsWith("ENT-")) return entityOf(this.state.given.entities, ctx, id).ok;
    return heldAndVisible(this.state.given.record, ctx, id as Id<string>).ok;
  }

  /** Whether a thing is there and the call may not see it, or was there and the call could not see it. */
  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  hides(id: string): boolean {
    const known = this.#hidden.get(id);
    if (known !== undefined) return known;
    const found = this.#hides(id);
    this.#hidden.set(id, found);
    return found;
  }

  #hides(id: string): boolean {
    if (this.held(id)) return false;
    const { record, whole } = this.state.given;
    if (this.ctx.sight.projects !== "all" && this.held(id, whole())) return true;
    if (purgedBundle(record, id as Id<string>)) return true;
    const limitedTo = wholeRestriction(record, id as Id<string>);
    const { projects } = this.ctx.sight;
    return limitedTo !== null && projects !== "all" && !limitedTo.some((project) => projects.includes(project));
  }

  /** Whether the call may see what a leg names: every thing it rests on, and the event that started an occurrence. The
   *  target does not name that event, so every caller gives it as the leg's writing kept it (`startedBy`). */
  seesTarget(target: LegTarget, event: Id<string> | null): boolean {
    if (target.kind === "published_case" || target.kind === "imported_finding") return true;
    return !restsOn(target).some((id) => this.hides(id)) && (event === null || !this.hides(event));
  }

  seesSubject(subject: Subject): boolean {
    return "entity" in subject || this.held(subject.document);
  }
}

/** How what each leg of a question named stood when it was written, by version (empty for the live basis) and leg. */
export function stoodOf(state: InquiryState, question: string): (version: string | null, leg: string) => Stood | null {
  let rows: ReadonlyMap<string, Row> | null = null;
  return (version, leg) => {
    rows ??= new Map(
      state
        .rows(sql`SELECT * FROM ${STOOD} WHERE question = ${question}`)
        .map((row) => [`${row.version}\u0000${row.leg}`, row]),
    );
    const row = rows.get(`${version ?? ""}\u0000${leg}`);
    return row === undefined ? null : json<Stood>(row.stood);
  };
}

/** The event that started the occurrence each leg of a question names, `null` for any other leg. */
export function startedBy(
  state: InquiryState,
  question: string,
): (version: string | null, leg: string) => Id<string> | null {
  const stood = stoodOf(state, question);
  return (version, leg) => stood(version, leg)?.event ?? null;
}
