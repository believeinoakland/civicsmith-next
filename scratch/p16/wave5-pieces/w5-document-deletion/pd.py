import sys; sys.path.insert(0,sys.path[0])
from items import *
R='/home/user/w5-document-deletion/'
P=R+'docs/engineering/slices/splits/contracts/slice-public-docket.ts'; C=R+'packages/slice/public-docket/contract.ts'
p=items(open(P).read()); c=open(C).read()
print(list(p))
for n in ['DeletionPlaced','EntryMove','MaterialUnlawful','AlreadyDeleted','OrderUnmatched','OrderEffect','DeletionGround','DocketEntry','OtherForm','EntryForeseen','appendDocketEntry','letInAgain','Stamp','deletionsOf']:
    c=put(c,n,p[n])
old=items(c)['AlreadyDeleted']; c=c.replace(old,p['MaterialUnknown']+'\n\n'+old)
open(C,'w').write(c)
