// The words of English that call somebody corrupt, a crook, a liar or guilty, or say that they lied, committed fraud,
// bribed or were bribed, or covered something up (`blaming_words`): refused where a member's own text that says a rule was
// broken is (`en-accusing.ts`).
//
// Most of these words stand in plain requests too: a file is corrupt, a unit is called "Fraud", a law is one on bribery. So
// each is found only where a person or an office is its subject, right before it: an office, or one who holds it, by what
// they are, and what it is of; "he", "she", "they" or "you"; or a name with its capitals. Between them stand only "is" or
// "was" and an adverb or two: so "did not lie", "never lied", "is not guilty" and "who lied" are passed over, and so is
// what stands behind "has", "did" or "nor", up to six words behind "whether" or "if", and behind "no evidence that",
// "doesn't show that" and the like, which accuses nobody. "In our opinion" before it changes nothing.
//
// What a court did passes: "pleaded guilty", "found guilty by the jury", "was charged with bribery". So does what stands
// beside another's name alone: "the Mayor's corruption policy", "the Auditor's fraud report".
//
// Each pattern looks for the words first and for the subject only where they stand, `(?=what)(?<=who\s+)(?:what)`: the other
// way round a long text is read much slower. The one of names has no flag, since capitals alone tell a name; all others
// are matched without regard to letter case.
//
// What this misses: a name all in capitals ("MAYOR DUNN IS CORRUPT"), "the mayor's corruption cost us millions", a subject
// further off ("the mayor, who signed the lease, lied"), one in quotation marks ("the “mayor” lied"), a name right behind
// "on Monday" or the like within a sentence, "robbed by a corrupt official", "crime", "stole", "embezzled",
// "fraudulent", "kickback", "dishonest", and a charge in other words ("pocketed the money"). What it stops though harmless:
// a law retold and not quoted ("the officer is guilty of a misdemeanor under this section"), a thing right behind who
// gave it ("the recording that the clerk gave the board was corrupt"), a denial that is reported ("the office denied that
// the manager had been bribed"), a question asked with more between ("did anybody say that the clerk lied?"), and things covered up that aren't listed here ("covered up the leak with a tarpaulin").
// canon:2acn4m — A member's own words never call a person or an office corrupt, a liar or the like, in a conclusion or in what leaves the team
// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
import type { LanguageWord } from "../../contract.ts";

const R = String.raw;

/** An office, or one who holds it, and a person by what they are to the matter. */
const ONE = R`(?:vice[\s-]mayor|mayor|council\s?(?:member|woman|man|person)|council|commissioner|commission|board|chair(?:man|woman|person)?|clerk|auditor|controller|comptroller|treasurer|assessor|administrator|manager|director|superintendent|chief|captain|sergeant|lieutenant|officer|deputy|sheriff|president|spokes(?:man|woman|person)|judge|attorney|prosecutor|inspector|planner|engineer|secretary|supervisor|trustee|governor|senator|(?:assembly|congress|select|alder)\s?(?:member|woman|man)|representative|harbou?r[\s-]?master|warden|official|employee|agency|department|office|bureau|authority|committee|city|county|town|administration|government|contractor|vendor|developer|landlord|owner|tenant|company|firm|consultant|lobbyist|lawyer|candidate|principal|professor|doctor|reporter|man|woman|person|neighbou?r|staff|police)`;
/** The same of several. */
const MANY = R`(?:mayors|council\s?(?:members|women|men)|commissioners|board\s+members|clerks|auditors|managers|directors|officers|deputies|judges|attorneys|inspectors|supervisors|trustees|officials|employees|agencies|departments|contractors|vendors|developers|landlords|owners|companies|consultants|lobbyists|lawyers|staff|police|members|neighbou?rs)`;
/** Any word, and the blank behind it. A mark that ends what is being said isn't one. */
const WORD = R`[^\s.,;:!?]+\s+`;
/** What denies. */
const NOT = R`(?:no|not|never|hardly|neither|nor|cannot|[a-z]+n['’]t)`;
/** What an office or its holder is of: "of the Port of Ellery", "for public works". Whether a word is one that can't
 *  stand there is asked only where the word begins, `(?<=\s)`: asked at each of its letters, a long one would be read
 *  again from each. */
