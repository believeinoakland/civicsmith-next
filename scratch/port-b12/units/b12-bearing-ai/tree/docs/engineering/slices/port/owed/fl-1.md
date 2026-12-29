# `fl-1`: a stored file that was cut short is held as altered, and read without end by nobody

## Met

- `intake/acquisition`, `readAgain` (flaw notice `n49q578sx`): mended where captured bytes are given out. `readForUse` and `captureReader` of `intake/file-safety` give a range whole or not at all, and a stored file that no longer holds all of one is held for `file_altered`. An original that opens, and the look at a file's structure, go the same way (`src/ranges.ts`), and that look's note says `file_altered`. A capture of several documents is held in each of those the asker may see at the first ask by `captureReader`.

## Must act

- `intake/file-safety` `readForUse`, `captureReader` -> none: whoever reads by them handles both refusals already.
