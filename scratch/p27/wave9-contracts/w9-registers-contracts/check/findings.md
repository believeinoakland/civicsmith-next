Papers in docs/engineering/slices/splits/contracts/: F = found-register-files.ts, R = slice-registers.ts, I = slice-register-imports.ts. Source: packages/slice/registers/contract.ts on origin/main.

V1 defect R:343-349, R:804, R:1409-1423 (noteRead). RegisterHeld.lastRead is a non-null instant told "from the moment a file is kept or is being kept", and Searched.lastRead likewise; but noteRead is "the one place that keeps when a register was read", called only where a reading ends whole. While a first reading runs, and for good where it was cut after files were kept or rows marked (I:554 says their rows come in), no instant exists; and with an earlier one, markRows writes `since` later than lastRead, which breaks "no row says it was found otherwise later than this". (8ghvb1)

V2 defect R:1111-1114 sourceFileOf, R:1104-1109 FileReadFrom, R:654-669. Of a document FileReadFrom keeps no way it came ("of a document capture is asked"). Once that document is expunged capture answers no arrival whole (arrivalNamed null, arrivalsOf none), so `came: served | given` can't be told, though FileOrigin promises each of them with a null address after expunging. (2tmbhk; "Nothing is stated that is not known")

V3 defect R:1258-1259 (setAgainstHeld, rule 3) against R:754, R:763, R:695. A held row known by its key K; the whole file has K on two rows, neither alike in cells: by rule 2 neither is it, both are new, and by rule 3 the held row is `gone` (file whole, row known by its key), though `gone` is "no row of its key". An original with its amendment does this. Should be not_found. (8ghvb1, wwwc20)

V4 defect R:1175-1179 PartHeld.servedAt, I:543, I:509, I:422-427. A newer file that found all as it was doesn't move servedAt. Held as of t0; reading B's file of t2 finds all as it was; reading A's file of t1 (t0<t1<t2) that reads otherwise is then compared, passes as not older, becomes latest and marks rows gone. What OlderFile exists to prevent. In the other order it is right.

V5 gap R:1195-1209, R:1217-1221, I:529-530, I:535-548. Nothing says when "covered" is taken. Rows neither wanted nor covered are dropped as the file arrives. If another import brings row X into the part while this file is arriving, from an earlier file, in a version that meets this filter while this file's line of X doesn't, X's line was dropped; asked at comparing, rowsMeeting covers X, it didn't come, and a whole file makes it `gone`. The covered set must be that of before the file arrived; no paper says so, and the table's "to do" row says nothing of it. (8ghvb1)