const TAIL = R`(?:\s+(?:of|for|at|in)(?:\s+(?!(?:that|which|who|when|while|where|whether|because|after|before|as|if|and|or|but|from|by|is|are|was|were|be|been|being|has|have|had|did|does|do|may|might|can|could|will|would|shall|should|must|says?|said|tells?|told|found|shows?|sent|held|gave|knew|wrote|a|an|nobody|${NOT})\s)(?![a-z]*ed\s)(?<=\s)[^\s.,;:!?()\[\]"“”„«»]+){1,5}?)?`;

/** A word that begins another thought, of which what is denied or asked before it says nothing: "we had no reply but
 *  records show that", "we ask if the log exists because". */
const TURNS = R`(?:but|because|although|though)`;
/** Not where it is asked: "has the clerk", "whether the minutes show that the clerk". */
const ASKED = R`(?<!\b(?:[Ww]hether|[Ii]f)\s+(?:(?!${TURNS}\s)${WORD}){0,6})(?<!\b(?:has|have|had|is|are|was|were|did|does|do)\s+(?:(?:the|this|that|an?|our|your|its|their)\s+)?(?:${WORD})?)`;
/** Not where it is said of none, "no officers", "nor the clerk", but "no doubt the clerk"; and not behind "no evidence
 *  that" or "doesn't show that". */
const DENIED = R`(?<!\b(?:no|not|nor|neither)\s+(?!(?:doubt|question|wonder|only|just)\b)(?:(?:the|this|that|an?|our|your|its|their)\s+)?(?:${WORD})?)(?<!\b(?:[Nn]o(?:t|thing|body)?|[Nn]ever|[Cc]annot|[A-Za-z]+n['’]t)\s+(?:(?!(?:doubt|question|wonder|only|just|and|while|when|${TURNS})\s)${WORD}){0,3}(?:evidence|proof|signs?|indications?|show(?:s|n|ed)?|prove[sdn]?|says?|said|claim(?:s|ed|ing)?|alleg(?:es?|ed|ing)|suggest(?:s|ed|ing)?|finds?|found|establish(?:es|ed)?|mean|concluded?|believe|think)\s+(?:that\s+(?:(?!${TURNS}\s)${WORD}){0,3}|(?=that\s)))`;
const OF = R`\b(?:of|from|by|for|at|in|on|with|to|about|under)\s+`;
/** Nor what a thing before it is of, or what something was done by or for: "the files of all the departments". Where no
 *  "the" says where whoever it is begins, up to three words may stand between: "sent by former clerk Ann Dunn". */
const HEADS = R`${ASKED}${DENIED}(?<!${OF}(?:(?:all|both|only|even|just)\s+)?)`;
const HEADS_OF_SEVERAL = R`${ASKED}${DENIED}(?<!${OF}(?:(?!(?:that|but|because|when|while|we|they|he|she|it|you)\s)${WORD}){0,3})`;
const HEADS_OF_NAME = R`${ASKED}${DENIED}(?<!${OF}(?:(?!(?:that|and|but|because|when|while|we|they|he|she|it|you)\s)${WORD}){0,3})`;
/** Up to three words between "the" and who it is: "the former deputy". */
const ADJ = R`(?:(?!(?:of|from|by|for|at|in|on|with|to|and|or|but|that|which|who|is|are|was|were|no|not)\s)[^\s.,;:!?()\[\]"“”„«»]+\s+){0,3}?`;
const THE = R`(?:(?:the|this|that|our|your|its|their|his|her|these|those|every|all)\s+)`;

