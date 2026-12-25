import re
s=open('text.frag.ts').read()
a=s.index("/** Takes the handle, the call's context and at most `ACQUISITION_PAGE_MAX` documents, and returns when each was last read\n")
b=s.index("//@@ after:besideText")
s=s[:a]+s[b:]
head,land=s.split("//@@ section:landing",1)
i=land.index("//\n// Each function here"); j=land.index("/** The hold by which a reading is landed.")
table='''//
// Each function here joins the open transaction given, waits for nothing, and calls the text index and the reading
// listener itself, inside it, so that nobody can land a text and forget them. A throw, theirs or its own, undoes the
// caller's whole transaction, their writes and the caller's own row with it, and the same is landed again. A refusal
// writes nothing. An argument that no reading here could give is a defect and throws.
//
// A document has at most one body of text that is told, and at most one beside it, still landing, of which nothing is
// told. What is held of a document, what moves it on, and what is then held:
//
//   held              what happens                                    then held
//   nothing           a first reading begins (`beginBody`)            nothing
//   nothing           its first batch lands                           landing: searched and read, not cited yet
//   nothing           it ends refused whole                           refused
//   landing           a batch lands                                   landing, further
//   landing           its call dies, or the document is out of use    landing, as the last batch left it
//   landing           it ends, or is given up                         read, what never landed being told as unread
//   landing           it ends refused whole                           refused; what had landed is gone
//   landing           its state is lost, and it is begun again        landing, and another beside it
//    and one beside   that one has come as far as the one told        landing: the one beside is told, the other gone
//    and one beside   that one ends, or is given up, before that      read: the one told, as if it had been given up
//   refused           a first reading begins again                    nothing; the refusal is among the past readings
//   read              a whole reading begins, and lands               read, and another beside it
//    and one beside   its state is lost, and it is begun again        read; what landed beside is gone
//    and one beside   it ends, and may take the place                 read: the one beside; the other is past
//    and one beside   it ends and may not, is refused, or given up    read, as it was; the attempt is past
//   read              some pages are read again, and a batch lands    read, as another reading, those pages alone changed
//   read              that ends, is given up, or its call dies        read, the pages it had not come to as they were
//   read              a picture's words land                          read, the same reading
//   any               the bytes are altered, then sound again         nothing, before anybody clears it (`soundSince`)
//   any               `voidText`                                      nothing; the past readings' accounts stay
//   any               it is expunged (`forgetText`)                   nothing at all, nor any account
//   any               a team's copy is put back                       what `textRebuild` says
//
// A body beside a first reading has come as far as that one when it has words on every page that one has words on, or,
// without pages, has read as many bytes. One beside a reading held may take its place unless, where the one held has
// words, a page, a part or the rest is unread in it because the file, a reader or a worker failed or is not there: a
// reading again never costs a document words. Of a page the ladder kept (`ReadingPiece.kept`) the body beside is given
// the words, lines, account and chain; and of a picture it shows at the same place, the words and every try.
//
// A page of the body told, what moves it on, and how it is then told (`unreadOf`, `pagesOf`, `PageStands`):
//
//   page              what happens                                    then
//   not come to       the reading goes on                             on no list and in no count
//   not come to       it lands whole                                  read, or read in part
//   not come to       the first of its words land, not the last       half landed
//   not come to       it is stated unread                             unread, owed or not as `unreadStands` says
//   not come to       the reading ends or is given up                 unread: the `rest`, one item
//   half landed       the last of its words land                      read, or read in part
//   half landed       the reading ends, is given up or stops          half landed
//   any but the first a batch of a reading in place has words of it   as if not come to: its old words went with the first
//   any but the first a reading in place gives no word of it          as it was, with its lines and account
//   half landed       a whole reading beside gives no word of it      half landed, with the words it had
//
// A page half landed is told as unread (`reader-ended`) and owed. What landed of it is searched and given, and no place
// on it is `whole`; nor is any place on a page not come to.

'''
land=land[:i]+table+land[j:]
s=head+"//@@ section:landing"+land
drop=['hgsrwd','153d8a']
# canon lines kept in the landing: by item
keep={'landingReady':['88715r'],'BodyBegun':[], 'beginBody':['syd3dk'],'mayLand':['taa7n6'],'landPiece':['syd3dk','88715r','322252','p5p0rd'],'endBody':['18rb1g','ksyp4z','7kjcr1'],'giveUpBody':[],'landPicture':['a6w5vr','s4czbj'],'PageStands':['1f6hez','jnzxdh'],'tellIndex':['taa7n6'],'voidText':['e7qaa1','s6ssw6'],'TextHeld':['x48v7a'],'TextUntold':['8ghvb1'],'textsHeld':[]}
out=[];pend=[]
for l in s.split('\n'):
    if l.startswith('// canon:'): pend.append(l);continue
    m=re.match(r'export (?:declare const|type) (\w+)',l)
    if m and m.group(1) in keep: pend=[p for p in pend if p[9:15] in keep[m.group(1)]]
    out+=pend;pend=[];out.append(l)
open('text.frag.ts','w').write('\n'.join(out))
