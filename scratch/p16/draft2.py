import sys
sys.argv=['x']
exec(open('/tmp/claude-0/s/952222146101/scratchpad/draft.py').read().replace("print(","(lambda *a:None)("))
P=print
T="HandlingSeen ToolOffered ToolCatalogShown toolCatalog SecurityTool securityTools MONTHLY_BUDGET ToolNotAdded SecretsUnready addSecurityTool ToolUnknown testSecurityTool removeSecurityTool".split()
G="TOOL_KEY OtherFigure OtherFiguresReader ToolTroubleCode CopyLeftCode".split()
def cut(text,with_views):
    global low
    low=text
    st=parse(low.split('\n')); LL=low.split('\n'); bl={}
    for (a,k,n),(z,_,_) in zip(st,st[1:]): bl[(k,n)]=(a,z)
    dr=set(); parts={}
    for n in T+G:
        a,z=bl[('I',n)]; dr|=set(range(a,z)); parts[n]='\n'.join(LL[a:z])
    low='\n'.join(l for i,l in enumerate(LL) if i not in dr)
    sub("// ---- the team's tools ----","// ---- the scanner, for administrators ----"); 
    i=low.rindex("// ---- the scanner, for administrators ----\n\n"); low=low[:i]+low[i:].replace("// ---- the scanner, for administrators ----\n\n","",1)
    for t in ['CredentialName','HeldToolId','LicenseCode','RefusedToolId','RefusedToolReason','Setting','SettingName','TestFailed','TestPassed']: sub('  '+t+',\n','')
    sub('  VerdictTool,\n','  ToolCall,\n  VerdictTool,\n')
    sub('import type { SecretPurpose, SecretsHold } from','import type { SecretPurpose } from')
    sub('Instant, JsonValue, Outcome','Instant, Outcome')
    for t in ['addSecurityTool','removeSecurityTool','securityTools','testSecurityTool','toolCatalog']: sub('  '+t+' as '+t+'Impl,\n','')
    sub('  MONTHLY_BUDGET as MONTHLY_BUDGETImpl,\n',''); sub('import { TOOL_KEY as TOOL_KEYImpl } from "./src/keys.ts";\n','')
    sub('  readonly secrets: SecretsHold;\n','  /** Read no more, nor is `figures`: the tests that still give them drop them when they next change. */\n  readonly secrets?: unknown;\n'); sub('  readonly figures: OtherFiguresReader | null;\n','  readonly figures?: null;\n')
    sub('  ItemKind<ToolTroubleCode>,\n  ItemKind<CopyLeftCode>,\n','')
    a=low.index(' *  A Status item to the administrators for each tool in trouble'); z=low.index(" *  None of the last two names a file, a document or a member. */")
    low=low[:a].rstrip('* \n')+' */'+low[z+len(" *  None of the last two names a file, a document or a member. */"):]
    a=low.index('`file-lists` keeps the'); z=low.index('`file-forward` sends'); low=low[:a]+'`file-signatures` asks for signatures while none are mirrored. '+low[z:]
    a=low.index('`file-forward` sends'); z=low.index('No screen is given them. `file-clear`'); low=low[:a]+low[z+len('No screen is given them. '):]
    NEW2='''
// ---- the outside tools, as another package keeps them ----

/** An outside tool that is on: which; what it does; how it handles what it is sent, and whether what it is sent reaches
 *  an outside company (`ToolsAsked`); the most bytes it takes; whether it works on every file by itself; and whether its
 *  budget for the month is spent. */
// canon:tn6g84 — Only the bytes leave the team for an outside tool, and only to a tool the team enabled
export type OutsideTool = ToolAsked & {
  readonly kinds: readonly ToolKind[];
  readonly outside: boolean;
  readonly maxBytes: number | null;
  readonly everyFile: boolean;
  readonly spent: boolean;
};
/** Why a tool was sent nothing: it is on no longer; its budget is spent; the document was limited to projects, and
 *  nobody who could open it asked; the document is held no more; or the catalog could not be read, and it may be tried
 *  again. */
export type NotSent = "no_longer_on" | "budget_spent" | "limited_since" | "forgotten" | "not_ready";
/** The team's outside tools, as `intake/file-tools` keeps them. `on` answers those of a kind that are used now. `send`
 *  has the call made that would send a document's file or address to one, with what the scanner needs to reach it, and
 *  answers what it said, or why nothing was sent: after its last wait it asks again whether the tool is on, its budget,
 *  whether the document is still held, and whether its file may go to it, `receiver` being whether the member who could
 *  open the document asked. It counts the call before it is made, but for one that sends `nothing` and only asks after a
 *  file sent before. `left` keeps the name of a copy the scanner could not delete. */
// canon:tn6g84 — Only the bytes leave the team for an outside tool, and only to a tool the team enabled
// canon:n3yhs6 — A tool that requires a private mode is checked for it on every call, before anything is sent
// canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
export type OutsideTools = {
  readonly on: (kind: ToolKind) => readonly OutsideTool[];
  readonly send: <Answer>(
    ctx: CallContext,
    tool: ToolId,
    of: {
      readonly document: Id<string>;
      readonly sends: "file" | "address" | "nothing";
      readonly receiver: boolean;
      readonly held: () => boolean;
    },
    call: (tool: ToolCall) => Promise<Answer>,
  ) => Promise<Outcome<Answer, NotSent>>;
  readonly left: (tx: Transaction, tool: OfferedToolId, name: string) => void;
};
/** The outside tools are already registered. */
export type OutsideToolsRegistered = "outside_tools_registered";
/** Takes the handle and the team's outside tools, and registers them; there is one. Until they are, no tool is on, and
 *  no file and no address goes to any. */
// canon:51abrn — A team chooses its file safety tools from a catalog; the built-in scanner is the default
export const registerOutsideTools: (
  safety: FileSafety,
  tools: OutsideTools,
) => Outcome<true, OutsideToolsRegistered> = registerOutsideToolsImpl;

/** Takes the handle and the open transaction in which a tool of web reputation is turned on, which it joins, and has
 *  every address looked up again at the next run. For `intake/file-tools` alone. */
// canon:nnpd3w — Web reputation is looked up without the address leaving the team
export const lookUpAgain: (safety: FileSafety, tx: Transaction) => void = lookUpAgainImpl;

/** Takes the handle and the beginning of a whole hour, and returns this package's figures of it, by the names a log tool
 *  is sent them under: a view or a copy counted when it is made and never when it is looked at. For `intake/file-tools`
 *  alone: no screen is given them. */
// canon:a13q0z — Security figures forwarded to a team's log tool are counts only, and an unread figure is sent as absent
export const figuresOf: (safety: FileSafety, hour: Instant) => { readonly [Kind in CountKind]?: number } = figuresOfImpl;

'''
    sub('/** A deeper check\'s id. */',NEW2.strip('\n')+'\n\n// ---- a deeper check ----\n\n/** A deeper check\'s id. */')
    sub('  CallCode,\n','  CallCode,\n  CountKind,\n')
    i=low.index('import { explainFinding'); low=low[:i]+'import { figuresOf as figuresOfImpl } from "./src/figures.ts";\n'+low[i:]
    i=low.index('import { explainFinding'); low=low[:i]+'import { lookUpAgain as lookUpAgainImpl } from "./src/addresses.ts";\n'+low[i:]
    sub('  registerWaitingFiles as' if with_views else '  safeCopyBytes as','  registerOutsideTools as registerOutsideToolsImpl,\n  '+('registerWaitingFiles as' if with_views else 'safeCopyBytes as'))
    return low,parts,b(NEW2)
