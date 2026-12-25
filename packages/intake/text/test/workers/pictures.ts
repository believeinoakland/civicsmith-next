// The pictures beside a text, and the calls that land what an engine read of them; and an office file that shows some.
import type { DocumentStructure, Unread } from "@civicsmith/found-formats";
import type { Extent } from "@civicsmith/found-passages";
import {
  bodyText,
  endPictures,
  landPicture,
  type PictureGave,
  type PieceGiven,
  picturesStand,
  type ReadingAsked,
  type ReadingId,
} from "../../contract.ts";
import type { one } from "./one.ts";
import { OCR, PICTURE_CHAIN, paragraphs, reading } from "./pieces.ts";
import { value } from "./world.ts";

export const asked = (reason: string) =>
  ({ by: "ann", at: "2026-12-22T09:00:00.000Z", reason }) as unknown as ReadingAsked;
export const PLACE = [10, 10, 90, 90] as const;
export const OTHER = [10, 100, 90, 190] as const;
export const painted = (page: number, rect: typeof PLACE | typeof OTHER): Extent => ({
  kind: "image",
  ref: "",
  page,
  rect,
});
export const read = (text: string): PictureGave["read"] => ({
  ok: true,
  text,
  lines: [],
  chain: PICTURE_CHAIN,
  producer: OCR,
  partlyLegible: false,
});
export const NONE: PictureGave["read"] = { ok: false, unread: "nothing-read", refusal: null, producer: null };

export type Read = Awaited<ReturnType<typeof one>>;
/** The calls for the pictures beside a text, each in a transaction of its own; and the text's own words in order. */
export function pictures({ w, document, ctx, begin, giveUp }: Read) {
  const land = (of: ReadingId, picture: Extent, reason: string, gave: PictureGave["read"]) =>
    w.inTx((tx) =>
      landPicture(w.landing, tx, ctx, document, {
        picture,
        reading: of,
        asked: asked(reason),
        read: gave,
        digestChecked: true,
      }),
    );
  const ended = (reason: string) =>
    value(
      w.inTx((tx) => {
        endPictures(w.landing, tx, document, asked(reason));
        return { ok: true, value: true };
      }),
    );
  const stand = () => [...picturesStand(w.landing, document)].map(({ read, owed, askable }) => [read, owed, askable]);
  /** The units of the text held, in the document's order, as a reading given up would leave it. */
  const inOrder = () => {
    const id = value(begin("whole"));
    const units = [...(value(bodyText(w.landing, document, id, null))?.units ?? [])];
    value(giveUp(id));
    return units;
  };
  return { land, ended, stand, inOrder };
}

/** An office file of three paragraphs, some of which show a picture, and the images its container holds. */
export function officeFile({ w, begin, whole, end }: Read) {
  const shown = (para: number): Unread => ({
    code: "picture-unread",
    textLost: true,
    apart: true,
    misses: [],
    part: "word/document.xml",
    at: { kind: "doc-para", ref: `¶${para + 1}`, para },
    detail: null,
    count: null,
  });
  const image = (part: string, mime: string) =>
    ({ kind: "image", ref: "image", part: w.digestOf(part), mime, name: part }) as never;
  const member = (part: string): Extent => ({ kind: "image", ref: "", part: w.digestOf(part) });
  const landed = (
    reads: "first" | "whole",
    images: DocumentStructure["images"],
    unread: readonly Unread[],
    /** The paragraph the file hides, where it hides one. */
    hides: number | null = null,
  ): ReadingId => {
    const id = value(begin(reads));
    const given = paragraphs(0, ["a", "b", "c"], 0, 1000);
    const units = given.piece.units.map((unit, para) => ({ ...unit, hidden: para === hides }));
    const lists = { tables: [], named: [], images, links: [], envelope: [], active: [], unread };
    const structureEnd = { facts: null, properties: null, imagesWhy: null, unestablished: [] };
    const structure = { lists, end: structureEnd } as never;
    const piece: PieceGiven = { ...given, piece: { ...given.piece, units, structure } };
    whole(id, piece);
    value(end(id, reading(0).finished({ chain: given.piece.chain, facts: null })));
    return id;
  };
  return { shown, image, member, landed };
}
