// The first jurisdiction profile: the City of Oakland and Alameda County. Each fact names its basis: a fact resting on
// a ruling names the entry recording it, a fact read from a source gives the day and the address it was read at or,
// until that source is read again, shows that it is not, and a fact never measured says so. A fact with no primary
// source is absent rather than guessed.
// Patterns are `{re, flags?}` with a JavaScript regular-expression source.
// canon:wenq8a — A shipped fact shows that its source has not yet been re-read until someone actually reads it again
import type { Profile, ProfileId } from "../../contract.ts";
import * as starter from "./oakland-alameda-templates.ts";

const R = String.raw;

// Addresses that several procedure guides were read at, each with the day: the Legislature's own copy of the codes and
// the Constitution, and the rules of the federal courts and of the Public Utilities Commission.
// canon:dt1s1b — A profile fact's basis is a dated reading of its source, or the entry recording the ruling it rests on
const CODES_READ = "2026-12-22 https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip";
const RECORDS_LAW_READ = "2026-12-23 https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip";
// Every section that the entry of the Public Records Act cites, whom it binds and who may ask apart.
const RECORDS_ACT_READ = "2026-12-27 https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip";
const RECORDS_BOUND_READ = "2026-12-26 https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip";
// The holidays of the federal law, and the order by which its agencies keep one that falls on a Sunday, on the same page.
const FEDERAL_DAYS_READ = "2026-12-26 https://uscode.house.gov/us/usc/t5/s6103";
const FOIA_READ = "2026-12-26 https://uscode.house.gov/us/usc/t5/s552";
const FEDERAL_RULES_READ =
  "2026-12-22 https://www.uscourts.gov/sites/default/files/document/federal-rules-of-civil-procedure.pdf";
const DISTRICT_RULES_READ = "2026-12-22 https://cand.uscourts.gov/media-library/uploads/local-rule/civil-local-rules";
const CPUC_RULES_READ = "2026-12-22 https://docs.cpuc.ca.gov/PublishedDocs/Published/G000/M381/K267/381267826.PDF";

const SUNSHINE_READ =
  "2026-12-26 https://cao-94612.s3.us-west-2.amazonaws.com/documents/Item-6a-Oakland-Sunshine-Ordinance.pdf";

// Every section that the ordinance's entry cites, whom it binds and who may ask apart. The City's own copy is
// of 2020, which the basis says.
const SUNSHINE_ACT_READ =
  "2026-12-27 https://cao-94612.s3.us-west-2.amazonaws.com/documents/Item-6a-Oakland-Sunshine-Ordinance.pdf, the copy that the City published in 2020";

// Whom the state's laws bind here: its local bodies, by the Brown Act (Gov. Code § 54951); those and the state's own, by
// the Public Records Act and the law of claims against a public entity (Gov. Code §§ 900.4, 900.6). A grand jury has a
// county's own offices, its cities and its districts to review (Pen. Code §§ 925, 925a, 933.5), so those answer it; of
// single officers, a county's alone (§ 933(c)).
const LOCAL = ["county", "city", "district"];
const LOCAL_AND_STATE = ["state", ...LOCAL];

// A day on which the office itself is closed all day is a holiday for the last day of what is done by it or at it. The
// City's closed days are held; the County's, the state's and the districts' aren't. It is not said of what is filed in
// court, nor of the comments on a grand jury's report, which go to the presiding judge.
const OFFICE_CLOSED = [
  {
    bodies: ["city"],
    closures: "city",
    citation: "Cal. Code Civ. Proc. §§ 12a(a), 12b",
    status: "researched",
    basis: "2026-12-26 https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip",
  },
];

// What a route that refers a matter to the State Controller says of the referral itself, on which its source is silent.
const REFERRAL_UNSAID = "the law cited does not say whether, or how, the Controller takes a referral from the public";

// How addresses are written: the states' letters, the words shortened and the ZIP code of 5 and of 9 digits, by the
// Government Publishing Office's manual (its section 9.13 and its list of abbreviations); the shorter words that a local
// utility writes ("E", "Bl", "Pky", "Lp"); and those of the City's own list of service requests ("Av", "Wy", "Pkwy",
// "Hwy").
const ADDRESSES_READ =
  "2026-12-23 https://www.govinfo.gov/content/pkg/GPO-STYLEMANUAL-2016/pdf/GPO-STYLEMANUAL-2016.pdf; 2026-12-23 https://data.oaklandca.gov/d/h6ar-qry5; 2026-12-23 https://data.oaklandca.gov/d/quth-gb8e";

// The words of registers and of votes, as their pages and answers read on that day stand in the tests of
// `found/readers-civic`.
const CPUC_REGISTER_READ =
  "2026-10-05 https://apps.cpuc.ca.gov/apex/f?p=401:57:0::NO:RP,57,RIR:P5_PROCEEDING_SELECT:A2106021";
const DOCKET_READ =
  "2026-10-05 https://www.courtlistener.com/docket/4214664/national-veterans-legal-services-program-v-united-states/?page=2";
const VOTES_READ = "2026-10-05 https://webapi.legistar.com/v1/oakland/eventitems/232608/votes";
const VOTES_CITED = "City of Oakland, legislative system, the vote on an item";
const TALLIES_CITED =
  "City of Oakland, the tallies in the council's minutes; no vote with this word has been read, so a vote may write it otherwise";
const SEATS_READ =
  "2026-10-05 https://webapi.legistar.com/v1/oakland/officerecords; 2026-12-23 https://www.oaklandca.gov/Government/City-Council-Leadership";

// The City's holidays. The guide its staff are given lists those of 2026 and says that one on a Saturday gives a day
// of vacation, and closes no weekday. Its calendar marks 9 September and 11 November "if applicable", but its own
// list and the City's page on street sweeping give both without condition, and the council holds no meeting that
// September week. The page on street sweeping lists those of 2026 and 2027, and the Friday before each on a Saturday
// too. The council's calendars show that the City works on such a Friday: its packets are given out on 3 July 2026
// and 18 June 2027, and a day early where the Friday is itself a holiday (19 June 2026).
const SWEEPING_READ = "2026-12-23 https://www.oaklandca.gov/Public-Safety-Streets/Streets/Street-Sweeping";
const CITY_FILES = "2026-12-23 https://www.oaklandca.gov/files/assets/city/v";
const CITY_STAFF_READ = `${CITY_FILES}/2/human-resources/documents/working-for-oakland/employee-benefits/benefit-documents/employee-benefits-guide-full-time-and-permanent-part-time.pdf`;
const CITY_2026_READ = `${CITY_STAFF_READ}; ${SWEEPING_READ}; ${CITY_FILES}/1/city-clerk/documents/city-clerk-department/adopted-2026-legislative-calendar-final.pdf`;
const CITY_2027_READ = `${SWEEPING_READ}; ${CITY_STAFF_READ}; ${CITY_FILES}/2/city-clerk/documents/city-clerk-department/2027-legislative-calendar_final-1.pdf`;

const CITY_2026_CITED =
  'City of Oakland, holidays of 2026 as its staff are given them; Friday 3 July is left out, which only the list for street sweeping adds for the holiday on Saturday 4 July; Oakland Mun. Code § 2.20.070 "holidays"';

// The days the federal law names and, beside them, those its agencies' staff have off for one that falls on a weekend.
// The Freedom of Information Act leaves out "legal public holidays"; the law makes the Friday one only for pay and leave.
const FEDERAL_OBSERVED_CITED =
  "5 U.S.C. § 6103(a), with the Friday or Monday that federal staff have off for a holiday on a Saturday or Sunday: § 6103(b)(1), for the purpose of statutes on pay and leave alone, and Executive Order 11582, § 3(a)";

const CITIES_READ = "2026-12-23 https://www.acgov.org/about/cities.htm";

const CITY = { label: "City of Oakland", kind: "institution", ids: [] };

