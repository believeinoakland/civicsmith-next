# The fingerprint of a lawyer's file: what L1, J and A do for it (2 January 2027)
Decided by Arch. What `found/lawyer-file` has (c4448a6285): the contract's rule "the file's fingerprint", `fingerprintGroups`, and the page's section "Check the file before you type the passphrase".

**What it is:** the SHA-256 of all the bytes that `writeLawyersFile` yields for one download of one part, 64 characters in lower-case hexadecimal. Every download has another, each being sealed anew. It tells nothing of what is in the file, so that it is no secret; but it is worth nothing beside the file in one message.
**What it is worth:** it shows that the file was changed after it left the team's Civicsmith, on the asker's device too. It shows nothing against whoever can change what Civicsmith itself shows or sends.

## L1, `slice/held-copies`
- **`LawyersPart` names its download** (`download`, the id or number of the row written before the first byte), so that the door can say which one it finished.
- **A function for the door,** `gaveWhole(held, { download, fingerprint })`: keeps it once with that download. It refuses a second one and a text of another form, and does nothing else.
- **`Taking.downloads`:** each gets `part: number` and `fingerprint: Sha256Hex | null`; `null` is one under way or broken off. Today a download doesn't say which part it was. Several parts and several downloads stand side by side, and a member has to read out the right one.
- **The contract's head** says it keeps "no word, number, id or digest" of a locked copy. That stays true: this is the digest of the sealed file. One clause should say so.
- Whoever reads the taking may read it. It is for the one who asked and the administrator who agreed, and two who can read it out are better than one.

## J, `app/plane`
- Take the digest as the bytes go (`createHash("sha256")` of `node:crypto`, as `found/formats-container` does), over exactly what is sent: no compression or change of the body after it.
- **Keep it before the last bytes go:** hold back the last that `writeLawyersFile` yields until `gaveWhole` has answered. Else a member can have a whole file without a fingerprint. One that was kept for a file whose end didn't arrive does no harm: it fits no file.
- If keeping it fails, break the file off. Log neither.

## A, the hold's screen in `ui/action`
In this order, at a taking that is open, and after each download:
1. **First: hand it over.** "Hand the file to the lawyer yourself, in person or on a USB drive. That is the safest way: then nobody can change it on its way." Then, as the second sentence: "Have its fingerprint compared all the same, since it can have been changed on the device it was downloaded to." (Corrected by Port #52 after read-l2-3.md, 1: "nothing below is needed" was untrue. Best read out by the administrator who agreed, not by whoever gave the file; and the lawyer then opens the very file that was compared.)
2. **Handed over or sent,** the fingerprint of each download, beside its part and time: `fingerprintGroups` gives sixteen groups of four; four to a line, in a face with fixed widths, and not broken within a group. For one that is `null`: "This download wasn't finished. Download it again."
3. **"Read it to the lawyer by telephone. Never put it in the message with the file, and call them at a number you already had."**
4. **The steps the lawyer follows,** for the member to say, since the page's own could have been changed: the words of `check.windows` and `check.mac` in `edge/words` `words/lawyer-page.ts`. Both must go on saying the same.
5. **The passphrase only after it fits:** "Tell them the passphrase only once every character is the same." This is the strongest of the five: it holds even where a changed page tells the lawyer to skip the check.
6. Letters sound alike over the telephone (b, c, d, e): "Say b as in Boston, d as in Denver." A screen reader should be given each group character by character.
- The page is compared with the file as it came: a file opened and saved again from a browser has another fingerprint. A mail service that repacks an attachment gives another one too; then the file is handed over.
- Importing `fingerprintGroups` brings no cryptography into the screen's bundle: no module of the package acts by being imported.

## L3
A member's own file goes the same way: the same function, the same words. Its `about` needs `making` too, since every file has it now.

**Left out on purpose:** reading only the first half aloud (128 bits would do against a change on the way, but a rule with a part left out is one more that can be got wrong), words in place of characters (the lawyer's own tool writes hexadecimal), and a fingerprint shown by the page itself.
