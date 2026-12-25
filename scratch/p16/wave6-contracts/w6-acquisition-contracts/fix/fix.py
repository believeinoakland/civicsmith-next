import re,textwrap
D='/home/user/w6-acquisition-contracts/docs/engineering/slices/splits/contracts/intake-%s.ts'
class F:
    def __init__(s,n): s.p=D%n; s.s=open(s.p).read()
    def raw(s,a,b):
        assert s.s.count(a)==1,(s.s.count(a),a); s.s=s.s.replace(a,b)
    def c(s,item,*eds):
        m=re.search(r'^export (?:declare const|type) %s\b'%item,s.s,re.M); assert m,item
        i=s.s.rindex('/**',0,m.start()); j=s.s.index('*/',i)+2
        s._block(i,j,'\n',eds)
    def inner(s,anchor,*eds,ind='   '):
        k=s.s.index(anchor); i=s.s.rindex('/**',0,k) if s.s.rfind('/**',0,k)>s.s.rfind('*/',0,k) else 1/0
        j=s.s.index('*/',i)+2; s._block(i,j,'',eds,ind)
    def _block(s,i,j,_,eds,ind=''):
        t=s.s[i:j][3:-2]
        paras=[' '.join(x.strip() for x in p.split('\n')).strip() for p in re.split(r'\n[ ]*\*[ ]*\n',t)]
        paras=[re.sub(r'\s+',' ',re.sub(r'(^|\s)\*(?=\s)',' ',p)).strip() for p in paras]
        T='\n\n'.join(paras)
        for a,b in eds:
            assert T.count(a)==1,(T.count(a),a,T[:80]); T=T.replace(a,b)
        out=[]
        ps=T.split('\n\n')
        for n,p in enumerate(ps):
            if n: out.append(ind+' *')
            if n==len(ps)-1: p+='\u00a0*/'
            out+=textwrap.wrap(p,120,initial_indent=(('/** ') if n==0 else ind+' *  '),subsequent_indent=ind+' *  ',break_long_words=False,break_on_hyphens=False)
        s.s=s.s[:i]+'\n'.join(out).replace('\u00a0',' ')+s.s[j:]
    def uncite(s,item,*keys):
        m=re.search(r'^export (?:declare const|type) %s\b'%item,s.s,re.M); i=s.s.rindex('*/',0,m.start())
        b=s.s[i:m.start()]
        for k in keys:
            b,n=re.subn(r'// canon:%s — .*\n'%k,'',b); assert n==1,(item,k)
        s.s=s.s[:i]+b+s.s[m.start():]
    def save(s): open(s.p,'w').write(s.s)

t=F('text')
t.c('ReadingHeld',
 ('its id; when it ended and by which build of this program;','its id; when it ended, or, while it still lands, when its last batch did, and by which build of this program;'),
 ('`null` for a first;','`null` for a first and until it has ended;'),
 ('`null` for one the system made.','`null` for one the system made. A reading of some pages in place is told so from its first words on, over the document as it then stands.'))
t.uncite('ReadingHeld','0xnnfv','s4czbj','6x5p7p')
t.c('readingsOf',
 ('every distinct reading it has had, newest first.','every distinct reading it has had, newest first: each once it has ended, but one of some pages in place from its first words on, as the current.'))
t.c('ReadingPast',('when it ended, its build,','when it ended (`ReadingHeld`), its build,'))
t.c('ReadingChanged',
 (' Where a text was cleared since, for altered bytes, `before` is the last reading there was.',' Or that the text was cleared (`voidText`): `now` is `null`, `pictures` names each whose words went, and the reading that comes next, if any does, has `before` `null`, as a first.'))
t.raw('  readonly now: { readonly reading: ReadingId; readonly chain: Chain | null };\n  readonly pages','  readonly now: { readonly reading: ReadingId; readonly chain: Chain | null } | null;\n  readonly pages')
t.c('readingsAfter',
 ('returns the readings that ended since, in order,','returns the readings that ended since, and the texts cleared, in order,'),
 ('`null` where its reading was refused whole,','`null` where its reading was refused whole or its text cleared,'))
t.raw('//    and one beside   that one ends, or is given up, before that      read: the one told, as if it had been given up\n',
      '//    and one beside   that one ends, is refused or given up sooner    read: the one told, given up; the other is past\n')
