# P2, unit L2: a fresh reading (claude/br-p2-l2 up to b02be3cde3, 2 January 2027)
**No test was run.** Type checks of found/lawyer-file and edge/words, biome and the key lists pass. Nothing was opened in a browser. Not blind: the writer's account was loaded in the same step as the code, before I had finished judging it.

**Nothing of weight 1 or 2. Two of weight 3, both mended.** The cryptography is sound and used as its makers say.

**Read by nobody but me:** 91262c799d, 02cf467b3d, 238a729e0f (found/lawyer-file), b02be3cde3 (edge/words). 91262c799d touches the form and wants a second pair of eyes; its new assertion has never run.

## 1. Who the adversary is, and what each reaches
| Who | Reaches | Doesn't |
|---|---|---|
| Has the file alone | form, taking's id, part, number of pages, and each file's size as good as to the byte (a) | any name, text or count; 125 bits by chance at 600,000 rounds a guess |
| Has two downloads of one part (the asker may download again) | **before: a page of one could stand in the other (b)** | now nothing passes |
| Has the lock (the team's storage) | can write another file that the passphrase opens; the contract and the page say so | opens nothing |
| Changes it on its way | puts in a page of their own, takes the passphrase and, online, all of it. Told on the page; see 4 | can't alter, cut, reorder or mix sealed pages unseen |
| Has the browser afterwards | what was saved; the page while it stands open, or is gone back to; perhaps a passphrase that the browser kept (c) | after closing, the file asks again |
| Somebody who wrote a document or its name | nothing: only fixed elements, text nodes, fixed attributes; no markup is read; the policy stands behind | |
| The browser's own services | **before: a browser that translates could send the opened text away (d)** | spelling was off already |

**Line by line, sound:** the salt is bound to taking and handle; each page has a pair of its own, so key and nonce never come twice, over pages, parts or downloads, while the random source is good (the runtime's, through found/part-locks). Number, part and taking are bound; the last page holds the count of pages and copies, and each file's digest and size. Nothing is shown before all is held to it. What stands in the open is checked by the first page's seal. A wrong passphrase and a damaged first page say the same. The opener isn't wiped: a browser can't wipe the typed text either, and the opened papers stand in the same memory. The page claims nothing of it.

## Found
| | Weight | What | |
|---|---|---|---|
| b | 3 | Pages were bound to taking, part and number, not to the writing. Two downloads can differ (a copy destroyed between), and with the same number of copies a page of the older passed as whole | mended, 91262c799d: from page 2 on, bound to the public half drawn for page 1. design.md's bound text is no longer the whole; L1 only hands on `seal` and isn't touched |
| d | 3 | Nothing kept a browser from translating the opened page, which sends its text to the translator | mended, 02cf467b3d: `translate="no"` and Google's own mark. It is a request that the browser honours, not a wall |
| e | 4 | Sentences that said more than holds: "ask them whether it is the one they sent" (nobody can tell); "most of what is removed"; "this file has those", "these are all", untrue in one of several parts and of copies destroyed since; two that read wrongly at a count of 0 | mended, b02be3cde3 |
| c | 4 | Nothing warned of a browser that offers to keep the passphrase, or of an assistant in it that reads along | mended, b02be3cde3 |
| f | 4 | The contract didn't say that one file whose bytes differ from their digest makes the lawyer's whole file show nothing, nor that the writer doesn't look | said, 238a729e0f. L1 has it by capture's `put`, which refuses a mismatch; for the files of `importing` whoever reads L1 should look |
| a | 4 | Each file's size can be read unopened: who knows a document's size (an agency, its own paper) can tell that it may be in there. The design says "roughly how much", which is too little | said in the contract, 238a729e0f; **not closed, the coordinator's to decide.** Cheapest: let the files run on from page to page as the copies do, so that only the sum is seen. Some 20 lines. I recommend it, before L1 is joined |

## 2. The libraries
- Each function is called as its documentation says: `pbkdf2(hash, password, salt, { c, dkLen })`, `hkdf(hash, ikm, salt, info, length)`, `gcm(key, nonce, AAD).decrypt` with the proof last, `getSharedSecret(own, their)`, whose result goes through a KDF as the README asks. It throws at the empty points; the page makes `null` of that. No code is made at run time (`new Function`, `eval`), so the policy doesn't stop it.
- Pinned exactly in package.json, and installed so. The lockfile adds the three, this package and `edge/words`' link, nothing else.
- **noble.md is right** in what I held against its sources (READMEs, changelogs, SECURITY.md, tarballs of curves 2.3.0). I didn't read the audits' PDFs, nor compare ciphers 1.0.0 and hashes 1.0.0 line by line. Its gap is partly closed: of curves 2.3.0 to 2.5.2 I compared `edwards`, `curve`, `modular`, `ed25519`, `montgomery`. On the way of `getPublicKey` only how options are read, stricter bounds and kinds of error changed. `utils.js` differs in 86 lines, not read.
- It stands that no audit covers the AES, SHA-256, PBKDF2 and HKDF that run.

## 3. The vectors
All five were fetched again and are the published ones: Wycheproof pbkdf2_hmacsha256 1 and 2, RFC 7748 5.2, RFC 5869 A.1, CAVS gcmDecrypt256 (96/408/160/128, count 2). Each compares with a fixed answer and can fail. `getPublicKey` has none of its own, and is held by opening what the runtime sealed.

## 4. The file changed on its way: the smallest mend, on paper
A fingerprint in the page is worth nothing, since the page is what was changed. Told apart, it is the one check that works, and it is cheap, because the members already have a second way: that of the passphrase.
- **Where it comes from:** `app/plane` takes the SHA-256 of the bytes as it sends them, and `slice/held-copies` keeps it with that download's row. Every download has another, for each is sealed anew.
- **Who sees it:** the asker and the administrator who agreed, at the hold, beside the download: "Fingerprint of the file you saved. Read it to the lawyer with the passphrase, and not in the message with the file."
- **What the lawyer does, before opening:** has the device work it out (Windows: `certutil -hashfile <file> SHA256`; Mac: `shasum -a 256 <file>`) and compares. The two lines stand on the members' screen. The file's own page isn't to be relied on for it.
- **Simpler, and enough for most:** hand the file over, on a stick. The page now says so first. **I recommend both**, the sentence on the members' screen as the first, the fingerprint beneath it for whoever must send the file. It touches L1 (one column), J and A; some 60 lines. Technical, so the session's.
- **It bears on the same screen:** a web page that holds a large sealed text and saves files looks to mail filters like an attack, and may well be stopped or stripped. That is my knowledge, not tried. One more reason for the stick.

## 5. Design, account, left, folds
- Built as designed, but for the bound text (b). The account's three weak points are true. left-l2.md holds.
- **For L1's reader:** each part is a download of its own and is asked anew, so a copy destroyed between two parts could move others from one part to the next, and one could fall between them. Not looked at here.
- folds-l2.md: the row of `91ph0h` stands; nothing of mine changes the canon. Must act: `dist/bundler` alone, as it says.
- **Still to be seen in a real browser:** that the page opens from a disk in Chrome, Firefox and Safari under its own policy, and saves a file by a name.
