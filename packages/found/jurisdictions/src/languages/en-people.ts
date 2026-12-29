// What the headings of a list of people say in English: which columns tell something of a person as race, sex and age do,
// and which tell who the person is. They are general English, measured on nothing; how they are matched is said in
// `src/person-headings.ts`. The heading is in small letters by then, its marks and figures gone, "#" and "%" words.
import type { LanguageWord } from "../../contract.ts";

const R = String.raw;
type Word = Omit<LanguageWord, "basis">;
const of = (value: string, ...patterns: readonly string[]): readonly Word[] =>
  patterns.map((re) => ({ pattern: { re }, value }));

/** What a number is called after what it is of. */
const NO = "(?:id|no|nos|nbr|num|numbers?|#)";
/** What a structure or a matter has an age of, which is no person's. */
const AGED =
  "(?:buildings?|structures?|houses?|homes?|roofs?|propert(?:y|ies)|vehicles?|equipment|assets?|pipes?|trees?|systems?|cases?|accounts?|invoices?|claims?|complaints?|requests?|permits?|receivables?)";
/** What has a name and is no person. A firm is among these: that it holds a contract or a permit is for all to see. */
const THING =
  "(?:agenc(?:y|ies)|departments?|dept|divisions?|bureaus?|offices?|programs?|projects?|schools?|districts?|courses?|class(?:es)?|events?|meetings?|facilit(?:y|ies)|parks?|cit(?:y|ies)|towns?|count(?:y|ies)|states?|countr(?:y|ies)|neighborhoods?|beats?|areas?|zones?|regions?|locations?|sites?|places?|buildings?|files?|sheets?|forms?|documents?|doc|tables?|fields?|columns?|attachments?|reports?|products?|brands?|trade|items?|models?|systems?|servers?|hosts?|domains?|layers?|business(?:es)?|compan(?:y|ies)|firms?|entit(?:y|ies)|organi[sz]ations?|org|corporat(?:e|ions?)|corp|employers?|vendors?|contractors?|suppliers?|unions?|teams?|units?|groups?|positions?|jobs?|titles?|hospitals?|church(?:es)?|banks?|funds?|grants?|contracts?|polic(?:y|ies)|laws?|statutes?|charges?|offen[cs]es?|violations?|crimes?|species|common|scientific|vessels?|boats?|pets?|animals?|dogs?|commissions?|boards?|committees?|bod(?:y|ies)|courts?|codes?|status|types?|categor(?:y|ies)|stations?|routes?|lines?|stops?|race|ethnicity|gender|sex)";
/** What is numbered and tells nobody: a part of a paper, of a town or of a race, and the badge of who acts for an office. */
const COUNTED =
  "(?:pages?|pg|items?|lines?|rooms?|rm|lots?|phases?|versions?|ver|revisions?|rev|steps?|grades?|seats?|shifts?|sections?|sec|chapters?|articles?|agenda|resolutions?|ordinances?|bills?|wards?|districts?|precincts?|beats?|zones?|areas?|tracts?|blocks?|routes?|bus|stations?|models?|parts?|questions?|exhibits?|attachments?|appendix|tables?|figures?|sheets?|columns?|rows?|weeks?|days?|months?|years?|quarters?|codes?|races?|ethnicity|gender|sex|agency|departments?|dept|divisions?|programs?|projects?|schools?|courses?|class|contracts?|funds?|facilit(?:y|ies)|sites?|locations?|buildings?|rfp|po|badges?|star|shield|total|sum|count|vendors?|suppliers?|contractors?|compan(?:y|ies)|firms?|business(?:es)?|corporations?|organi[sz]ations?|entit(?:y|ies)|employers?|unions?|statutes?|laws?|rules?|motions?|votes?|bids?|allegations?|zip)";
/** Whoever acts for an office. */
const OFFICER =
  "(?:officers?|ofcr?s?|off|deput(?:y|ies)|sergeants?|sgt|lieutenants?|lt|captains?|capt|detectives?|det|chiefs?|sheriffs?|troopers?|judges?|justices?|magistrates?|commissioners?|councilmembers?|directors?|managers?|supervisors?|supv|inspectors?|investigators?|examiners?|analysts?|planners?|clerks?)";
/** What a person was, is or had done to them, before or after what they are called. */
const DONE =
  "(?:stopped|searched|arrested|detained|cited|injured|killed|served|interviewed|involved|terminated|promoted|hired|appointed|selected|rejected|denied|approved|evicted|displaced|affected|listed|named)";
/** Where something happened, or an address of a machine or a firm: no person's home. */
const PLACE =
  "(?:incidents?|stops?|arrests?|occurrences?|crimes?|offen[cs]es?|violations?|scene|sites?|projects?|locations?|facilit(?:y|ies)|meetings?|events?|business|company|firm|web|website|internet|ip|mac|url)";

