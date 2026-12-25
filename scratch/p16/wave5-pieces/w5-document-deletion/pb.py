import sys; sys.path.insert(0,sys.path[0])
from items import *
R='/home/user/w5-document-deletion/'
P=R+'docs/engineering/slices/splits/contracts/slice-publication.ts'; C=R+'packages/slice/publication/contract.ts'
p=items(open(P).read()); c=open(C).read()
print(list(p))
for n in ['Stands','whereStands','FileDeleted','FilePlace','placesCarrying','destroyedAt','CaseArchives','CaseFile','Move','publishedRemovedUnderHold']:
    c=put(c,n,p[n])
open(C,'w').write(c)
