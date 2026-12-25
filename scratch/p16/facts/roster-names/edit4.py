exec(open('/tmp/claude-0/s/952222146101/scratchpad/facts/roster-names/edit2.py').read().split("a0=open")[0])
sub('contract.ts',[
('''/** A text matched as a roster or chart, or not: the counts the decision read, and for a match the self-naming line,
 *  whose presence raises `likely` to `certain` and which is never sufficient alone. */''','''/** A text matched as a roster or chart, or not: the counts the decision read, `named` being the lines that carry a name
 *  or what was counted as one, and for a match the self-naming line, whose presence raises `likely` to `certain` and
 *  which is never sufficient alone. It raises nothing where lines counted only because of it make the match. */'''),
(''' A line that may be a name printed
 *  surname first, as `LineUndividedCode` says, counts as a name only where a comma or semicolon sets a staff title of
 *  the jurisdiction off after it, or where the document names itself a roster or prints `ROSTER_FLOOR` such lines with a
 *  title. */''',''' A line told as
 *  `may_be_surname_first`, or divided as a name printed so, counts as a name where a comma or semicolon sets a staff
 *  title of the jurisdiction off after it; where words of it are shaped as a name printed the other way, "Garcia, Maria
 *  Elena"; and where the document names itself a roster or prints `ROSTER_FLOOR` such lines with a title, which may as
 *  well be posts over two units each, so that they make a roster only `likely`. */'''),
('''  /** The line prints staff titles and names that do not divide into one name beside its title. */''','''  /** The line prints staff titles and words shaped as names, a surname of several words among them, that do not divide
   *  into one name beside its title. */'''),
('''  /** The line opens with a name, and what follows is not a staff title of the jurisdiction. */''','''  /** The line opens with words shaped as a name, and what follows is not a staff title of the jurisdiction: a name and
   *  words about its bearer, or, before a comma, a surname of several words and its given names, "Van Dyke, Dick". */'''),
('''  /** Words, a comma and words open the line, or stand beside its staff title: a name printed surname first, or as well
   *  two units, a place, or two people by one name each. */
  | "may_be_surname_first";''','''  /** Words, a comma and words open the line, stand beside its staff title or follow its colon: a name printed surname
   *  first, or as well two units, a place, or two people by one name each. The words before the comma are not shaped as a
   *  name themselves, and neither side opens with a word of headings and sentences, as "Office" or "The". */
  | "may_be_surname_first";'''),
('''never turned
 *  round. A contact point is never read. */''','''never turned
 *  round. After a colon, words shaped as names and parted by commas are a name each. What is given as a name has the
 *  shape of one and stands where one does, and nothing says that it is a person's: "Dredging, Moorings, Harbour Master"
 *  reads as "Birch, Bo, Harbour Master" does. A contact point is never read, nor a number of seven digits or more, which
 *  may be a telephone's, or what may be a street in a line kept whole. */'''),
('''note, or a line whose name the reader cannot see, as one in capitals or of a single word. Which of these it is, is
 *  not known. */
// canon:8ghvb1 — Undetermined is a first-class answer
export interface UnreadLine {
  readonly line: string;''','''note, or a line whose name the reader cannot see, as one in capitals, of a single word, or opening with a month's name.
 *  Which of these it is, is not known. The line is `null`, its place alone being told, where it may be an address that no
 *  street's word shows, "1234 Broadway"; a shorter number opening such a line, a row's as soon as a house's, is left out
 *  of it. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export interface UnreadLine {
  readonly line: string | null;'''),
('''A name gone is `possibly_delisted` where a line that the later reading kept
 *  whole or left unread holds all its words. */''','''What is gone is `possibly_delisted` where one line of the later reading, read
 *  or not, still holds all its words, as when a roster turns its names round. */'''),
('''a unit or post gone or added, or the names beside a
 *  post moved. */''','''a unit or post gone or added, or the names beside a
 *  post moved. A unit or post gone is `possibly_delisted` where a line that the later reading left unread holds all its
 *  words. Where such a line of either reading holds all the words of a post and of a name that the other gives beside it,
 *  the whole line stands among the post's names. */'''),
('''  /** What remains may be a name printed surname first, or as well two units, a place, or two people by one name each. */
''','''  /** What remains may be a name printed surname first, or as well two units, a place, two people by one name each, or a
   *  name and a word about its bearer. Letters after a name, "Bo Birch, PE", are no given name: two capitals, or more
   *  without a vowel. */
'''),
])