V6 defect I:546-548 against R:1386-1389. "taking rows" is left only when each file "is `ready`, or was expunged". A file found unsafe after its release (KeptState `taking`, its index can't be read) is neither, so the reading never ends, while keptOf says it has ended once each is ready, held from use or gone. "The verdict" has no way on either for a file expunged while it waits. (81qzj2, p5p0rd)

V7 gap I:532-551. The reading's table, said to be how it goes on and what cuts it, lacks: a source that says the file is unchanged (I:566, InterestRead `unchanged`), which has no state after `to do`; the cut `source_whole`; and a file that can't be read (FileUnread, I:498-501), which the fifth-failure row would ask five times. (p5p0rd, xh1y8s)

V8 gap I:620-629. The watching table lacks two ends NotWatched names: the register put behind an account or a fee (`act_required`), and the file found too large and served whole (`source_whole`). (r449qm)

V9 defect R:1494-1499 registersResting, R:1326-1333, R:1358-1370, I:553-555, I:1228-1233. From keepRows' first commit until rows are held, registersResting counts nothing (rows "taken"), and the imports' reader counts a reading only where somebody outside those projects sees it. A document may then be limited to the import's own project between "meant" and "kept"; the reading is cut, but "a cut stops no file already being kept: its rows still come in", and only the first commit asks whether the document is limited. Confidential rows become the whole team's. (72kdx3, DocumentLimited)

V10 gap I:386-420 (`minutes`, I:394-395). "the minutes from the pace of earlier readings", `null` where nothing tells: any reading counts, one of a hidden project included. An outsider's null turns into a figure when a hidden project reads. registers-build F2 has the pace come only from readings the call may know. (m3nb22, yw3b6b)

V11 gap R:595, R:1153, R:1256, I:524-525, I:603-611. A row whose amount or day can't be read under a bound is `wanted: "undetermined"`. RowFilter says it is "counted apart", setAgainstHeld doesn't say whether it is new or nothing, and ImportReading.rows has no count of it (`undetermined` is headings, key and length). It is dropped in silence. (8ghvb1)

V12 gap R:1238-1248, R:1276-1292. StretchCompared holds six counts and the rows to be kept; markRows is to write from it which rows are gone, not found or stand again, for which part and stamp. None of that is in the type, nor is it said that the value carries more or that only the very object works. (xh1y8s)

V13 gap R:1195-1209. rowsMeeting pages by `after: RowKnown` with a limit; several held rows may have one RowKnown (repeated key). A page that ends among them loses the rest, which are then judged by nobody. RowsAgainst says such rows are never parted; rowsMeeting doesn't.

V14 defect F:231-234 RowCutter, R:1161-1166 arrivingRow, R:1145. "A street stands in no answer of it, nor does a telephone number", "every contact left out". Not so by F:187-190 (columns of numbers, amounts, days are not looked at: `exact`), F:200-202 (an address only a person would know is not found) and readsStreets false. A promise no code can keep. (vkn739, 3gq50j)

V15 gap F:43-48, F:12-48. partText "is the one place", and "found/row-changes asks it too". That package's paper names no such thing, keeps its own bound (ROW_CHARS_MAX 8,000,000 against RECORD_CHARS_MAX 8,388,608) and is built in wave 8, before this one. As written the promise about it is untrue, and a public parting function with five types has no user.

V16 gap F:257-259 writeLine. Takes `string | null` cells and says they are read back "as the same cells"; delimited text tells null from "" by nothing, and nothing says how. Cell.written is null where nothing but a telephone number stood, so the difference is told to members.

V17 gap I:564-566, I:815-822. A look is written in the commit in which the reading of a file ends, "whole, cut or stopped". An import expunged in the middle of a file takes its reading with it, all in one transaction, and nothing says that the look of the file already asked is written. It is lost. (sygewt; registers-build part 4, last row)

V18 gap R:1425-1431, I:815-816 against I:574-575. forgetNamedWords reaches versions of what was said and of rows. A kept file's name and receipt say the register's name too and stay; the contract neither removes nor says it, so an expunged name or address stands on every kept file. (2tmbhk, d5kpaf)

V19 standard R. Canon lines gone from items whose text still rests on them, none moved with cause: 3gq50j from ListedRegister, measureRegister, nameRegister, citeRow; p454x5 from ListedLimit (R:145), RegisterRow (R:776-789, which carries the limit on use), citeRow (R:868-879, whose answer carries it). (jjnbmj; the task: canon lines word for word). Those gone from REGISTERS_BUNDLES, RegistersConsumer and startRegisters went with their matter.

V20 standard Comment lines over 120 characters where the rest is filled to that width: R:287, R:436, R:704, R:884; I:312, I:542, I:544 (tables excepted). (vg78jc)

Checked and in order: 181 parsed items of source (types, values; re-exports and one unused item apart) each in one paper; RegistrationRefused declared in both; rowsTakenFrom gone, used by nobody; no unused import; no import upward or circular; sizes 17,349 / 87,181 / 70,610 bytes.

From the account:

A1 defect R:1262-1264, R:715-718 (account, decision 10). Where the views differ, cells are compared without the address and what the later view tells is "filled in". A row whose address the source really changed (town A to B) then stands as it was, no version, no difference told, while Cell.read of the old version is filled in with town B beside a `written` that says A. That is a false statement of an old version, not only a change unseen; and no comment tells the loss. Town and postal code the source itself states should still be compared, or the row told as undetermined. (8ghvb1, nnapet; readingRows)

A2 gap I:815-827, and the page of what is owed. The task has 403's words taken. Its text of expungeRegisterWords cuts the addresses from the log of looks and has other rules of the hold (the register's own entry; for an import any hold in the team). The paper has the opposite on the log and another rule on the hold. The page gives the reason of the first through item 624 and qdh5wvf52; of the changed rule of the hold it says nothing.
