import re
s=open('text.frag.ts').read()
def fl(t): return re.sub(r'\n \*  ?|\n// ?',' ',t)
def sub(start,end,new):
    global s
    a=s.index(start); b=s.index(end,a)
    s=s[:a]+new+s[b:]
def doc(name,new):
    global s
    i=re.search(r'export (?:declare const|type) '+name+r'\b',s).start()
    a=s.rindex('/**',0,i); b=s.index('*/',a)+2
    import textwrap
    w=textwrap.wrap(' '.join(new.split()),width=116,break_long_words=False,break_on_hyphens=False)
    t='/** '+'\n *  '.join(w)+' */'
    s=s[:a]+t+s[b:]
sub("// What text is missing, of a document","// Everything is kept for a document,","""// What text is missing, of a document or at a place in it, is judged here alone, from what the landing said of each page,
// part and picture: `unreadOf` lists it, `TextComplete` sums it up, `PassageText.read` says it of one place, and whoever
// needs to know asks one of the three.
//
""")
sub("// no text and nothing drawn from it, whatever was read before: every item","//\n// A call made for a member who is away","""// no text and nothing drawn from it, whatever was read before: every item not marked internal asks `intake/file-safety`
// anew at each call. That package alone says whether stored bytes are those captured. What was read of a file before its
// bytes were last found to be those again (`soundSince`) came from nobody knows which bytes: no item here gives it,
// internal ones included, and the document answers as one of which nothing is read, whether or not the landing has
// cleared it yet.
""")
doc('TEXT_PACKAGE',"What this package declares to the store and to ops: its name, the corpus, its tables, no id kind, and its dependencies. Every row names its document, so a purge of the document takes them all. The reading held, the accounts of those past and what stands beside the text are exported, in either kind of a team's copy; what has landed of a first reading that has not ended, or waits beside the one held, never is. No table here says who a source is.")
doc('textRebuild',"Takes the handle, and returns what this package does over its own tables once a team's copy is put back, first of the three (`interpretationRebuild` of `intake/interpretation`, `acquisitionRebuild` of `intake/acquisition`): a document whose first reading had not ended has nothing read; and pages that were being read again stand as they had come, that reading being told as one that ended there. The text index makes itself again from `unitsHeld`.")
doc('TextStart',"What this package is given at startup: its store handle; the handles of capture, of what is withheld and of file safety; whether the team's copy has an OCR worker, by which a picture can be asked for or not; its holds on ops and the record; the clock and the randomness.")
doc('startText',"Takes what this package is given; gives `intake/withholding` `forgetText`, for what it must forget of a document that is removed; provides every op below; and returns the handle, with the hold by which a reading is landed, or refuses. Called once by the composition root, at startup, before `startInterpretation` of `intake/interpretation`. It registers no consumer and no item.")
doc('TextHeld',"What is held of a document's text. `landing`: its first reading is coming in, and what has landed is given. `read`: one was read to its end, or as far as it ever came, and is held, whether or not it is being read again. `refused`: its reading was refused whole, `why` says why, and `reading` says what its bytes were told to be. `complete` is `null` but for `read`; and of one `partial` alone the three that follow may be `true`, judged from what `unreadOf` lists: pictures nobody read are among what is missing; they are all of it; some of it is over a limit of its reader's. A picture here is one beside text that was read, or one that such a page may show and nobody could tell (`picturesUndetermined`); a page with no text read of it is a page and never a picture.")
doc('textsHeld',"Takes the handle, the call's context and at most `ACQUISITION_PAGE_MAX` documents, and returns what is held of each one's text, or why nothing is, in the order asked, or `null` for one the call may not see or that is not held; more than that is a defect and throws. It answers the scheduler's own call as it does a member's. What a document waits for is `intake/acquisition`'s to say (`textStatesOf`).")
doc('besideOf',"Takes the handle, the call's context, a document and which kind of thing to list, and returns all of them at once, as `besideText` lists them, with whether they were looked for in all of it; or refuses as it does. It answers the scheduler's own call too, which reaches no such op, for `intake/interpretation`.")
doc('LandingOver',"The reading is landing here no more: it ended, was given up or cleared, another began in its place, its document is held no longer or is a register's file, or its bytes were altered since it began. Whoever lands it stops, and begins anew where a reading is still wanted.")
doc('beginBody',"Takes the hold, the open transaction, the call's context, a document and what is begun, and returns the reading's id, under which it is landed; or refuses: `reading_under_way` where one is landing that `again` does not name, and `NoText` where `whole` or `pages` finds none held. It changes nothing that is told, but of a document that was `refused`, of which nothing is read from then on. The caller keeps its own row and the ladder's state in the same transaction.")
doc('mayLand',"Takes the hold, the call's context, a document and a reading begun, and returns whether it may still land, or why not. It is asked before each step that costs something, and what lands asks it again in its own transaction. One refused `document_not_in_use` goes on when the document is in use again; one `landing_over` does not.")
sub("/** Takes the hold, the open transaction, the call's context, a document, a reading begun and a piece of it","// canon:syd3dk","""/** Takes the hold, the open transaction, the call's context, a document, a reading begun and a piece of it, and lands the
 *  next batch of the piece, `limit.reading.batch_units` units of it at most; or refuses. It answers whether the piece has
 *  now landed whole: where not, the caller commits and gives the same piece again in another transaction. A piece given
 *  again goes on from where it stood, and one that landed whole writes nothing and answers `whole`, so a call that died
 *  doubles nothing. Another piece than the next, by its number, is a defect.
 *
 *  A batch writes the units, each under a number never given again in the document, and with the first that has words of
 *  a page the page's earlier units go. The last writes the pages' accounts, the lines with their rectangles, what could
 *  not be read, the pictures and all else that stands beside the text, the counts, and the chain through this piece.
 *  Units that `ReadingPiece.kept` leaves keep their numbers. Of a reading of `pages` the document's chain is from each
 *  piece on the held one over the pages that stand and the new one over those that landed (`composeChain` of
 *  `found/reading`), so that every place has at every moment the chain its words were read by.
 *
 *  The index is given each batch and what went (`take`, `drop`), and told of the reading with the first batch of a body
 *  that is told, or as one beside becomes so (`current`). The listener is told of each piece of a reading of `pages` that
 *  changed a page, once it is whole (`ReadingChanged`), and of any other reading when it ends. */
""")
doc('BodyText',"A body all of whose pieces have landed, as it would stand once ended: what the document is; its title and pages; its units, in the document's order, the envelope's and pictures' words among them; whether none of the document's own text is missing, a picture beside it being none; and whether it would be the one told (`takes`), as every body is but one beside that may not take the place.")
doc('bodyText',"Takes the hold, a document, a reading begun and what the ladder says of its end, and returns the body as it would then stand, for what is made of a text before the transaction that ends it. Of a reading of `pages` it is the whole document's. Internal: it applies no sight; the units are walked at once, with no waiting between them.")
doc('endBody',"Takes the hold, the open transaction, the call's context, a document, a reading begun and what the ladder says of its end, and ends it as the table says; or refuses. One that is `stated` refuses the document whole where no reading is held, and is else an attempt that changed nothing. It writes the reading's account (`readingsOf`), an attempt's with why it took no place; how it compares with the one before; and, but for such an attempt, its row in `readingsAfter`. Where a body gives way the index is told what went and which is current. The listener is told that a first reading ended, or which reading took which one's place. The caller writes with it what the kind's reader found (`landKind` of `intake/interpretation`), the digest and its own row.")
doc('giveUpBody',"Takes the hold, the open transaction, a document, a reading begun and why nobody goes on with it, and gives it up as the table says; or refuses where it is landing no more. A first reading of which nothing had landed is refused with that why; one of `pages` ends with what it gave. It writes and calls what `endBody` does, and is allowed while the document is out of use.")
doc('landPicture',"Takes the hold, the open transaction, the call's context, a document and what one picture gave, and lands it: words become a unit of their own after what shows the picture, in place of any read there before; no words change nothing but what is said of the picture (`triedSince`); and either way the try is kept. It refuses while a reading of the document is landing, and for a picture the text shows no more. The index and the listener are told of it.")
doc('heldForReading',"Takes the hold, a document and the pages asked for again, and returns the reading held as the ladder begins from it, with the text of those of the pages that hold only a number of their own, a page half landed being unread in it; `null` where none is held. Internal: it applies no sight.")
doc('PageStands',"How a page of the reading held stands, for whoever judges what can be read again: what words of it are held; whether a later reading may read what it lacks, and how: `picture`, by the OCR worker or a model, from its picture; `whole`, by a reading of the whole document, being the file's own text; `null` where it lacks nothing that one may read; whether it is a picture, which an engine can be asked for though it was read; who read it; and why it is unread, `null` where it is not.")
doc('pagesStand',"Takes the hold and a document, and returns how each page of the reading held stands, in order; none for one without pages, or of which none is held. Internal: it applies no sight.")
doc('PictureStands',"How a picture beside the text stands, for the same: its place; whether its words are held; whether asking may read what is not; and whether it can be asked for here now, as `PictureShown` says.")
doc('tellIndex',"Takes the hold, the open transaction, the call's context and a document that came into use or went out of it, and tells the index which reading a search answers from now (`current`), `null` where the document is out of use or holds no text. It is judged as it is called, so a change told late or twice does no harm.")
doc('voidText',"Takes the hold, the open transaction and a document whose bytes were found altered, or which turned out to be a register's file, and clears what was read of it, any landing and what the index holds. The accounts of its past readings stay, and the last of them is what the listener is told of as `before` once the document is read again.")
open('text.frag.ts','w').write(s)