/** What opens a sentence with a capital and is nobody. */
const NOBODY = R`(?:No|None|Nobody|Nothing|Who|Whoever|What|Which|That|This|These|Those|There|It|We|I|They|You|He|She|If|Whether|When|Where|While|Someone|Somebody|Anyone|Anybody|Everyone|Everybody|Everything|Something|One|And|But|Or|Data|Software|Evidence|Power|Money|Politics|Parts?|Some|Most|Many|Each|Neither|Either|Not|Never|The|A|An|Our|Your|Its|Their|His|Her|My|Did|Does|Is|Are|Was|Were|Has|Have|Had)`;
/** What a thing is called with a capital, as the last word of its name. */
const THING = R`(?:PDFs?|CSVs?|XLSX?|DOCX?|ZIP|USB|CD|DVD|Excel|Word|Exhibits?|Attachments?|Appendix|Email|Video|Audio|Footage|Recording|Photo|Folder|Dataset|Spreadsheet|Website|Portal|Link|Copy|Act|Acts|Program|Programme|Project|Plan|Budget|Report|Fund|Bill|Ordinance|Resolution|Contract|Database|Files?|Server|System|Hotline|Policy|Code|Law|Rule|Statute|Book|Disk|Drive|Archive|Street|Avenue|Road|Bridge|Harbor|Harbour|Lake|Park|Documents?|Enclosure|Annex|Dis[ck]|Tape|Image|Scan|Transcript|Letter|Log|Ledger|Backup|Download|Invoice|Map|Volume|TIFF?|JPE?G|PNG|GIF|MP[34]|WAV|MOV|MSG|EML|HTML?|XML|TXT|PST|January|February|March|April|May|June|July|August|September|October|November|December|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)`;
/** What is called by a number or a letter: "Measure Q". */
const NUMBERED = R`(?:Measure|Proposition|Prop\.|Section|Article|Chapter|Title|Exhibit|Appendix|Item|Case|Bill|Phase)`;
/** What is called so only where a letter stands behind it: "Attachment B", and not "File Clerk". */
const LETTERED = R`(?:Attachment|Annex|Enclosure|Schedule|Volume|Tape|Dis[ck]|Box|Folder|File|Document|Form|Table|Figure|Map|Photo|Image|Video|Recording|Camera|Scan|Batch|Version|Copy|Invoice)`;
const CAP = R`(?!${NOBODY}\s)[A-ZÀ-ÖØ-Þ][\wÀ-ÖØ-öø-ÿ'’-]*`;
/** A name whole: one to six words with a capital, and a title before them or not. */
const NAME = R`(?<!(?<![A-Za-zÀ-ÿ])(?!(?:The|This|That|Our|Your|And|But|So|Yet|While|Since|Because|Then|Here|Now|Also|In|On|At|As)\s)[A-ZÀ-ÖØ-Þ][\wÀ-ÖØ-öø-ÿ'’-]*\.?\s+)(?:(?:Mr|Mrs|Ms|Dr)\.?\s+)?${CAP}(?:\s+(?:[A-Z]\.|de|del|la|van|von|of|${CAP})){0,5}(?<!\b${THING})(?<!\b${NUMBERED}\s+[\w-]+)(?<!\b${LETTERED}\s+(?:[A-Z]|[IVX]+))`;

