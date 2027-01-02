On ui/intake `add`, kind flaw: to 4-6, 1-18 and 4-10 above, one fault; the mend is in slice/renditions. **The cause is proven, and this takes the place of "cause not known" in 1-18 and 4-10.** Weight 3. Read on 1 January 2027 in the code of claude/walk-case b5c490602a and in the store and log that walk 4 left; nothing was run.

**Why `renditions-copies` throws:** an empty file. `makeClaimed` (slice/renditions src/copies.ts) finds its kind without reading it (`detectFormat` answers `empty`, so `lookAt` says "file"), then asks `wholeFile` (src/bytes.ts) for 0 bytes. `readFile` of kernel/store refuses a length below 1 as `range_malformed`, `rangeOf` of intake/file-safety passes that on for a file of 0 bytes, and `readBytes` throws "a range of a file was refused".

**That it was this and nothing else in the walks:** in the store one row alone of the copies is unfinished, and its file's digest begins e3b0c44298fc, the digest of no bytes: the empty text in the seed's archive. In the seed it stands at 1 try, due again at 06:48:03; after walk 4 at 3 tries, the last claimed at 07:03:03, due again a day later. The log has one throw in the seed and two in that copy, which are those three. The file that was added and removed at about 06:48 had nothing to do with it, nor had the start at 07:02. Walk 1's store is gone, so its two weren't looked up; its copy came from the same seed.

**What comes of it:**
- It never ends: the claim isn't given back, 15 minutes lie between the first tries, and from the third on it throws once a day for good.
- A throw ends the consumer's run: the other copies due, and the files to be cleared (`clearFiles`), wait for the next firing.
- The empty file's copy reads "waiting" for good (`carriedDocument`, src/carrying.ts), so a case or a docket entry that carries it would wait for a copy that never comes. Read, not seen.

**Should:** of an empty file nothing is read: `wholeFile` gives no bytes for a size of 0, as `FileSource.read` and the reader of captures in intake/file-safety do already, and the row ends with a copy or with why there is none. And one document that throws doesn't end the run: the others go on, its claim is given back, and it is told of once they are done.

**No flaw:** the three pages fetched from the town's site, with one try and nothing made (1-18). What was fetched goes as it is and gets no cleaned copy (`madeOf`, `isSupplied`), so that row is finished.