export const oaklandAlameda: Profile = {
  id: "oakland-alameda" as ProfileId,
  name: "City of Oakland and Alameda County",
  covers: ["City of Oakland", "Alameda County"],
  test: false,

  spaces: {
    enactment: {
      label: "resolution or ordinance number (C.M.S.)",
      forms: [
        {
          form: "cms",
          pattern: { re: R`^(?:C\.?\s?M\.?\s?S\.?\s*)?(\d{4,5})(?:\s*C\.?\s?M\.?\s?S\b\.?)?$`, flags: "i" },
          normal: [{ group: 1 }],
          clean: { spaces: "collapse" },
          basis: "NOT_YET_REREAD",
        },
      ],
      kinds: [
        {
          kind: "ordinance",
          prefix: { re: R`ordinance\s+(?:no\.?\s*|number\s+)?`, flags: "i" },
          floor: { first: 12274, system: "oakland.legistar", basis: "NOT_YET_REREAD" },
          basis: "NOT_YET_REREAD",
        },
        {
          kind: "resolution",
          prefix: { re: R`resolution\s+(?:no\.?\s*|number\s+)?`, flags: "i" },
          floor: { first: 75950, system: "oakland.legistar", basis: "NOT_YET_REREAD" },
          basis: "NOT_YET_REREAD",
        },
      ],
    },
    project: {
      label: "project or capital improvement number",

      forms: [
        {
          form: "C#####",
          pattern: { re: R`^(C\d{5,6})$` },
          normal: [{ group: 1 }],
          clean: { strip: [{ re: R`#\s*` }], spaces: "remove", upper: true },
          basis: "NOT_YET_REREAD",
        },
        {
          form: "P#####",
          pattern: { re: R`^(P\d{5,6})$` },
          normal: [{ group: 1 }],
          clean: { strip: [{ re: R`#\s*` }], spaces: "remove", upper: true },
          basis: "NOT_YET_REREAD",
        },
        {
          form: "100xxxx",
          pattern: { re: R`^(100\d{4})$` },
          normal: [{ group: 1 }],
          clean: { strip: [{ re: R`#\s*` }], spaces: "remove", upper: true },
          basis: "NOT_YET_REREAD",
        },
        {
          form: "100xxxx+suffix",
          pattern: { re: R`^(100\d{4}[A-Z])$` },
          normal: [{ group: 1 }],
          clean: { strip: [{ re: R`#\s*` }], spaces: "remove", upper: true },
          basis: "NOT_YET_REREAD",
        },
      ],
    },
    // The numbers of the city's purchase orders and of the county's contracts, one form for each series of
    // `standard_sources` below, whose word says which series a number is of: a bare number is of none.
    // canon:4f0xx6 — Recording a contract: its entity, its parties' lines, its events and its amounts
    contract: {
      label: "contract or purchase order number",
      forms: [
        {
          form: "po",
          pattern: { re: R`^[CS]?PO\s?#?\s?((?:19|20)\d{8})$`, flags: "i" },
          normal: ["PO ", { group: 1 }],
          clean: { spaces: "collapse" },
          basis:
            "2026-12-21 https://cao-94612.s3.amazonaws.com/documents/FY-2020-21-CAO-Contract-Authority-Report.pdf; 2026-12-21 https://cao-94612.s3.amazonaws.com/documents/FY-19-20-CAO-Contract-Authority-Report-with-Attachment.pdf",
        },
        {
          form: "socsa",
          pattern: { re: R`^SOCSA-(\d{4,6})$`, flags: "i" },
          normal: ["SOCSA-", { group: 1 }],
          clean: { spaces: "collapse" },
          basis:
            "2026-12-21 https://www.oaklandca.gov/files/assets/city/v/1/finance/documents/sar/sar-2008.pdf; 2026-12-21 https://www.oaklandca.gov/files/assets/city/v/1/finance/documents/sar/sar-2009.pdf; 2026-12-21 https://www.oaklandca.gov/files/assets/city/v/1/finance/documents/sar/sar-2014.pdf",
        },
        {
          form: "phsvc",
          pattern: { re: R`^PHSVC-(\d{4})$`, flags: "i" },
          normal: ["PHSVC-", { group: 1 }],
          clean: { spaces: "collapse" },
          basis:
            "2026-12-21 https://www.oaklandca.gov/files/assets/city/v/1/finance/documents/sar/sar-2005.pdf; 2026-12-21 https://www.oaklandca.gov/files/assets/city/v/1/finance/documents/sar/sar-2008.pdf; 2026-12-21 https://www.oaklandca.gov/files/assets/city/v/1/finance/documents/sar/sar-2010.pdf",
        },
        {
          form: "procurement",
          pattern: { re: R`^Procurement Contract (?:No\.|#:) ?(\d{5})$`, flags: "i" },
          normal: ["Procurement Contract No. ", { group: 1 }],
          clean: { spaces: "collapse" },
          basis:
            "2026-12-21 https://agendadocsearch.acgov.org/api/documents/b9784c3c-80ad-cf3d-8d52-a2390fe00000; 2026-12-21 https://agendadocsearch.acgov.org/api/documents/00254f40-d98f-cee3-8c3c-a237dc800001; 2026-12-21 https://agendadocsearch.acgov.org/api/documents/90886359-2c3e-cfc5-9237-a23d4f300000; 2026-12-21 https://agendadocsearch.acgov.org/api/documents/a579f858-30c1-c981-857d-a20f68100000",
        },
      ],
    },
    fund: {
      label: "fund code",
      forms: [
        {
          form: "####",
          pattern: { re: R`^(\d{4})$` },
          normal: [{ group: 1 }],
          clean: { spaces: "collapse" },
          basis: "NOT_YET_REREAD",
        },
      ],
    },

    person: {
      label: "person identifier, by scheme",
      forms: [
        {
          form: "legistar-person",
          pattern: { re: R`^(\d{1,7})$` },
          normal: [{ group: 1 }],
          clean: { spaces: "remove" },
          basis: "NOT_YET_REREAD",
        },
      ],
    },

    body: {
      label: "body number in the legislative record",
      forms: [
        {
          form: "legistar-body",
          pattern: { re: R`^(\d{1,6})$` },
          normal: [{ group: 1 }],
          clean: { spaces: "remove" },
          basis: "NOT_YET_REREAD",
        },
      ],
    },
    office: {
      label: "office record number in the legislative record",
      forms: [
        {
          form: "legistar-office-record",
          pattern: { re: R`^(\d{1,7})$` },
          normal: [{ group: 1 }],
          clean: { spaces: "remove" },
          basis: "NOT_YET_REREAD",
        },
      ],
    },

    proceeding: {
      label: "proceeding or case number",
      forms: [
        {
          form: "alameda-civil",
          pattern: { re: R`^(\d{2}CV\d{6})$` },
          normal: [{ group: 1 }],
          clean: { spaces: "remove", upper: true },
          basis: "NOT_YET_REREAD",
        },
        {
          form: "alameda-legacy",
          pattern: { re: R`^((?:RG|HG)\d{8})$` },
          normal: [{ group: 1 }],
          clean: { spaces: "remove", upper: true },
          basis: "NOT_YET_REREAD",
        },
        {
          form: "federal-district",
          pattern: { re: R`^(\d):(\d{2})-(cv|cr|mc|md|mj|bk|ap)-(\d{5})((?:-[A-Z]{2,4})*)$` },
          normal: [{ group: 1 }, ":", { group: 2 }, "-", { group: 3 }, "-", { group: 4 }, { group: 5, default: "" }],
          clean: { spaces: "remove" },
          basis: "NOT_YET_REREAD",
        },
        {
          form: "docket-core",
          pattern: { re: R`^(\d{7,8})$` },
          normal: [{ group: 1 }],
          clean: { spaces: "remove" },
          basis: "NOT_YET_REREAD",
        },
        {
          form: "cpuc",
          pattern: { re: R`^([ARICPK])\.?(\d{2})-?(\d{2})-?(\d{3})$` },
          normal: [{ group: 1 }, { group: 2 }, { group: 3 }, { group: 4 }],
          clean: { spaces: "remove", upper: true },
          basis: "NOT_YET_REREAD",
        },
      ],
    },
    parcel: {
      label: "assessor's parcel number (APN)",

      forms: [
        {
          form: "alameda-apn",
          pattern: { re: R`^0*(\d{1,3}[A-Z]?|[A-Z])-0*(\d{1,4})-0*(\d{1,3}[A-Z]?)(?:-0*(\d{1,2}))?$` },
          normal: [
            { group: 1, unpad: true },
            "-",
            { group: 2, unpad: true },
            "-",
            { group: 3, unpad: true },
            "-",
            { group: 4, unpad: true, default: "0" },
          ],
          clean: { strip: [{ re: R`APN\s*`, flags: "i" }], spaces: "remove", upper: true },
          basis: "NOT_YET_REREAD",
        },
      ],
    },
  },

  systems: [
    {
      origin: "oakland.legistar",
      name: "Legistar, the City of Oakland's legislative record",
      hosts: ["webapi.legistar.com"],
      path: { re: R`^\/v1\/oakland(\/|$)`, flags: "i" },
      legislative: { interface: "legistar_web_api", client: "oakland", basis: "NOT_YET_REREAD" },
      bodies: ["city"],
      basis: "NOT_YET_REREAD",
    },

    {
      origin: "oakland.legistar",
      name: "Legistar, the City of Oakland's legislative record",
      hosts: ["oakland.legistar.com", "oakland.legistar1.com"],
      links: {
        item: { re: R`^\/gateway\.aspx\?m=l&id=\/matter\.aspx\?key=\d+`, flags: "i" },
        file: { re: R`^\/gateway\.aspx\?m=f&id=[^&#]+`, flags: "i" },
      },
      bodies: ["city"],
      basis: "NOT_YET_REREAD",
    },
    {
      origin: "oakland.budget",
      name: "the City of Oakland's budget system (its Open Data line items)",
      hosts: ["data.oaklandca.gov"],
      path: { re: R`vmzx-e5fe`, flags: "i" },
      basis: "NOT_YET_REREAD",
    },
    {
      origin: "alameda.assessor",
      name:
        "the Alameda County Assessor's parcel layer, republished by the City of Oakland's portal " +
        "(the portal does not state its provenance; its schema, keys and 2012-13 vintage are the county's)",
      hosts: ["data.oaklandca.gov"],
      path: { re: R`c3xp-qcgn`, flags: "i" },
      republishes: true,
      provenance_stated: false,
      basis: "NOT_YET_REREAD",
    },
    {
      origin: "alameda.assessor",
      name: "the Alameda County Assessor's own publications (Open Data Hub)",
      hosts: ["services5.arcgis.com", "data.acgov.org"],
      path: { re: R`(ROBnTHSNjoZ2Wm1P\/.*(Parcel|Assessor_Office))`, flags: "i" },
      basis: "NOT_YET_REREAD",
    },
    {
      origin: "oakland.permits",
      name: "the City of Oakland's permit system (Accela)",
      hosts: ["aca-prod.accela.com"],
      path: { re: R`\/OAKLAND\/`, flags: "i" },
      basis: "NOT_YET_REREAD",
    },
    {
      origin: "oakland.auditor",
      name: "the Office of the City Auditor",
      hosts: ["www.oaklandauditor.com"],
      basis: "NOT_YET_REREAD",
    },

    {
      origin: "courtlistener_docket",
      name: "CourtListener docket pages (Free Law Project)",
      hosts: ["www.courtlistener.com"],
      path: { re: R`^\/docket\/\d+\/` },
      basis: "NOT_YET_REREAD",
    },
    {
      origin: "cpuc_proceeding",
      name: "the California Public Utilities Commission's proceeding cards",
      hosts: ["apps.cpuc.ca.gov"],
      path: { re: R`^\/apex\/f\?p=401:5[67]:` },
      basis: "NOT_YET_REREAD",
    },
    {
      origin: "ecourt_roa",
      name: "the Alameda County Superior Court's eCourt public portal",
      hosts: ["eportal.alameda.courts.ca.gov"],
      basis: "NOT_YET_REREAD",
    },
  ],
  mixed_hosts: [
    {
      host: "www.oaklandca.gov",
      why: "the City's general website, serving many offices' publications",
      basis: "NOT_YET_REREAD",
    },
    {
      host: "cao-94612.s3.us-west-2.amazonaws.com",
      why: "the storage behind the City's general website, serving many offices' publications",
      basis: "NOT_YET_REREAD",
    },
  ],

  vocabulary: {
    furniture: [
      { pattern: { re: R`^City of Oakland$`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { pattern: { re: R`^Office of the City Clerk$`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { pattern: { re: R`^View Report$`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { pattern: { re: R`^View Legislation$`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { pattern: { re: R`^View (Attachment|Supplemental)\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { pattern: { re: R`^Attachments:$`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { pattern: { re: R`^Sponsors:$`, flags: "i" }, basis: "NOT_YET_REREAD" },
    ],
    bodies: [
      { pattern: { re: R`(Committee|City Council|Commission|Board|Authority)\s*$` }, basis: "NOT_YET_REREAD" },

      {
        pattern: {
          re: R`\b(?:CITY\s+COUNCIL|COUNCIL\s+OF\s+THE\s+CITY|BOARD\s+OF\s+[A-Z]+|COMMISSION|AUTHORITY|CITY\s+OF\s+[A-Z]+)\b`,
        },
        basis: "NOT_YET_REREAD",
      },
    ],
    member_titles: [{ pattern: { re: R`^Councilmember`, flags: "i" }, basis: "NOT_YET_REREAD" }],
    enactment_markers: [{ pattern: { re: R`C\.?\s?M\.?\s?S\.?`, flags: "i" }, basis: "NOT_YET_REREAD" }],
    codes: [
      {
        key: "omc",
        label: "O.M.C.",
        pattern: { re: R`O\.?M\.?C\.?|Oakland\s+Municipal\s+Code`, flags: "i" },
        copy: "codifier",
        sections: {
          number: { re: R`\d+\.\d+\.\d+[A-Z]?` },
          separators: ".",
          markers: ["letter", "numeral", "letter", "roman", "paren_numeral"],
        },
        basis: "NOT_YET_REREAD",
      },

      {
        key: "charter",
        label: "Oakland City Charter",
        pattern: { re: R`(?:Oakland\s+)?City\s+Charter`, flags: "i" },
        copy: "codifier",
        sections: {
          number: { re: R`\d{3,4}` },
          separators: "",
          markers: ["paren_letter", "paren_numeral", "paren_letter", "roman"],
        },
        basis: "NOT_YET_REREAD",
      },
    ],
    file_numbers: [{ pattern: { re: R`\d{2}-\d{4}` }, system: "oakland.legistar", basis: "NOT_YET_REREAD" }],
    report_titles: [
      { pattern: { re: R`^AGENDA\s+REPORT\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { pattern: { re: R`^STAFF\s+REPORT\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { pattern: { re: R`^INFORMATIONAL\s+REPORT\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { pattern: { re: R`^CITY\s+ADMINISTRATOR'?S?\s+REPORT\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
    ],
    report_sections: [
      { pattern: { re: R`^RECOMMENDATION\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { pattern: { re: R`^EXECUTIVE\s+SUMMARY\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
      {
        pattern: { re: R`^(BACKGROUND|LEGISLATIVE\s+HISTORY|BACKGROUND\s*\/\s*LEGISLATIVE\s+HISTORY)\b`, flags: "i" },
        basis: "NOT_YET_REREAD",
      },
      { pattern: { re: R`^ANALYSIS(\s+AND\s+POLICY\s+ALTERNATIVES)?\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { pattern: { re: R`^FISCAL\s+IMPACT\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { pattern: { re: R`^PUBLIC\s+OUTREACH\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { pattern: { re: R`^COORDINATION\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { pattern: { re: R`^SUSTAINABLE\s+OPPORTUNITIES\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { pattern: { re: R`^ACTION\s+REQUESTED\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { pattern: { re: R`^REASON\s+FOR\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
    ],
    recommendation_openers: [
      { pattern: { re: R`\bStaff\s+Recommends\s+That\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
    ],
    template_blanks: [{ pattern: { re: R`^\s*INTRODUCED\s+BY\b[^\]]*\]`, flags: "i" }, basis: "NOT_YET_REREAD" }],

    meeting_markers: [
      {
        marker: "cancelled",
        pattern: { re: R`\s*-\s*CANCELL(?:ED|ATION)\s*$`, flags: "i" },
        basis: "NOT_YET_REREAD",
      },
      { marker: "special", pattern: { re: R`\bSpecial\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { marker: "concurrent", pattern: { re: R`\bConcurrent\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
    ],

    body_variants: [
      {
        pattern: { re: R`^\W*Meeting of the Oakland City Council\b`, flags: "i" },
        organisation: "city_council",
        basis: "NOT_YET_REREAD",
      },
      {
        pattern: { re: R`Rules\s+(?:&|and)\s+Legislation\s+Committee`, flags: "i" },
        organisation: "rules_committee",
        basis: "NOT_YET_REREAD",
      },
      {
        pattern: { re: R`Finance\s+(?:&|and)\s+Management\s+Committee`, flags: "i" },
        organisation: "finance_management_committee",
        basis: "NOT_YET_REREAD",
      },
      {
        pattern: { re: R`Community\s+(?:&|and)\s+Economic\s+Development\s+Committee`, flags: "i" },
        organisation: "community_economic_development_committee",
        basis: "NOT_YET_REREAD",
      },
      {
        pattern: { re: R`Public\s+Safety\s+Committee`, flags: "i" },
        organisation: "public_safety_committee",
        basis: "NOT_YET_REREAD",
      },
      {
        pattern: { re: R`Life\s+Enrichment\s+Committee`, flags: "i" },
        organisation: "life_enrichment_committee",
        basis: "NOT_YET_REREAD",
      },
      {
        pattern: { re: R`Public\s+Works\s+(?:(?:&|and)\s+Transportation\s+)?Committee`, flags: "i" },
        organisation: "public_works_committee",
        basis: "NOT_YET_REREAD",
      },
    ],

    // The first two words are in the votes read. The others are those of the tallies in the same system's minutes, and
    // no vote with one has been read.
    vote_values: [
      { value: "aye", label: "Aye", citation: VOTES_CITED, basis: VOTES_READ },
      { value: "excused", label: "Excused", citation: VOTES_CITED, basis: VOTES_READ },
      { value: "no", label: "No", citation: TALLIES_CITED, basis: "NOT_YET_REREAD" },
      { value: "abstained", label: "Abstained", citation: TALLIES_CITED, basis: "NOT_YET_REREAD" },
      { value: "absent", label: "Absent", citation: TALLIES_CITED, basis: "NOT_YET_REREAD" },
      { value: "recused", label: "Recused", citation: TALLIES_CITED, basis: "NOT_YET_REREAD" },
    ],
    member_types: [
      {
        member_type: "Member",
        organisation: "city_council",
        capacity: "elected",
        basis: SEATS_READ,
      },
      {
        member_type: "Chair",
        organisation: "city_council",
        capacity: "elected",
        basis: SEATS_READ,
      },
    ],

    roster_words: [
      { pattern: { re: R`\brosters?\b`, flags: "i" }, kind: "roster", basis: "NOT_YET_REREAD" },
      {
        pattern: { re: R`\borgani[sz]ational\s+chart\b|\borg\s+chart\b`, flags: "i" },
        kind: "chart",
        basis: "NOT_YET_REREAD",
      },
    ],
    staff_titles: [
      { pattern: { re: R`\b(?:Co-|Vice\s+)?Chair\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
      {
        pattern: { re: R`\b(?:(?:Assistant|Deputy)\s+)?City\s+Administrator\b`, flags: "i" },
        basis: "NOT_YET_REREAD",
      },
      { pattern: { re: R`\bCity\s+(?:Attorney|Clerk)\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
      {
        pattern: {
          re: R`\b(?:Director|Manager|Chief|Supervisor|Coordinator|Analyst|Inspector|Engineer|Custodian|Leader|Officer|Parliamentarians?|Accountant|Intern)\b`,
          flags: "i",
        },
        basis: "NOT_YET_REREAD",
      },
    ],
    roster_headers: [
      { role: "name", pattern: { re: R`^(?:Full\s+)?Name$`, flags: "i" }, basis: "NOT_YET_REREAD" },
      {
        role: "title",
        pattern: { re: R`^(?:Title|Position|Job\s+Title)$`, flags: "i" },
        basis: "NOT_YET_REREAD",
      },
      {
        role: "unit",
        pattern: { re: R`^(?:Department|Division|Organization)$`, flags: "i" },
        basis: "NOT_YET_REREAD",
      },
      { role: "employee_id", pattern: { re: R`^Employee\s+ID$`, flags: "i" }, basis: "NOT_YET_REREAD" },
      {
        role: "address",
        pattern: { re: R`^(?:Home\s+|Street\s+|Mailing\s+)?Address$`, flags: "i" },
        basis: "NOT_YET_REREAD",
      },
      { role: "town", pattern: { re: R`^City$`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { role: "region", pattern: { re: R`^State$`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { role: "postal_code", pattern: { re: R`^Zip(?:\s*Code)?$`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { role: "contact", pattern: { re: R`^(?:Phone|Email)$`, flags: "i" }, basis: "NOT_YET_REREAD" },
    ],

    financial_report_titles: [
      {
        pattern: { re: R`\b(?:Annual\s+Comprehensive|Comprehensive\s+Annual)\s+Financial\s+Report\b`, flags: "i" },
        basis: "NOT_YET_REREAD",
      },
    ],
    budget_book_titles: [
      {
        pattern: { re: R`\b(?:Adopted|Proposed)\s+(?:Policy\s+)?Budget\b`, flags: "i" },
        basis: "NOT_YET_REREAD",
      },
    ],
    financial_headings: [
      "Statement of Net Position",
      "Statement of Activities",
      "Statement of Cash Flows",
      "Balance Sheet",
      "Budget and Actual",
      "Summary Table By Fund",
      "Citywide Classification Summary",
      "Property Tax Levies and Collections",

      "General Purpose Fund Revenue",
      "Expenditures By Fund",
    ].map((h) => ({
      pattern: { re: h.replace(/ /g, "").split("").join(R`\s*`), flags: "i" },
      basis: "NOT_YET_REREAD",
    })),
    fiscal_year_forms: [
      {
        pattern: { re: R`\bFY\s?(\d{2}|\d{4})-(\d{2})\b`, flags: "i" },
        basis: "NOT_YET_REREAD",
      },

      { pattern: { re: R`\bFY\s?(\d{4})\b(?!-)`, flags: "i" }, basis: "NOT_YET_REREAD" },
    ],

    response_statuses: [
      {
        status: "finding_agreed",
        label: "The respondent agrees with the finding",
        citation: "Cal. Penal Code § 933.05(a)(1)",
        applies_to: "grand_jury",
        basis: "NOT_YET_REREAD",
      },
      {
        status: "finding_disputed",
        label: "The respondent disagrees wholly or partially with the finding",
        citation: "Cal. Penal Code § 933.05(a)(2)",
        applies_to: "grand_jury",
        basis: "NOT_YET_REREAD",
      },
      {
        status: "recommendation_implemented",
        label: "The recommendation has been implemented",
        citation: "Cal. Penal Code § 933.05(b)(1)",
        applies_to: "grand_jury",
        basis: "NOT_YET_REREAD",
      },
      {
        status: "recommendation_will_be_implemented",
        label: "The recommendation has not yet been implemented, but will be implemented in the future",
        citation: "Cal. Penal Code § 933.05(b)(2)",
        applies_to: "grand_jury",
        basis: "NOT_YET_REREAD",
      },
      {
        status: "recommendation_requires_analysis",
        label: "The recommendation requires further analysis",
        citation: "Cal. Penal Code § 933.05(b)(3)",
        applies_to: "grand_jury",
        basis: "NOT_YET_REREAD",
      },
      {
        status: "recommendation_not_implemented",
        label: "The recommendation will not be implemented because it is not warranted or is not reasonable",
        citation: "Cal. Penal Code § 933.05(b)(4)",
        applies_to: "grand_jury",
        basis: "NOT_YET_REREAD",
      },
    ],
    policy_headers: [
      { field: "type", pattern: { re: R`\bADMINISTRATIVE\s+INSTRUCTION\b` }, basis: "NOT_YET_REREAD" },
      { field: "type", pattern: { re: R`\bDEPARTMENTAL\s+GENERAL\s+ORDER\b` }, basis: "NOT_YET_REREAD" },
      { field: "type", pattern: { re: R`\bSPECIAL\s+ORDER\s+(?:NO\.\s*)?\d` }, basis: "NOT_YET_REREAD" },
      { field: "type", pattern: { re: R`\bTRAINING\s+BULLETIN\b` }, basis: "NOT_YET_REREAD" },
      {
        field: "type",
        pattern: { re: R`^\s*(?:Board\s+Policy|Administrative\s+Regulation)\s*$` },
        basis: "NOT_YET_REREAD",
      },
      { field: "number", pattern: { re: R`\bNUMBER\b|\bIndex\s+Number\b` }, basis: "NOT_YET_REREAD" },
      { field: "title", pattern: { re: R`\bSUBJECT(?:\/AGENCY)?\b|\bIndex\s+as\b` }, basis: "NOT_YET_REREAD" },
      {
        field: "effective",
        pattern: { re: R`\bEFFECTIVE(?:\s+DATE)?\b|\bEffective\s+Date\b|\bDATE\b|\bNew\s+Order\b|\bRev\.` },
        basis: "NOT_YET_REREAD",
      },
      { field: "supersedes", pattern: { re: R`\bSUPERSEDE\b` }, basis: "NOT_YET_REREAD" },
      { field: "reference", pattern: { re: R`\bREFERENCE\b|\bRef\b` }, basis: "NOT_YET_REREAD" },
      { field: "coordinator", pattern: { re: R`\b(?:Evaluation\s+)?Coordinator\b` }, basis: "NOT_YET_REREAD" },
      { field: "review_due", pattern: { re: R`\bEvaluation\s+(?:Due\s+)?Date\b` }, basis: "NOT_YET_REREAD" },
      { field: "revision_cycle", pattern: { re: R`\bAutomatic\s+Revision\s+Cycle\b` }, basis: "NOT_YET_REREAD" },
    ],
    budget_headers: [
      {
        column: "fund",
        pattern: { re: R`^fund(?:_code)?$`, flags: "i" },
        basis: "NOT_YET_REREAD",
      },
      {
        column: "org",
        pattern: { re: R`^org(?:_code)?$`, flags: "i" },
        basis: "NOT_YET_REREAD",
      },
      {
        column: "program",
        pattern: { re: R`^(?:program(?:_code)?|prog)$`, flags: "i" },
        basis: "NOT_YET_REREAD",
      },
      {
        column: "account",
        pattern: { re: R`^(?:account(?:_code)?|acct)$`, flags: "i" },
        basis: "NOT_YET_REREAD",
      },
      {
        column: "project",
        pattern: { re: R`^project(?:_code)?$`, flags: "i" },
        basis: "NOT_YET_REREAD",
      },
      { column: "department", pattern: { re: R`^department$`, flags: "i" }, basis: "NOT_YET_REREAD" },
      {
        column: "amount",
        pattern: { re: R`^(?:amount|amt)$`, flags: "i" },
        basis: "NOT_YET_REREAD",
      },
      {
        column: "amount",
        pattern: { re: R`^fy\d{2}_\d{2}_[a-z0-9_]+$`, flags: "i" },
        basis: "NOT_YET_REREAD",
      },
      {
        column: "period",
        pattern: { re: R`^(?:budget|budget_year_name)$`, flags: "i" },
        basis: "NOT_YET_REREAD",
      },
    ],
    // The words the City's and the County's clerks, staff and systems write to mark a document or its parts, as the
    // readers of their agendas, minutes, reports, calendars, legislation, policies, directories, financial documents
    // and registers were measured on them.
    // canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
    agenda_words: [
      {
        use: "masthead",
        pattern: { re: R`^(?:Meeting\s+)?Agenda(?:\s*[-–—]\s*\S.*)?$`, flags: "i" },
        basis: "NOT_YET_REREAD",
      },
      { use: "furniture", pattern: { re: R`^Page \d+$`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "furniture", pattern: { re: R`^Printed on `, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "furniture", pattern: { re: R`^Agenda(?:\s*-.*)?$`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "furniture", pattern: { re: R`^View Report$`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "furniture", pattern: { re: R`^Attachments:$`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "furniture", pattern: { re: R`^Sponsors:$`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "roll_call", pattern: { re: R`Roll Call`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "subject_mark", pattern: { re: R`\bSubject:` }, basis: "NOT_YET_REREAD" },
      { use: "recommendation_mark", pattern: { re: R`\bRecommendation:` }, basis: "NOT_YET_REREAD" },
      { use: "subject_label", pattern: { re: R`^Subject:\s*(.*)$` }, basis: "NOT_YET_REREAD" },
      { use: "from_label", pattern: { re: R`^From:\s*(.*)$` }, basis: "NOT_YET_REREAD" },
    ],
    minutes_words: [
      {
        use: "masthead",
        pattern: { re: R`^(?:Meeting\s+)?Minutes(?:\s*[-–—]\s*\S.*)?$`, flags: "i" },
        basis: "NOT_YET_REREAD",
      },
      { use: "furniture", pattern: { re: R`^Page \d+$`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "furniture", pattern: { re: R`^Printed on `, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "furniture", pattern: { re: R`^View Report$`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "furniture", pattern: { re: R`^View Legislation$`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "furniture", pattern: { re: R`^View (Attachment|Supplemental)\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "furniture", pattern: { re: R`^Attachments:$`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "furniture", pattern: { re: R`^Sponsors:$`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "motion_made", pattern: { re: R`\bA motion was made by\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
      {
        use: "motion_result",
        pattern: { re: R`\bThe motion (carried|failed)\b`, flags: "i" },
        basis: "NOT_YET_REREAD",
      },
      {
        use: "tally_label",
        pattern: { re: R`\b(Aye|Ayes|Noe|Noes|No|Abstain|Abstained|Excused|Absent|Recused)\s*:`, flags: "i" },
        basis: "NOT_YET_REREAD",
      },
      {
        use: "convened",
        pattern: { re: R`\bconvened\s+at\s+\d{1,2}:\d{2}\s*[AaPp]\.?\s*[Mm]\.?`, flags: "i" },
        basis: "NOT_YET_REREAD",
      },
      {
        use: "adjourned",
        pattern: { re: R`\badjourned\b[^.]{0,80}?\bat\s+\d{1,2}:\d{2}\s*[AaPp]\.?[Mm]\.?`, flags: "i" },
        basis: "NOT_YET_REREAD",
      },
      {
        use: "attendance_label",
        pattern: { re: R`^(Present|Absent|Excused|Abstained|Recused)$`, flags: "i" },
        basis: "NOT_YET_REREAD",
      },
      { use: "subject_label", pattern: { re: R`^Subject:\s*(.*)$` }, basis: "NOT_YET_REREAD" },
      { use: "from_label", pattern: { re: R`^From:\s*(.*)$` }, basis: "NOT_YET_REREAD" },
      {
        use: "motion_record",
        pattern: {
          re: R`\bA motion was made by\s+(.+?),\s*seconded by\s+(.+?),\s*that\s+this matter be\s+(.+?)\.\s*The motion\s+(carried|failed)\b`,
          flags: "i",
        },
        basis: "NOT_YET_REREAD",
      },
      {
        use: "disposition",
        pattern: { re: R`\bThis\s+([A-Z][\w ]{2,40}?)\s+be\s+([^.]{2,90})\.` },
        basis: "NOT_YET_REREAD",
      },
      {
        use: "vote_tally",
        pattern: {
          re: R`\b(Aye|Ayes|Noe|Noes|No|Abstain|Abstained|Excused|Absent|Recused|NO VOTE)\s*:\s*(.*?)(?=\b(?:Aye|Ayes|Noe|Noes|No|Abstain|Abstained|Excused|Absent|Recused|NO VOTE)\s*:|$)`,
          flags: "i",
        },
        basis: "NOT_YET_REREAD",
      },
    ],
    report_words: [
      { use: "memo_to", pattern: { re: R`\bTO\s*:`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "memo_from", pattern: { re: R`\bFROM\s*:`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "memo_subject", pattern: { re: R`\bSUBJECT\s*:`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "memo_date", pattern: { re: R`\bDATE\s*:`, flags: "i" }, basis: "NOT_YET_REREAD" },
      {
        use: "recommendation_heading",
        pattern: { re: R`^RECOMMENDATIONS?(?![A-Za-z0-9])`, flags: "i" },
        basis: "NOT_YET_REREAD",
      },
      { use: "signoff", pattern: { re: R`\bRespectfully\s+submitted\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "signoff", pattern: { re: R`\bPrepared\s+by\s*:`, flags: "i" }, basis: "NOT_YET_REREAD" },
    ],
    calendar_words: [
      { use: "date_range", pattern: { re: R`Date Range Dropdown`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "document_column", pattern: { re: R`Agenda`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "document_column", pattern: { re: R`Minutes`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "cancelled", pattern: { re: R`CANCELL?ED`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "rescheduled", pattern: { re: R`RESCHEDULED`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "address_word", pattern: { re: R`\bcalendar\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
    ],
    law_words: [
      {
        use: "enacting",
        pattern: {
          re: R`\b(?:DOES\s+(?:HEREBY\s+)?(?:ORDAIN|RESOLVE)|BE\s+IT\s+(?:FURTHER\s+)?(?:ORDAINED|RESOLVED)|IT\s+IS\s+(?:FURTHER\s+)?(?:ORDAINED|RESOLVED)|NOW,?\s+THEREFORE[^.]{0,160}?\b(?:ORDAINS?|RESOLVED?))\b`,
          flags: "i",
        },
        basis: "NOT_YET_REREAD",
      },
      { use: "recital", pattern: { re: R`\bWHEREAS\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
      {
        use: "codifying",
        pattern: {
          re: R`\b(?:is\s+hereby\s+(?:amended|added|repealed|deleted)|hereby\s+(?:amended|repealed)|Municipal\s+Code\s+(?:Section|Chapter))\b`,
          flags: "i",
        },
        basis: "NOT_YET_REREAD",
      },
      { use: "ordaining", pattern: { re: R`\bORDAIN`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "code_part", pattern: { re: R`Section` }, basis: "NOT_YET_REREAD" },
      { use: "code_part", pattern: { re: R`Chapter` }, basis: "NOT_YET_REREAD" },
      { use: "code_part", pattern: { re: R`Sec\.` }, basis: "NOT_YET_REREAD" },
      { use: "section_mark", pattern: { re: R`Section` }, basis: "NOT_YET_REREAD" },
      { use: "section_mark", pattern: { re: R`SECTION` }, basis: "NOT_YET_REREAD" },
      { use: "section_mark", pattern: { re: R`Sec\.` }, basis: "NOT_YET_REREAD" },
      { use: "section_mark", pattern: { re: R`§{1,2}` }, basis: "NOT_YET_REREAD" },
      { use: "instrument_section", pattern: { re: R`SECTION` }, basis: "NOT_YET_REREAD" },
      { use: "instrument_section", pattern: { re: R`Section` }, basis: "NOT_YET_REREAD" },
      { use: "section_ref", pattern: { re: R`Sections?` }, basis: "NOT_YET_REREAD" },
      { use: "defines", pattern: { re: R`shall[ \t]+mean` }, basis: "NOT_YET_REREAD" },
      { use: "defines", pattern: { re: R`shall[ \t]+include` }, basis: "NOT_YET_REREAD" },
      { use: "defines", pattern: { re: R`means` }, basis: "NOT_YET_REREAD" },
      { use: "defines", pattern: { re: R`includes` }, basis: "NOT_YET_REREAD" },
      { use: "defines", pattern: { re: R`is[ \t]+defined[ \t]+as` }, basis: "NOT_YET_REREAD" },
      { use: "defines", pattern: { re: R`refers[ \t]+to` }, basis: "NOT_YET_REREAD" },
      { use: "as_used", pattern: { re: R`as[ \t]+used[ \t]+in[ \t]+this` }, basis: "NOT_YET_REREAD" },
      { use: "defined_part", pattern: { re: R`chapter` }, basis: "NOT_YET_REREAD" },
      { use: "defined_part", pattern: { re: R`article` }, basis: "NOT_YET_REREAD" },
      { use: "defined_part", pattern: { re: R`section` }, basis: "NOT_YET_REREAD" },
      { use: "defined_part", pattern: { re: R`title` }, basis: "NOT_YET_REREAD" },
      { use: "defined_part", pattern: { re: R`code` }, basis: "NOT_YET_REREAD" },
      { use: "defined_part", pattern: { re: R`ordinance` }, basis: "NOT_YET_REREAD" },
      { use: "defined_part", pattern: { re: R`resolution` }, basis: "NOT_YET_REREAD" },
      { use: "defined_part", pattern: { re: R`part` }, basis: "NOT_YET_REREAD" },
      { use: "defined_part", pattern: { re: R`division` }, basis: "NOT_YET_REREAD" },
      { use: "defined_part", pattern: { re: R`subsection` }, basis: "NOT_YET_REREAD" },
      { use: "term_word", pattern: { re: R`the[ \t]+(?:term|word|phrase|words)` }, basis: "NOT_YET_REREAD" },
      {
        use: "excepts",
        pattern: {
          re: R`\b(?:except[ \t]+as[ \t]+(?:otherwise[ \t]+)?(?:provided|set[ \t]+forth|specified|permitted|required|authorized|stated)\b|notwithstanding\b|(?:does|do|shall)[ \t]+not[ \t]+apply\b)`,
          flags: "i",
        },
        basis: "NOT_YET_REREAD",
      },
      { use: "abbreviation", pattern: { re: R`Sec` }, basis: "NOT_YET_REREAD" },
      { use: "abbreviation", pattern: { re: R`Secs` }, basis: "NOT_YET_REREAD" },
      { use: "abbreviation", pattern: { re: R`Gov` }, basis: "NOT_YET_REREAD" },
      { use: "abbreviation", pattern: { re: R`Govt` }, basis: "NOT_YET_REREAD" },
      { use: "abbreviation", pattern: { re: R`Ord` }, basis: "NOT_YET_REREAD" },
      { use: "abbreviation", pattern: { re: R`Res` }, basis: "NOT_YET_REREAD" },
      { use: "abbreviation", pattern: { re: R`Stat` }, basis: "NOT_YET_REREAD" },
      { use: "abbreviation", pattern: { re: R`Stats` }, basis: "NOT_YET_REREAD" },
      { use: "abbreviation", pattern: { re: R`Cal` }, basis: "NOT_YET_REREAD" },
      { use: "abbreviation", pattern: { re: R`Civ` }, basis: "NOT_YET_REREAD" },
      { use: "abbreviation", pattern: { re: R`Pen` }, basis: "NOT_YET_REREAD" },
      { use: "abbreviation", pattern: { re: R`Proc` }, basis: "NOT_YET_REREAD" },
      { use: "abbreviation", pattern: { re: R`Ch` }, basis: "NOT_YET_REREAD" },
      { use: "abbreviation", pattern: { re: R`Art` }, basis: "NOT_YET_REREAD" },
      { use: "abbreviation", pattern: { re: R`Subd` }, basis: "NOT_YET_REREAD" },
      { use: "abbreviation", pattern: { re: R`Code` }, basis: "NOT_YET_REREAD" },
      { use: "abbreviation", pattern: { re: R`U\.S` }, basis: "NOT_YET_REREAD" },
    ],
    policy_words: [
      { use: "furniture", pattern: { re: R`^\s*Page\s+\d+\s+of\s+\d+\s*$`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "contents", pattern: { re: R`^\s*.*\bTOC\b.*\s*$`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "contents", pattern: { re: R`^\s*TABLE OF CONTENTS?\s*$`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "definitions_heading", pattern: { re: R`^definitions?\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
      {
        use: "applicability_heading",
        pattern: { re: R`^(?:applicability|scope|eligibility)\b`, flags: "i" },
        basis: "NOT_YET_REREAD",
      },
      {
        use: "applies",
        pattern: {
          re: R`\b(?:this\s+(?:order|policy|instruction|directive|special\s+order|general\s+order|procedure|bulletin|regulation|administrative\s+instruction)\s+(?:shall\s+)?appl(?:y|ies)\s+to|appl(?:y|ies)\s+to\s+all|(?:is|are)\s+applicable\s+to|shall\s+apply\s+to)\b`,
          flags: "i",
        },
        basis: "NOT_YET_REREAD",
      },
      {
        use: "responsibility_table",
        pattern: { re: R`^\s*Responsible\s+Part(?:y|ies)\s*(?:\/|\s)\s*Actions?\s*$`, flags: "i" },
        basis: "NOT_YET_REREAD",
      },
      { use: "number_label", pattern: { re: R`No\.?` }, basis: "NOT_YET_REREAD" },
      { use: "number_label", pattern: { re: R`Number` }, basis: "NOT_YET_REREAD" },
      { use: "abbreviation", pattern: { re: R`Rev` }, basis: "NOT_YET_REREAD" },
      { use: "abbreviation", pattern: { re: R`No` }, basis: "NOT_YET_REREAD" },
      { use: "abbreviation", pattern: { re: R`Nos` }, basis: "NOT_YET_REREAD" },
    ],
    directory_words: [
      {
        use: "self_naming",
        pattern: { re: R`\b(?:directory|staff|roster|contacts)\b`, flags: "i" },
        basis: "NOT_YET_REREAD",
      },
    ],
    financial_words: [
      {
        use: "caption",
        pattern: { re: R`(?:table|schedule|exhibit)\s+[A-Z0-9][\w.-]*\s*[:.\-–—]?`, flags: "i" },
        basis: "NOT_YET_REREAD",
      },
    ],
    register_words: [
      { use: "sign_in", pattern: { re: R`\b(?:sign|log)[\s-]?in\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
      {
        use: "error",
        pattern: { re: R`\b(?:404|403|500|not found|error|forbidden|unavailable)\b`, flags: "i" },
        basis: "NOT_YET_REREAD",
      },
      { use: "search", pattern: { re: R`\bsearch\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "unsealed", pattern: { re: R`\bunsealed\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "sealed", pattern: { re: R`(?<![a-z])sealed\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "under_seal", pattern: { re: R`\bunder\s+seal\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
      {
        use: "seal_request",
        pattern: {
          re: R`^\s*(?:(?:joint|unopposed|consent|emergency|sealed)\s+)*(?:motion|request|application|petition)\b`,
          flags: "i",
        },
        basis: "NOT_YET_REREAD",
      },
      { use: "granted", pattern: { re: R`\bgranted\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
      { use: "purchase", pattern: { re: R`\b(?:buy|purchase)\b`, flags: "i" }, basis: "NOT_YET_REREAD" },
      {
        use: "register_heading",
        pattern: { re: R`Register\s+of\s+Actions`, flags: "i" },
        system: "ecourt_roa",
        basis: "NOT_YET_REREAD",
      },
      {
        use: "parties_heading",
        pattern: { re: R`Parties`, flags: "i" },
        system: "ecourt_roa",
        basis: "NOT_YET_REREAD",
      },
      { use: "column_date", pattern: { re: R`\bdate\b` }, system: "ecourt_roa", basis: "NOT_YET_REREAD" },
      {
        use: "column_text",
        pattern: { re: R`\b(?:description|action|proceedings?|entry|event)\b` },
        system: "ecourt_roa",
        basis: "NOT_YET_REREAD",
      },
      {
        use: "column_filer",
        pattern: { re: R`\bfiled by\b|\bfiler\b|\bparty\b` },
        system: "ecourt_roa",
        basis: "NOT_YET_REREAD",
      },
      { use: "column_kind", pattern: { re: R`\btype\b` }, system: "ecourt_roa", basis: "NOT_YET_REREAD" },
      {
        use: "column_document",
        pattern: { re: R`\bdocuments?\b|\bimages?\b` },
        system: "ecourt_roa",
        basis: "NOT_YET_REREAD",
      },
      {
        use: "party_name_column",
        pattern: { re: R`\b(?:party|name)\b` },
        system: "ecourt_roa",
        basis: "NOT_YET_REREAD",
      },
      {
        use: "party_role_column",
        pattern: { re: R`\b(?:type|role)\b` },
        system: "ecourt_roa",
        basis: "NOT_YET_REREAD",
      },
      { use: "field_number", pattern: { re: R`^Case Number$` }, system: "ecourt_roa", basis: "NOT_YET_REREAD" },
      { use: "field_number", pattern: { re: R`^Case No\.$` }, system: "ecourt_roa", basis: "NOT_YET_REREAD" },
      { use: "field_number", pattern: { re: R`^Case No$` }, system: "ecourt_roa", basis: "NOT_YET_REREAD" },
      { use: "field_caption", pattern: { re: R`^Case Title$` }, system: "ecourt_roa", basis: "NOT_YET_REREAD" },
      { use: "field_caption", pattern: { re: R`^Case Name$` }, system: "ecourt_roa", basis: "NOT_YET_REREAD" },
      { use: "field_caption", pattern: { re: R`^Title$` }, system: "ecourt_roa", basis: "NOT_YET_REREAD" },
      { use: "field_forum", pattern: { re: R`^Courthouse$` }, system: "ecourt_roa", basis: "NOT_YET_REREAD" },
      { use: "field_forum", pattern: { re: R`^Court$` }, system: "ecourt_roa", basis: "NOT_YET_REREAD" },
      { use: "field_forum", pattern: { re: R`^Location$` }, system: "ecourt_roa", basis: "NOT_YET_REREAD" },
      { use: "field_kind", pattern: { re: R`^Case Type$` }, system: "ecourt_roa", basis: "NOT_YET_REREAD" },
      { use: "field_kind", pattern: { re: R`^Case Category$` }, system: "ecourt_roa", basis: "NOT_YET_REREAD" },
      { use: "field_status", pattern: { re: R`^Case Status$` }, system: "ecourt_roa", basis: "NOT_YET_REREAD" },
      { use: "field_status", pattern: { re: R`^Status$` }, system: "ecourt_roa", basis: "NOT_YET_REREAD" },
      { use: "field_filed", pattern: { re: R`^Filing Date$` }, system: "ecourt_roa", basis: "NOT_YET_REREAD" },
      { use: "field_filed", pattern: { re: R`^Date Filed$` }, system: "ecourt_roa", basis: "NOT_YET_REREAD" },
      { use: "page", pattern: { re: R`Page`, flags: "i" }, system: "ecourt_roa", basis: "NOT_YET_REREAD" },
      { use: "page_of", pattern: { re: R`of`, flags: "i" }, system: "ecourt_roa", basis: "NOT_YET_REREAD" },
      { use: "field_filed_by", pattern: { re: R`^Filed By$` }, system: "cpuc_proceeding", basis: "NOT_YET_REREAD" },
      { use: "field_staff", pattern: { re: R`^Staff$` }, system: "cpuc_proceeding", basis: "NOT_YET_REREAD" },
      { use: "field_caption", pattern: { re: R`^Description$` }, system: "cpuc_proceeding", basis: "NOT_YET_REREAD" },
      { use: "field_kind", pattern: { re: R`^Category$` }, system: "cpuc_proceeding", basis: "NOT_YET_REREAD" },
      { use: "field_status", pattern: { re: R`^Current Status$` }, system: "cpuc_proceeding", basis: "NOT_YET_REREAD" },
      { use: "field_filed", pattern: { re: R`^Filing Date$` }, system: "cpuc_proceeding", basis: "NOT_YET_REREAD" },
      { use: "assigned", pattern: { re: R`Assigned` }, system: "cpuc_proceeding", basis: "NOT_YET_REREAD" },
      { use: "page_of", pattern: { re: R`of`, flags: "i" }, system: "cpuc_proceeding", basis: "NOT_YET_REREAD" },
      {
        use: "field_assigned",
        pattern: { re: R`^Assigned To$` },
        system: "courtlistener_docket",
        basis: "NOT_YET_REREAD",
      },
      {
        use: "field_referred",
        pattern: { re: R`^Referred To$` },
        system: "courtlistener_docket",
        basis: "NOT_YET_REREAD",
      },
      {
        use: "field_kind",
        pattern: { re: R`^Nature of Suit$` },
        system: "courtlistener_docket",
        basis: "NOT_YET_REREAD",
      },
      {
        use: "field_status",
        pattern: { re: R`^Date Terminated$` },
        system: "courtlistener_docket",
        basis: "NOT_YET_REREAD",
      },
      { use: "field_filed", pattern: { re: R`^Date Filed$` }, system: "courtlistener_docket", basis: "NOT_YET_REREAD" },
      { use: "page", pattern: { re: R`Page`, flags: "i" }, system: "courtlistener_docket", basis: "NOT_YET_REREAD" },
      { use: "page_of", pattern: { re: R`of`, flags: "i" }, system: "courtlistener_docket", basis: "NOT_YET_REREAD" },
      // What an entry is, in the words of the two registers read. "PROPOSED DECISION" and "NOTICE" are neither: the one
      // orders nothing, and the other may be a party's or the forum's. The county court's register, which shows its
      // entries only to a member signed in, has not been read.
      {
        use: "entry_filing",
        pattern: { re: R`^(?:EXPARTE|COMMENTS|REPORT|REQUEST|MOTION|AMENDMENT|RESPONSE|PETITION FOR MODIFICATION)$` },
        system: "cpuc_proceeding",
        basis: CPUC_REGISTER_READ,
      },
      {
        use: "entry_order",
        pattern: { re: R`^(?:DECISION|RULING)$` },
        system: "cpuc_proceeding",
        basis: CPUC_REGISTER_READ,
      },
      {
        use: "entry_filing",
        pattern: { re: R`^(?:(?:Joint|Unopposed|Consent|Cross|ORAL)\s+)*MOTION\b` },
        system: "courtlistener_docket",
        basis: DOCKET_READ,
      },
      {
        use: "entry_filing",
        pattern: { re: R`^(?:REPLY|RESPONSE|OBJECTION)\b` },
        system: "courtlistener_docket",
        basis: DOCKET_READ,
      },
      {
        use: "entry_order",
        pattern: { re: R`^(?:MINUTE\s+)?ORDER\b` },
        system: "courtlistener_docket",
        basis: DOCKET_READ,
      },
      {
        use: "entry_order",
        pattern: { re: R`^(?:MEMORANDUM\s+)?OPINION\b` },
        system: "courtlistener_docket",
        basis: DOCKET_READ,
      },
      {
        use: "entry_order",
        pattern: { re: R`^FINAL\s+JUDGMENT\b` },
        system: "courtlistener_docket",
        basis: DOCKET_READ,
      },
      {
        use: "entry_hearing",
        pattern: { re: R`^Minute\s+Entry\b` },
        system: "courtlistener_docket",
        basis: DOCKET_READ,
      },
    ],
  },

  practice: {
    // Oakland Mun. Code § 2.20.160(A), which binds the City's own bodies and no other.
    minutes_due_days: { value: 10, bodies: ["city"], count: "business", closures: "city", basis: "NOT_YET_REREAD" },
  },
  locale: { value: "en-US", basis: "UNMEASURED" },
  language: { value: "en", basis: "NOT_YET_REREAD" },

  time_zone: { value: "America/Los_Angeles", status: "researched", basis: "NOT_YET_REREAD" },
  search_terms: [
    { term: "oakland", basis: "UNMEASURED" },
    { term: "police", basis: "UNMEASURED" },
  ],
  records_laws: [
    {
      level: "state",
      name: "California Public Records Act",
      citation: "Cal. Gov. Code § 7920.000 et seq.",
      binds: {
        levels: LOCAL_AND_STATE,
        text: "every state and local agency; not the Legislature or the courts of the state, nor any federal agency",
        citation: "Cal. Gov. Code §§ 7920.510, 7920.525(a), 7920.540",
        status: "researched",
        basis: RECORDS_BOUND_READ,
      },
      stages: [
        { stage: "request", label: "request for a copy of records", citation: "Cal. Gov. Code § 7922.530(a)" },
        {
          stage: "extension_notice",
          label: "written notice extending the time limit in unusual circumstances",
          citation: "Cal. Gov. Code § 7922.535(b)",
        },
        { stage: "production", label: "records made promptly available", citation: "Cal. Gov. Code § 7922.530(a)" },
        {
          stage: "denial",
          label: "written determination that the request is denied",
          citation: "Cal. Gov. Code § 7922.540(a)",
        },
        {
          stage: "court_filing",
          label: "verified petition to the superior court",
          citation: "Cal. Gov. Code §§ 7923.000, 7923.100",
        },
      ],
      requesters: {
        text: "any person, including a corporation, partnership, firm or association; no purpose need be given",
        citation: "Cal. Gov. Code §§ 7920.520, 7921.300, 7922.530(a)",
        status: "researched",
        basis: "NOT_YET_REREAD",
      },
      response: "records_response",
      basis: RECORDS_ACT_READ,
    },

    {
      level: "city",
      name: "Oakland Sunshine Ordinance",
      citation: "Oakland Mun. Code ch. 2.20",
      binds: {
        levels: ["city"],
        text: "the City's departments and agencies and its local bodies, the Board of Port Commissioners among them; no County, state or federal body",
        citation:
          "Oakland Mun. Code §§ 2.20.030(D), (E), 2.20.230(A), read in the copy that the City published in 2020; whether they have changed since is not known",
        status: "researched",
        basis: SUNSHINE_READ,
      },
      stages: [
        { stage: "request", label: "Immediate Disclosure Request", citation: "Oakland Mun. Code § 2.20.230(A), (B)" },
        {
          stage: "extension_notice",
          label: "advice that additional time is needed",
          citation: "Oakland Mun. Code § 2.20.230(A), (B)",
        },
        {
          stage: "production",
          label: "disclosable records provided for inspection or copying",
          citation: "Oakland Mun. Code § 2.20.230(B)",
        },
        { stage: "denial", label: "withholding justified in writing", citation: "Oakland Mun. Code § 2.20.250" },
        {
          stage: "court_filing",
          label: "proceedings for injunctive relief, declaratory relief, or writ of mandate",
          citation: "Oakland Mun. Code § 2.20.270(B)(1)",
        },
      ],
      requesters: {
        text: "any person; no reason or use need be stated",
        citation: "Oakland Mun. Code §§ 2.20.230(D), 2.20.270(B)(1)",
        status: "researched",
        basis: "NOT_YET_REREAD",
      },
      response: "immediate_disclosure",
      basis: SUNSHINE_ACT_READ,
    },

    {
      level: "federal",
      name: "Freedom of Information Act",
      citation: "5 U.S.C. § 552",
      binds: {
        levels: ["federal"],
        text: "agencies of the federal executive branch and independent regulatory agencies; not Congress or the federal courts, nor any state or local body",
        citation: "5 U.S.C. §§ 551(1), 552(f)(1)",
        status: "researched",
        basis: `${FOIA_READ}; 2026-12-26 https://uscode.house.gov/us/usc/t5/s551`,
      },
      stages: [
        { stage: "request", label: "request for records", citation: "5 U.S.C. § 552(a)(3)(A)" },
        {
          stage: "fee_waiver_request",
          label: "request for a waiver or reduction of fees",
          citation: "5 U.S.C. § 552(a)(4)(A)(iii)",
        },
        {
          stage: "extension_notice",
          label: "written notice of unusual circumstances",
          citation: "5 U.S.C. § 552(a)(6)(B)(i)",
        },
        { stage: "production", label: "records made promptly available", citation: "5 U.S.C. § 552(a)(3)(A)" },
        { stage: "denial", label: "determination denying the request", citation: "5 U.S.C. § 552(a)(6)(A)(i)" },
        { stage: "appeal", label: "appeal of an adverse determination", citation: "5 U.S.C. § 552(a)(6)(A)(i)" },
        { stage: "appeal_decision", label: "determination on the appeal", citation: "5 U.S.C. § 552(a)(6)(A)(ii)" },
        { stage: "court_filing", label: "complaint in the district court", citation: "5 U.S.C. § 552(a)(4)(B)" },
      ],
      requesters: {
        text: "any person; an element of the intelligence community does not make records available to a foreign government entity or its representative",
        citation: "5 U.S.C. § 552(a)(3)(A), (E)",
        status: "researched",
        basis: FOIA_READ,
      },
      response: "foia_response",
      basis: FOIA_READ,
    },
  ],

  standard_sources: [
    {
      source: "Oakland Municipal Code",
      kind: "ordinance",
      issuer: "Oakland City Council",
      cite: { re: R`\b(?:O\.?M\.?C\.?|Oakland\s+Municipal\s+Code)\s+(?:Section|Chapter)\s+[\d.]+[\w.]*`, flags: "i" },
      level: "city",
      code: "omc",
      basis: "NOT_YET_REREAD",
    },
    {
      source: "Ordinances and resolutions of the Oakland City Council",
      kind: "ordinance",
      issuer: "Oakland City Council",
      level: "city",
      cite: { re: R`\b(?:Ordinance|Resolution)\s+No\.?\s*\d{3,6}(?:\s*C\.?\s?M\.?\s?S\.?)?`, flags: "i" },
      basis: "NOT_YET_REREAD",
    },
    {
      source: "California Government Code",
      kind: "statute",
      issuer: "California Legislature",
      level: "state",
      cite: {
        re: R`\b(?:Cal(?:ifornia|\.)?\s+)?Gov(?:ernment|\.|t\.?)?\s+Code\s+(?:§+\s*|Section\s+)?\d+(?:\.\d+)?`,
        flags: "i",
      },
      basis: "NOT_YET_REREAD",
    },
    {
      source: "California Code of Civil Procedure",
      kind: "statute",
      issuer: "California Legislature",
      level: "state",
      cite: {
        re: R`\b(?:Cal(?:ifornia|\.)?\s+)?(?:Code\s+(?:of\s+)?Civ(?:il|\.)?\s+Proc(?:edure|\.)?|C\.?C\.?P\.?)\s+(?:§+\s*|Section\s+)?\d+[a-z]?`,
        flags: "i",
      },
      basis: "NOT_YET_REREAD",
    },
    {
      source: "Freedom of Information Act",
      kind: "statute",
      issuer: "United States Congress",
      level: "federal",
      cite: { re: R`\b5\s+U\.?\s?S\.?\s?C\.?\s+§+\s*552\b`, flags: "i" },
      basis: "NOT_YET_REREAD",
    },

    {
      source: "City of Oakland Administrative Instructions",
      kind: "policy",
      issuer: "City Administrator",
      level: "city",
      key: "city-administrator",
      series: { key: "ai", label: "Administrative Instruction" },
      cite: { re: R`\b(?:(?:City\s+)?Administrative\s+Instruction|A\.I\.|AI)\s+(?:No\.\s*)?(?<number>\d{1,4})\b` },
      basis: "NOT_YET_REREAD",
    },

    {
      source: "Oakland Police Department Departmental General Orders",
      kind: "policy",
      issuer: "Office of Chief of Police, Oakland Police Department",
      level: "city",
      key: "opd",
      series: { key: "dgo", label: "Departmental General Order" },
      cite: {
        re: R`\b(?:DGOs?|Departmental\s+General\s+Orders?(?:\s+\(DGO\))?)\s+(?<number>([A-Z])-(\d{1,2})(\.\d{1,2})?)(?::\s+(?<portion>[IVX]+(?:\s[A-Z])?)\b)?`,
      },
      normal: [{ group: 2 }, "-", { group: 3, unpad: true }, { group: 4, default: "" }],
      basis: "NOT_YET_REREAD",
    },
    {
      source: "Oakland Police Department Special Orders",
      kind: "policy",
      issuer: "Office of Chief of Police, Oakland Police Department",
      level: "city",
      key: "opd",
      series: { key: "so", label: "Special Order" },
      cite: { re: R`\b(?:Special\s+Orders?|SPECIAL\s+ORDER|SO)\s+(?:NO\.\s*)?(?<number>\d{4})\b` },
      basis: "NOT_YET_REREAD",
    },

    {
      source: "Oakland Police Department Training Bulletins",
      kind: "policy",
      issuer: "Office of Chief of Police, Oakland Police Department",
      level: "city",
      key: "opd",
      series: { key: "tb", label: "Training Bulletin" },
      cite: { re: R`\b(?:Training\s+Bulletins?|TB)\s+(?<number>([IVX]+)[ -]([A-Z])(\.\d{1,2})?)\b` },
      normal: [{ group: 2 }, "-", { group: 3 }, { group: 4, default: "" }],
      basis: "NOT_YET_REREAD",
    },
    {
      source: "Oakland Unified School District Board Policies",
      kind: "policy",
      issuer: "Oakland Unified School District Governing Board",
      sector: "government",
      key: "ousd",
      series: { key: "bp", label: "Board Policy" },
      cite: { re: R`\bBP(?:\/AR)?\s+(?<number>\d{4}(?:\.\d{1,2})?)\b` },
      basis: "NOT_YET_REREAD",
    },
    {
      source: "Oakland Unified School District Administrative Regulations",
      kind: "policy",
      issuer: "Oakland Unified School District",
      sector: "government",
      key: "ousd",
      series: { key: "ar", label: "Administrative Regulation" },
      cite: { re: R`\b(?:BP\/)?AR\s+(?<number>\d{4}(?:\.\d{1,2})?)\b` },
      basis: "NOT_YET_REREAD",
    },

    {
      source: "CALEA Standards for Law Enforcement Agencies",
      kind: "standard",
      issuer: "Commission on Accreditation for Law Enforcement Agencies (CALEA)",
      sector: "association",
      key: "calea",
      series: { key: "standards", label: "CALEA Standard" },
      cite: { re: R`\bCALEA[\s:]+Standards?:?\s+(?<number>\d{1,3}\.\d{1,2}\.\d{1,2})\b` },
      basis: "NOT_YET_REREAD",
    },

    // The city's purchase orders, a term contract's among them, as its own Contract Authority Reports print them:
    // "CPO 2018004930", "PO 2019006168", "SPO# 2020002152", the number a four-digit year and a six-digit sequence.
    // Its requisitions ("REQ# 202002482") and other bodies' contract numbers ("Contract Number AR627") are not these.
    {
      source: "City of Oakland purchase orders",
      kind: "contract",
      issuer: "City of Oakland",
      level: "city",
      key: "city-of-oakland",
      series: { key: "po", label: "Purchase order" },
      cite: { re: R`\b[CS]?PO(?:\s*#)?\s+(?<number>(?:19|20)\d{8})\b` },
      basis:
        "2026-12-21 https://cao-94612.s3.amazonaws.com/documents/FY-2020-21-CAO-Contract-Authority-Report.pdf; 2026-12-21 https://cao-94612.s3.amazonaws.com/documents/FY-19-20-CAO-Contract-Authority-Report-with-Attachment.pdf",
    },
    // Alameda County's contracts with the city, as the city's Single Audit Reports print them in the "Contract Number"
    // column of their Supplemental Schedule of Expenditures of Alameda County Awards: "SOCSA-900163", "SOCSA-7418",
    // "SOCSA-6217". The reports do not say what SOCSA stands for. The same schedules' bare numbers ("900163", "24632"),
    // "C-" numbers ("C-2879", also printed as an exhibit) and exhibit numbers ("SE08-140") carry no label of their own.
    {
      source: "Alameda County SOCSA contracts",
      kind: "contract",
      issuer: "Alameda County",
      level: "county",
      key: "alameda-county",
      series: { key: "socsa", label: "SOCSA contract" },
      cite: { re: R`\bSOCSA-(?<number>\d{4,6})\b` },
      basis:
        "2026-12-21 https://www.oaklandca.gov/files/assets/city/v/1/finance/documents/sar/sar-2008.pdf; 2026-12-21 https://www.oaklandca.gov/files/assets/city/v/1/finance/documents/sar/sar-2009.pdf; 2026-12-21 https://www.oaklandca.gov/files/assets/city/v/1/finance/documents/sar/sar-2014.pdf",
    },
    // The County Public Health Department's contracts in the same schedules: "CONTRACT PHSVC-2270", "PHSVC-2917",
    // "CONTRACT PHSVC-5940", every number seen four digits. The reports do not expand PHSVC either.
    {
      source: "Alameda County PHSVC contracts",
      kind: "contract",
      issuer: "Alameda County",
      level: "county",
      key: "alameda-county",
      series: { key: "phsvc", label: "PHSVC contract" },
      cite: { re: R`\bPHSVC-(?<number>\d{4})\b` },
      basis:
        "2026-12-21 https://www.oaklandca.gov/files/assets/city/v/1/finance/documents/sar/sar-2005.pdf; 2026-12-21 https://www.oaklandca.gov/files/assets/city/v/1/finance/documents/sar/sar-2008.pdf; 2026-12-21 https://www.oaklandca.gov/files/assets/city/v/1/finance/documents/sar/sar-2010.pdf",
    },
    // The County's own procurement contracts, as its Board letters and contracts print them: "City of Fremont,
    // Procurement Contract No. 30860", "(Procurement Contract No. 30891)", the contract form's "Procurement Contract #:
    // 25080". Every number seen five digits. A master contract ("Master Contract No. 901416") is another number, and a
    // purchase order ("PO #: 19922") a third; each was seen once only, so neither is here.
    {
      source: "Alameda County procurement contracts",
      kind: "contract",
      issuer: "Alameda County",
      level: "county",
      key: "alameda-county",
      series: { key: "procurement", label: "Procurement contract" },
      cite: { re: R`\bProcurement\s+Contract\s+(?:No\.|#:)\s*(?<number>\d{5})\b` },
      basis:
        "2026-12-21 https://agendadocsearch.acgov.org/api/documents/b9784c3c-80ad-cf3d-8d52-a2390fe00000; 2026-12-21 https://agendadocsearch.acgov.org/api/documents/00254f40-d98f-cee3-8c3c-a237dc800001; 2026-12-21 https://agendadocsearch.acgov.org/api/documents/90886359-2c3e-cfc5-9237-a23d4f300000; 2026-12-21 https://agendadocsearch.acgov.org/api/documents/a579f858-30c1-c981-857d-a20f68100000",
    },
  ],

  counterparties: [
    {
      role: "Controller",
      body: "Finance Department",
      level: "city",
      elected: false,
      ids: { body: { scheme: "legistar_body_id", id: "171" } },
      within: CITY,
      basis: "NOT_YET_REREAD",
    },
    {
      role: "City Council",
      body: "Oakland City Council",
      level: "city",
      elected: true,
      ids: { body: { scheme: "legistar_body_id", id: "1" } },
      within: CITY,
      organisation: "city_council",
      basis: "NOT_YET_REREAD",
    },
    {
      role: "Civil Grand Jury",
      body: "Alameda County Civil Grand Jury",
      level: "county",
      elected: false,
      oversight: true,
      basis: "NOT_YET_REREAD",
    },

    {
      role: "City Auditor",
      body: "Office Of The City Auditor",
      level: "city",
      elected: true,
      oversight: true,
      hours: {
        weekly: ["mon", "tue", "wed", "thu", "fri"].map((day) => ({ day, open: "08:30", close: "17:00" })),
        status: "researched",
        basis: "NOT_YET_REREAD",
      },
      ids: { body: { scheme: "legistar_body_id", id: "16" } },
      within: CITY,
      basis: "NOT_YET_REREAD",
    },
    {
      role: "State Controller",
      body: "California State Controller's Office",
      level: "state",
      elected: true,
      basis: "NOT_YET_REREAD",
    },
  ],
  action_kinds: [
    {
      kind: "records_request",
      label: "public records request",
      tier: 1,
      laws: ["California Public Records Act", "Oakland Sunshine Ordinance"],
      venue: {
        name: "the City's public records request portal (NextRequest)",
        how: "portal",
        bodies: ["city"],
        basis: "2026-12-23 https://www.oaklandca.gov/Government/Public-Records",
        receipt: {
          rule: "next_business_day",
          closures: "city",
          set_by: "body",
          citation:
            "Oakland City Attorney, Public Records Act staff guide § 5 (2025-04-29). The guide could not be read again for whose closed days it means, so the City's own are taken.",
          status: "researched",
          basis:
            "2026-12-23 https://www.oaklandca.gov/files/assets/city/v/1/city-attorney/documents/staff-guide-to-processing-public-records-requests_final.pdf",
        },
      },
      templates: starter.recordsRequestTemplates,
      evidence: starter.recordsRequestEvidence,
      basis: "entry 372vkk",
    },
    // A federal agency's records are asked for under another law, at another place and by other days than a state or
    // local body's, so asking one is a kind of its own.
    // canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
    {
      kind: "federal_records_request",
      label: "records request to a federal agency",
      tier: 1,
      shape: "records_request",
      laws: ["Freedom of Information Act"],
      venue: {
        undetermined:
          "Each federal agency's own published rules say where and how a request to it is made, and this profile holds none of them.",
        citation: "5 U.S.C. § 552(a)(3)(A)",
        bodies: ["federal"],
        basis: FOIA_READ,
      },
      templates: starter.federalRecordsRequestTemplates,
      evidence: starter.federalRecordsRequestEvidence,
      basis: "entry 372vkk",
    },
    {
      kind: "grand_jury",
      label: "complaint to the civil grand jury",
      tier: 1,
      templates: starter.grandJuryTemplates,
      evidence: starter.grandJuryEvidence,
      basis: "entry 372vkk",
    },
    {
      kind: "controller_referral",
      label: "referral to the State Controller",
      tier: 1,
      templates: starter.controllerReferralTemplates,
      evidence: starter.controllerEvidence,
      basis: "entry 372vkk",
    },

    {
      kind: "public_comment",
      label: "public comment to a body",
      tier: 1,
      templates: starter.publicCommentTemplates,
      basis: "entry gjhe2c",
    },
    {
      kind: "media",
      label: "media outreach",
      tier: 1,
      procedure: "none",
      templates: starter.mediaTemplates,
      basis: "entry 372vkk",
    },
    { kind: "litigation_support", label: "support for litigation", basis: "UNMEASURED" },
    {
      kind: "request_for_comment",
      label: "request for comment on specific claims",
      procedure: "none",
      templates: starter.requestForCommentTemplates,
      basis: "entry d8jx0s",
    },
    {
      kind: "other",
      label: "other action",
      procedure: "none",
      templates: starter.infractionTemplates,
      basis: "UNMEASURED",
    },
    {
      kind: "thanks",
      label: "letter of thanks",
      tier: 1,
      shape: "recognition",
      procedure: "none",
      templates: starter.thanksTemplates,
      basis: "entry 372vkk",
    },

    {
      kind: "records_petition",
      label: "court petition to enforce a public records request",
      tier: 2,
      laws: ["California Public Records Act"],

      // The petition goes to the court of the county where the records are (Gov. Code § 7923.100), which for a state
      // agency's may be another county's.
      venue: {
        name: "Alameda County Superior Court",
        how: "court",
        bodies: LOCAL,
        basis: "NOT_YET_REREAD",
        hours: {
          weekly: [
            ...["mon", "tue", "wed", "thu"].map((day) => ({ day, open: "08:30", close: "15:00" })),
            { day: "fri", open: "08:30", close: "14:00" },
          ],
          status: "researched",
          basis: "NOT_YET_REREAD",
        },
      },
      advisory:
        "File with caution: a procedural error can have the petition dismissed, usually without " +
        "prejudice, so refiling is possible but costs time and money. Legal review before filing is recommended.",
      templates: starter.recordsPetitionTemplates,
      evidence: starter.superiorCourtEvidence,
      basis: "entry 372vkk",
    },

    {
      kind: "brown_act_demand",
      label: "demand to cure or correct an action taken in violation of the Brown Act",
      tier: 2,
      laws: ["California Government Code"],
      advisory:
        "File with caution: the demand must be made in writing within the period the law sets, and an action to " +
        "void must follow within 15 days of the body's answer, or be barred (Gov. Code § 54960.1(c)). Legal review before " +
        "filing is recommended.",
      templates: starter.brownActDemandTemplates,
      basis: "entry dt313m",
    },
    {
      kind: "party_participation",
      label: "taking part as a formal party before a venue",
      tier: 2,
      advisory:
        "File with caution: a party's filings are bound by the venue's own rules of practice and deadlines, and a " +
        "procedural error can cost the party its standing. Legal review before filing is recommended.",
      templates: starter.partyParticipationTemplates,
      basis: "entry gyxb5n",
    },
    {
      kind: "assessment_challenge",
      label: "challenge to a tax, assessment or fee under Proposition 218",
      tier: 3,
      templates: starter.assessmentChallengeTemplates,
      evidence: starter.superiorCourtEvidence,
      basis: "entry 372vkk",
    },
    {
      kind: "taxpayer_action",
      label: "taxpayer action (Code of Civil Procedure § 526a)",
      tier: 3,
      templates: starter.taxpayerActionTemplates,
      evidence: starter.superiorCourtEvidence,
      basis: "entry 372vkk",
    },
    {
      kind: "consent_decree_motion",
      label: "motion under a federal consent decree",
      tier: 3,
      templates: starter.consentDecreeMotionTemplates,
      evidence: starter.federalCourtEvidence,
      basis: "entry 372vkk",
    },
    {
      kind: "constitutional_claim",
      label: "claim involving constitutional interpretation or statutory construction",
      tier: 3,
      templates: starter.constitutionalClaimTemplates,
      evidence: starter.eitherCourtEvidence,
      basis: "entry 372vkk",
    },
  ],

  deadlines: [
    {
      rule: "records_response",
      applies_to: "records_request",
      bodies: LOCAL_AND_STATE,
      units: "days",
      amount: 10,
      count: "calendar",
      direction: "forward",
      starts: "received",
      roll: true,
      closures: "judicial",
      office_closures: OFFICE_CLOSED,
      computation: "ccp_12",
      extension: {
        days: 14,
        count: "calendar",
        when: "unusual circumstances (Gov. Code § 7922.535(c)(1)–(6)), by written notice to the requester",
        citation: "Cal. Gov. Code § 7922.535(b)",
      },
      // The section read doesn't say which days are business days: the days the courts keep, or the body's own.
      amended: {
        from: "2027-01-01",
        count: "business",
        business_days: "unstated",
        extension: {
          days: 14,
          count: "business",
          when: "unusual circumstances (Gov. Code § 7922.535(c)(1)–(6)), by written notice to the requester",
          citation: "Cal. Gov. Code § 7922.535(b), as amended by Stats. 2026, ch. 899",
        },
        citation: "Cal. Gov. Code § 7922.535(a), as amended by Stats. 2026, ch. 899",
        status: "researched",
        basis: RECORDS_LAW_READ,
      },
      observed: { closures: "city", bodies: ["city"], status: "researched", basis: "NOT_YET_REREAD" },
      owed_by: "body",
      citation: "Cal. Gov. Code § 7922.535(a)",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      rule: "immediate_disclosure",
      applies_to: "records_request",
      bodies: ["city"],
      units: "days",
      amount: 3,
      count: "business",
      direction: "forward",
      starts: "received",
      closures: "city",
      owed_by: "body",
      citation: "Oakland Mun. Code § 2.20.230",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },

    {
      rule: "agenda_posting_regular",
      applies_to: "public_comment",
      bodies: LOCAL,
      units: "hours",
      amount: 72,
      direction: "backward",
      starts: "act",
      owed_by: "body",
      citation: "Cal. Gov. Code § 54954.2(a)(1)",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      rule: "special_meeting_notice",
      applies_to: "public_comment",
      bodies: LOCAL,
      units: "hours",
      amount: 24,
      direction: "backward",
      starts: "act",
      owed_by: "body",
      citation: "Cal. Gov. Code § 54956(a)",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },

    {
      rule: "omc_special_meeting_notice",
      applies_to: "public_comment",
      bodies: ["city"],
      units: "business_hours",
      amount: 48,
      direction: "backward",
      starts: "act",
      closures: "city",
      owed_by: "body",
      citation: "Oakland Mun. Code § 2.20.070",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },

    {
      rule: "omc_special_meeting_monday",
      applies_to: "public_comment",
      bodies: ["city"],
      units: "days",
      amount: 3,
      count: "calendar",
      direction: "backward",
      starts: "act",
      applies_on: ["mon"],
      due_at: "12:00",
      owed_by: "body",
      citation: "Oakland Mun. Code § 2.20.070(C)",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      rule: "claim_presentation_injury",
      applies_to: "claim",
      bodies: LOCAL_AND_STATE,
      units: "months",
      amount: 6,
      direction: "forward",
      starts: "act",
      roll: true,
      closures: "judicial",
      office_closures: OFFICE_CLOSED,
      owed_by: "group",
      citation: "Cal. Gov. Code § 911.2(a) (death, personal injury, personal property, growing crops)",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      rule: "claim_presentation_other",
      applies_to: "claim",
      bodies: LOCAL_AND_STATE,
      units: "years",
      amount: 1,
      direction: "forward",
      starts: "act",
      roll: true,
      closures: "judicial",
      office_closures: OFFICE_CLOSED,
      owed_by: "group",
      citation: "Cal. Gov. Code § 911.2(a) (any other claim)",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      rule: "claim_suit_after_rejection",
      applies_to: "claim",
      bodies: LOCAL_AND_STATE,
      units: "months",
      amount: 6,
      direction: "forward",
      starts: "served",
      roll: true,
      closures: "judicial",
      owed_by: "group",
      citation: "Cal. Gov. Code § 945.6(a)(1)",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },

    {
      rule: "foia_response",
      label: "answer to a first request",
      applies_to: "federal_records_request",
      bodies: ["federal"],
      units: "days",
      amount: 20,
      count: "business",
      direction: "forward",
      starts: "received",
      closures: "federal",
      observed: { closures: "federal_observed", status: "researched", basis: FEDERAL_DAYS_READ },
      extension: {
        days: 10,
        count: "business",
        when: "unusual circumstances, by written notice to the requester",
        citation: "5 U.S.C. § 552(a)(6)(B)(i)",
      },
      tolling: [
        {
          when: "the agency awaits information it reasonably requested from the requester",
          citation: "5 U.S.C. § 552(a)(6)(A)(ii)(I)",
        },
        {
          when: "the agency awaits clarification of the requester's fee assessment",
          citation: "5 U.S.C. § 552(a)(6)(A)(ii)(II)",
        },
      ],
      start_delay: {
        days: 10,
        count: "calendar",
        when: "a part of the agency that its rules name to take requests received the request before the part that is to answer it did",
        citation: "5 U.S.C. § 552(a)(6)(A)",
      },
      owed_by: "body",
      consequence: {
        text: "shall be deemed to have exhausted his administrative remedies with respect to such request if the agency fails to comply with the applicable time limit provisions of this paragraph",
        citation: "5 U.S.C. § 552(a)(6)(C)(i)",
      },
      citation: "5 U.S.C. § 552(a)(6)(A)(i)",
      status: "researched",
      basis: FOIA_READ,
    },

    {
      rule: "claim_board_action",
      applies_to: "claim",
      bodies: LOCAL_AND_STATE,
      units: "days",
      amount: 45,
      count: "calendar",
      direction: "forward",
      starts: "filed",
      roll: true,
      closures: "judicial",
      office_closures: OFFICE_CLOSED,
      computation: "ccp_12",
      owed_by: "body",
      consequence: {
        text: "the claim shall be deemed to have been rejected by the board on the last day of the period within which the board was required to act upon the claim",
        citation: "Cal. Gov. Code § 912.4(c)",
      },
      citation: "Cal. Gov. Code § 912.4(a)",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      rule: "foia_appeal_response",
      label: "decision on an appeal",
      applies_to: "federal_records_request",
      bodies: ["federal"],
      units: "days",
      amount: 20,
      count: "business",
      direction: "forward",
      starts: "received",
      closures: "federal",
      observed: { closures: "federal_observed", status: "researched", basis: FEDERAL_DAYS_READ },
      extension: {
        days: 10,
        count: "business",
        when: "unusual circumstances, by written notice to the requester",
        citation: "5 U.S.C. § 552(a)(6)(B)(i)",
      },
      owed_by: "body",
      consequence: {
        text: "shall be deemed to have exhausted his administrative remedies with respect to such request if the agency fails to comply with the applicable time limit provisions of this paragraph",
        citation: "5 U.S.C. § 552(a)(6)(C)(i)",
      },
      citation: "5 U.S.C. § 552(a)(6)(A)(ii)",
      status: "researched",
      basis: FOIA_READ,
    },

    {
      rule: "brown_act_demand",
      applies_to: "brown_act_demand",
      bodies: LOCAL,
      units: "days",
      amount: 90,
      count: "calendar",
      direction: "forward",
      starts: "act",
      roll: true,
      closures: "judicial",
      office_closures: OFFICE_CLOSED,
      computation: "ccp_12",
      owed_by: "group",
      citation: "Cal. Gov. Code § 54960.1(c)(1)",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      rule: "brown_act_demand_agenda",
      applies_to: "brown_act_demand",
      bodies: LOCAL,
      units: "days",
      amount: 30,
      count: "calendar",
      direction: "forward",
      starts: "act",
      roll: true,
      closures: "judicial",
      office_closures: OFFICE_CLOSED,
      computation: "ccp_12",
      owed_by: "group",
      citation: "Cal. Gov. Code § 54960.1(c)(1) (an action in open session in violation of § 54954.2)",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      rule: "brown_act_cure",
      applies_to: "brown_act_demand",
      bodies: LOCAL,
      units: "days",
      amount: 30,
      count: "calendar",
      direction: "forward",
      starts: "received",
      roll: true,
      closures: "judicial",
      office_closures: OFFICE_CLOSED,
      computation: "ccp_12",
      owed_by: "body",
      consequence: {
        text: "the inaction shall be deemed a decision not to cure or correct the challenged action",
        citation: "Cal. Gov. Code § 54960.1(c)(3)",
      },
      citation: "Cal. Gov. Code § 54960.1(c)(2)",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },

    {
      rule: "grand_jury_body_comment",
      applies_to: "grand_jury",
      bodies: LOCAL,
      units: "days",
      amount: 90,
      count: "calendar",
      direction: "forward",
      starts: "third_party",
      starter: { role: "Civil Grand Jury", body: "Alameda County Civil Grand Jury" },
      roll: true,
      closures: "judicial",
      computation: "ccp_12",
      owed_by: "body",
      citation: "Cal. Penal Code § 933(c)",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      rule: "grand_jury_officer_comment",
      applies_to: "grand_jury",
      bodies: ["county"],
      units: "days",
      amount: 60,
      count: "calendar",
      direction: "forward",
      starts: "third_party",
      starter: { role: "Civil Grand Jury", body: "Alameda County Civil Grand Jury" },
      roll: true,
      closures: "judicial",
      computation: "ccp_12",
      owed_by: "body",
      citation: "Cal. Penal Code § 933(c) (an elected county officer or agency head)",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      rule: "grand_jury_further_analysis",
      applies_to: "grand_jury",
      bodies: LOCAL,
      units: "months",
      amount: 6,
      direction: "forward",
      starts: "third_party",
      starter: { role: "Civil Grand Jury", body: "Alameda County Civil Grand Jury" },
      roll: true,
      closures: "judicial",
      owed_by: "body",
      citation: "Cal. Penal Code § 933.05(b)(3)",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },

    {
      rule: "anti_slapp_motion",
      applies_to: "claim",
      units: "days",
      amount: 60,
      count: "calendar",
      direction: "forward",
      starts: "served",
      roll: true,
      closures: "judicial",
      computation: "ccp_12",
      owed_by: "group",
      defends: true,
      citation: "Cal. Code Civ. Proc. § 425.16(f)",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
  ],
  weekend: {
    days: ["sat", "sun"],
    citation: "Cal. Code Civ. Proc. § 12a(a); Cal. Gov. Code § 6700(a); 5 U.S.C. § 552(a)(6)(A)(i)",
    status: "researched",
    basis: "NOT_YET_REREAD",
  },
  computation: [
    {
      key: "ccp_12",
      rule: "exclude_first_include_last",
      citation: "Cal. Code Civ. Proc. § 12; Cal. Gov. Code § 6800",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
  ],

  // The state's year is of Gov. Code § 13290, a county's of § 29001(e), and the City's of its Charter, § 800, which is
  // Oakland's alone. A city or a district may have another than July's (§§ 970(a), (c), 43120), so one that isn't named
  // here has none.
  fiscal_year: [
    {
      body: "*",
      bodies: ["state", "county"],
      start: "07-01",
      named_by: "start",
      label: "FY{start}-{end2}",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    ...[
      "Finance Department",
      "Oakland City Council",
      "Office Of The City Auditor",
      "City of Oakland",
      "City Administrator",
      "Office of Chief of Police, Oakland Police Department",
    ].map((body) => ({
      body,
      start: "07-01",
      named_by: "start",
      label: "FY{start}-{end2}",
      status: "researched",
      basis: "NOT_YET_REREAD",
    })),
    {
      body: "Alameda County Civil Grand Jury",
      start: "07-01",
      named_by: "start",
      label: "FY{start}-{end2}",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    // 31 U.S.C. § 1102: it "begins on October 1 of each year and ends on September 30 of the following year".
    {
      level: "federal",
      start: "10-01",
      named_by: "end",
      label: "FY{end}",
      status: "researched",
      basis: "2026-12-26 https://uscode.house.gov/us/usc/t31/s1102",
    },
  ],

  identifier_schemes: [
    {
      scheme: "legistar_person_id",
      label: "Legistar PersonId",
      entity_kinds: ["person"],
      space: "person",
      form: "legistar-person",
      systems: ["oakland.legistar"],
      basis: "NOT_YET_REREAD",
    },
    {
      scheme: "legistar_body_id",
      label: "Legistar BodyId",
      entity_kinds: ["body"],
      space: "body",
      form: "legistar-body",
      systems: ["oakland.legistar"],
      basis: "NOT_YET_REREAD",
    },
    {
      scheme: "legistar_office_record_id",
      label: "Legistar OfficeRecordId",
      entity_kinds: ["office"],
      space: "office",
      form: "legistar-office-record",
      systems: ["oakland.legistar"],
      basis: "NOT_YET_REREAD",
    },
  ],

  classification_schemes: [
    {
      scheme: "oakland_fund",
      label: "fund",
      kind: "fund",
      forms: [{ re: R`^FD_\d{4}$` }, { re: R`^\d{4}$` }],
      codes: [{ code: "1010", label: "General Purpose Fund" }],
      basis: "NOT_YET_REREAD",
    },

    {
      scheme: "oakland_org",
      label: "organisation (org)",
      kind: "organisation",
      forms: [{ re: R`^OR_\d{5}$` }, { re: R`^\d{2,5}$` }],
      basis: "NOT_YET_REREAD",
    },
    {
      scheme: "oakland_department",
      label: "department",
      kind: "organisation",
      forms: [{ re: R`^DP(?:\d{3,4}|CC0)$` }],
      codes: [
        { code: "DP010", label: "Mayor" },
        { code: "DP1000", label: "Police" },
        { code: "DP350", label: "Transportation" },
        { code: "DP660", label: "Police Commission" },
        { code: "DP700", label: "Violence Prevention" },
        { code: "DPCC0", label: "Council" },
      ],
      basis: "NOT_YET_REREAD",
    },
    {
      scheme: "oakland_program",
      label: "program",
      kind: "program",
      forms: [{ re: R`^PG_[A-Z0-9]+$` }],
      basis: "NOT_YET_REREAD",
    },
    {
      scheme: "oakland_account",
      label: "account",
      kind: "account",
      forms: [{ re: R`^\d{5}$` }],
      basis: "NOT_YET_REREAD",
    },
    {
      scheme: "oakland_project",
      label: "project",
      kind: "project",
      forms: [{ re: R`^PJ_\d{7}$` }, { re: R`^100\d{4}$` }],
      basis: "NOT_YET_REREAD",
    },
  ],

  lawful_demands: [
    {
      kind: "safe_at_home",
      label:
        "written and sworn demand by a participant in the address confidentiality program that their home address or telephone number not be published",
      covers: ["home_address", "phone"],
      citation: "Cal. Gov. Code § 6208.1(b)",
      status: "researched",
      basis: RECORDS_LAW_READ,
    },
    {
      kind: "health_care_services",
      label:
        "written demand by or for a provider, employee, volunteer or patient of designated health care services that their personal information or image not be published",
      covers: ["home_address", "phone", "other"],
      citation: "Cal. Gov. Code § 6218(b)",
      status: "researched",
      basis: RECORDS_LAW_READ,
    },
  ],

  legal_facts: [
    {
      key: "recording_open_meeting",
      trigger: "recording",
      statement:
        "Anyone attending an open and public meeting of a local legislative body may record it, unless the body reasonably finds that the recording would persistently disrupt the meeting through noise, light or blocking the view.",
      citation: "Cal. Gov. Code § 54953.5(a)",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      key: "recording_consent",
      trigger: "recording",
      statement:
        "Recording a confidential communication without the consent of every party to it is a crime in California; a communication in a public gathering or an open public proceeding is not confidential.",
      citation: "Cal. Penal Code § 632(a), (c)",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      key: "lobbyist_registration",
      trigger: "paid_attendee",
      statement:
        "Anyone paid $1,000 or more in a calendar month to communicate with City officials to influence a City decision, or a salaried employee, officer or director of an organisation whose duties include doing so, is a local governmental lobbyist and must register with the Public Ethics Commission before lobbying.",
      citation: "Oakland Mun. Code §§ 3.20.030(D), 3.20.040(A)",
      threshold: { amount: 1000, unit: "USD in a calendar month" },
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      key: "serial_meeting",
      trigger: "serial_meeting",
      statement:
        "A majority of a legislative body's members may not, outside a noticed meeting, use a series of communications of any kind, directly or through intermediaries, to discuss, deliberate or act on business within the body's jurisdiction.",
      citation: "Cal. Gov. Code § 54952.2(b)(1)",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      key: "campaign_spending",
      trigger: "pending_measure_or_candidate",
      statement:
        "Spending $1,000 or more in a calendar year on communications that expressly advocate for or against a clearly identified candidate or measure, not made at a candidate's or committee's behest, makes the spender a committee under the Political Reform Act.",
      citation: "Cal. Gov. Code §§ 82013(b), 82031",
      threshold: { amount: 1000, unit: "USD in a calendar year" },
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      key: "anti_slapp",
      trigger: "threat_letter",
      statement:
        "A lawsuit arising from a statement made before, or about an issue under review by, a legislative, executive or judicial body, or in a public forum on an issue of public interest, may be met by a special motion to strike, filed within 60 days of service of the complaint.",
      citation: "Cal. Code Civ. Proc. § 425.16(b)(1), (e), (f)",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
  ],

  // Each route restates only what a law this profile cites says, with its citation, and says so where its source leaves
  // unsaid what a member would need to know. A kind whose routes no source here states has no guide, and the view says
  // that it is missing, but for the kinds that follow no procedure. The grand jury's guide and public comment's are
  // partial for that reason: no source here says how to complain to the grand jury, or how to speak at a meeting. A
  // route says in its words where it also stands with no answer received, since `after` can name only the outcomes of a
  // reply.
  // canon:vh1bas — Each profile carries a sourced procedure guide for each kind of action, listing replies and routes unranked
  procedure_guides: [
    {
      kind: "records_request",
      items: [
        {
          route: "Ask the public body for a copy of the records under the California Public Records Act",
          expect:
            "an answer within 10 days of receiving the request, or a written notice extending that time by up to 14 days in unusual circumstances; from 1 January 2027, within 10 business days, or a notice extending that time by up to 14 business days",
          citation: "Cal. Gov. Code § 7922.530(a); Cal. Gov. Code § 7922.535(a); Cal. Gov. Code § 7922.535(b)",
        },
        {
          route: "Ask the City in writing, as an Immediate Disclosure Request under the Oakland Sunshine Ordinance",
          expect:
            "the records within three business days, or advice within those days that more time is needed; the records in no event later than 14 days after the written determination",
          citation: "Oakland Mun. Code § 2.20.230(A), (B)",
        },
        {
          route: "Ask the public body to put in writing its denial of the whole or a part of a request",
          expect: "the denial in writing",
          citation: "Cal. Gov. Code § 7922.540(a)",
          after: ["denied", "partial"],
        },
        {
          route: "Ask the City to justify in writing what it withheld",
          expect: "a written justification",
          citation: "Oakland Mun. Code § 2.20.250",
          after: ["denied", "partial"],
        },
        {
          route:
            "Petition the superior court to enforce a request under the California Public Records Act, after a denial or where no answer came",
          citation: "Cal. Gov. Code §§ 7923.000, 7923.100",
        },
        {
          route:
            "Bring proceedings for injunctive relief, declaratory relief or a writ of mandate under the Oakland Sunshine Ordinance, after a denial or where no answer came",
          citation: "Oakland Mun. Code § 2.20.270(B)(1)",
        },
        {
          route: "Seek mediation under the Oakland Sunshine Ordinance",
          citation: "Oakland Mun. Code § 2.20.270(C)",
        },
      ],
      status: "researched",
      // The day the time to answer changes, after which the earlier one is told no more.
      confirm_by: "2027-01-01",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "federal_records_request",
      items: [
        {
          route:
            "Ask a federal agency for its own records under the Freedom of Information Act, where and how the agency's published rules say",
          expect:
            "a determination, with its reasons, within 20 working days of receiving the request, or a written notice of unusual circumstances extending that time by up to 10 working days; the time starts when the part of the agency that is to answer first receives the request, and no later than 10 days after any part that its rules name to take requests does",
          citation:
            "5 U.S.C. § 552(a)(3)(A); 5 U.S.C. § 552(a)(6)(A); 5 U.S.C. § 552(a)(6)(A)(i); 5 U.S.C. § 552(a)(6)(B)(i)",
        },
        {
          route: "Answer the agency's one request for information, or its questions about fees",
          expect: "the time to stand still while the agency waits for the answer, and to run on once it has it",
          citation: "5 U.S.C. § 552(a)(6)(A)(ii)(I); 5 U.S.C. § 552(a)(6)(A)(ii)(II)",
        },
        {
          route:
            "Appeal a federal agency's adverse determination to the head of the agency, within the time the determination states, which is at least 90 days from its date",
          expect:
            "a decision within 20 working days of receiving the appeal, or a written notice of unusual circumstances extending that time by up to 10 working days",
          citation: "5 U.S.C. § 552(a)(6)(A)(i); 5 U.S.C. § 552(a)(6)(A)(ii); 5 U.S.C. § 552(a)(6)(B)(i)",
          after: ["denied", "partial"],
        },
        {
          route:
            "Ask the agency's FOIA Public Liaison, or the Office of Government Information Services, for help in settling the dispute",
          citation: "5 U.S.C. § 552(a)(6)(A)(i)",
          after: ["denied", "partial"],
        },
        {
          route:
            "File a complaint in the United States district court, where a federal agency still withholds records after the appeal",
          citation: "5 U.S.C. § 552(a)(4)(B)",
          after: ["affirmed", "partial"],
        },
        {
          route:
            "File a complaint in the United States district court without a further appeal, where a federal agency has not answered the request or the appeal within the time the law sets: the administrative remedies are then deemed exhausted",
          citation: "5 U.S.C. § 552(a)(6)(C)(i); 5 U.S.C. § 552(a)(4)(B)",
        },
      ],
      status: "researched",
      basis: FOIA_READ,
    },
    {
      kind: "grand_jury",
      items: [
        {
          route: "Read what the governing body of a public agency answers to a grand jury's final report on it",
          expect: "a comment to the presiding judge no later than 90 days after the report is submitted",
          citation: "Cal. Penal Code § 933(c)",
        },
        {
          route: "Read what an elected county officer or agency head answers to the report",
          expect: "a comment within 60 days",
          citation: "Cal. Penal Code § 933(c)",
        },
        {
          route: "Compare the answer with each finding of the report",
          expect: "agreement with the finding, or disagreement with it wholly or in part",
          citation: "Cal. Penal Code § 933.05(a)(1); Cal. Penal Code § 933.05(a)(2)",
        },
        {
          route: "Compare the answer with each recommendation of the report",
          expect:
            "that it has been implemented, will be, requires further analysis for no more than six months from the report's publication, or will not be because it is not warranted or not reasonable",
          citation:
            "Cal. Penal Code § 933.05(b)(1); Cal. Penal Code § 933.05(b)(2); Cal. Penal Code § 933.05(b)(3); Cal. Penal Code § 933.05(b)(4)",
        },
      ],
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "public_comment",
      items: [
        {
          route: "Look for the matter on the posted agenda of a regular meeting",
          expect: "the agenda posted at least 72 hours before the meeting",
          citation: "Cal. Gov. Code § 54954.2(a)(1)",
        },
        {
          route: "Look for the notice of a special meeting",
          expect: "the notice at least 24 hours before the meeting",
          citation: "Cal. Gov. Code § 54956(a)",
        },
        {
          route: "Look for the agenda of a special meeting of a City body",
          expect:
            "the agenda at least 48 hours before the meeting, not counting Saturdays, Sundays and holidays; for a meeting on a Monday, by noon on the Friday before",
          citation: "Oakland Mun. Code § 2.20.070; Oakland Mun. Code § 2.20.070(C)",
        },
      ],
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "records_petition",
      items: [
        {
          route:
            "File a verified petition with the superior court to enforce a request under the California Public Records Act",
          citation: "Cal. Gov. Code §§ 7923.000, 7923.100",
        },
      ],
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "brown_act_demand",
      items: [
        {
          route:
            "Demand in writing that the body cure or correct the action, within 90 days of it, or within 30 days where it was taken in open session in violation of section 54954.2",
          expect:
            "a cure or correction within 30 days of receiving the demand; no action by then is deemed a decision not to cure or correct",
          citation: "Cal. Gov. Code § 54960.1(c)(1); Cal. Gov. Code § 54960.1(c)(2); Cal. Gov. Code § 54960.1(c)(3)",
        },
        {
          route:
            "Begin the court action within 15 days of receiving the body's written decision, or of the end of its 30 days, whichever is earlier, so also where the body never answers",
          citation: "Cal. Gov. Code § 54960.1(c)(4)",
        },
      ],
      status: "researched",
      basis: "NOT_YET_REREAD",
    },

    // No source here says how long a claim under 42 U.S.C. § 1983 may wait, so its guide leaves that out. In a kind of
    // the third risk tier a route names the action the law gives and not the act of filing it, since counsel files
    // there.
    // canon:372vkk — The three risk tiers and what Civicsmith prepares at each
    // canon:gyxb5n — Taking part as a formal party is a tier 2 action, and Civicsmith never says whether to become a party
    {
      kind: "controller_referral",
      items: [
        {
          route:
            "Refer to the State Controller a yearly financial report of a county, city or district that was not made in the time, form and manner required, or that there is reason to believe is false, incomplete or incorrect",
          expect: `a qualified accountant appointed to investigate, who reports the results to the Controller, with a copy filed with the governing body of the county, city or district; ${REFERRAL_UNSAID}`,
          citation: "Cal. Gov. Code § 12464(a)",
        },
        {
          route: "Check whether the local agency's yearly report of financial transactions reached the Controller",
          expect:
            "the report within seven months after the fiscal year closes, or within the time the Controller sets, whichever is later; an officer who has not filed it within 10 months, or that time if later, forfeits an amount to the state",
          citation: "Cal. Gov. Code § 53891(a); Cal. Gov. Code § 53895(a)",
        },
        {
          route: "Refer an audit report that a local agency owed the Controller and did not submit",
          expect: `the report within nine months after the end of the period audited, or as the law that requires it says; where it is late, the Controller notifies the agency, gives it a reasonable time, and may then appoint an accountant to complete the report at the agency's cost; ${REFERRAL_UNSAID}`,
          citation: "Cal. Gov. Code § 12410.5(b); Cal. Gov. Code § 12410.5(d); Cal. Gov. Code § 12410.5(e)",
        },
        {
          route: "Refer weak internal controls at a local agency that is not a school district",
          expect: `that the Controller may audit whether the controls are adequate to detect and prevent financial errors and fraud; ${REFERRAL_UNSAID}`,
          citation: "Cal. Gov. Code § 12422.5(e); Cal. Gov. Code § 12422.5(f)",
        },
        {
          route: "Refer a payment of state money",
          expect: `that the Controller may audit its correctness, its legality, and whether the law provides for its payment; ${REFERRAL_UNSAID}`,
          citation: "Cal. Gov. Code § 12410",
        },
        {
          route: "Read the reports the Controller publishes of each county's, city's and special district's finances",
          expect: "the reports by November 1 of each year following the end of the reporting period",
          citation: "Cal. Gov. Code § 12463(a); Cal. Gov. Code § 12463(b)",
        },
        {
          route:
            "Report fraud, waste or abuse to the whistleblower hotline of the city or county auditor or controller, where that office keeps one",
          expect:
            "that the office may make an investigative audit, and keeps confidential who reported it, except from a law enforcement agency investigating a crime; what concerns another city or county is forwarded to its auditor or controller",
          citation: "Cal. Gov. Code § 53087.6(a); Cal. Gov. Code § 53087.6(e)",
        },
        {
          route:
            "Report improper activity by a state agency or its employee to the California State Auditor, by mail or through its website, with or without a name",
          expect:
            "that the State Auditor may investigate, and does not disclose who reported it without their permission, except to a law enforcement agency investigating a crime",
          citation: "Cal. Gov. Code § 8547.5(a); Cal. Gov. Code § 8547.5(b)",
        },
      ],
      status: "researched",
      basis: CODES_READ,
    },
    {
      kind: "litigation_support",
      items: [
        {
          route:
            "Give a party a written declaration of what a witness knows, signed under penalty of perjury, with its date and either the place in California where it was signed or, if signed elsewhere, words that it is made under the laws of California",
          expect:
            "the same force as a sworn statement wherever California law lets the matter be proved by one in writing",
          citation: "Cal. Code Civ. Proc. § 2015.5",
        },
        {
          route: "Ask the public employee who has custody of a record for a copy certified as correct",
          expect:
            "a copy that is prima facie evidence, in a California court, that the record exists and of what it says",
          citation: "Cal. Evid. Code § 1530(a)(2); Cal. Evid. Code § 1531",
        },
        {
          route:
            "Answer a California deposition subpoena that commands only copies of business records, with the custodian's affidavit",
          expect:
            "a date for compliance no earlier than 20 days after the subpoena was issued or 15 days after it was served, whichever is later; the reasonable costs charged to the party that served it",
          citation:
            "Cal. Code Civ. Proc. § 2020.410(c); Cal. Code Civ. Proc. § 2020.430(a); Cal. Evid. Code § 1270; Cal. Evid. Code § 1561(a); Cal. Evid. Code § 1563(b)",
        },
        {
          route: "Move the California court, as the witness, to quash, modify or set conditions on a subpoena",
          expect:
            "an order quashing or modifying it, or directing compliance on the court's terms, which may protect the witness from unreasonable or oppressive demands",
          citation: "Cal. Code Civ. Proc. § 1987.1(a); Cal. Code Civ. Proc. § 1987.1(b)(2)",
        },
        {
          route:
            "Object in writing to a federal subpoena for documents, before the time it sets for compliance or 14 days after it was served, whichever is earlier",
          expect:
            "that the party that served it may ask the court to compel production; an order must protect anyone who is neither a party nor its officer from significant expense",
          citation: "Fed. R. Civ. P. 45(d)(2)(B)",
        },
        {
          route: "Move the federal court for the district where compliance is required to quash or modify a subpoena",
          expect:
            "that the court must do so where the subpoena allows no reasonable time, goes beyond the rule's limits of distance, requires privileged or protected matter with no exception or waiver, or imposes an undue burden",
          citation: "Fed. R. Civ. P. 45(d)(3)(A)",
        },
        {
          route:
            "Apply to the presiding justice of the California Court of Appeal for permission to file a friend-of-the-court brief, with the brief, within 14 days after the last appellant's reply brief is filed or could have been filed, whichever is earlier, or, where no respondent's brief is filed, within 34 days after it could have been",
          expect: "permission granted or refused; if granted, any party may answer within the time the court sets",
          citation: "Cal. Rules of Court, rule 8.200(c)",
        },
        {
          route:
            "Apply to the Chief Justice of California for permission to file a friend-of-the-court brief in a case under review, with the brief, no later than 30 days after all the parties' briefs, other than supplemental ones, were filed or due",
          expect:
            "permission granted or refused; if granted, any party may answer within 30 days after the court rules on the last timely application or the time to apply ends, whichever is later",
          citation: "Cal. Rules of Court, rule 8.520(f)",
        },
      ],
      status: "researched",
      basis: `${CODES_READ}; ${FEDERAL_RULES_READ}; 2026-12-22 https://courts.ca.gov/cms/rules/index/eight/rule8_200; 2026-12-22 https://courts.ca.gov/cms/rules/index/eight/rule8_520`,
    },
    {
      kind: "party_participation",
      items: [
        {
          route:
            "Ask a California court for leave to intervene, by noticed motion or ex parte application, with the proposed complaint or answer in intervention and the grounds",
          expect:
            "leave, on timely application, where a law gives an unconditional right to intervene, or where the case may impair an interest in the property or transaction it concerns that no party adequately represents; otherwise the court may permit it for an interest in the matter, in either side's success, or against both",
          citation: "Cal. Code Civ. Proc. § 387(c); Cal. Code Civ. Proc. § 387(d)",
        },
        {
          route: "File the complaint or answer in intervention, and serve it with the order that granted leave",
          expect: "a motion, demurrer or other pleading by a party within 30 days after service",
          citation: "Cal. Code Civ. Proc. § 387(e); Cal. Code Civ. Proc. § 387(f)",
          after: ["granted"],
        },
        {
          route:
            "Move a federal court to intervene, stating the grounds, with a pleading that sets out the claim or defense",
          expect:
            "leave, on timely motion, where a federal statute gives an unconditional right, or where the case may impair an interest in the property or transaction it concerns that no party adequately represents; otherwise the court may permit it for a claim or defense that shares a common question, weighing delay and prejudice to the parties",
          citation: "Fed. R. Civ. P. 24(a); Fed. R. Civ. P. 24(b); Fed. R. Civ. P. 24(c)",
        },
        {
          route:
            "Move in writing to intervene in a state agency's adjudicative hearing, where the agency's regulations apply this law, as early as practicable before the hearing and, where there is a prehearing conference, before that conference, with copies served on all parties named in the agency's pleading, stating facts that show a legal right substantially affected or a right to intervene under a statute or regulation",
          expect:
            "an order as early as practicable before the hearing, and at the prehearing conference where there is one, that grants or denies the motion with brief reasons; it is granted only if the presiding officer also finds that justice and the orderly conduct of the hearing will not be impaired, and may limit the issues and procedures open to the intervenor",
          citation:
            "Cal. Gov. Code § 11440.50(a); Cal. Gov. Code § 11440.50(b); Cal. Gov. Code § 11440.50(c); Cal. Gov. Code § 11440.50(d)",
        },
        {
          route:
            "Become a party to a proceeding of the California Public Utilities Commission without a motion, by filing an application, petition or complaint; a protest or response to an application or petition; or comments in response to an order instituting rulemaking; an application for rehearing, or a protest or response to one, does not count",
          expect:
            "party status, or a ruling by the Administrative Law Judge that denies it or limits the part a party may take",
          citation: "CPUC Rules of Practice and Procedure (May 2021), rule 1.4",
        },
        {
          route:
            "Move to become a party to a proceeding of the California Public Utilities Commission, in writing, or aloud at a prehearing conference or hearing, disclosing whose interest it is made for and the contentions intended, and showing that they are reasonably pertinent to the issues already presented",
          expect:
            "party status, or a ruling by the Administrative Law Judge that denies it or limits the part a party may take",
          citation: "CPUC Rules of Practice and Procedure (May 2021), rule 1.4",
        },
        {
          route:
            "Comment in writing on a proceeding of the California Public Utilities Commission, without becoming a party",
          expect:
            "the comment entered in the administrative record if received before the record is submitted, and a summary of relevant comments in the final decision",
          citation: "CPUC Rules of Practice and Procedure (May 2021), rule 1.18",
        },
      ],
      status: "researched",
      basis: `${CODES_READ}; ${FEDERAL_RULES_READ}; ${CPUC_RULES_READ}`,
    },
    {
      kind: "assessment_challenge",
      items: [
        {
          route:
            "Return the ballot mailed to a parcel's owner with the notice of a proposed assessment, for or against it, before the public testimony ends",
          expect:
            "a public hearing at least 45 days after the notice was mailed; no assessment if the ballots against it exceed those for it, weighted by what each parcel would pay",
          citation: "Cal. Const. art. XIII D, § 4(d); Cal. Const. art. XIII D, § 4(e); Cal. Gov. Code § 53753(c)",
        },
        {
          route:
            "Protest in writing, as a parcel's owner, against a proposed fee or charge for a property-related service",
          expect:
            "a public hearing at least 45 days after the notice was mailed; no fee or charge if a majority of the owners of the parcels protest in writing",
          citation: "Cal. Const. art. XIII D, § 6(a)(2)",
        },
        {
          route:
            "Object in writing, with the grounds, to a proposed water or sewer fee or special assessment within the period the agency sets: where the agency followed the procedure of this law, no one who did not object in time may sue over its compliance with article XIII D",
          expect:
            "at least 45 days to object, and the agency's written response, with its reasons, before the hearing closes",
          citation: "Cal. Gov. Code § 53759.1(b); Cal. Gov. Code § 53759.1(c)(4); Cal. Gov. Code § 53759.1(c)(5)",
        },
        {
          route: "Look for the vote that a new or increased levy of a local government needed",
          expect:
            "a majority of the electorate for a general tax, and two-thirds for a special tax, though the words cited do not say whether a special tax that citizens propose by initiative needs two-thirds: that turns on court decisions, which this guide does not give; for a property-related fee other than for sewer, water or refuse collection, a majority of the property owners or, if the agency so chooses, two-thirds of the electorate in the area, at an election at least 45 days after the public hearing",
          citation: "Cal. Const. art. XIII C, § 2(b); Cal. Const. art. XIII C, § 2(d); Cal. Const. art. XIII D, § 6(c)",
        },
        {
          route: "An initiative to reduce or repeal a local tax, assessment, fee or charge",
          expect: "no requirement of signatures higher than that for a statewide statutory initiative",
          citation: "Cal. Const. art. XIII C, § 3",
        },
        {
          route: "An action in court contesting an assessment",
          expect:
            "the burden on the agency to show that the property receives a special benefit beyond the public's, and that the amount is proportional to that benefit and no greater",
          citation: "Cal. Const. art. XIII D, § 4(f)",
        },
        {
          route: "An action in court contesting a property-related fee or charge",
          expect:
            "the burden on the agency to show that it complied with article XIII D; where the court finds a violation, a credit when the fee is next imposed or increased, unless a statute provides for a refund",
          citation: "Cal. Const. art. XIII D, § 6(b); Cal. Gov. Code § 53758.5(a)",
        },
        {
          route:
            "A validation action against the adoption, or a change, of a water or sewer fee or charge, within 120 days of its effective date or its final passage, whichever is later, where no other statute sets the time",
          expect:
            "the agency as defendant, and a dismissal on its motion, unless good cause is shown, if the summons is not published and proof of it filed within 60 days of the complaint",
          citation:
            "Cal. Gov. Code § 53759(a); Cal. Gov. Code § 53759(b); Cal. Gov. Code § 53759(c); Cal. Code Civ. Proc. § 863",
        },
        {
          route: "An action in court contesting a levy as a tax that the voters did not approve",
          expect:
            "the burden on the local government to prove that it is not a tax, that it is no more than its reasonable costs, and that each payer's share bears a fair or reasonable relationship to the payer's burdens or benefits",
          citation: "Cal. Const. art. XIII C, § 1(e)",
        },
      ],
      status: "researched",
      basis: CODES_READ,
    },
    {
      kind: "taxpayer_action",
      items: [
        {
          route:
            "An action to stop a local agency's illegal expenditure, waste or injury to its funds or property, against its officer, agent or another acting for it, by a resident, or a corporation, who owes a tax that funds the agency or has paid one within one year before; a resident is one who lives, works, owns property or attends school there",
          expect:
            "a judgment restraining and preventing it; precedence on the court's calendar where the action would enjoin a public improvement project; no injunction against the sale of municipal bonds for public improvements or utilities",
          citation:
            "Cal. Code Civ. Proc. § 526a(a); Cal. Code Civ. Proc. § 526a(b); Cal. Code Civ. Proc. § 526a(c); Cal. Code Civ. Proc. § 526a(d)(2)",
        },
        {
          route:
            "A petition for a writ of mandate to compel an act the law specially requires of an office, verified by the party beneficially interested, where there is no plain, speedy and adequate remedy otherwise",
          expect: "the writ, or its refusal",
          citation: "Cal. Code Civ. Proc. § 1085(a); Cal. Code Civ. Proc. § 1086",
        },
        {
          route:
            "A validation action by an interested person over a matter that a law lets be decided so, such as a local agency's bonds, warrants, contracts or debts, within 60 days of it, where the agency has brought none",
          expect:
            "the agency as defendant; a dismissal on its motion, unless good cause is shown, if the summons is not published and proof of it filed within 60 days of the complaint; no contest by anyone but the agency outside that time and manner",
          citation:
            "Cal. Code Civ. Proc. § 860; Cal. Code Civ. Proc. § 863; Cal. Code Civ. Proc. § 869; Cal. Gov. Code § 53511(a)",
        },
        {
          route:
            "An action under the California False Claims Act, in the name of the state if any of its money is involved or of the local agency if only its own is, filed in the superior court under seal, with the complaint and a written disclosure of the evidence sent to the Attorney General the same day",
          expect:
            "a complaint that may stay sealed for up to 60 days, and longer if the court extends it; where a local agency's money is involved, a copy forwarded to its prosecuting authority within 15 days after the Attorney General receives the complaint, and, where no other money is, 45 days from the forwarding for that authority to decide, or longer if extended; then notice that the Attorney General, or that authority, proceeds with the action, or that none does, and the person who brought it may conduct it; a dismissal, unless they oppose it, where substantially the same facts were publicly disclosed in a hearing, an official report or audit, or the news media, and the person is not an original source of them",
          citation: "Cal. Gov. Code § 12652(c); Cal. Gov. Code § 12652(d)(3)",
        },
        {
          route:
            "A motion for attorneys' fees by the party that won an action enforcing an important right affecting the public interest",
          expect:
            "an award at the court's discretion, where the public or a large class gained a significant benefit and the burden of private enforcement makes it appropriate; none in favor of a public entity",
          citation: "Cal. Code Civ. Proc. § 1021.5",
        },
      ],
      status: "researched",
      basis: CODES_READ,
    },
    {
      kind: "consent_decree_motion",
      items: [
        {
          route: "Look in the docket the court's clerk keeps for whether the decree is still in force",
          expect:
            "for the Oakland Police Department's Negotiated Settlement Agreement, the City's report of September 29, 2026: the federal court had found substantial compliance, ending its oversight, and was to issue a final order of dismissal in the coming months",
          citation:
            "Fed. R. Civ. P. 79(a); City of Oakland, Statement from Mayor Barbara Lee on Ending Federal Oversight for OPD (September 29, 2026)",
        },
        {
          route: "A motion to enforce an order that grants relief for someone who is not a party",
          expect: "the same procedure for enforcing it as for a party",
          citation: "Fed. R. Civ. P. 71",
        },
        {
          route:
            "A motion to intervene in the case, stating the grounds, with a pleading that sets out the claim or defense",
          expect:
            "leave, on timely motion, where the case may impair an interest in the property or transaction it concerns that no party adequately represents; otherwise the court may permit it for a claim or defense that shares a common question, weighing delay and prejudice to the parties",
          citation: "Fed. R. Civ. P. 24(a)(2); Fed. R. Civ. P. 24(b); Fed. R. Civ. P. 24(c)",
        },
        {
          route:
            "A motion by a party for relief from the decree, within a reasonable time, where it has been satisfied, released or discharged, or where applying it prospectively is no longer equitable",
          expect: "relief on just terms, or its refusal; until then the decree stays in operation",
          citation: "Fed. R. Civ. P. 60(b)(5); Fed. R. Civ. P. 60(c)",
        },
        {
          route:
            "The form of a motion in the Northern District of California: one document of at most 25 pages, with a proposed order and declarations of the facts, noticed for a hearing at least 35 days after it is filed, unless the judge or a rule says otherwise",
          expect:
            "an opposition, or a statement that there is none, within 14 days after the motion was filed; a reply is due within 7 days after the opposition was due",
          citation: "N.D. Cal. Civ. L.R. 7-2; N.D. Cal. Civ. L.R. 7-3; N.D. Cal. Civ. L.R. 7-5(a)",
        },
      ],
      status: "researched",
      // The report says that the court was to dismiss the case within months.
      confirm_by: "2027-03-22",
      basis: `${FEDERAL_RULES_READ}; ${DISTRICT_RULES_READ}; 2026-12-22 https://www.oaklandca.gov/News-Releases/Mayor-Babara-Lee/Statement-from-Mayor-Barbara-Lee-on-Ending-Federal-Oversight-for-OPD`,
    },
    {
      kind: "constitutional_claim",
      items: [
        {
          route:
            "An action in a federal district court against a person who, under color of state or local law, deprived someone of a right the Constitution or federal law secures",
          expect:
            "relief at law or in equity to the person injured; a reasonable attorney's fee for the party that prevails, at the court's discretion",
          citation: "42 U.S.C. § 1983; 42 U.S.C. § 1988(b); 28 U.S.C. § 1331; 28 U.S.C. § 1343(a)(3)",
        },
        {
          route:
            "An action in a federal court for a declaration of rights, in a case of actual controversy, but for the matters the statute leaves out, such as federal taxes",
          expect: "a declaration with the force of a final judgment, whether or not other relief is sought",
          citation: "28 U.S.C. § 2201(a)",
        },
        {
          route:
            "An action in the superior court for a declaration of rights or duties, in an actual controversy over the parties' legal rights and duties",
          expect: "a binding declaration with the force of a final judgment, alone or with other relief",
          citation: "Cal. Code Civ. Proc. § 1060",
        },
        {
          route:
            "An action under the Tom Bane Civil Rights Act by a person whose constitutional or legal rights were interfered with by threat, intimidation or coercion",
          expect:
            "damages, an injunction or other equitable relief, and a reasonable attorney's fee at the court's discretion; speech alone is not enough unless it threatens violence against a person or group who reasonably fear it, by someone apparently able to carry it out",
          citation:
            "Cal. Civ. Code § 52.1(b); Cal. Civ. Code § 52.1(c); Cal. Civ. Code § 52.1(i); Cal. Civ. Code § 52.1(k)",
        },
        {
          route:
            "A petition for a writ of mandate to compel an act the law specially requires of an office, verified by the party beneficially interested, where there is no plain, speedy and adequate remedy otherwise",
          expect: "the writ, or its refusal",
          citation: "Cal. Code Civ. Proc. § 1085(a); Cal. Code Civ. Proc. § 1086",
        },
        {
          route:
            "A written claim to a local public entity before a suit for money or damages, where the law requires one: within six months for death or an injury to a person, personal property or growing crops, and within one year for any other",
          expect:
            "action on the claim within 45 days; a claim not acted on by then is deemed rejected, unless the claimant and the entity agree in writing to a longer time",
          citation: "Cal. Gov. Code § 905; Cal. Gov. Code § 911.2(a); Cal. Gov. Code § 912.4; Cal. Gov. Code § 945.4",
        },
        {
          route:
            "A written application to the public entity for leave to present late a claim that was due within six months, with the reason for the delay and the claim itself, within a reasonable time that is not over one year after the cause of action accrued; the law does not count certain times of incapacity or dependency in that year",
          expect:
            "leave, or its denial, within 45 days, unless the claimant and the entity agree in writing to a longer time; an application not acted on by then is deemed denied",
          citation:
            "Cal. Gov. Code § 911.4(a); Cal. Gov. Code § 911.4(b); Cal. Gov. Code § 911.4(c); Cal. Gov. Code § 911.6(a); Cal. Gov. Code § 911.6(c)",
        },
        {
          route:
            "A petition to the superior court for relief from the need of a claim presented in time, within six months after the application for leave was denied, or deemed denied because no answer came",
          expect:
            "an order of relief where the application was made within a reasonable time and a ground the law lists applies, such as excusable neglect that does not prejudice the entity's defense; the suit is then due within 30 days after the order",
          citation:
            "Cal. Gov. Code § 946.6(a); Cal. Gov. Code § 946.6(b); Cal. Gov. Code § 946.6(c); Cal. Gov. Code § 946.6(f)",
        },
        {
          route:
            "A suit on a claim that was rejected, or deemed rejected because no answer came: within six months after the written notice of it was delivered or mailed, or within two years after the cause of action accrued where no such notice was given",
          citation: "Cal. Gov. Code § 945.6(a)(1); Cal. Gov. Code § 945.6(a)(2)",
        },
        {
          route:
            "Notice to the Attorney General of the United States, or of the state, by a party whose paper in a federal court questions the constitutionality of a federal or state statute, where that government is not a party",
          expect:
            "that the Attorney General may intervene within 60 days after the notice is filed or the court certifies the challenge, whichever is earlier; no final judgment that the statute is unconstitutional before then",
          citation: "Fed. R. Civ. P. 5.1(a); Fed. R. Civ. P. 5.1(c)",
        },
        {
          route:
            "Service on the state Attorney General of a brief or petition in a California appellate court that questions the constitutionality of a state statute",
          citation: "Cal. Rules of Court, rule 8.29(c)(1)",
        },
      ],
      status: "researched",
      basis: `${CODES_READ}; ${FEDERAL_RULES_READ}; 2026-12-22 https://uscode.house.gov/us/usc/t42/s1983; 2026-12-22 https://uscode.house.gov/us/usc/t42/s1988; 2026-12-22 https://uscode.house.gov/us/usc/t28/s1331; 2026-12-22 https://uscode.house.gov/us/usc/t28/s1343; 2026-12-22 https://uscode.house.gov/us/usc/t28/s2201; 2026-12-22 https://courts.ca.gov/cms/rules/index/eight/rule8_29`,
    },
  ],

  legal_organisations: [
    {
      name: "Howard Jarvis Taxpayers Association",
      evaluates: ["assessment_challenge", "taxpayer_action"],
      contacts: [{ how: "web", value: "https://www.hjta.org" }],
      basis: "UNMEASURED",
    },
    {
      name: "First Amendment Coalition",
      evaluates: ["constitutional_claim"],
      defends: true,
      contacts: [{ how: "web", value: "https://firstamendmentcoalition.org" }],
      basis: "NOT_YET_REREAD",
    },
  ],

  pointers: [
    {
      kind: "legalaid",
      name: "AIDS Legal Referral Panel",
      does: "Civil legal services for people living with HIV/AIDS in the Bay Area: direct representation, placement with volunteer attorneys, and connection to non-legal service providers.",
      contacts: [
        { how: "phone", value: "(415) 701-1100" },
        { how: "address", value: "1663 Mission Street, Suite 720, San Francisco, California 94103" },
        { how: "web", value: "https://www.alrp.org/get-legal-help/" },
      ],
      source: "https://www.alrp.org/",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "legalaid",
      name: "Homeless Action Center",
      does: "Free public benefits advocacy for unhoused and disabled residents of Alameda County.",
      contacts: [
        { how: "phone", value: "510-775-0035" },
        { how: "address", value: "2601 San Pablo Avenue, Oakland, CA 94612" },
        { how: "web", value: "https://homelessactioncenter.org/" },
      ],
      hours: {
        weekly: ["mon", "tue", "wed", "thu"].map((day) => ({ day, open: "13:00", close: "17:00" })),
        status: "researched",
        basis: "NOT_YET_REREAD",
      },
      source: "https://homelessactioncenter.org/",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "legalaid",
      name: "API Legal Outreach",
      does: "Culturally competent and linguistically appropriate legal representation, social services and advocacy for low-income women, seniors, recent immigrants and youth.",
      contacts: [
        { how: "phone", value: "(510) 251-2846" },
        { how: "address", value: "310 8th St., Suite 305, Oakland, CA 94607" },
        { how: "web", value: "https://www.apilegaloutreach.org/contact/" },
      ],
      source: "https://www.apilegaloutreach.org/contact/",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "legalaid",
      name: "Bay Area Legal Aid",
      does: "Free civil legal help to low-income people in the Bay Area, including advice, self-help clinics and representation.",
      contacts: [
        { how: "phone", value: "800-551-5554" },
        { how: "address", value: "1735 Telegraph Avenue, Oakland, CA 94612" },
        { how: "web", value: "https://baylegal.org/" },
      ],
      source: "https://baylegal.org/",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "legalaid",
      name: "Centro Legal de la Raza",
      does: "A legal aid nonprofit giving bilingual legal representation, education and advocacy to low-income, immigrant communities and communities of color in the Bay Area.",
      contacts: [
        { how: "phone", value: "510-437-1554" },
        { how: "address", value: "3400 E. 12th Street, Oakland, CA 94601" },
        { how: "web", value: "https://www.centrolegal.org/" },
      ],
      source: "https://www.centrolegal.org/",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "legalaid",
      name: "Family Violence Law Center",
      does: "Survivor-centered legal and crisis intervention services for people in Alameda County facing domestic violence and sexual assault.",
      contacts: [
        { how: "phone", value: "800-947-8301" },
        { how: "address", value: "470 27th Street, Oakland, CA 94612" },
        { how: "web", value: "https://fvlc.org/" },
      ],
      source: "https://fvlc.org/",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "legalaid",
      name: "Justice & Diversity Center of the Bar Association of San Francisco",
      does: "Pro bono legal services for low-income people.",
      contacts: [
        { how: "phone", value: "(415) 982-1600" },
        { how: "address", value: "50 Fremont St., Suite 1700, San Francisco, California 94105" },
        { how: "web", value: "https://www.sfbar.org/jdc/" },
      ],
      hours: {
        weekly: ["mon", "tue", "wed", "thu", "fri"].map((day) => ({ day, open: "09:00", close: "17:00" })),
        status: "researched",
        basis: "NOT_YET_REREAD",
      },
      source: "https://www.sfbar.org/jdc/jdc-contact-us/",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "legalaid",
      name: "La Raza Centro Legal",
      does: "Free legal services and advocacy that advance civil and human rights and access to justice.",
      contacts: [
        { how: "phone", value: "415-575-3500" },
        { how: "email", value: "info@lrcl.org" },
        { how: "address", value: "474 Valencia Street, Suite 295, San Francisco, CA 94103" },
      ],
      source: "https://www.lrcl.org/",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "legalaid",
      name: "Lawyers' Committee for Civil Rights of the San Francisco Bay Area",
      does: "Free legal services, direct representation and legal education for low-income and historically marginalized communities.",
      contacts: [
        { how: "phone", value: "415.543.9444" },
        { how: "address", value: "131 Steuart Street, Suite 400, San Francisco, CA 94105" },
        { how: "web", value: "https://lccrsf.org/" },
      ],
      source: "https://lccrsf.org/",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "legalaid",
      name: "Legal Access Alameda",
      does: "The pro bono arm of the Alameda County Bar Association: free legal assistance for Alameda County's low-income litigants from volunteer attorneys.",
      contacts: [
        { how: "phone", value: "(510) 302-2222 *4" },
        { how: "web", value: "https://www.legalaccess.org/" },
      ],
      source: "https://www.legalaccess.org/",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "legalaid",
      name: "Legal Services for Children",
      does: "Legal and social work services for children and youth in crisis in the San Francisco Bay Area.",
      contacts: [
        { how: "phone", value: "(415) 780-6366" },
        { how: "phone", value: "(415) 780-6367" },
        { how: "address", value: "870 Market Street, Suite 356, San Francisco, CA 94102" },
      ],
      hours: {
        weekly: ["mon", "thu"].map((day) => ({ day, open: "13:30", close: "16:30" })),
        status: "researched",
        basis: "NOT_YET_REREAD",
      },
      languages: ["en", "es"],
      source: "https://lsc-sf.org/",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "legalaid",
      name: "Asian Law Alliance",
      does: "Free legal services, education about key rights, and advocacy with and for underserved community members.",
      contacts: [
        { how: "phone", value: "(408) 287-9710" },
        { how: "address", value: "991 W. Hedding Street #202, San Jose, CA 95126" },
        { how: "web", value: "https://asianlawalliance.org/" },
      ],
      source: "https://asianlawalliance.org/",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "legalaid",
      name: "Social Justice Collaborative",
      does: "Free and low-cost legal representation for immigrant families across Northern and Central California, in clients' languages.",
      contacts: [
        { how: "phone", value: "(510) 992-3964" },
        { how: "email", value: "office@socialjusticecollaborative.org" },
        { how: "address", value: "1832 Second Street, Berkeley, CA 94710" },
      ],
      source: "https://www.socialjusticecollaborative.org/en",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },

    {
      kind: "selfhelp",
      name: "Self-Help Center of the Superior Court of California, County of Alameda",
      does: "Procedural information and help with forms for people with a case in the court who do not have a lawyer; no legal advice.",
      contacts: [
        { how: "phone", value: "(510) 272-1393" },
        { how: "web", value: "https://www.alameda.courts.ca.gov/self-help" },
      ],
      hours: {
        weekly: ["mon", "tue", "wed", "thu"].map((day) => ({ day, open: "14:00", close: "16:00" })),
        status: "researched",
        basis: "NOT_YET_REREAD",
      },
      source: "https://www.alameda.courts.ca.gov/self-help",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "selfhelp",
      name: "Self-Help Guide to the California Courts",
      does: "The Judicial Council's guides and information for people handling a court case on their own.",
      contacts: [{ how: "web", value: "https://selfhelp.courts.ca.gov/" }],
      source: "https://selfhelp.courts.ca.gov/",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },

    {
      kind: "service",
      name: "OAK 311",
      does: "The City of Oakland's line for reporting problems such as potholes, illegal dumping, graffiti and city building maintenance.",
      contacts: [
        { how: "phone", value: "(510) 615-5566" },
        { how: "web", value: "https://www.oaklandca.gov/My-Household/Report-an-Issue-OAK-311" },
      ],
      source: "https://www.oaklandca.gov/My-Household/Report-an-Issue-OAK-311",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },

    {
      kind: "representative",
      name: "Oakland City Council, At-Large office",
      does: "The office of the Councilmember elected at large, who represents the whole city on the Oakland City Council.",
      contacts: [
        { how: "phone", value: "(510) 238-7008" },
        { how: "email", value: "atlarge@oaklandca.gov" },
      ],
      source: "https://www.oaklandca.gov/Government/City-Council-Leadership/Leadership",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "representative",
      name: "Oakland City Council, District 1 office",
      does: "The office of the Councilmember elected for District 1, who represents District 1 on the Oakland City Council.",
      contacts: [
        { how: "phone", value: "510-238-7001" },
        { how: "email", value: "zunger@oaklandca.gov" },
      ],
      source: "https://www.oaklandca.gov/Government/City-Council-Leadership/Leadership",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "representative",
      name: "Oakland City Council, District 2 office",
      does: "The office of the Councilmember elected for District 2, who represents District 2 on the Oakland City Council.",
      contacts: [
        { how: "phone", value: "510-238-7021" },
        { how: "email", value: "district2@oaklandca.gov" },
      ],
      source: "https://www.oaklandca.gov/Government/City-Council-Leadership/Leadership",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "representative",
      name: "Oakland City Council, District 3 office",
      does: "The office of the Councilmember elected for District 3, who represents District 3 on the Oakland City Council.",
      contacts: [
        { how: "phone", value: "(510) 238-7003" },
        { how: "email", value: "District3@oaklandca.gov" },
      ],
      source: "https://www.oaklandca.gov/Government/City-Council-Leadership/Leadership",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "representative",
      name: "Oakland City Council, District 4 office",
      does: "The office of the Councilmember elected for District 4, who represents District 4 on the Oakland City Council.",
      contacts: [
        { how: "phone", value: "510-238-7004" },
        { how: "email", value: "District4@oaklandca.gov" },
      ],
      source: "https://www.oaklandca.gov/Government/City-Council-Leadership/Leadership",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "representative",
      name: "Oakland City Council, District 5 office",
      does: "The office of the Councilmember elected for District 5, who represents District 5 on the Oakland City Council.",
      contacts: [
        { how: "phone", value: "510-238-7005" },
        { how: "email", value: "Ngallo@oaklandca.gov" },
      ],
      source: "https://www.oaklandca.gov/Government/City-Council-Leadership/Leadership",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "representative",
      name: "Oakland City Council, District 6 office",
      does: "The office of the Councilmember elected for District 6, who represents District 6 on the Oakland City Council.",
      contacts: [
        { how: "phone", value: "(510) 238-7006" },
        { how: "email", value: "District6@oaklandca.gov" },
      ],
      source: "https://www.oaklandca.gov/Government/City-Council-Leadership/Leadership",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "representative",
      name: "Oakland City Council, District 7 office",
      does: "The office of the Councilmember elected for District 7, who represents District 7 on the Oakland City Council.",
      contacts: [
        { how: "phone", value: "510-238-7007" },
        { how: "email", value: "District7@oaklandca.gov" },
      ],
      source: "https://www.oaklandca.gov/Government/City-Council-Leadership/Leadership",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },

    {
      kind: "agency",
      name: "Community Police Review Agency",
      does: "Takes a member of the public's complaint about the conduct of an Oakland police officer.",
      contacts: [
        { how: "phone", value: "(510) 238-3159" },
        { how: "web", value: "https://apps.oaklandca.gov/CPRAPublic/" },
        { how: "address", value: "250 Frank Ogawa Plaza, Suite 6302, Oakland, CA 94612" },
      ],
      hours: {
        weekly: ["mon", "tue", "wed", "thu", "fri"].map((day) => ({ day, open: "09:00", close: "17:00" })),
        status: "researched",
        basis: "NOT_YET_REREAD",
      },
      source: "https://www.oaklandca.gov/Public-Safety-Streets/Report-Police-Misconduct",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "agency",
      name: "Public Ethics Commission",
      does: "Takes complaints of violations of government ethics, campaign finance or transparency laws in the City of Oakland.",
      contacts: [
        { how: "phone", value: "(510) 238-3593" },
        { how: "email", value: "ethicscommission@oaklandca.gov" },
        { how: "address", value: "250 Frank H Ogawa Plaza, Suite 6303, Oakland, CA 94612" },
      ],
      source:
        "https://www.oaklandca.gov/Government/Boards-Commissions/Public-Ethics-Commission/File-a-Complaint-with-the-Public-Ethics-Commission",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "agency",
      name: "Rent Adjustment Program",
      does: "Takes a tenant's petition challenging certain rent increases or seeking a decrease in rent for a loss in service, for units under the Rent Adjustment Ordinance.",
      contacts: [
        { how: "phone", value: "(510) 238-3721" },
        { how: "email", value: "RAP@oaklandca.gov" },
        { how: "address", value: "250 Frank H. Ogawa Plaza, Suite 5313, Oakland, CA 94612" },
      ],
      hours: {
        weekly: ["mon", "tue", "wed", "thu"].map((day) => ({ day, open: "09:30", close: "16:30" })),
        status: "researched",
        basis: "NOT_YET_REREAD",
      },
      source:
        "https://www.oaklandca.gov/Community/Housing-Programs-Support/Rent-Adjustment-Program-RAP/For-Tenants/File-a-Tenant-Petition",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "agency",
      name: "City Auditor's Whistleblower Program",
      does: "A confidential hotline, open to residents, for complaints of fraud, waste and abuse in the City of Oakland, with interpreters.",
      contacts: [
        { how: "phone", value: "1-888-329-6390" },
        { how: "web", value: "https://secure.ethicspoint.com/domain/media/en/gui/23089/issues.html?locationid=-1" },
      ],
      source: "https://www.oaklandauditor.com/whistleblower/submit-a-complaint/",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },

    {
      kind: "tipline",
      name: "San Francisco Chronicle",
      does: "A daily newspaper that takes news tips, including sensitive tips to its investigative team.",
      contacts: [
        { how: "email", value: "metro@sfchronicle.com" },
        { how: "phone", value: "(415) 777-7239" },
        { how: "mail", value: "News Tips, The San Francisco Chronicle, 901 Mission Street, San Francisco CA 94103" },
      ],
      source: "https://projects.sfchronicle.com/newstips/",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "tipline",
      name: "KTVU Fox 2",
      does: "A television newsroom in Oakland that takes news tips and story ideas.",
      contacts: [
        { how: "email", value: "newstips@fox.com" },
        { how: "phone", value: "(510) 874-0242" },
      ],
      source: "https://www.ktvu.com/about-us",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "tipline",
      name: "CalMatters",
      does: "A newsroom covering California that takes news tips, by email or through confidential channels.",
      contacts: [
        { how: "email", value: "tips@calmatters.org" },
        { how: "web", value: "https://calmatters.org/about/contact-us/#news-tips" },
      ],
      source: "https://calmatters.org/about/contact-us/#news-tips",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
  ],

  proceeding_kinds: [
    {
      kind: "civil",
      label: "Civil case",
      forum_kind: "court",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "writ",
      label: "Petition for a writ",
      forum_kind: "court",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "appeal",
      label: "Appeal",
      forum_kind: "court",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "complaint",
      label: "Administrative complaint",
      forum_kind: "commission",
      basis: "NOT_YET_REREAD",
    },
  ],
  proceeding_flows: [
    {
      kind: "civil",
      stages: [
        { stage: "filed", label: "complaint filed", reached_by: ["filing"] },
        { stage: "decided", label: "judgment or order entered", reached_by: ["order"] },
      ],
      citation: "Cal. Code Civ. Proc. §§ 411.10, 904.1(a)",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "writ",
      stages: [
        { stage: "filed", label: "petition filed", reached_by: ["filing"] },
        { stage: "heard", label: "heard by the court", reached_by: ["hearing"] },
        { stage: "decided", label: "writ granted or denied", reached_by: ["order"] },
      ],
      citation: "Cal. Code Civ. Proc. §§ 1085(a), 1094.5(a)",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "appeal",
      stages: [
        { stage: "filed", label: "appeal filed", reached_by: ["filing"] },
        { stage: "decided", label: "appeal decided", reached_by: ["order"] },
      ],
      citation: "Cal. Code Civ. Proc. § 904.1(a)",
      basis: "NOT_YET_REREAD",
    },
    {
      kind: "complaint",
      stages: [
        { stage: "filed", label: "complaint filed", reached_by: ["filing"] },
        { stage: "decided", label: "final action taken", reached_by: ["order"] },
      ],
      citation: "Oakland Public Ethics Commission, File a Complaint",
      basis: "NOT_YET_REREAD",
    },
  ],
  forums: [
    {
      label: "Superior Court of California, County of Alameda",
      forum_kind: "court",
      basis: "NOT_YET_REREAD",
    },
    {
      label: "Court of Appeal of California, First Appellate District",
      forum_kind: "court",
      basis: "NOT_YET_REREAD",
    },
    { label: "Supreme Court of California", forum_kind: "court", basis: "NOT_YET_REREAD" },
    {
      label: "United States District Court, Northern District of California",
      forum_kind: "court",
      basis: "NOT_YET_REREAD",
    },
    {
      label: "Oakland Public Ethics Commission",
      forum_kind: "commission",
      basis: "NOT_YET_REREAD",
    },
  ],

  records_help: {
    law: "California Public Records Act",
    days: 10,
    extra_days: 14,
    amended: {
      from: "2027-01-01",
      days: 10,
      extra_days: 14,
      count: "business",
      status: "researched",
      basis: RECORDS_LAW_READ,
    },
    extension_reasons: [
      {
        reason:
          "the records must be searched for and collected from field facilities or other establishments separate from the office processing the request",
        citation: "Cal. Gov. Code § 7922.535(c)(1)",
      },
      {
        reason: "a voluminous amount of separate and distinct records is demanded in a single request",
        citation: "Cal. Gov. Code § 7922.535(c)(2)",
      },
      {
        reason:
          "the agency must consult another agency with a substantial interest in the request, or two or more of its own components",
        citation: "Cal. Gov. Code § 7922.535(c)(3)",
      },
      {
        reason: "data must be compiled, a program written, or a computer report constructed to extract the data",
        citation: "Cal. Gov. Code § 7922.535(c)(4)",
      },
      {
        reason: "a cyberattack stops the agency reaching its electronic servers or systems",
        citation: "Cal. Gov. Code § 7922.535(c)(5)",
      },
      {
        reason:
          "a state of emergency proclaimed by the Governor directly affects the agency's ability to respond, through staffing shortages or closed facilities",
        citation: "Cal. Gov. Code § 7922.535(c)(6)",
      },
    ],
    portal: {
      name: "the City of Oakland's public records request portal (NextRequest)",
      url: "https://oaklandca.nextrequest.com/",
    },
    faster: {
      ordinance: "Oakland Sunshine Ordinance",
      window: "three business days",
      request: "Immediate Disclosure Request",
      citation: "Oakland Mun. Code § 2.20.230(A)",
    },
    citations: {
      answer: "Cal. Gov. Code § 7922.535(a)",
      extend: "Cal. Gov. Code § 7922.535(b)",
      assist: "Cal. Gov. Code § 7922.600(a)",
      segregate: "Cal. Gov. Code § 7922.525(b)",
      refuse_in_writing: "Cal. Gov. Code § 7922.540(a)",
      electronic: "Cal. Gov. Code § 7922.570(a)",
      cost: "Cal. Gov. Code § 7922.530(a)",
      cost_electronic: "Cal. Gov. Code § 7922.575(a)",
      inspect_photograph: "Cal. Gov. Code § 7922.530(b)",
      purpose: "Cal. Gov. Code § 7921.300",
    },
    status: "researched",
    basis: "NOT_YET_REREAD",
  },

  holidays: [
    {
      year: 2026,
      offices: [{ venue: "records_petition" }],
      days: [
        { date: "2026-01-01", name: "New Year's Day" },
        { date: "2026-01-19", name: "Martin Luther King Jr.'s Birthday" },
        { date: "2026-02-12", name: "Lincoln's Birthday" },
        { date: "2026-02-16", name: "Washington's Birthday" },
        { date: "2026-03-31", name: "Pursuant to Code of Civil Procedure Section 135" },
        { date: "2026-05-25", name: "Memorial Day" },
        { date: "2026-06-19", name: "Juneteenth" },
        { date: "2026-07-03", name: "Independence Day" },
        { date: "2026-09-07", name: "Labor Day" },
        { date: "2026-09-25", name: "Native American Day" },
        { date: "2026-11-11", name: "Veteran's Day" },
        { date: "2026-11-26", name: "Thanksgiving Day" },
        { date: "2026-11-27", name: "Day after Thanksgiving" },
        { date: "2026-12-25", name: "Christmas Day" },
      ],
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      year: 2026,
      offices: ["Controller", "City Council", "City Auditor"],
      citation: CITY_2026_CITED,
      days: [
        { date: "2026-01-01", name: "New Year's Day" },
        { date: "2026-01-19", name: "Dr. Martin Luther King, Jr. Day" },
        { date: "2026-02-16", name: "President's Day" },
        { date: "2026-03-31", name: "Cesar Chavez Day" },
        { date: "2026-05-25", name: "Memorial Day" },
        { date: "2026-06-19", name: "Juneteenth National Independence Day" },
        { date: "2026-07-04", name: "Independence Day" },
        { date: "2026-09-07", name: "Labor Day" },
        { date: "2026-09-09", name: "Admission Day" },
        { date: "2026-11-11", name: "Veterans Day" },
        { date: "2026-11-26", name: "Thanksgiving Day" },
        { date: "2026-11-27", name: "Day After Thanksgiving" },
        { date: "2026-12-25", name: "Christmas Day" },
      ],
      status: "researched",
      basis: CITY_2026_READ,
    },
    {
      year: 2026,
      offices: ["State Controller"],
      days: [
        { date: "2026-01-01", name: "New Year's Day" },
        { date: "2026-01-19", name: "Martin Luther King Jr. Day" },
        { date: "2026-02-16", name: "Presidents' Day" },
        { date: "2026-03-31", name: "Cesar Chavez Day" },
        { date: "2026-05-25", name: "Memorial Day" },
        { date: "2026-07-04", name: "Independence Day" },
        { date: "2026-09-07", name: "Labor Day" },
        { date: "2026-11-11", name: "Veteran's Day" },
        { date: "2026-11-26", name: "Thanksgiving Day" },
        { date: "2026-11-27", name: "Day after Thanksgiving" },
        { date: "2026-12-25", name: "Christmas Day" },
      ],
      status: "researched",
      basis: "NOT_YET_REREAD",
    },

    {
      year: 2026,
      list: "judicial",
      citation: "Cal. Code Civ. Proc. § 135",
      days: [
        { date: "2026-01-01", name: "New Year's Day" },
        { date: "2026-01-19", name: "Martin Luther King Jr.'s Birthday" },
        { date: "2026-02-12", name: "Lincoln's Birthday" },
        { date: "2026-02-16", name: "Washington's Birthday" },
        { date: "2026-03-31", name: "Cesar Chavez Day" },
        { date: "2026-05-25", name: "Memorial Day" },
        { date: "2026-06-19", name: "Juneteenth" },
        { date: "2026-07-03", name: "Independence Day (observed)" },
        { date: "2026-09-07", name: "Labor Day" },
        { date: "2026-09-25", name: "Native American Day" },
        { date: "2026-11-11", name: "Veterans Day" },
        { date: "2026-11-26", name: "Thanksgiving Day" },
        { date: "2026-11-27", name: "Day after Thanksgiving" },
        { date: "2026-12-25", name: "Christmas Day" },
      ],
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      year: 2026,
      list: "city",
      citation: CITY_2026_CITED,
      days: [
        { date: "2026-01-01", name: "New Year's Day" },
        { date: "2026-01-19", name: "Dr. Martin Luther King, Jr. Day" },
        { date: "2026-02-16", name: "President's Day" },
        { date: "2026-03-31", name: "Cesar Chavez Day" },
        { date: "2026-05-25", name: "Memorial Day" },
        { date: "2026-06-19", name: "Juneteenth National Independence Day" },
        { date: "2026-07-04", name: "Independence Day" },
        { date: "2026-09-07", name: "Labor Day" },
        { date: "2026-09-09", name: "Admission Day" },
        { date: "2026-11-11", name: "Veterans Day" },
        { date: "2026-11-26", name: "Thanksgiving Day" },
        { date: "2026-11-27", name: "Day After Thanksgiving" },
        { date: "2026-12-25", name: "Christmas Day" },
      ],
      status: "researched",
      basis: CITY_2026_READ,
    },
    {
      year: 2026,
      list: "federal",
      citation: "5 U.S.C. § 6103(a)",
      days: [
        { date: "2026-01-01", name: "New Year's Day" },
        { date: "2026-01-19", name: "Birthday of Martin Luther King, Jr." },
        { date: "2026-02-16", name: "Washington's Birthday" },
        { date: "2026-05-25", name: "Memorial Day" },
        { date: "2026-06-19", name: "Juneteenth National Independence Day" },
        { date: "2026-07-04", name: "Independence Day" },
        { date: "2026-09-07", name: "Labor Day" },
        { date: "2026-10-12", name: "Columbus Day" },
        { date: "2026-11-11", name: "Veterans Day" },
        { date: "2026-11-26", name: "Thanksgiving Day" },
        { date: "2026-12-25", name: "Christmas Day" },
      ],
      status: "researched",
      basis: FEDERAL_DAYS_READ,
    },
    {
      year: 2026,
      list: "federal_observed",
      citation: FEDERAL_OBSERVED_CITED,
      days: [
        { date: "2026-01-01", name: "New Year's Day" },
        { date: "2026-01-19", name: "Birthday of Martin Luther King, Jr." },
        { date: "2026-02-16", name: "Washington's Birthday" },
        { date: "2026-05-25", name: "Memorial Day" },
        { date: "2026-06-19", name: "Juneteenth National Independence Day" },
        { date: "2026-07-03", name: "Independence Day (observed)" },
        { date: "2026-07-04", name: "Independence Day" },
        { date: "2026-09-07", name: "Labor Day" },
        { date: "2026-10-12", name: "Columbus Day" },
        { date: "2026-11-11", name: "Veterans Day" },
        { date: "2026-11-26", name: "Thanksgiving Day" },
        { date: "2026-12-25", name: "Christmas Day" },
      ],
      status: "researched",
      basis: FEDERAL_DAYS_READ,
    },

    {
      year: 2027,
      list: "federal",
      citation: "5 U.S.C. § 6103(a)",
      days: [
        { date: "2027-01-01", name: "New Year's Day" },
        { date: "2027-01-18", name: "Birthday of Martin Luther King, Jr." },
        { date: "2027-02-15", name: "Washington's Birthday" },
        { date: "2027-05-31", name: "Memorial Day" },
        { date: "2027-06-19", name: "Juneteenth National Independence Day" },
        { date: "2027-07-04", name: "Independence Day" },
        { date: "2027-09-06", name: "Labor Day" },
        { date: "2027-10-11", name: "Columbus Day" },
        { date: "2027-11-11", name: "Veterans Day" },
        { date: "2027-11-25", name: "Thanksgiving Day" },
        { date: "2027-12-25", name: "Christmas Day" },
      ],
      status: "researched",
      basis: FEDERAL_DAYS_READ,
    },
    {
      year: 2027,
      list: "federal_observed",
      citation: FEDERAL_OBSERVED_CITED,
      days: [
        { date: "2027-01-01", name: "New Year's Day" },
        { date: "2027-01-18", name: "Birthday of Martin Luther King, Jr." },
        { date: "2027-02-15", name: "Washington's Birthday" },
        { date: "2027-05-31", name: "Memorial Day" },
        { date: "2027-06-18", name: "Juneteenth National Independence Day (observed)" },
        { date: "2027-06-19", name: "Juneteenth National Independence Day" },
        { date: "2027-07-04", name: "Independence Day" },
        { date: "2027-07-05", name: "Independence Day (observed)" },
        { date: "2027-09-06", name: "Labor Day" },
        { date: "2027-10-11", name: "Columbus Day" },
        { date: "2027-11-11", name: "Veterans Day" },
        { date: "2027-11-25", name: "Thanksgiving Day" },
        { date: "2027-12-24", name: "Christmas Day (observed)" },
        { date: "2027-12-25", name: "Christmas Day" },
        { date: "2027-12-31", name: "New Year's Day 2028 (observed)" },
      ],
      status: "researched",
      basis: FEDERAL_DAYS_READ,
    },

    {
      year: 2027,
      list: "city",
      citation:
        "City of Oakland, holidays of 2027 as listed for street sweeping, but not Friday 18 June and Friday 24 December, which that list adds for a holiday on a Saturday: the City's staff have no day off for one, and the council's calendar has work on 18 June; Oakland Mun. Code § 2.20.070 \"holidays\"",
      days: [
        { date: "2027-01-01", name: "New Year's Day" },
        { date: "2027-01-18", name: "Martin Luther King Jr. Day" },
        { date: "2027-02-15", name: "Presidents Day" },
        { date: "2027-03-31", name: "Farmworkers Day" },
        { date: "2027-05-31", name: "Memorial Day" },
        { date: "2027-06-19", name: "Juneteenth" },
        { date: "2027-07-04", name: "Independence Day" },
        { date: "2027-07-05", name: "Independence Day (observed)" },
        { date: "2027-09-06", name: "Labor Day" },
        { date: "2027-09-09", name: "California Admission Day" },
        { date: "2027-11-11", name: "Veterans Day" },
        { date: "2027-11-25", name: "Thanksgiving Day" },
        { date: "2027-11-26", name: "Day After Thanksgiving" },
        { date: "2027-12-25", name: "Christmas Day" },
      ],
      status: "researched",
      basis: CITY_2027_READ,
    },
    {
      year: 2027,
      list: "judicial",
      citation:
        "Cal. Code Civ. Proc. § 135, as amended by Stats. 2026, ch. 596; Judicial Council, Holiday Schedule 2027",
      days: [
        { date: "2027-01-01", name: "New Year's Day" },
        { date: "2027-01-18", name: "Martin Luther King, Jr., Day" },
        { date: "2027-02-12", name: "Lincoln's Birthday" },
        { date: "2027-02-15", name: "Washington's Birthday" },
        { date: "2027-04-09", name: "Farmworkers Day (observed)" },
        { date: "2027-05-31", name: "Memorial Day" },
        { date: "2027-06-18", name: "Juneteenth (observed)" },
        { date: "2027-07-05", name: "Independence Day (observed)" },
        { date: "2027-09-06", name: "Labor Day" },
        { date: "2027-09-24", name: "Native American Day" },
        { date: "2027-11-11", name: "Veterans Day" },
        { date: "2027-11-25", name: "Thanksgiving Day" },
        { date: "2027-11-26", name: "Day after Thanksgiving" },
        { date: "2027-12-24", name: "Christmas Day (observed)" },
      ],
      status: "researched",
      basis: `${RECORDS_LAW_READ}; 2026-12-23 https://courts.ca.gov/about/court-holidays`,
    },
    {
      year: 2018,
      list: "judicial",
      citation: "Cal. Code Civ. Proc. § 135 (as in force in 2018); San Diego Super. Ct. holiday schedule 2018",
      days: [
        { date: "2018-01-01", name: "New Year's Day" },
        { date: "2018-01-15", name: "Martin Luther King Jr. Day" },
        { date: "2018-02-12", name: "Lincoln's Birthday" },
        { date: "2018-02-19", name: "Presidents' Day" },
        { date: "2018-03-30", name: "Cesar Chavez Day (observed)" },
        { date: "2018-05-28", name: "Memorial Day" },
        { date: "2018-07-04", name: "Independence Day" },
        { date: "2018-09-03", name: "Labor Day" },
        { date: "2018-10-08", name: "Columbus Day" },
        { date: "2018-11-12", name: "Veterans Day (observed)" },
        { date: "2018-11-22", name: "Thanksgiving" },
        { date: "2018-11-23", name: "Day after Thanksgiving" },
        { date: "2018-12-25", name: "Christmas Day" },
      ],
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
    {
      year: 2020,
      list: "judicial",
      citation: "Cal. Code Civ. Proc. § 135 (as in force in 2020); San Diego Super. Ct. holiday schedule 2020",
      days: [
        { date: "2020-01-01", name: "New Year's Day" },
        { date: "2020-01-20", name: "Martin Luther King Jr. Day" },
        { date: "2020-02-12", name: "Lincoln's Birthday" },
        { date: "2020-02-17", name: "Presidents' Day" },
        { date: "2020-03-31", name: "Cesar Chavez Day" },
        { date: "2020-05-25", name: "Memorial Day" },
        { date: "2020-07-03", name: "Independence Day (observed)" },
        { date: "2020-09-07", name: "Labor Day" },
        { date: "2020-10-12", name: "Columbus Day" },
        { date: "2020-11-11", name: "Veterans Day" },
        { date: "2020-11-26", name: "Thanksgiving" },
        { date: "2020-11-27", name: "Day after Thanksgiving" },
        { date: "2020-12-25", name: "Christmas Day" },
      ],
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
  ],

  address_form: {
    postal_code: { re: R`(\d{5})(?:-?\d{4})?` },
    region: {
      re: R`(?:C\.?A\.?|Calif(?:ornia|\.)?|U\.?S\.?A?\.?|United\s+States(?:\s+of\s+America)?|^(?:Alameda\s+County|County\s+of\s+Alameda))`,
      flags: "i",
    },
    // Another state by its letters; and, where nothing else stands between two commas, by its name, or another county.
    other_region: {
      re: R`(?:A[KLRZ]|C[OT]|D\.?C\.?|AS|DE|F[LM]|G[AU]|HI|I[ADLN]|K[SY]|LA|M[ADEHINOPST]|N[CDEHJMVY]|O[HKR]|P[ARW]|RI|S[CD]|T[NX]|UT|V[AIT]|W[AIVY]|^(?:Alabama|Alaska|Arizona|Arkansas|Colorado|Connecticut|Delaware|District\s+of\s+Columbia|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New\s+(?:Hampshire|Jersey|Mexico|York)|(?:North|South)\s+(?:Carolina|Dakota)|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode\s+Island|Tennessee|Texas|Utah|Vermont|(?:West\s+)?Virginia|Washington|Wisconsin|Wyoming|Canada|Mexico)|^[a-z][a-z.' -]*\s+County)`,
      flags: "i",
    },
    same_words: [
      ["street", "st"],
      ["avenue", "ave", "av"],
      ["boulevard", "blvd", "bl"],
      ["road", "rd"],
      ["drive", "dr"],
      ["lane", "ln"],
      ["court", "ct"],
      ["place", "pl"],
      ["parkway", "pkwy", "pky"],
      ["plaza", "plz"],
      ["loop", "lp"],
      ["park", "pk"],
      ["way", "wy"],
      ["crescent", "cres"],
      ["square", "sq"],
      ["terrace", "ter"],
      ["highway", "hwy"],
      ["circle", "cir"],
      ["north", "n"],
      ["south", "s"],
      ["east", "e"],
      ["west", "w"],
    ],
    basis: ADDRESSES_READ,
  },
  // The cities of Alameda County. Only Oakland's areas and addresses are held: the others' are published on sites that
  // could not be read, and every address in them is undetermined.
  localities: [
    { town: "Alameda", basis: CITIES_READ },
    { town: "Albany", basis: CITIES_READ },
    { town: "Berkeley", basis: CITIES_READ },
    { town: "Dublin", basis: CITIES_READ },
    { town: "Emeryville", basis: CITIES_READ },
    { town: "Fremont", basis: CITIES_READ },
    { town: "Hayward", basis: CITIES_READ },
    { town: "Livermore", basis: CITIES_READ },
    { town: "Newark", basis: CITIES_READ },
    {
      town: "Oakland",
      table: "oakland",
      // The City's data of 131 neighborhoods doesn't say who drew them or for what.
      neighborhoods: {
        title: "neighborhoods, as last changed 26 July 2024",
        publisher: "City of Oakland, open data portal",
        license: null,
        basis: "2026-12-23 https://data.oaklandca.gov/d/sb4q-6bkc",
      },
      // The portal's own districts are those of 2013. These are the lines in force since the last census.
      districts: {
        title: "Final Plan (F5), adopted by Resolution No. 22-004, 23 February 2022",
        publisher: "City of Oakland Redistricting Commission",
        license: null,
        basis:
          "2026-12-23 https://www.oaklandca.gov/Government/Boards-Commissions/Redistricting-Commission/Final-District-Map-Plan",
      },
      // An address first served with water since is not among them.
      points: {
        title: "ebmud-meters, as last changed 29 January 2013",
        publisher: "East Bay Municipal Utility District, on the City of Oakland's open data portal",
        license: "Creative Commons 1.0 Universal (Public Domain Dedication)",
        basis: "2026-12-23 https://data.oaklandca.gov/d/h6ar-qry5",
      },
      basis: CITIES_READ,
    },
    { town: "Piedmont", basis: CITIES_READ },
    { town: "Pleasanton", basis: CITIES_READ },
    { town: "San Leandro", basis: CITIES_READ },
    { town: "Union City", basis: CITIES_READ },
  ],

  public_registers: {
    words: [
      { word: "partial", is: "partial", basis: "UNMEASURED" },
      { word: "preliminary", is: "preliminary", basis: "UNMEASURED" },
      { word: "provisional", is: "preliminary", basis: "UNMEASURED" },
      { word: "final", is: "final", basis: "UNMEASURED" },
      { word: "amended", is: "amended", basis: "UNMEASURED" },
      { word: "revised", is: "amended", basis: "UNMEASURED" },
      { word: "q", is: "quarter", basis: "UNMEASURED" },
      { word: "year", is: "year", basis: "UNMEASURED" },
      { word: "contributions", is: "plain", basis: "UNMEASURED" },
      { word: "report", is: "plain", basis: "UNMEASURED" },
      { word: "list", is: "plain", basis: "UNMEASURED" },
    ],
  },
};
