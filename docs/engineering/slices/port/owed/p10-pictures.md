# What p10-pictures leaves

It wrote anew what a compacted builder had written of `found/reading` (`readPicture`), `fleet/ocr-worker` (a picture named beside a document's text) and `found/formats-container` (`readContainerByRanges`), which `found/formats`' `src/source.ts` now uses. One comment changed, that of `found/reading`'s `PictureRead`: it promised the engine for a refusal, which `OcrWorkerRefused` does not carry.

## Owes

- `fleet/ocr-worker`: `PageImage` says that `picturePixels` makes a picture's pixels again, and not from what file for a picture that a PDF's page paints: what `imagePixels` gives of that image without `decodeDct`. Its comment is to say so when the contract is next changed.
- `found/formats`: the test in `test/spine.test.ts` of a directory read by ranges now proves what `found/formats-container`'s own test proves, and can go when that file is next changed.

## Must act

- `found/reading` `PictureRead` -> none: `producer` was always `null` for a refusal, and the comment now says so.