t.raw('//   read              some pages are read again, and a batch lands    read, as another reading, those pages alone changed\n//   read              that ends, is given up, or its call dies        read, the pages it had not come to as they were\n',
      '//   read              some pages are read again, and words land       read, as another reading, those pages alone changed\n//   read              that ends, is given up, or its call dies        read, the pages it had not come to as they were\n//   read              the same, and no page was given words           read, the same reading; the attempt is past\n')
t.c('landingReady',('while it cannot, every landing throws.','while it cannot, whatever here would call either throws, which `beginBody` never does: what is begun waits.'))
t.c('PieceGiven',('`null` where the piece changes nothing of that;','`null` where the piece changes nothing of that, as the first always does;'))
t.c('landPiece',('gives the same piece again in another transaction.','gives the same piece, which it kept, again in another transaction.'))
t.uncite('landPiece','88715r')
t.c('BodyText',
 ('A body all of whose pieces have landed, as it would stand once ended:','The text that would be the one read once a landing ended, all of whose pieces have landed:'),
 ('and whether it would be the one told (`takes`), as every body is but one beside that may not take the place.','and whether it would be newly so (`takes`), as it is but where the text already read stands as it was.'))
t.c('bodyText',
 ('and returns the body as it would then stand, for what is made of a text before the transaction that ends it. Of a reading of `pages` it is the whole document\'s.','and returns the text that would then be read, `null` where the document would be refused whole, for what is made of a text before the transaction that ends it. Of a reading of `pages` it is the whole document\'s; and of a first one begun again that has not come as far as what had landed, it is that (`endBody`).'))
t.raw(') => Outcome<BodyText, LandingOver>;',') => Outcome<BodyText | null, LandingOver>;')
t.c('BodyEnded',
 ('whether its body is the one told now, and the reading that is held,','whether the text read now is newly so; the pages whose words are then others, `null` for all; and the reading that is held,'))
t.raw('export type BodyEnded = { readonly took: boolean; readonly reading: ReadingId | null };',
'''export type BodyEnded = {
  readonly took: boolean;
  readonly pages: readonly number[] | null;
  readonly reading: ReadingId | null;
};''')
t.c('endBody',
 ('One that is `stated` refuses the document whole where no reading is held, and is else an attempt that changed nothing. It writes the reading\'s account (`readingsOf`), an attempt\'s with why it took no place; how it compares with the one before; and, but for such an attempt, its row in `readingsAfter`.',
  'One that is `stated` refuses the document whole where no other body is told, and is else an attempt that changed nothing, as is one of `pages` that gave none words. Where a first reading begun again ends before it has come as far as what had landed, it is such an attempt, and what had landed ends with it as the first reading: it `took`, and what it never came to is its `rest`, unread. It writes the account of each (`readingsOf`), an attempt\'s with why it took no place; how the reading compares with the one before; and its row in `readingsAfter`, where an attempt has none.'))
t.uncite('endBody','7kjcr1')
t.c('giveUpBody',
 ('a reading begun and why nobody goes on with it, and gives it up','a reading begun, why nobody goes on with it and a profile as `endBody` takes one, and gives it up'))
t.raw('  why: NonNullable<FinishedReading["cut"]>,\n)','  why: NonNullable<FinishedReading["cut"]>,\n  profile: DocumentProfile | null,\n)')
t.c('PictureGave',
 ('the picture, by its place; who asked;','the picture, by its place; the reading it stood beside as the engine was asked; the request, by who asked;'))
t.raw('  readonly picture: Extent;\n  readonly asked: ReadingAsked;\n  readonly read:\n','  readonly picture: Extent;\n  readonly reading: ReadingId;\n  readonly asked: ReadingAsked;\n  readonly read:\n')
t.c('landPicture',
 ('It refuses while a reading of the document is landing, and for a picture the text shows no more.','It refuses while a reading of the document is landing, for a picture the text shows no more, and, by `landing_over`, where another reading is held than the one named or the request has ended. A second try of one request for one picture writes nothing.'))