/** Up to two adverbs, none of which denies. */
const ADV = R`(?:(?!(?:not|never|hardly)\s)(?:[a-z]+ly|also|even|once|then|again|still|always|just|all|both|as)\s+){0,2}`;
const IS = R`(?:is|was|has\s+(?:(?!${NOT}\s)[a-z]+\s+)?been|had\s+been)\s+${ADV}`;
const ARE = R`(?:are|were|have\s+(?:(?!${NOT}\s)[a-z]+\s+)?been|had\s+been)\s+${ADV}`;
/** No word of what kind: "not liars", "looking for crooks". */
const NO_KIND = R`(?:of|for|from|by|in|to|with|against|${NOT})`;
const KINDS = R`(?:(?!${NO_KIND}\s)[a-z]+\s+){0,2}?`;
/** "A", with up to two words of what kind: "a known liar". */
const KIND = R`(?:(?:an?\s+)(?:(?!${NO_KIND}\s)[a-z]+\s+){0,2}?)`;
/** What one is called. */
const CALLED_ONE = R`(?:(?:${KIND})?(?:corrupt|crooked)(?!\s+(?:file|files|data|copy|copies|records?|disk)\b)|guilty(?!\s+(?:plea|verdict)s?\b)|${KIND}(?:crook|liar|fraud(?=\s*(?:[.,;:!?)]|$)|\s+(?:and|or|but|who|that|on|against|in|to)\b)))`;
const CALLED_MANY = R`(?:corrupt|crooked|guilty(?!\s+(?:plea|verdict)s?\b)|${KINDS}(?:crooks|liars|frauds))`;
/** What is covered up with paint, earth or a sheet. */
const THINGS = R`(?:graffiti|murals?|signs?|holes?|pot-?holes?|trench(?:es)?|pipes?|walls?|windows?|drains?|mould|mold|cracks?|stains?|statues?|beds?|pool|pit|furniture|equipment|machines?|vehicles?|cars?)`;
/** What one did. */
const DID = R`(?:(?:has|have|had)\s+)?${ADV}(?:lied(?![\w-])|(?:is|are|was|were|been)\s+${ADV}lying(?=\s+(?:about|to(?!\s+(?:the\s+)?(?:left|right|north|south|east|west|side)\b)|under\s+oath|when)\b|\s*(?:[.,;:!?]|$))|(?:told|tells?|telling)\s+(?:(?!no\s)[a-z]+\s+){0,2}?(?:a\s+lie|lies)|(?:was|were|been)\s+${ADV}bribed|brib(?:ed|es)|(?:took|taken|takes|accepted|accepts|paid|pays|solicited)\s+(?:(?!no\s)[a-z]+\s+)?bribes?(?!\s+(?:complaints?|reports?|cases?|allegations?|charges?)\b)|(?:committed|commits?)\s+(?:(?!no\s)[a-z]+\s+)?fraud(?!\s+(?:units?|investigat\w+|staff|examiners?|prevention|detection|teams?|funds?|money|resources)\b)|defraud(?:ed|s)|(?:is|are|was|were|been)\s+covering\s+(?:(?:it|this|that)\s+)?up|cover(?:ed|s)\s+(?:it|this|that)\s+up|cover(?:ed|s)\s+up(?!\s+(?:to|with|against|by)\b)(?!\s+(?:the\s+|an?\s+|its\s+|his\s+|her\s+|their\s+)?(?:[\w-]+\s+){0,2}${THINGS}\b))`;

/** What is said, looked for first, and only then of whom. */
const word = (who: string, what: string, heads = HEADS, flags = "i"): Omit<LanguageWord, "basis"> => ({
  pattern: { re: R`(?=${what})(?<=(?<![\wÀ-ÿ])${heads}${who}\s+)(?:${what})`, flags },
});

/** The words, by who they are said of. */
export const enBlaming: readonly Omit<LanguageWord, "basis">[] = [
  // "The Harbour Master is corrupt", "the director of public works lied", "she took bribes".
  word(R`(?:he|she|${THE}${ADJ}${ONE}${TAIL})`, R`${IS}${CALLED_ONE}|${DID}`),
  // "The council members are liars", "officers covered it up".
  word(R`${THE}${ADJ}${MANY}${TAIL}`, R`${ARE}${CALLED_MANY}|${DID}`),
  word(R`${ADJ}${MANY}${TAIL}`, R`${ARE}${CALLED_MANY}|${DID}`, HEADS_OF_SEVERAL),
  // "They are crooks"; not "they were corrupt", which is said of files.
  word(R`(?:they|you)`, R`${ARE}(?:guilty|${KINDS}(?:crooks|liars|frauds))|${DID}`),
  // "Mr. Fenn is guilty", "Harbor Paving LLC defrauded the Port".
  word(NAME, R`${IS}${CALLED_ONE}|${DID}`, HEADS_OF_NAME, ""),
  // "The corrupt mayor", "that crooked inspector".
  {
    pattern: {
      re: R`(?<!\b(?:no|not|any|whether|if|an?|every|pleads?|pleaded|pled|found)\s+)(?:corrupt|crooked|lying|guilty)\s+(?:(?!(?:${NO_KIND}|at|as|on|about|before|under|when|and|or|pleas?|verdicts?|files?|data|cop(?:y|ies)|records?|disks?|documents?|recordings?|videos?)\s)[a-z]+\s+)?${ONE}(?!['’]s|\s+(?:files?|data|records?))`,
      flags: "i",
    },
  },
];
