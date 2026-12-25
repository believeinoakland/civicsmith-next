R='/tmp/claude-0/s/952222146101/scratchpad/wave5-pieces/w5-publication/'
exec(open(R+'fix1.py').read().split("D='packages")[0])
sub('docs/engineering/slices/splits/contracts/slice-public-docket.ts',[
('''//   `document_deletion` too;
// - `EditionsAsked` gets `documentFiles`.
''','''//   `document_deletion` too.
'''),
('''/** Of `EditionsAsked`: every file by which an edition carries a document, by the fingerprint it states of it: its
 *  original, copy and text, and each container it came in; none where it states no such document, carries nothing of
 *  it, or is deleted. What was deleted since stays among them. And of `carrying`: every edition that stands and carries
 *  a file, and from which it was not deleted. */
export type DocumentFiles = (at: EditionRef, material: Sha256Hex) => readonly Sha256Hex[];
''','''/** Of `EditionsAsked`: every edition that stands and carries a file, and from which it was not deleted. */
export type Carrying = (
  files: readonly Sha256Hex[],
) => readonly { readonly file: Sha256Hex; readonly at: readonly EditionRef[] }[];
'''),
])
G='docs/engineering/slices/port/owed/w5-publication.md'
sub(G,[
('`slice/public-docket` 85,194 bytes, `slice/publication` 81,905.','`slice/public-docket` 87,449 bytes, `slice/publication` 82,696.'),
('''- `slice/docket`: `clearEntry`''','''- `slice/public-docket`: a document that is itself an archive of one ordered or unlawful is judged as such however it is stated; a copy that a deleted edition carried is known by its bytes too (`documentFiles` of `EditionsAsked`, taken from the paper, and answered of a deleted edition as well); and an archive the record learns of after an order is withheld at the next firing (`withholdArchives`, by the consumer `late-archives` of `slice/publication`), with each entry and edition that carries it.
- `slice/docket`: an owner is told, before they sign an order, which entries it withholds and in which other forms what it names stands (`EntryTold`, `entries` and `otherForms`, in the words of the paper of `slice/docket-signing`).
- `slice/docket`: `clearEntry`'''),
('with `captures` and `containers`, and publication','with `captures` and `containers`, which is no refusal of anything where the register of captures can\'t be read whole: what can be is given, and an archive found once the rest is mended is withheld then; and publication'),
('or by the world\'s own record (`captures`), as in `slice/docket`.','each world\'s apart, or by the world\'s own record (`captures`), as in `slice/docket`.'),
('''Until then a copy put back shows its cases without saying so. The words are in `edge/words`.''','''It is point (c) of the unit `w5-removed-shown`, the next but one of this chain. Until then a copy put back shows its cases without saying so, and nothing is installed that could be put back. The words are in `edge/words`.'''),
('''and a document deleted as unlawful to hold can't be brought again.
''','''and a document deleted as unlawful to hold can't be brought again. The advice of the two refusals in `edge/words` (`numbers_unsure`, `material_unlawful`) names no such act until there is one, and is to name it then.
'''),
('''- `slice/publication` * -> none''','''- `slice/docket` `EntryTold` -> none: no screen shows it yet, and the paper of `slice/docket-signing` has the two fields already.
- `slice/publication` * -> none'''),
])