t.uncite('landPicture','a6w5vr','s4czbj')
t.raw(') => Outcome<true, DocumentUnknown | DocumentNotInUse | NoText | ReadingUnderWay | PictureAbsent>;',') => Outcome<true, LandingOver | DocumentUnknown | DocumentNotInUse | NoText | ReadingUnderWay | PictureAbsent>;')
t.c('endPictures',
 ('Takes the hold, the open transaction and a document, and writes in `readingsAfter` that a request for pictures of it ended, once for the request, whatever it gave.','Takes the hold, the open transaction, a document and a request for pictures of it, and writes in `readingsAfter` that it ended, whatever it gave; told again of the same request it writes nothing.'))
t.raw('export declare const endPictures: (landing: TextLanding, tx: Transaction, document: Id<string>) => void;',
'''export declare const endPictures: (
  landing: TextLanding,
  tx: Transaction,
  document: Id<string>,
  asked: ReadingAsked,
) => void;''')
t.c('voidText',
 ('The accounts of its past readings stay, and the last of them is what the listener is told of as `before` once the document is read again.','Where it was read, the listener is told at once, so that what was cited from it is marked though the document may never be read again, and `readingsAfter` has a row. The accounts of its past readings stay.'))
t.save()

n=F('interpretation')
n.c('startInterpretation',
 ('`part-asked` interprets the parts that wait, as the table below says, one part at a time of what one member asked for, so that a long request holds up no other. `agenda-files` follows `useChangesAfter` of `intake/file-safety`: as a document comes into use, the interpreted agendas with a link to one of its addresses wait again.',
  '`part-asked` interprets the parts that wait because somebody opened, cited or asked for them, as the table below says, one part at a time of what one member asked for, so that a long request holds up no other. `part-again` interprets those that wait again by themselves, so that such a backlog holds up nobody; and it follows `useChangesAfter` of `intake/file-safety`: as a document comes into use, the interpreted agendas with a link to one of its addresses wait again. A part that somebody then opens, cites or asks for is `part-asked`\'s.'))
n.c('AboveInterpretation',('by which alone it may propose a table;','by which alone it may propose a table and have one taken up;'))
n.c('kindsTold',('and as a reading of it ends (`readingsAfter`','and as a reading of it ends or its text is cleared (`readingsAfter`'))
n.c('Named',('in those three `phone` alone.','in those three `phone` alone. The kind meant is the one whose reader found the thing (`type` of `contentOf`), whatever else the document also is.'))
n.raw('''//   waiting          the document is read again while a run is at it            waiting; what that run found is not written
//   waiting          asked for once more                                       waiting; the reason is added, and a run
//                                                                              under way ends as it began
''','''//   waiting          while a run is at it the document is read again, its      waiting; what that run found is not
//                    text is cleared, or it goes out of use                    written, and no try is counted
//   waiting          asked for once more                                       waiting; the reason is added, and a run
//                                                                              under way is done only once it gave its
//                                                                              dates for that one too
''')
n.raw('''//                                                                              are given to `substrate/time` for it too
''','''//                                                                              are owed to `substrate/time` until they
//                                                                              are given for it too
''')
n.raw('''//   any              the document is expunged, or a team's copy is put back    (none)
//
''','''//   not_done         `no_text`, at the place of a picture whose words land     waiting
//   any              the document is expunged, or a team's copy is put back    (none)
//
// A run asks anew, before each thing it gives another package and in each commit, whether the document is in use and
// the reading it read is the one held; and, in the commit that says `done`, for which reasons the part then is.
//
''')
n.c('InterpretStands',('whose text is over what it takes or is missing (`text_given_in_part`)','whose text is over what it takes, is missing, or is the words read in a picture beside the text (`text_given_in_part`)'))
n.inner('A thing of the kind `person` holds, in its key',
 ('A thing of the kind `person` holds, in its key, its label or a fact, what `found/jurisdictions`\' `contactFinder` reads as a telephone number or a street address, whoever\'s it is. Neither is taken into the record; the document keeps it. A thing of any other kind is not judged, since an office\'s number and address are nobody\'s own. The quote is the document\'s and is not judged.',
  'A key, a label, a fact, a table\'s cell or a cleaned text holds what `Named` leaves out: what `found/jurisdictions`\' `contactFinder` reads as a telephone number, whatever the thing and whoever\'s it is; or as a street address, in a thing of the kind `person`, and anywhere in what is said of a document in whose kind `Named` keeps no street. Neither is taken into the record; the document keeps it, and the rest is taken where those words are left out, of a cell or a cleaned text too. The quote is the document\'s and is not judged; no other package is given it as a name is resolved, which goes by the key, the label and the place.'))
