// The changes a part of an OpenDocument file tracks, the same for a text's body and for its headers and footers: a
// declaration holds each change's author and date and the words it deleted, and the words it inserted stand in the
// text between two marks.

import type { UnitKind } from "../../contract.ts";
import type { Gathered } from "../office/parts.ts";
import type { Attributes } from "../office/scan.ts";
import { Holder, Piece, type Signed, unsigned } from "./walk.ts";

/** A change the document tracks: what its declaration states, and the words deleted, which stand there. */
export type Change = {
  readonly id: string | null;
  readonly change: "insertion" | "deletion";
  readonly deleted: Piece;
  /** What its author wrote of it, signed as it is; `null` for nothing. */
  comment: Piece | null;
};

type Inserted = {
  text: string;
  ended: boolean;
  /** Whether what comes next stands on a line of its own. */
  broken: boolean;
  /** How many comments were open where it began: one opened since has its words for itself. */
  readonly remarks: number;
};

const DECLARED: ReadonlySet<string> = new Set([
  "text:insertion",
  "text:deletion",
  "text:format-change",
  "office:change-info",
]);

/** Whether a change is one asked for, by its id and its number among the part's declarations. */
export type Asks = (id: string | null, index: number) => boolean;

export class Changes {
  /** Those asked for. */
  readonly all: Change[] = [];
  /** How many the part declares. */
  count = 0;
  /** The paragraph each change is marked at, `null` for one marked before any and in a part with no numbered ones. */
  readonly marks = new Map<string, number | null>();
  /** Whether the walk stands in a declaration, whose words are not the document's as it stands. */
  declaring = false;
  /** How many comments are open. */
  remarks = 0;

  private readonly gathered: Gathered;
  private readonly holders: Holder[];
  private readonly piece: (kind: UnitKind, signed: Signed | null) => Piece;
  private readonly asks: Asks | null;
  // The ids of those asked for, null where all are; and the change whose declaration is open.
  private readonly ids: Set<string> | null;
  private declared: Change | null = null;
  private region: string | null = null;
  private readonly inserted = new Map<string, Inserted>();
  private readonly running = new Set<Inserted>();

  /** `holders` is the walk's own stack, and `piece` makes a piece of the part where the walk stands. Without `asks`, every
   * change is asked for. */
  constructor(gathered: Gathered, holders: Holder[], piece: Changes["piece"], asks: Asks | null = null) {
    this.asks = asks;
    this.ids = asks === null ? null : new Set();
    this.gathered = gathered;
    this.holders = holders;
    this.piece = piece;
  }

  /** The change whose declaration is open, or was last. */
  get declaredLast(): Change | null {
    return this.declared;
  }

  /** The words inserted between a change's two marks, `null` where either is missing. */
  insertedText(id: string | null): string | null {
    const words = id === null ? undefined : this.inserted.get(id);
    return words?.ended === true ? words.text : null;
  }

  // ---- the declaration ----

  /** An element opened within a declaration. */
  enter(name: string, attrs: Attributes): void {
    if (name === "text:changed-region") {
      this.region = attrs.get("id");
      return;
    }
    if (!DECLARED.has(name)) return;
    if (name === "text:format-change") {
      this.holders.push(new Holder());
      return;
    }
    if (name === "office:change-info") {
      // What its author wrote of a change is a comment, signed as the change is.
      const change = this.holders.at(-1) instanceof Piece ? this.declared : null;
      if (change !== null && change.comment === null) {
        change.comment = this.piece("comment", change.deleted.signed);
        change.comment.passing = change.deleted.passing;
      }
      this.holders.push(change?.comment ?? new Holder());
      return;
    }
    const { region: id } = this;
    const asked = this.asks?.(id, this.count) ?? true;
    this.count++;
    const deleted = this.piece("tracked-deletion", unsigned());
    this.declared = { id, change: name === "text:deletion" ? "deletion" : "insertion", deleted, comment: null };
    this.holders.push(deleted);
    deleted.passing = !asked;
    if (!asked) return;
    // The change, and the piece its words are.
    this.gathered.spend(5, id?.length ?? 0);
    this.all.push(this.declared);
    if (id !== null) this.ids?.add(id);
  }

  /** The same element closed. */
  leave(name: string): void {
    if (name === "text:tracked-changes") this.declaring = false;
    else if (name === "text:changed-region") this.region = null;
    else if (DECLARED.has(name)) this.holders.pop()?.closes();
  }

  // ---- the marks, and the words between them ----

  /** A mark of a change stands at paragraph `at`. */
  mark(name: string, id: string | null, at: number | null): void {
    if (id === null || this.ids?.has(id) === false) return;
    if (name === "text:change-end") {
      const words = this.inserted.get(id);
      if (words === undefined) return;
      words.ended = true;
      this.running.delete(words);
      return;
    }
    if (!this.marks.has(id)) {
      this.gathered.object();
      this.gathered.text(id.length);
      this.marks.set(id, at);
    }
    if (name === "text:change-start" && this.holders.length > 0 && !this.inserted.has(id)) {
      const words: Inserted = { text: "", ended: false, broken: false, remarks: this.remarks };
      this.inserted.set(id, words);
      this.running.add(words);
    }
  }

  // A change's words are kept once more for it, so they are counted again; and one is counted for each change running,
  // so no number of them makes the work grow past the limit.

  /** Text a paragraph took. */
  took(text: string): void {
    for (const words of this.running) {
      const its = this.remarks <= words.remarks;
      this.gathered.text(its ? Math.max(1, text.length) : 1);
      if (!its) continue;
      words.text += words.broken ? `\n${text}` : text;
      words.broken = false;
    }
  }

  /** A paragraph opened: a line of its own. */
  opened(): void {
    for (const words of this.running) {
      this.gathered.text(1);
      if (this.remarks > words.remarks) continue;
      if (words.text !== "") words.text += "\n";
      words.broken = false;
    }
  }

  /** A paragraph closed within another, whose words go on after it. */
  closed(): void {
    for (const words of this.running) {
      this.gathered.text(1);
      if (this.remarks <= words.remarks && words.text !== "") words.broken = true;
    }
  }
}
