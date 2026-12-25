import re
def ed(f,*prs):
    t=open(f).read()
    for a,b in prs:
        assert t.count(a)==1,(f,t.count(a),a)
        t=t.replace(a,b)
    open(f,'w').write(t)
P='packages/'
fs,so,ac,co,re_=[P+x for x in('intake/file-safety','intake/sources','intake/acquisition','slice/content','slice/registers')]
cap='  readonly capturing: Capturing;\n'
G,R,W='  readonly gathering: Gathering;\n','  readonly reviewing: Reviewing;\n','  readonly withholding: WithholdingActs;\n'
ed(fs+'/contract.ts',
 ('import type { MayOpen, NotTheReceiver } from','import type { MayOpen, NotTheReceiver, WithholdingActs } from'),
 (cap,cap+W),
 ("its store handle; capture's handle, and the captured files as they are, which\n *  no other package is given; its own space","its store handle; capture's handle, and the captured files as they are, which\n *  no other package is given; the handle of withholding, by which it learns who may open a limited document, and forgets\n *  one expunged; its own space"),
 ("`intake/capture`'s `whoMayOpen`","`intake/withholding`'s `whoMayOpen`"),
 ("`intake/capture`'s `openToTeam`","`intake/withholding`'s `openToTeam`"))
ed(fs+'/src/start.ts',
 ('const { capturing, scheduler, items } =','const { capturing, withholding, scheduler, items } ='),
 ('      "intake-capture",\n      () => registerDoc','      "intake-withholding",\n      () => registerDoc'))
ed(fs+'/src/declare.ts',('      "@civicsmith/intake-capture",\n','      "@civicsmith/intake-capture",\n      "@civicsmith/intake-gathering",\n      "@civicsmith/intake-withholding",\n'))
ed(so+'/contract.ts',
 ('import type { ArrivalMalformed, FileNotWaiting, FileStated } from','import type { ArrivalMalformed, FileNotWaiting, FileStated, Gathering } from'),
 ('KnownDemand } from "@civicsmith/intake-withholding"','KnownDemand, WithholdingActs } from "@civicsmith/intake-withholding"'),
 (cap,cap+G+W),
 ("the handles of\n *  provenance and of capture; the key","the handles of\n *  provenance, of capture, of gathering (by which an item is pulled) and of withholding (the address of a paid result,\n *  and the documents gone); the key"),
 ("(`intake/capture`'s `documentsGone`)","(`intake/withholding`'s `documentsGone`)"),
 ("`intake/capture`'s `admitPulled`","`intake/gathering`'s `admitPulled`"),
 ("(`intake/capture`'s `HeldDocument`)","(`intake/review`'s `HeldDocument`)"),
 ("(`intake/capture`'s\n *  `cutPaidAddress`)","(`intake/withholding`'s\n *  `cutPaidAddress`)"),
 ("capture's `expungeDocument`; it leaves","withholding's `expungeDocument`; it leaves"))
ed(so+'/src/declare.ts',('      "@civicsmith/intake-capture",\n','      "@civicsmith/intake-capture",\n      "@civicsmith/intake-gathering",\n      "@civicsmith/intake-review",\n      "@civicsmith/intake-withholding",\n'))
ed(ac+'/contract.ts',
 (cap,cap+R+W),
 ("the handles of capture, file safety and the log of looks;\n","the handles of capture, review (the documents held), withholding (by\n *  which it forgets a document expunged), file safety and the log of looks;\n"),
 ("gives capture\n *  `forgetText`","gives withholding\n *  `forgetText`"),
 ("given to capture's `registerDocumentForgetter`","given to withholding's `registerDocumentForgetter`"),
 ("are capture's (`linksOf`)","are review's (`linksOf`)"))
ed(ac+'/src/start.ts',
 ('const { capturing, scheduler, items, record } =','const { withholding, scheduler, items, record } ='),
 ('      "intake-capture",\n','      "intake-withholding",\n'))
ed(ac+'/src/log.ts',('  const { capturing } = state.given;','  const { capturing, reviewing } = state.given;'))
ed(ac+'/src/declare.ts',('      "intake-capture",\n      "intake-file-safety",\n','      "intake-capture",\n      "intake-file-safety",\n      "intake-review",\n      "intake-withholding",\n'))
ed(co+'/contract.ts',
 ('import type { RemovalPlace } from "@civicsmith/intake-withholding"','import type { RemovalPlace, WithholdingActs } from "@civicsmith/intake-withholding"'),
 (cap,cap+R+W),
 ("the handles of capture, file safety, acquisition, provenance and ties; its holds on ops, on the\n","the handles of capture, review (the documents held, and which are newer),\n *  withholding (by which it forgets a document expunged), file safety, acquisition, provenance and ties; its holds on ops, on the\n"),
 ("gives capture `forgetContent`","gives withholding `forgetContent`"),
 ("Capture is given this package's name among those that must forget a\n *  document (`CaptureStart.forgetters`).","Withholding is given this package's name among those that must\n *  forget a document (`WithholdingStart.forgetters`)."),
 ("(`intake/capture`'s\n *  `expungeDocument`)","(`intake/withholding`'s\n *  `expungeDocument`)"),
 ("given to capture's `registerDocumentForgetter`","given to withholding's `registerDocumentForgetter`"))
ed(co+'/src/start.ts',
 ('const { acquiring, capturing, record, scheduler } =','const { acquiring, record, scheduler, withholding } ='),
 ('      "intake-capture",\n','      "intake-withholding",\n'))
ed(co+'/src/declare.ts',('["capture", "file-safety", "acquisition"]','["capture", "gathering", "review", "withholding", "file-safety", "acquisition"]'))
ed(re_+'/contract.ts',
 ('import type { RestingReader } from "@civicsmith/intake-withholding"','import type { RestingReader, WithholdingActs } from "@civicsmith/intake-withholding"'),
 (cap,cap+G+R+W),
 ("the handles of fetch, capture, file safety, provenance, the log of looks, operations, content,\n *  following and entities;","the handles of fetch, capture, gathering (by which a part of a register is kept), review (the documents\n *  held), withholding (a document that gives way to its copy, or is expunged), file safety, provenance, the log of\n *  looks, operations, content, following and entities;"),
 ("with capture its\n *  forgetter,","with withholding its\n *  forgetter,"),
 ("expunged through\n *  `intake/capture`.","expunged through\n *  `intake/withholding`."),
 ("`intake/capture`'s `expungeDocument`","`intake/withholding`'s `expungeDocument`"),
 ("returns what capture asks before a document is limited","returns what withholding asks before a document is limited"))
ed(re_+'/src/start.ts',
 ('const { capturing, fetching, items, looks, provenance, record, scheduler } =','const { fetching, items, looks, provenance, record, scheduler, withholding } ='),
 ('["intake-capture", () => registerDoc','["intake-withholding", () => registerDoc'))
ed(re_+'/src/declare.ts',('      "intake-file-safety",\n','      "intake-file-safety",\n      "intake-gathering",\n      "intake-review",\n      "intake-withholding",\n'))
def ins(f,after,name,mod):
    t=open(f).read(); m='import type { %s } from "@civicsmith/%s";\n'%(name,mod)
    i=t.index(after); t=t[:i]+m+t[i:]; open(f,'w').write(t)
import subprocess