n.c('acceptReading',('It answers what it made.','It answers what it made. What a proposal is refused for is judged anew, the live calibration of the program that proposed a table included; one refused waits still.'))
n.c('followPicture',
 ('and the document, and has its interpreted agendas\' files looked at again: words now read may show where a link belongs.','the document and the picture\'s place, and has its interpreted agendas\' files looked at again, since words now read may show where a link belongs, and each part at that place that had no text (`no_text`).'))
n.raw('export declare const followPicture: (kinds: KindLanding, tx: Transaction, document: Id<string>) => void;',
'''export declare const followPicture: (
  kinds: KindLanding,
  tx: Transaction,
  document: Id<string>,
  picture: Extent,
) => void;''')
n.c('landKind',
 ('answered that the body is the one told now,','answered that a text is newly the one read (`took`),'),
 ('`null` where the program ended at every try (`reader_failed`),','`null` where the program ended at every try (`reader_failed`, kept with the version that failed),'),
 ('that lies on `pages`, being those read again, or `null` for all;','that lies on `pages`, as that answer gives them, or `null` for all;'))
n.c('readAsKind',('its text as it will stand (`bodyText` of `intake/text`)','the text that will be the one read (`bodyText` of `intake/text`)'))
n.c('kindReadersNewer',('its kind was judged or read by an earlier version','its kind was judged, or read or given up in reading, by an earlier version'))
n.save()

a=F('acquisition')
a.raw('  readonly interpreting: Interpreting;\n','')
a.raw('import type { Interpreting, KindLanding }','import type { KindLanding }')
a.c('AcquisitionStart',('of file safety and of the log of looks; those of text and interpretation, each with the hold by which a reading is landed there, which no other package is given;','of file safety, of the log of looks and of text; the two holds by which a reading is landed in `intake/text` and `intake/interpretation`, which no other package is given;'))
a.c('startAcquisition',
 ('is put to `judgeBytes` of `intake/file-safety`, which alone judges and keeps it.','is put to `judgeBytes` of `intake/file-safety`, with when it was given, which alone judges and keeps it.'),
 ('as it is after file safety found the same by itself; and once it is in use again it is read from its start, for nobody can tell which bytes were read before.','as it is after file safety found the same by itself. That package reads such a file again each day until it is the captured one (`startFileSafety` of `intake/file-safety`); and once the document is in use again it is read from its start, for nobody can tell which bytes were read before. Whether it is, is asked in the commit that clears it too, so that one back by then is not left waiting for a change that has passed.'),
 ('A piece of a reading lands in one transaction of this package\'s, which asks whether the reading may still land, lands it (`landPiece` of `intake/text`) and moves this package\'s row; a piece landed twice is one. A reading ends in one too: the reader of its kind has run before it (`bodyText` of `intake/text`, then `readAsKind` of `intake/interpretation`),',
  'Whatever lands does so in a transaction of this package\'s that asks first whether its row still holds the work, under this run\'s claim: a run that came too late writes nothing. A piece of a reading lands a batch in each (`landPiece` of `intake/text`), with the row moved on; one of more than a batch is kept with the ladder\'s state from the first to the last, so that a call that dies between them goes on with the same words and has no engine asked again. With a page\'s words is written which calibration they rest on, from the chain (`measuredBy`), in place of what the page rested on before; it counts while that text is the one told, and goes with it. A reading ends in one transaction: the reader of its kind has run before it over the text that will then be the one read (`bodyText` of `intake/text`, then `readAsKind` of `intake/interpretation`; neither where the document is refused whole),'),
 ('lands what was found where that text is the one told now,','lands what was found where `took` says that it is newly the one read,'),
 ('states the digest of the document\'s text,','then states the digest of that text,'))
a.c('ReadingItemCode',('or that it stopped short.','or that it stopped short: a first reading as `ACQUISITION_ITEMS` says; and one asked for that failed, could not take the place of the reading held, gave nothing or left what was asked for undone, which how the document then stands does not tell.'))
a.c('measureEngine',('answering how it stands.','answering how it stands. Turned off, its signals go unanswered and are kept no longer; turned on again it is owed at once, or by its last measurement, and never since an instant before that act.'))
a.save()