export const enPersonFacts: readonly Word[] = [
  ...of(
    "word",
    // Race and origin.
    "races?|race(?:cd|code|cat|category|desc|descr|description|eth|ethn|ethnicity|group|id|name|sex|gender)|racial|rac|rae|rce",
    "eth|ethn|ethnic|ethnicit(?:y|ies)|ethinicity|ethnicity(?:cd|code|desc|description)|eth(?:cd|code)|descent",
    // Whose it is, run together with it in a letter or few: "VRACE" of the victim, "DEFSEX" of the defendant.
    "(?:v|s|d|vic|vict|susp|sus|def|off|ofc|emp|app|appl|dec|per|pers|hoh|head|subj|cust|stu)(?:race|ethnicity|ethn|eth|sex|gender)|(?:v|s|vic|vict|susp|def|emp|subj)age",
    "nationalit(?:y|ies)|(?:national|natl|natl?ional|ethnic|spanish|hispanic) origins?|countr(?:y|ies) of (?:origin|birth)",
    "birth ?(?:place|country|state|city)|(?:places?|states?|cit(?:y|ies)) of birth|ancestry|heritage|trib(?:e|al)|(?:skin|eye|hair) (?:colou?rs?|tones?)|complexion|(?:spanish|hispanic) surnames?",
    "hispanics?|hisp|latin[aoex]s?|minority (?:status|group|code)|demographics?|protected (?:class(?:es)?|characteristics?|groups?|bas[ie]s)|bas[ie]s of (?:the )?(?:discrimination|complaint|charge)|eeoc? (?:codes?|groups?|categor(?:y|ies))",
    // Sex.
    "sex|sex(?:cd|code|desc|description)|gender|gender(?:cd|code|desc|description|identity)|genders|gndr|gend",
    "transgender|lgbt[a-z]*|sexual (?:orientation|identity|preference)|pronouns?|pregnan(?:t|cy)",
    // Age, a year of birth too: it tells no more of a person than an age does.
    "ages?|aged|age(?:cd|code|group|grp|range|band|bracket|yrs|years)|yob|birth ?(?:year|yr)|dob ?(?:year|yr)|(?:years?|yr) (?:of birth|born)|elderly",
    // Belief, party, language, standing in law and in a family, body and service.
    "religions?|religious (?:affiliation|beliefs?|preference|denomination)|creed",
    "political (?:party|affiliation)|party (?:affiliation|registration|reg|preference|pref|enrollment|code|cd|abbr[a-z]*)|registered party",
    "(?:primary|prim|preferred|pref|native|home|first|spoken|main) lang(?:uages?)?|languages? spoken|limited english|english proficiency|lep",
    "citizenship|u ?s citizens?|(?:immigration|alien|visa) status|marital|married|(?:marriage|civil|family|familial|parental) status",
    "disabilit(?:y|ies)|disabled|handicap(?:ped|s)?|special needs|veterans?|(?:vet|military) status|military service|active duty",
    "disabling conditions?|medical conditions?|mental (?:health|illness)|genetic information|health (?:status|conditions?)|hiv(?: status)?|diagnos[ie]s",
  ),
  ...of(
    "whole",
    "males?|females?|non ?binary|women|men|sx|sexe|gay|faith|nativity|minority|pob|vet|skin|seniors?|homeless|unhoused|bas[ei]s|(?:m|male) (?:f|female)(?: x)?|he she",
    "white|black|caucasian|asian|afr?(?:ican)? am(?:er|erican)?|american indian|native american|alaska native|native hawaiian|(?:asian )?pacific islander|aian|ai an|nhpi|nh pi|aapi|api|multiracial|biracial|(?:other|mixed) race|middle eastern|mena|two more",
    "adult|adult juv(?:enile)?|juv(?:enile)? adult|(?:adult|juvenile|minor|citizen) (?:status|flag|indicator)",
    // Whether one is such: "Is Juvenile", "Citizen (Y/N)", "Minor?".
    R`(?:is )?(?:an? )?(?:adult|juv(?:enile)?|minor|citizen|senior|senior citizen)(?: y\/n| \?)|is (?:an? )?(?:adult|juv(?:enile)?|minor|citizen|senior)`,
    // "R/S" and "R/S/A" over what the police write "B/M" and "W/F/34" under.
    R`a\/j|r\/[egs](?:\/[a-z])?|r\/e\/[gs](?:\/[a-z])?|s\/r(?:\/a)?|[mf]\/[mf](?:\/[a-z])?`,
  ),
  ...of(
    "other",
    // "Complaints by race" counts them, "% Black" too; a race is run, and a building has an age.
    "by .*|% .*",
    "race ?(?:track|car|way|course|day)s?|(?:arms|foot|horse|road|bike|boat|auto|drag|election|contested) races?",
    "sex(?:ual)? (?:offen[a-z]+|crimes?|trafficking|work(?:ers?)?|education|assaults?|abuse)",
    `ages? of (?:the )?${AGED}|${AGED} ages?`,
    "(?:disability|disabled) (?:benefits?|insurance|services?|access|retirement|pay|payments?|leave|claims?|parking|placards?)",
    "veterans? (?:affairs|services?|memorial|hall|day|benefits?)",
  ),
];

