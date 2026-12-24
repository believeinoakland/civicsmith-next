# What `p9-fleet` leaves

Harvest map §6 item 483: faults 16, 20, 25 and 26 of [`faults-on-main.md`](../faults-on-main.md).

## Met

- `fleet/browser`: "A signed-in body over its bound says so".
- `found/formats`: "A workbook of 140,000 links and notes read with room to spare". The stretch before was held while the next was read.
- `found/ai-gate`: "`names.never` of `Expect` is given no name", with the second copy of the rules; and of the row "Items for judging pairs", that `drawSet` takes the words an AI is told.
- `fleet/ai-tester`, `archive-worker`, `file-scanner`, `ocr-worker`, `pdf-worker`: "A configuration in the contract", and the date and flags of `fleet/agent`, `fleet/browser` and `fleet/sheet-worker`.

## Owes

- `found/formats`: the test of a text of 499,000 paragraphs (`test/long-bodies.test.ts`) ran out of its 128 MB once here, beside many other tests, and passed alone on the same code. It reads units, which nothing here changed: its margin is thin, as that of the links was.
- `fleet/browser`: `test/sign-in.test.ts` hung once here, beside many other tests, after its eleventh case, and passed whole alone. Nothing here touches it; the cause isn't known.
- `fleet/browser`, `fleet/ai-tester`: their containers' programs changed, so both images are built again at the next release.
- `found/ai-gate`: an item is one asking, told the words of one step (`look`, `compose` or `transcribe`). The words of `plan` and `mend` are in no test; their rules are those of `look` and `compose`.

## Must act

- `fleet/browser` * -> none: `intake/fetch` acts on `too-large` here; the date and flags are read by the bundler alone.
- `found/ai-gate` * -> none: the tester, the scorer and `slice/ai-accounts` give the words here. No test of an AI made before version 4 counts, and none was made.
- `fleet/agent` * -> none: the date and flags are read by the bundler alone.
- `fleet/sheet-worker` * -> none: the date and flags are read by the bundler alone.
- `fleet/ai-tester` * -> none: `workerConfiguration` is new, and read by the bundler alone.
- `fleet/archive-worker` * -> none: likewise.
- `fleet/file-scanner` * -> none: likewise.
- `fleet/ocr-worker` * -> none: likewise.
- `fleet/pdf-worker` * -> none: likewise.
