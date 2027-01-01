// The lines that an engine read on the picture of a page, each landed with the rectangle it stands in on the page.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { PicturePlaced } from "@civicsmith/found-formats-pdf";
import type { OcrLine, OcrWorkerAnswer } from "../contract.ts";
import { drive, folio, ocr, ocrAnswer, pdf, scan, told } from "./machine-support.ts";

const ON_PICTURE = [100, 200, 500, 250] as const;
const read = (page: number, value = 0.9): OcrLine => ({
  text: `line of ${page}`,
  confidence: { basis: "engine", value },
  source: { kind: "pdf-page", page, rect: ON_PICTURE, space: "image-px" },
});
/** The picture as it was read, upright: 1,000 by 2,000, turned clockwise by the page and beyond that. */
const turned = (rotateDeg: number, turnedDeg: number) => ({ width: 1000, height: 2000, rotateDeg, turnedDeg });
const UPRIGHT = [600, 0, 0, 800, 0, 0];
const ALL = [0, 0, 600, 800] as const;
const at = (page: number, matrix: readonly number[] = UPRIGHT, seen: PicturePlaced["seen"] = ALL): PicturePlaced => ({
  page,
  matrix,
  seen,
});

// canon:jp2ka4 — A machine reading of a page image carries the rectangle of the image it read
// canon:8ghvb1 — Undetermined is a first-class answer
test("a scan's lines land where they stand on the page, however it is turned, and on its picture where that isn't known", async () => {
  const pages = [0, 1, 2, 3, 4, 5, 6].map(scan);
  const placed = [
    at(0),
    at(1, [800, 0, 0, 600, 0, 0], [0, 0, 800, 600]),
    at(2),
    at(3, [0, 800, -600, 0, 600, 0]),
    // The upper edge of what is seen cuts through the line.
    at(4, UPRIGHT, [0, 0, 600, 705]),
    // Nothing tells of page 5's picture, and of page 6's reading not how large the picture was.
    at(6),
    at(7),
    at(8),
  ];
  const answers: { readonly [page: number]: Partial<OcrWorkerAnswer> } = {
    1: { image: turned(90, 0) },
    2: { image: turned(0, 180) },
    3: { image: turned(0, 270) },
    8: { image: turned(0, 0), lines: [read(8), read(8, 0.1)] },
  };
  const { pieces } = await drive(told({ confidenceFloor: 0.5 }), {
    // Page 7 has a page number of its own beside the picture, and a line of page 8 is read too badly to be told.
    ...pdf([...pages, folio(7, "1"), scan(8)], { picturesPlaced: placed }),
    ...ocr,
    "ocr-worker": ({ page }) =>
      ocrAnswer(page, "", {
        lines: [read(page)],
        ...(page === 6 ? {} : { image: turned(0, 0) }),
        ...answers[page],
      }),
  });
  const onPicture = (page: number) => [page, "image-px", ON_PICTURE];
  assert.deepEqual(
    pieces.flatMap(({ lines }) => lines.map(({ source }) => [source.page, source.space, source.rect])),
    [
      [0, "user", [60, 700, 300, 720]],
      [1, "user", [80, 60, 100, 300]],
      [2, "user", [300, 80, 540, 100]],
      [3, "user", [60, 700, 300, 720]],
      ...[4, 5, 6, 7, 8].map(onPicture),
    ],
  );
});