full=src
low0=low
bothlow,parts,n2=cut(low0,False); open(S+'low_both.ts','w').write(bothlow)
onlyT,parts,_=cut(full,True); open(S+'low_tools.ts','w').write(onlyT)
moved=sum(b(parts[n])+1 for n in T+G)
P('views only',b(low0),'tools above only',b(onlyT),'both',b(bothlow),'new2',n2,'moved',moved, 'tools sect', sum(b(parts[n])+1 for n in T))
# upper tools
up2=moved+350+950 # head of items kept
P('items comment ~', 0)

P('TOOL_KEY that stays until the last world drops it', b(parts['TOOL_KEY'])+1)
HEADT='''// The contract of `intake/file-tools`: the outside file safety tools a team chooses. It holds the catalog they are chosen
// from, each tool an administrator added with its sealed credentials, its test and its budget; it alone sends anything
// to one, and tells `intake/file-safety` which are on; it keeps the lists of web reputation current, and sends the team's
// log tools their hourly figures. It says nothing of a file: whether one may be used, and which tools a member may have
// it sent to, is file safety's. It lives in the corpus.
//
// The tools are reached only through `fleet/file-scanner`, which never learns of a member, a document or a file's name.
// Every item but the handle's own is admitted to an administrator's session alone.

'''
IMPT='''import type {
  CredentialName,
  FileScanner,
  Handling,
  HeldToolId,
  LicenseCode,
  OfferedToolId,
  RefusedToolId,
  RefusedToolReason,
  Setting,
  SettingName,
  TestFailed,
  TestPassed,
  ToolKind,
} from "@civicsmith/fleet-file-scanner";
import type { ActiveMemberReader } from "@civicsmith/intake-fetch";
import type { AsData, FileSafety, ScannerAbsent, ScannerUnreachable, ToolId } from "@civicsmith/intake-file-safety";
import type { WithholdingActs } from "@civicsmith/intake-withholding";
import type { ArgumentsMalformed, NotAnAdministrator, NotASession } from "@civicsmith/kernel-authority";
import type { SecretPurpose, SecretsHold } from "@civicsmith/kernel-credentials";
import type { Branded, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  DryRunMismatch,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  CorpusScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import {
  addSecurityTool as addSecurityToolImpl,
  FILE_TOOLS_PACKAGE as FILE_TOOLS_PACKAGEImpl,
  removeSecurityTool as removeSecurityToolImpl,
  securityTools as securityToolsImpl,
  testSecurityTool as testSecurityToolImpl,
  toolCatalog as toolCatalogImpl,
} from "./src/declare.ts";
import { FILE_TOOLS_ITEMS as FILE_TOOLS_ITEMSImpl } from "./src/items.ts";
import { TOOL_KEY as TOOL_KEYImpl } from "./src/keys.ts";
import { FILE_TOOLS_READINGS as FILE_TOOLS_READINGSImpl } from "./src/readings.ts";
import { startFileTools as startFileToolsImpl } from "./src/start.ts";
import { MONTHLY_BUDGET as MONTHLY_BUDGETImpl } from "./src/values.ts";

'''
a=src.index(' *  A Status item to the administrators for each tool in trouble'); z=src.index(" *  None of the last two names a file, a document or a member. */")
ITEMS=src[a:z]
print(b(ITEMS))
bind=BIND.replace('waiting','').replace(' = SAFE_VIEWS_PACKAGEImpl',' = FILE_TOOLS_PACKAGEImpl')
paperbind=b(BIND)
total=b(HEADT)+b(IMPT)+paperbind+moved+b(ITEMS)+450+300
P('file-tools: head',b(HEADT),'imports',b(IMPT),'binding as safe-views',paperbind,'moved',moved,'items text',b(ITEMS),'items code+sections',750,'=',total)
import json
json.dump(dict(up=UP,tools=T+G),open(S+'assign.json','w'))