export const enPersonWords: readonly Word[] = [
  ...of(
    "name",
    R`[^\s\/]*names?|nm|nme|[fl]nm|(?:first|last|middle|mid|full)nm|names? ?of[a-z]*|[fl]n|[flm]\/n(?:ame)?|alias(?:es)?|aka|a\/k\/a|signatures?|signed`,
    "plates?|licen[cs]e ?plates?|veh(?:icle)? lic(?:en[cs]e)?|vin",
  ),
  ...of(
    "own",
    R`dobs?|d\/o\/b|bdate|birth ?da(?:tes?|ys?)|birth dt|b(?:i)?rthdt|b day|dof ?b|date ?of ?birth|date ?birth|(?:dates?|dt|day) of birth|date born|born date|dod|(?:dates?|dt) of death|death date`,
    "ssn|ssan|itin|sid|state id|medicaid|medicare|medi cal|social ?security.*|last four|soc sec|pfn|mrn|passports?|drivers? licen[cs]es?|dl|cdl|d\\/l|mug ?shots?",
    // A number by which another paper names the person, or what stands in it of them; of whatever it is a number, but for
    // what is known to tell nobody.
    `(?!${COUNTED} |${OFFICER} )[^ ]+ ${NO}`,
    `(?!(?:${COUNTED}|${OFFICER})(?:number|nbr)$)[^ ]{2,}(?:number|nbr)`,
    "(?:id|ss|dl|dr|rd|case|report|incident)(?:no|num)|(?:ee|emp|net|user|unique|person|client)id|ssid|guid|tin|pin|oln|crn|ccn|spn",
    `emp(?:loyee)? badge(?: ?${NO})?`,
    `(?:cases?|complaints?|incidents?|reports?|citations?|tickets?|bookings?|arrests?|jail|dockets?|files?|applications?|appl?|claims?|accounts?|acct|permits?|licen[cs]es?|lic|records?|ref|references?|tracking|requests?|control|confirmation|registrations?|warrants?|cad|logs?|loans?|leases?|parcels?|certificates?|cert|passport|alien|medical record|identification|tax|taxpayer|plate) ?${NO}`,
    "dockets?|apns?|(?:tracking|confirmation) codes?",
  ),
  ...of(
    "whole",
    "birth|first|last|middle|mi|initials?|suffix|surnames?|forenames?|maiden|given|family|m i|mid|monikers?|handles?|login|(?:also )?known as|who|social",
    `id|ids|identity|identification|cases?|licen[cs]es?|matters?|refs?|references?|(?:case )?style(?: of (?:the )?case)?|case refs?(?:erences?)?|parcels?|tags?`,
    R`(?:(?:home|work|personal|primary|contact) )?e ?mails?(?: (?:address(?:es)?|addr|id))?`,
    "residences?|domicile|contacts?|emergency contacts?|next of kin|photos?|photographs?|pictures?|images?|portraits?|headshots?|captions?|ph|born(?: on)?|lives (?:at|in)",
    "(?:facebook|instagram|twitter|linkedin|social media)(?: (?:handles?|accounts?|pages?|profiles?))?",
    "(?:submitted|filed|requested|reported|owned|appealed|referred|recommended|nominated) by|received from|requested for|referrals?",
  ),
  ...of(
    "person",
    `(?:(?:co|primary|secondary|main|lead|joint|foster|sole|selected|successful|eligible|registered|property|business|reporting|responsible|injured|alleged|accused|new|former|current|prior|previous|other|adult|minor|head of|charging|missing|surviving|${DONE}) ?)?(?:applicants?|appellants?|complainants?|complaintants?|claimants?|petitioners?|respondents?|plaintiffs?|defendants?|victims?|suspects?|arrestees?|offenders?|accused|subjects?|witness(?:es)?|drivers?|passengers?|pedestrians?|bicyclists?|motorists?|inmates?|detainees?|prisoners?|probationers?|parolees?|juveniles?|juvs?|minors?|child(?:ren)?|students?|pupils?|parents?|guardians?|spouses?|decedents?|deceased|patients?|clients?|customers?|callers?|citizens?|civilians?|residents?|tenants?|landlords?|lessees?|occupants?|owners?|homeowners?|borrowers?|voters?|donors?|contributors?|lobbyists?|members?|participants?|attendees?|registrants?|recipients?|beneficiar(?:y|ies)|payees?|grantees?|permittees?|licensees?|request[eo]rs?|employees?|workers?|hires?|candidates?|nominees?|volunteers?|interns?|mothers?|fathers?|husbands?|wife|wives|siblings?|relatives?|dependents?|taxpayers?|debtors?|buyers?|sellers?|grantors?|recruits?|cadets?|trainees?|purchasers?|trustees?|heirs?|executors?|filers?|reporters?|reportees?|informants?|operators?|violators?|perp(?:etrator)?s?|retirees?|annuitants?|pensioners?|survivors?|appointees?|incumbents?|teachers?|nurses?|firefighters?|players?|co ?signers?|guarantors?|offerees?|selectees?|counsel|guests?|visitors?|renters?|neighbou?rs?|youths?|sons?|daughters?|kin|appellees?|obligors?|creditors?|staff(?: (?:members?|persons?))?|(?:(?:account|permit|policy|voucher|licen[cs]e|lic|card|title) ?)?holders?|(?:persons?|people|tenants?|owners?) of (?:interest|record)|households?|hshld|hoh|grievants?|interviewees?|persons?|people|individuals?|part(?:y|ies)|users?|speakers?|representatives?|attorneys?|agents?)`,
    `(?:persons?|people|individuals?|subjects?|drivers?|employees?|applicants?|tenants?) ${DONE}`,
    R`appl|applt|clmt|r\/?o|vic|susp|def|deft|pltf|pltff|compl|emp|empl|cust|rp|r\/p`,
  ),
  // Whoever acts for an office: named for what they did, and their names stay.
  ...of(
    "official",
    `${OFFICER}(?:names?|nm|number|nbr)|${OFFICER} (?:serial|personnel|payroll|emp|employee) ${NO}`,
    "(?:(?:accused|subject|involved|named|focus|reporting|arresting|citing|hearing|assigned|police|primary|backup|respondent|witness|responding|investigating|lead|training|field|case|code) )?(?:officers?|ofcr?s?|off|deput(?:y|ies)|sergeants?|sgt|lieutenants?|lt|captains?|capt|detectives?|det|chiefs?|sheriffs?|troopers?)",
    "judges?|justices?|magistrates?|commissioners?|(?:city )?council ?(?:members?|persons?|m[ae]n|wom[ae]n)|councill?ors?|(?:board|commission|committee|panel) ?members?|mayors?|directors?|managers?|supervisors?|supv|inspectors?|investigators?|examiners?|adjudicators?|analysts?|planners?|clerks?|administrators?|superintendents?|auditors?|assessors?|prosecutors?|public defenders?|officials?|case ?(?:workers?|managers?)|decision ?makers?",
    "(?:approved|reviewed|assigned|investigated|decided|determined|issued|signed|entered|taken|arrested|cited|inspected|processed|handled|adjudicated|authorized|prepared|stopped|searched) (?:by|to)",
  ),
  ...of(
    "beside",
    NO,
    "of|the|a|for|is|your|please|print(?:ed)?|legal|full|info|information|details?|data|contact|all|involved|named",
  ),
  ...of(
    "other",
    `${THING} ?(?:names?|nm)|names? of (?:the |your )?${THING}|(?:user|file|host|re) ?names? (?:type|field)`,
    `(?:${PLACE}|block) (?:location )?(?:address(?:es)?|addr)|(?:address(?:es)?|addr) of (?:the )?${PLACE}`,
    // What a firm holds or is paid by, and what a council or a budget numbers.
    `(?:business|contractors?|company|firm) (?:licen[cs]e|lic) ${NO}|(?:purchase order|council file|cost cent(?:er|re)|gl account) ${NO}`,
    // A badge is mostly an officer's, and heads nobody's name.
    "badges?|star|shield",
    "subject matter|(?:spanish|hispanic) surnames?|registered party",
    // What is told of such a thing, and not the thing: "ID type", "address verified".
    "dob ?(?:years?|yr)",
    "(?:drivers? )?(?:licen[cs]es?|dl|ids?|plates?) (?:states?|st|class)",
    "(?:[^ ]+ ){1,3}(?:types?|status|categor(?:y|ies)|formats?|changed?|verified|provided|sources?|expir[a-z]+)",
    "(?:first|last) contact|[#%] .*",
  ),
];
