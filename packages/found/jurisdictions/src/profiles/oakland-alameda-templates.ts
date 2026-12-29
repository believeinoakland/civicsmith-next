// The starter templates and the evidence standards of the first profile. No person wrote, reviewed or approved a
// template, so each is Civicsmith's, names what it rests on with the day and the address each was read, and carries
// the label. A point of law its sources do not settle is said in the notes, or left to counsel in a briefing. A letter's
// words avoid what a list of phrasings points out, so that what a member is asked to settle in it is their own; a
// briefing, which counsel alone reads, uses the law's own.
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
// canon:7j4qch — The starter set of templates is Civicsmith's own, not a member's work
// canon:xnx12s — A notice or demand asks only for what the rule requires, the remedy and the legal routes, and the system drafts nothing for the team's benefit
// canon:dt1s1b — A profile fact's basis is a dated reading of its source, or the entry recording the ruling it rests on
import type { JsonValue } from "../../contract.ts";

type Source = { readonly citation: string; readonly basis: string };
type Letter = {
  readonly id: string;
  readonly name: string;
  readonly use: "file" | "brief";
  readonly text: readonly string[];
  readonly notes: readonly string[];
  readonly sources: readonly Source[];
};

const readAt =
  (basis: string) =>
  (citation: string): Source => ({ citation, basis });

// The Legislature's own copy of the codes and the Constitution; it already holds what takes effect on 1 January 2027.
const CODES = "2026-12-23 https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip";
const code = readAt(CODES);
const ordinance = readAt(
  "2026-12-23 https://cao-94612.s3.us-west-2.amazonaws.com/documents/Item-6a-Oakland-Sunshine-Ordinance.pdf",
);
const staffGuide = readAt(
  "2026-12-23 https://www.oaklandca.gov/files/assets/city/v/1/city-attorney/documents/staff-guide-to-processing-public-records-requests_final.pdf",
);
const mediation = readAt(
  "2026-12-23 https://www.oaklandca.gov/Community/File-a-Complaint-Claim/Request-Mediation-of-your-Public-Records-Request",
);
const speaking = readAt(
  "2026-12-23 https://www.oaklandca.gov/Government/Meetings-Agendas/Submission-of-Public-Comment-and-Electronic-Speaker-Cards",
);
const hotline = readAt(
  "2026-12-23 https://www.oaklandca.gov/Community/File-a-Complaint-Claim/Report-Fraud-Waste-and-Abuse",
);
const cityStatement = readAt(
  "2026-12-23 https://www.oaklandca.gov/News-Releases/Mayor-Babara-Lee/Statement-from-Mayor-Barbara-Lee-on-Ending-Federal-Oversight-for-OPD",
);
const utilities = readAt("2026-12-23 https://docs.cpuc.ca.gov/PublishedDocs/Published/G000/M381/K267/381267826.PDF");
const federalCivil = readAt(
  "2026-12-23 https://www.uscourts.gov/sites/default/files/document/federal-rules-of-civil-procedure.pdf",
);
const EVIDENCE_RULES = "2026-12-23 https://www.uscourts.gov/sites/default/files/document/federal-rules-of-evidence.pdf";
const FOIA = "2026-12-26 https://uscode.house.gov/us/usc/t5/s552";
const foia = readAt(FOIA);
const civilRights = readAt("2026-12-23 https://uscode.house.gov/us/usc/t42/s1983");

const letter = ({ text, notes, ...rest }: Letter) => ({
  ...rest,
  version: 1,
  text: text.join("\n\n"),
  notes: notes.join("\n\n"),
  authored_by: "Civicsmith",
  contributors: [],
  reviews: [],
  basis: "entry mnvwe4",
});
/** A kind's templates, by purpose. */
const lettersOf = (byPurpose: { readonly [purpose: string]: Letter }): JsonValue =>
  Object.entries(byPurpose).map(([purpose, of]) => ({ purpose, ...letter(of) }));

const SIGNED = "{{team}}\n{{today}}";
const REACHED = "You can reach us at {{contact}}.";

const COPIES =
  "Where you hold a record in electronic form, please send it electronically: as {{form}}, if that is a format you have used to make copies for your own use or for another agency, and otherwise in a format in which you hold it (Government Code § 7922.570(b)).";
const COST =
  "We will pay the direct cost of duplication, or the fee a statute sets (Government Code § 7922.530(a)); for a copy of an electronic record, that is the direct cost of producing it in an electronic format (§ 7922.575(a)). Please tell us before you go ahead if the cost would be more than {{cost_limit}}, or if you would charge for compiling or extracting data or for programming (§ 7922.575(b)).";
const DENIAL =
  "If part of a record is exempt from disclosure, please release the rest of it (Government Code § 7922.525(b)). If you deny any part of this request, please say so in writing, with the exemption you rely on and the names and titles or positions of the people responsible (§§ 7922.000, 7922.540).";

const PURPOSE_NOTE =
  "Describe the records, and not why you want them: access may not be limited by the purpose of a request (Gov. Code § 7921.300).";
const PORTAL_NOTE =
  "The City takes requests through its online portal, and staff enter there those that arrive in another way. Expect what you ask to be public: when the portal was seen on 13 October 2026, it showed the words of requests to anyone, and the City's staff guide says that the records released are generally published there for anyone to see. The portal could not be read again when this was drafted. Before you send, see whether it also shows how to reach you. Record the request's number when you record the sending.";
const TIME_NOTE =
  "The time to answer changes on 1 January 2027. From then an agency has 10 business days from receiving a request, and may extend that by written notice by no more than 14 business days (Gov. Code § 7922.535, as amended by Stats. 2026, ch. 899). The City's staff guide of 2025 counts 10 days for the law before. The words read here do not say which count holds for a request received before that day and still open, so the letter names the section and no number.";
const MEDIATION_FIRST_NOTE =
  "The Commission's page says that mediation must be tried before a complaint to it or going to court. The ordinance says the Commission's process does not delay or limit remedies under the California Public Records Act (Oakland Mun. Code § 2.20.270(A)(3)). If you are thinking of going to court, ask a lawyer which holds for you.";
const PERSON_NOTE =
  "From 1 January 2027 an AI system is not a person who may make a request. A person may use one to help, if how much and how often they ask is reasonably consistent with ordinary participation by a person (Gov. Code § 7920.520(b)). A member sends this, as their own act.";
const RESTS_NOTE =
  "Say for each fact what it rests on: a public record, a record the team holds, or what a person told you. Do not call a fact shown by a record where it rests on somebody's word.";
const ORDINANCE_NOTE =
  "The ordinance was read in a copy that the City published in 2020. The City's current code online could not be read when this was drafted, so check there that these sections have not changed.";

const RECORDS_SOURCES = [
  code("Cal. Gov. Code § 7920.000 (the California Public Records Act)"),
  code("Cal. Gov. Code § 7920.520, as in effect from 1 January 2027 (who may ask)"),
  code("Cal. Gov. Code § 7921.300 (no limit by the purpose of a request)"),
  code("Cal. Gov. Code § 7922.000 (a withholding is justified)"),
  code("Cal. Gov. Code § 7922.525(b) (what is not exempt is released)"),
  code("Cal. Gov. Code § 7922.530(a) (copies, at the direct cost of duplication)"),
  code("Cal. Gov. Code § 7922.535, as in effect from 1 January 2027 (the time to answer, and its extension)"),
  code("Cal. Gov. Code § 7922.540 (a denial is in writing and names who is responsible)"),
  code("Cal. Gov. Code § 7922.570 (electronic records)"),
  code("Cal. Gov. Code § 7922.575 (the cost of an electronic copy)"),
  code("Cal. Gov. Code § 7922.600 (help to focus a request)"),
  staffGuide("City of Oakland, City Staff Guide for Handling Public Records Requests (2025), §§ 3 to 5"),
];

/** Requests for records, and what follows one. */
export const recordsRequestTemplates = lettersOf({
  initial: {
    id: "TPL-oakland-records-request",
    name: "Records request",
    use: "file",
    text: [
      "To the {{addressee_role}}:",
      "Under the California Public Records Act (Government Code § 7920.000 and following), {{team}} requests a copy of these public records:",
      "{{records}}",
      "They cover this period: {{period}}.",
      COPIES,
      DENIAL,
      "If this request is unclear or takes in more than it needs to, please help us focus it (Government Code § 7922.600).",
      "Please tell us, within the time that § 7922.535(a) sets, whether you hold records that can be disclosed and when we can expect them. If you need to extend that time, please send us the written notice that § 7922.535(b) describes, with the reasons and the day we can expect your determination.",
      COST,
      REACHED,
      SIGNED,
    ],
    notes: [PURPOSE_NOTE, PORTAL_NOTE, TIME_NOTE, PERSON_NOTE],
    sources: RECORDS_SOURCES,
  },
  immediate_disclosure: {
    id: "TPL-oakland-records-request-immediate",
    name: "Immediate Disclosure Request, for records already made public",
    use: "file",
    // The ordinance wants these three words across the top of the first page, so they open the letter.
    text: [
      "Immediate Disclosure Request",
      "To the {{addressee_role}}:",
      "This is an Immediate Disclosure Request under the Oakland Sunshine Ordinance (Oakland Municipal Code § 2.20.230). {{team}} requests a copy of these records, which have already been distributed to the public:",
      "{{records}}",
      "They cover this period: {{period}}.",
      "Please provide them within three business days. If you need more time, for one of the reasons the ordinance lists, please tell us so within those three business days (§ 2.20.230(A)), and send us your determination in writing within seven days of the date of this request (§ 2.20.230(B)).",
      COPIES,
      "If you withhold anything, please justify it in writing, as § 2.20.250 describes, and release the rest (§ 2.20.240).",
      COST,
      REACHED,
      SIGNED,
    ],
    notes: [
      'Use this only for City records that were distributed to the public before, such as past agendas and the papers that went with them (Oakland Mun. Code § 2.20.230(C)). For any other record, use "Records request".',
      'The words "Immediate Disclosure Request" must stand across the top of the first page, and on any envelope the request goes in (§ 2.20.230(B)). Check the page before you send it.',
      "Give a telephone number, an email address or a fax number at which you can be reached. Without one, or without those words, the request is answered as an ordinary one (§ 2.20.230(B)).",
      "No reason need be given (§ 2.20.230(D)).",
      ORDINANCE_NOTE,
      PORTAL_NOTE,
      PERSON_NOTE,
    ],
    sources: [
      ordinance("Oakland Mun. Code § 2.20.230 (Immediate Disclosure Request)"),
      ordinance("Oakland Mun. Code § 2.20.240 (minimum withholding)"),
      ordinance("Oakland Mun. Code § 2.20.250 (justification for withholding)"),
      code("Cal. Gov. Code § 7920.520, as in effect from 1 January 2027 (who may ask)"),
      code("Cal. Gov. Code § 7922.530(a) (copies, at the direct cost of duplication)"),
      code("Cal. Gov. Code § 7922.570 (electronic records)"),
      code("Cal. Gov. Code § 7922.575 (the cost of an electronic copy)"),
      staffGuide("City of Oakland, City Staff Guide for Handling Public Records Requests (2025), §§ 3 to 5"),
    ],
  },
  follow_up: {
    id: "TPL-oakland-records-follow-up",
    name: "Follow-up on a records request",
    use: "file",
    text: [
      "To the {{addressee_role}}:",
      "{{team}} asks how its public records request stands: {{reference}}. It asked for these records:",
      "{{records}}",
      "These are the dates we have for it: {{dates}}.",
      "Please tell us:",
      "1. whether the request seeks records you hold that can be disclosed, and when you estimate we will have them (Government Code § 7922.535(a));",
      "2. if you extended the time to answer, the reasons, and the day we can expect your determination (§ 7922.535(b));",
      "3. if you deny any part of it, which part, the exemption you rely on, and the names and titles or positions of the people responsible (§§ 7922.000, 7922.540).",
      "If some of the records are ready, please send those now. If narrowing the request would help, please tell us how (§ 7922.600).",
      REACHED,
      SIGNED,
    ],
    notes: [
      "This asks how the request stands, and says nothing of whether a rule was broken. For the reference, give the request's number and the day it was sent.",
      TIME_NOTE,
      "For a request to a City department, the Public Ethics Commission mediates where a request was denied, and counts among denials one that waited past the legal time. Its form, and what is sent with it, become public.",
      MEDIATION_FIRST_NOTE,
      PERSON_NOTE,
    ],
    sources: [
      code("Cal. Gov. Code § 7920.520, as in effect from 1 January 2027 (who may ask)"),
      code("Cal. Gov. Code § 7922.000 (a withholding is justified)"),
      code("Cal. Gov. Code § 7922.535, as in effect from 1 January 2027 (the time to answer, and its extension)"),
      code("Cal. Gov. Code § 7922.540 (a denial is in writing and names who is responsible)"),
      code("Cal. Gov. Code § 7922.600 (help to focus a request)"),
      staffGuide("City of Oakland, City Staff Guide for Handling Public Records Requests (2025), § 5"),
      mediation("Oakland Public Ethics Commission, Request Mediation of your Public Records Request"),
      ordinance("Oakland Mun. Code § 2.20.270 (the Public Ethics Commission's process)"),
    ],
  },
  reconsideration: {
    id: "TPL-oakland-records-reconsideration",
    name: "Asking the office to look again at a denial",
    use: "file",
    text: [
      "To the {{addressee_role}}:",
      "You denied all or part of {{team}}'s public records request: {{reference}}. We ask you to look at that decision again. It concerns these records:",
      "{{records}}",
      "Our reasons are these:",
      "{{account}}",
      "An agency justifies withholding a record by showing that it is exempt under an express provision of the California Public Records Act, or that on the facts of the case the public interest served by not disclosing it clearly outweighs the public interest served by disclosing it (Government Code § 7922.000). For each record you still withhold, please tell us which of the two you rely on, with the provision or the facts.",
      "Please release every part that is not exempt (§ 7922.525(b)), and give us the names and titles or positions of the people responsible for what is still denied (§ 7922.540(b)).",
      REACHED,
      SIGNED,
    ],
    notes: [
      "Answer the reasons the office gave, one by one. For the reference, give the request's number, the day it was sent and the day of the denial.",
      "None of the sections read gives an appeal within the agency, or says that asking again changes any time to go to court. If you are thinking of a petition, ask a lawyer about time before you wait for an answer.",
      "Where the request was to a City department, you can add that the Oakland Sunshine Ordinance wants a withholding justified in writing with its legal authority, and each redaction keyed to its justification (Oakland Mun. Code §§ 2.20.240, 2.20.250). You can also ask the Public Ethics Commission to mediate; its form becomes public.",
      MEDIATION_FIRST_NOTE,
      ORDINANCE_NOTE,
      PERSON_NOTE,
    ],
    sources: [
      code("Cal. Gov. Code § 7920.520, as in effect from 1 January 2027 (who may ask)"),
      code("Cal. Gov. Code § 7922.000 (a withholding is justified)"),
      code("Cal. Gov. Code § 7922.525(b) (what is not exempt is released)"),
      code("Cal. Gov. Code § 7922.540 (a denial is in writing and names who is responsible)"),
      ordinance("Oakland Mun. Code §§ 2.20.240, 2.20.250, 2.20.270 (withholding, and mediation)"),
      mediation("Oakland Public Ethics Commission, Request Mediation of your Public Records Request"),
    ],
  },
});

const AGENCY_RULES_NOTE =
  "Each federal agency publishes its own rules on where and how it takes requests and appeals, and Civicsmith holds none of them. Look them up on the agency's own site before you send this. The City's portal takes no request for a federal agency's records.";

/** Requests for a federal agency's records, and the appeal of what it decides. */
export const federalRecordsRequestTemplates = lettersOf({
  initial: {
    id: "TPL-federal-records-request",
    name: "Records request to a federal agency",
    use: "file",
    text: [
      "To the {{addressee_role}}:",
      "Under the Freedom of Information Act (5 U.S.C. § 552), {{team}} requests a copy of these records:",
      "{{records}}",
      "They cover this period: {{period}}.",
      "Please send us the records as {{form}}, if you can readily reproduce them in that form (§ 552(a)(3)(B)).",
      "If part of a record is exempt, please release the rest of it, and show which exemption each deletion rests on (§ 552(b)). If you decide not to comply with any part of this request, please give us your reasons (§ 552(a)(6)(A)(i)).",
      "Please tell us your determination within the time that § 552(a)(6)(A)(i) sets. If unusual circumstances call for more, please send us the written notice that § 552(a)(6)(B)(i) describes, with the day we can expect your determination.",
      "Please tell us before you go ahead if the fees would be more than {{cost_limit}}.",
      REACHED,
      SIGNED,
    ],
    notes: [
      AGENCY_RULES_NOTE,
      "Use this only for an agency of the federal executive branch, or an independent regulatory agency. The Act does not reach Congress, the federal courts, or any state or local body; for a state or local body, use the public records request.",
      "Describe the records well enough for the agency to find them (§ 552(a)(3)(A)).",
      "Fees are waived or reduced where disclosing the records is in the public interest because it is likely to contribute significantly to public understanding of the operations or activities of the government, and is not primarily in the requester's commercial interest (§ 552(a)(4)(A)(iii)). If that holds here, ask for it and say why.",
      "The agency has 20 working days, not counting Saturdays, Sundays and legal public holidays. They start when the part of the agency that is to answer first receives the request, and no later than ten days after any part that its rules name to take requests does (§ 552(a)(6)(A)).",
    ],
    sources: [
      foia("5 U.S.C. § 552(a)(3)(A), (B) (who may ask, how, and in what form)"),
      foia("5 U.S.C. § 552(a)(4)(A)(iii) (fees waived or reduced)"),
      foia("5 U.S.C. § 552(a)(6)(A), (B) (the time to answer, and its extension)"),
      foia("5 U.S.C. § 552(b) (exemptions, and what is not exempt is released)"),
      foia("5 U.S.C. § 552(f)(1) (what an agency is)"),
      readAt("2026-12-26 https://uscode.house.gov/us/usc/t5/s551")("5 U.S.C. § 551(1) (what an agency is)"),
    ],
  },
  reconsideration: {
    id: "TPL-federal-records-appeal",
    name: "Appeal of a federal agency's denial",
    use: "file",
    text: [
      "To the {{addressee_role}}:",
      "This is an appeal under the Freedom of Information Act (5 U.S.C. § 552(a)(6)(A)). The agency denied all or part of {{team}}'s request: {{reference}}. It concerns these records:",
      "{{records}}",
      "Our reasons are these:",
      "{{account}}",
      "Please release every part that can reasonably be separated from what is exempt (§ 552(b)).",
      "Please send us your determination within the time that § 552(a)(6)(A)(ii) sets. If you uphold any part of the denial, please tell us of the provisions for judicial review, as that clause requires.",
      REACHED,
      SIGNED,
    ],
    notes: [
      AGENCY_RULES_NOTE,
      "Send this within the time that the determination states, which is at least 90 days from its date (§ 552(a)(6)(A)(i)). It goes to the head of the agency, or to whom the determination says.",
      "Answer the reasons the agency gave, one by one. For the reference, give the request's number, the day it was sent and the day of the determination.",
      "The agency's FOIA Public Liaison and the Office of Government Information Services help to settle disputes (§ 552(a)(6)(A)(i)). The section doesn't say that asking them gives more time to appeal.",
      "If you are thinking of going to court, ask a lawyer first.",
    ],
    sources: [
      foia("5 U.S.C. § 552(a)(6)(A) (the time to appeal, and to decide an appeal)"),
      foia("5 U.S.C. § 552(b) (exemptions, and what is not exempt is released)"),
    ],
  },
});

/** The choices a responsible party answers a finding with, which the law gives those who answer a grand jury. */
const ANSWERING_FINDINGS = code("Cal. Penal Code § 933.05(a) (how an agency answers a grand jury's finding)");

export const requestForCommentTemplates = lettersOf({
  initial: {
    id: "TPL-oakland-request-for-comment",
    name: "Request for comment",
    use: "file",
    text: [
      "To the {{addressee_role}}:",
      "{{team}} is preparing an account that concerns {{addressee_body}}, and asks for your comment before it is finished. These are the points it makes, and our questions:",
      "{{account}}",
      "For each point, please tell us whether you agree with it, or disagree with all or part of it. Where you disagree, please say with which part and why, and send us the record that shows it.",
      "Please tell us too of anything a fair reader should know that is missing.",
      REACHED,
      SIGNED,
    ],
    notes: [
      "Number the points, and give for each the record it rests on. Ask what you do not know, and do not write it as if you knew.",
      "The letter goes out with a line saying that the answer may be quoted unless it says otherwise, and with the day an answer is asked by, so neither is repeated in the words.",
      "The choices it offers are those the law gives a public agency that answers a civil grand jury's findings. Nothing obliges an office to answer this letter.",
    ],
    sources: [
      ANSWERING_FINDINGS,
      code("Cal. Penal Code § 933.05(d) (findings read over with those they concern before release)"),
    ],
  },
});

export const grandJuryTemplates = lettersOf({
  initial: {
    id: "TPL-oakland-grand-jury",
    name: "Complaint to the civil grand jury",
    use: "file",
    text: [
      "To the {{addressee_role}}:",
      "{{team}} asks the civil grand jury to look into the matter described here.",
      "What was done, and when: {{act}}; {{act_day}}.",
      "What happened, in order:",
      "{{account}}",
      "The law or policy that applies:",
      "{{norms}}",
      "What we found:",
      "{{findings}}",
      "{{statement}}",
      "The grand jury may investigate and report on a city or a joint powers agency in the county (Penal Code § 925a), on the county's own offices (§ 925), and on a special-purpose assessing or taxing district (§ 933.5). If it finds that something needs putting right, we ask it to consider this:",
      "{{remedy}}",
      REACHED,
      SIGNED,
    ],
    notes: [
      "The grand jury has a complaint form of its own. Neither the form nor its instructions could be read when this was drafted, so get them from the grand jury first (grandjury.acgov.org), follow them, and put these words where they fit.",
      RESTS_NOTE,
      "The records this rests on are listed after the letter, if you give any.",
      "Name the office and what it did, and keep to what the records show. A grand jury reports only on its own investigation (Penal Code § 939.9), and its findings must be supported by documented evidence (§ 916), so documents help it most.",
      "Jurors keep their proceedings secret (§§ 924.1, 924.2), and evidence that is released must not show who gave it (§ 929). Those sections bind the grand jury. They do not say what follows if you publish the complaint yourself.",
      "None of the sections read obliges the grand jury to take up a complaint, or to tell you what it decided.",
    ],
    sources: [
      code("Cal. Penal Code § 916 (findings are supported by documented evidence)"),
      code("Cal. Penal Code §§ 924.1, 924.2, 929 (secrecy)"),
      code("Cal. Penal Code § 925 (the county's offices)"),
      code("Cal. Penal Code § 925a (cities and joint powers agencies)"),
      code("Cal. Penal Code § 933.5 (special-purpose districts)"),
      code("Cal. Penal Code § 939.9 (reports only on its own investigation)"),
    ],
  },
});

export const controllerReferralTemplates = lettersOf({
  initial: {
    id: "TPL-oakland-controller-referral",
    name: "Referral to the State Controller",
    use: "file",
    text: [
      "To the {{addressee_role}}:",
      "{{team}} refers to your office the matter described here: {{act}}; {{act_day}}.",
      "What it is about:",
      "{{account}}",
      "The law or policy that applies:",
      "{{norms}}",
      "What we found:",
      "{{findings}}",
      "{{statement}}",
      "We send it to you because it may bear on one of these powers of your office: over a county's, city's or district's financial report that was not made in the time, form and manner required, or that there is reason to believe is false, incomplete or incorrect (Government Code § 12464(a)); over an audit report owed to you and not submitted (§ 12410.5); over whether a local agency's controls are adequate to detect and prevent financial errors and fraud (§ 12422.5(e)); or over a payment of state money (§ 12410).",
      "Please tell us whether your office will look into it and, if it belongs with another office, which one.",
      REACHED,
      SIGNED,
    ],
    notes: [
      "The law cited does not say whether, or how, the Controller takes a referral from the public. The office's website could not be read when this was drafted. Ask the office where to send this.",
      "In the paragraph on the office's powers, keep only the one your matter bears on. The power over a local agency's controls does not reach a school district (Gov. Code § 12422.5(f)).",
      RESTS_NOTE,
      "For fraud, waste or abuse in the City itself, the City Auditor keeps a confidential hotline. It gives no updates and no conclusions, and warns that speaking of a report to others may put its confidentiality at risk.",
    ],
    sources: [
      code("Cal. Gov. Code § 12410 (state money)"),
      code("Cal. Gov. Code § 12410.5 (audit reports of local agencies)"),
      code("Cal. Gov. Code § 12422.5 (controls at local agencies)"),
      code("Cal. Gov. Code § 12464(a) (financial reports of counties, cities and districts)"),
      hotline("City of Oakland, Report Fraud, Waste and Abuse"),
    ],
  },
});

export const publicCommentTemplates = lettersOf({
  initial: {
    id: "TPL-oakland-public-comment",
    name: "Public comment on an agenda item",
    use: "file",
    text: [
      "To {{addressee_body}}, on {{reference}}:",
      "{{team}} offers these facts on this item.",
      "{{account}}",
      "They rest on this:",
      "{{findings}}",
      "The law or policy that applies to it:",
      "{{norms}}",
      SIGNED,
    ],
    notes: [
      "For the reference, give the meeting's day and the item's number and title on its agenda.",
      RESTS_NOTE,
      "Keep to facts and the rules that apply. A member who wants to say how the body should vote speaks as themselves, and not for the team.",
      "At a regular meeting the public may speak on an item before or while it is considered, and on anything else within the body's subject matter; an item a committee already heard in public may be left out, with exceptions. At a special meeting, only on what its notice describes (Gov. Code § 54954.3(a)).",
      "A body may limit the time for each speaker, and gives at least twice that to one who uses a translator, unless it translates while they speak (§ 54954.3(b)). Read your words aloud against the time the agenda gives. The body may not prohibit criticism of what it does (§ 54954.3(c)).",
      "For the City Council and its committees, the City asks for a speaker card for each item, and asks that written comment through its calendar come at least 24 hours before the meeting. Follow the face of the agenda, which governs. Other bodies have their own ways.",
    ],
    sources: [
      code("Cal. Gov. Code § 54954.3 (the public's right to address a body)"),
      speaking("City of Oakland, Submission of Public Comment and Electronic Speaker Cards"),
    ],
  },
});

export const mediaTemplates = lettersOf({
  initial: {
    id: "TPL-oakland-media",
    name: "Letter to a news outlet",
    use: "file",
    text: [
      "To {{addressee_described}}:",
      "{{team}} is writing to you about {{act}} ({{act_day}}).",
      "What we know of it:",
      "{{account}}",
      "It rests on this:",
      "{{findings}}",
      "The law or policy that applies:",
      "{{norms}}",
      "We can answer questions on how we found this.",
      REACHED,
      SIGNED,
    ],
    notes: [
      RESTS_NOTE,
      "If you offer to send the outlet a record, first see that it can be shared: one that is confidential, or that a person gave you in trust, can't be offered.",
      "Say in the account whether the office was asked for comment and what it answered, in its own words, and what is still uncertain.",
      "The terms you give the outlet, such as a day before which nothing is to be published, are set on the action and printed with the letter.",
      "The form, with what happened first, then what was said and by whom, follows a news release of the City read as an example. No rule sets one.",
    ],
    sources: [
      cityStatement(
        "City of Oakland, Statement from Mayor Barbara Lee on Ending Federal Oversight for OPD (September 29, 2026), read as an example of form",
      ),
    ],
  },
});

/** The four answers the law gives an agency to a grand jury's recommendation, which the offer to fix asks for. */
const ANSWERING_RECOMMENDATIONS = code(
  "Cal. Penal Code § 933.05(b) (how an agency answers a grand jury's recommendation)",
);

/** What documents a possible infraction, and what offers the chance to fix it. */
// canon:d349za — Documenting an infraction: an account for an audience, drafted or assembled, sent to invite a response
// canon:0a4ywc — Every plan for an infraction offers the violating party the chance to fix and remediate
export const infractionTemplates = lettersOf({
  account: {
    id: "TPL-oakland-account",
    name: "Account of what happened",
    use: "file",
    text: [
      "To {{addressee_described}}:",
      "{{team}} has put together this account of {{act}} ({{act_day}}).",
      "What was done:",
      "{{account}}",
      "The law or policy that applies:",
      "{{norms}}",
      "How the two compare, in what we found:",
      "{{findings}}",
      "If you know that any of this is wrong or incomplete, please tell us which part and why, and send us the record that shows it. If you agree with some of it and not the rest, please say with which part you disagree.",
      REACHED,
      SIGNED,
    ],
    notes: [
      RESTS_NOTE,
      "Say what is still uncertain where it comes up, and what would settle it.",
      "Before the office receives this, think of whether a confidential complaint, or a deadline, should come first.",
      "The answer it asks for has the form the law gives a public agency that answers a civil grand jury's findings. Nothing obliges anyone to answer it.",
    ],
    sources: [ANSWERING_FINDINGS],
  },
  chance_to_fix: {
    id: "TPL-oakland-chance-to-fix",
    name: "Offer of the chance to put it right",
    use: "file",
    text: [
      "To the {{addressee_role}}:",
      "{{team}} writes to give {{addressee_body}} the chance to put right what is described here.",
      "What was done, and when: {{act}}; {{act_day}}.",
      "The law or policy that applies:",
      "{{norms}}",
      "What we found:",
      "{{findings}}",
      "{{statement}}",
      "What putting it right, and remedying what came of it, would look like:",
      "{{remedy}}",
      "The dates that bear on it: {{dates}}.",
      "For each of these, please tell us whether it has been done; whether it will be, and by when; whether it needs more study, of what, and by when; or whether it will not be done, and why.",
      "If any of the facts above are wrong, please tell us which, and send us the record that shows it.",
      REACHED,
      SIGNED,
    ],
    notes: [
      RESTS_NOTE,
      "Ask only for what the rule requires, and for what remedies the harm. Ask for nothing for the team or its members.",
      "Where a law sets how such a notice must be made, this letter does not meet it. Under the Brown Act, use the demand to cure or correct, which has its own times.",
      "The four answers it asks for are those the law gives a public agency that answers a civil grand jury's recommendation. Nothing obliges an office to answer this letter.",
    ],
    sources: [
      ANSWERING_RECOMMENDATIONS,
      code("Cal. Gov. Code § 54960.1(b), (c) (the demand the Brown Act sets, which this letter is not)"),
    ],
  },
});

// canon:bgzrrs — When the violating party fixes the act, recognition is offered
// canon:qnq3rg — Recognition may name staff in their official roles without consent, with a one-time reminder that thanks names them publicly
export const thanksTemplates = lettersOf({
  initial: {
    id: "TPL-oakland-thanks",
    name: "Letter of thanks",
    use: "file",
    text: [
      "To the {{addressee_role}}:",
      "{{team}} thanks {{addressee_body}} for this: {{act}}; {{act_day}}.",
      "What was done, and what it changed:",
      "{{account}}",
      "Thank you to everyone whose work brought it about.",
      "{{statement}}",
      SIGNED,
    ],
    notes: [
      "Say what was done, plainly, and rest it on the record. Ask for nothing here, and leave other matters for another letter.",
      "Your own words don't say that a rule was followed. To thank for that, have the action carry Civicsmith's statement: it stands here with the part of the rule it speaks of and what wasn't looked at.",
      "You may name staff by their official roles. What is published thanks them publicly.",
      "The City's own statement, read as an example, thanks people and offices by name. No rule sets a form.",
    ],
    sources: [
      cityStatement(
        "City of Oakland, Statement from Mayor Barbara Lee on Ending Federal Oversight for OPD (September 29, 2026), read as an example of public thanks",
      ),
    ],
  },
});

export const brownActDemandTemplates = lettersOf({
  initial: {
    id: "TPL-oakland-brown-act-demand",
    name: "Demand to cure or correct under the Brown Act",
    use: "file",
    text: [
      "To the {{addressee_role}}:",
      "Under Government Code § 54960.1, {{team}} demands that {{addressee_body}} cure or correct the action described here.",
      "The action challenged: {{act}}, taken on {{act_day}}.",
      "The nature of the alleged violation, with the section it concerns:",
      "{{norms}}",
      "The facts:",
      "{{account}}",
      "{{statement}}",
      "What would cure or correct it:",
      "{{remedy}}",
      "Within 30 days of receiving this demand, the legislative body is to cure or correct the action and tell us in writing what it did, or to tell us in writing that it has decided not to (§ 54960.1(c)(2)).",
      "Please send the answer to {{contact}}.",
      SIGNED,
    ],
    notes: [
      "Have a lawyer read this before it goes. The times are short, and missing one ends the right to go to court.",
      "This demand serves only for an action taken contrary to § 54953, 54954.2, 54954.5, 54954.6, 54956 or 54956.5 (§ 54960.1(b)). It must be in writing, and clearly describe the action and the nature of the alleged violation. For any other section, such as one on serial meetings, the law sets a different letter, to cease and desist, with times and a way of delivery of its own (§ 54960.2). This is not that letter.",
      "It must be made within 90 days of the action, or within 30 days where the action was taken in open session but contrary to § 54954.2, on agendas (§ 54960.1(c)(1)). Keep proof of the day it was received.",
      "A court action must begin within 15 days of receiving the body's written decision, or of the end of its 30 days, whichever comes first. If the body does nothing in its 30 days, that is a decision not to cure (§ 54960.1(c)(3), (4)).",
      "Some actions are not undone even so, such as one in substantial compliance, one on bonds, one that made a contract somebody relied on in good faith, and one on collecting a tax (§ 54960.1(d)).",
      "The sections read let the district attorney or any interested person make the demand. They do not say whether a team is one.",
    ],
    sources: [
      code("Cal. Gov. Code § 54960.1 (the demand to cure or correct, and its times)"),
      code("Cal. Gov. Code § 54960.2 (the letter to cease and desist, which this is not)"),
      code("Cal. Gov. Code § 54954.2, as in effect from 1 January 2027 (agendas)"),
      code("Cal. Gov. Code § 54956 (special meetings)"),
    ],
  },
});

export const partyParticipationTemplates = lettersOf({
  initial: {
    id: "TPL-oakland-party-status-cpuc",
    name: "Motion for party status at the California Public Utilities Commission",
    use: "file",
    text: [
      "BEFORE THE PUBLIC UTILITIES COMMISSION\nOF THE STATE OF CALIFORNIA",
      "{{reference}}",
      "MOTION OF {{team}} FOR PARTY STATUS",
      "Under Rule 1.4(a)(4) of the Commission's Rules of Practice and Procedure, {{team}} moves to become a party to this proceeding.",
      "1. For whom the motion is made, and the interest in the proceeding (Rule 1.4(b)(1)). This motion is made on behalf of {{team}}. Its interest in the proceeding is this:",
      "{{interest}}",
      "2. The factual and legal contentions {{team}} intends to make, and how they are reasonably pertinent to the issues already presented (Rule 1.4(b)(2)):",
      "{{account}}",
      "3. The ruling requested. {{team}} asks to be made a party to this proceeding.",
      "Dated: {{today}}",
      "Signature:",
      "{{signer}}",
      "{{contact}}",
    ],
    notes: [
      "Whether to become a party is your decision, and Civicsmith says nothing on it. A party is bound by the venue's rules. Anyone may instead comment in writing on a proceeding without becoming a party (Rule 1.18).",
      "Have a lawyer read this before it is filed. It serves only for the Public Utilities Commission. In a court, and at other agencies, counsel drafts it.",
      "For the reference, copy the proceeding's caption and docket number as the Commission prints them. The first page carries the heading, the caption to the left, the docket number to its right, and the title below, with a blank space at the upper right for a stamp (Rule 1.6).",
      "The signer signs, and gives their name and office in the team, the day, their address and telephone number, and an email address if they accept service by email (Rule 1.8(a)). Signing certifies that the facts are true to the best of their knowledge after reasonable inquiry, that the contentions are warranted by law or a good-faith argument, and that they may sign for the team (Rule 1.8(b)). For an association or a corporation, an officer signs (Rule 1.8(c)).",
      "The text is in type of at least 12 points, and footnotes of at least 11, with one and a half or double spacing, on numbered pages of 8 1/2 by 11 inches. The left margin is at least 1 inch and the right at least 1/2 inch, both sides of the paper are used where practicable, and a document of more than one page is bound on the left side or at the upper left corner (Rule 1.5).",
      "On paper, it goes to the Commission's Docket Office, 505 Van Ness Avenue, San Francisco, California 94102, with an original and six copies, or an original and three once the proceeding has an Administrative Law Judge. Electronically, it goes through the Commission's Electronic Filing System as a searchable PDF/A, with the certificate of service as a separate attachment; the filer looks for the notice that it was received (Rule 1.13).",
      "The motion is filed and served, with a certificate of service, and responses may come within 15 days of the service (Rules 1.13, 11.1). The Administrative Law Judge may deny party status, or limit it (Rule 1.4(c)).",
      "The rules were read in their edition of May 2021. Check the Commission's website for a later one.",
    ],
    sources: [
      utilities("California Public Utilities Commission, Rules of Practice and Procedure (May 2021), rule 1.4"),
      utilities("The same, rules 1.5, 1.6, 1.8 and 1.13 (form, signature and filing)"),
      utilities("The same, rule 1.18 (comment by the public)"),
      utilities("The same, rule 11.1 (motions)"),
    ],
  },
});

/** A briefing for counsel: what the record holds, then what the law read says that counsel would confirm. */
// canon:w37m75 — At tier 3 counsel drafts and files, and tier 3 filing templates are excluded from evidence packages
// canon:20c81h — Certification of an output by a licensed professional, and court-petition templates, are not yet offered
const briefing = (id: string, about: string, points: readonly string[], sources: readonly Source[]) =>
  lettersOf({
    initial: {
      id,
      name: `Briefing for counsel: ${about}`,
      use: "brief",
      text: [
        `For counsel. This sets out what {{team}} holds on a matter that may concern ${about}. It asserts no claim, and is not for filing.`,
        "The act, and when: {{act}}; {{act_day}}.",
        "The law or policy {{team}} has looked at:",
        "{{norms}}",
        "What the record shows:",
        "{{findings}}",
        "What happened since, what the office has said, and what is not known:",
        "{{account}}",
        "The dates that {{team}} knows of: {{dates}}.",
        `What the law says that seems to bear on it, for counsel to confirm:\n${points.map((p) => `- ${p}`).join("\n")}`,
        "Please tell us first whether any time to act is running, and what should not be said or sent meanwhile.",
        REACHED,
        SIGNED,
      ],
      notes: [
        "Counsel drafts and files. This only tells them what you know, and it is part of a packet that is never filed or published.",
        "The points of law come from the text of the laws named. No court decision was read, and one may change what they mean. Leave out any that does not fit your matter.",
      ],
      sources,
    },
  });

export const recordsPetitionTemplates = briefing(
  "TPL-oakland-brief-records-petition",
  "enforcing a public records request",
  [
    "Any person may ask a court for injunctive or declarative relief or a writ of mandate to enforce the right to inspect or receive a public record (Gov. Code § 7923.000), by verified petition to the superior court of the county where the records are (§ 7923.100).",
    "The agency justifies what it withholds (§ 7922.000).",
    "A requester who prevails is awarded costs and reasonable attorney's fees; so is the agency where the case is clearly frivolous (§ 7923.115).",
    "Under the City's ordinance, proceedings come after the Public Ethics Commission's administrative review (Oakland Mun. Code § 2.20.270(B)(1)), which does not limit remedies under the state act (§ 2.20.270(A)(3)). The Commission's page says that mediation comes before going to court. Whether that binds a petition under the state act alone is for counsel.",
    "None of the sections read sets a time to file.",
  ],
  [
    code("Cal. Gov. Code § 7922.000"),
    code("Cal. Gov. Code §§ 7923.000, 7923.100, 7923.115"),
    ordinance("Oakland Mun. Code § 2.20.270"),
    mediation("Oakland Public Ethics Commission, Request Mediation of your Public Records Request"),
  ],
);

export const assessmentChallengeTemplates = briefing(
  "TPL-oakland-brief-assessment-challenge",
  "a tax, an assessment or a property-related fee",
  [
    "The agency has the burden of showing that an assessment gives the property a special benefit, and is proportional to it (Cal. Const. art. XIII D, § 4(f)), and that a property-related fee complies with article XIII D (§ 6(b)).",
    "Where the agency followed the procedure of Gov. Code § 53759.1(c), nobody may sue over a water or sewer fee or a special assessment under article XIII D without having objected in writing, with the grounds, in the time the agency set (§ 53759.1(b)). Whether anyone did, and when, matters.",
    "An action over a water or sewer fee begins within 120 days of the later of its effective date and its final passage, where no other statute sets the time (§ 53759).",
    "A general tax needs a majority vote (art. XIII C, § 2(b)), and a special tax two-thirds (§ 2(d)). Whether the second holds for a tax proposed by initiative turns on court decisions not read here.",
    "Other times to sue may be shorter, and are not given here.",
  ],
  [
    code("Cal. Const. art. XIII C, § 2"),
    code("Cal. Const. art. XIII D, §§ 4, 6"),
    code("Cal. Gov. Code § 53759"),
    code("Cal. Gov. Code § 53759.1"),
  ],
);

export const taxpayerActionTemplates = briefing(
  "TPL-oakland-brief-taxpayer-action",
  "an unlawful expenditure or waste of public money",
  [
    "A resident, or a corporation, who owes a tax that funds the local agency, or paid one within a year before, may sue to restrain an illegal expenditure or waste of its money or injury to its property (Code Civ. Proc. § 526a(a)). Who in the team lives, works, owns property or goes to school there, and what tax they paid and when, matters (§ 526a(d)(2)).",
    "No injunction stops the sale of municipal bonds for public improvements or utilities (§ 526a(b)).",
    "Where a law lets a matter be validated, an interested person may sue only within 60 days (§§ 860, 863).",
    "A court may award attorney's fees to a party whose action enforced an important right affecting the public interest (§ 1021.5).",
  ],
  [
    code("Cal. Code Civ. Proc. § 526a"),
    code("Cal. Code Civ. Proc. §§ 860, 863"),
    code("Cal. Code Civ. Proc. § 1021.5"),
  ],
);

export const consentDecreeMotionTemplates = briefing(
  "TPL-oakland-brief-consent-decree",
  "a federal consent decree",
  [
    "An order that grants relief for someone who is not a party is enforced as it is for a party (Fed. R. Civ. P. 71). Whether this decree does so is in its text.",
    "Someone who is not a party may move to intervene, on timely motion, with the grounds and a pleading (Rule 24).",
    "Relief from a judgment is open to a party, where it has been satisfied, released or discharged, or applying it prospectively is no longer equitable (Rule 60(b)(5)).",
    "On the Oakland Police Department's Negotiated Settlement Agreement, the City said on September 29, 2026 that the court had found substantial compliance, and that a final order of dismissal would come in the coming months. See the docket for whether the decree still stands.",
  ],
  [
    federalCivil("Fed. R. Civ. P. 24, 60 and 71"),
    cityStatement(
      "City of Oakland, Statement from Mayor Barbara Lee on Ending Federal Oversight for OPD (September 29, 2026)",
    ),
  ],
);

export const constitutionalClaimTemplates = briefing(
  "TPL-oakland-brief-constitutional-claim",
  "a right that the Constitution or a statute secures",
  [
    "Whoever, under color of state or local law, deprives a person of a right the Constitution or federal law secures is liable to the person injured (42 U.S.C. § 1983). The statute's own words, as read, set no time to sue.",
    "A person whose rights were interfered with by threat, intimidation or coercion may sue under the Tom Bane Civil Rights Act; speech alone is not enough unless it threatens violence (Civ. Code § 52.1(b), (c), (k)).",
    "A suit for money against a local public entity may need a written claim first (Gov. Code §§ 905, 945.4): within six months for death or injury to a person, personal property or growing crops, and one year for any other (§ 911.2(a)). Whether one was presented, and when, matters.",
    "Once a claim is rejected by written notice, six months run to sue (§ 945.6(a)(1)).",
    "Who was injured matters, and whether it was the team or somebody else.",
  ],
  [civilRights("42 U.S.C. § 1983"), code("Cal. Civ. Code § 52.1"), code("Cal. Gov. Code §§ 905, 911.2, 945.4, 945.6")],
);

// ---- what each venue asks of evidence ----

// Only the courts state a standard for what is put before them; the others are given in what their law does say. A
// grade is on the record's own scale, which no venue uses, so which grades fit a standard is Civicsmith's reading of it:
// where the law asks for no proof, every grade is taken; where it asks that a writing be authenticated, what rests on a
// weaker capture, or on a person's word alone, is one the other side could contest.
// canon:q23br9 — The venue sets the standard of evidence, and no action is refused for its evidence grade
// canon:r6728c — Every evidence scale shares one A to D scale: A easiest for someone else to check, D a person's word alone
const ANY_GRADE = ["A", "B", "C", "D"].map((grade) => ({ grade }));
const TO_BE_AUTHENTICATED = {
  accepts: [{ grade: "A" }, { grade: "B" }],
  contestable: [{ grade: "C" }, { grade: "D" }],
};

export const recordsRequestEvidence = {
  standard:
    "No evidence is asked for: a request reasonably describes the records (Gov. Code § 7922.530(a)), and its purpose limits nothing (§ 7921.300).",
  accepts: ANY_GRADE,
  basis: CODES,
};
export const federalRecordsRequestEvidence = {
  standard: "No evidence is asked for: a request reasonably describes the records (5 U.S.C. § 552(a)(3)(A)).",
  accepts: ANY_GRADE,
  basis: FOIA,
};
export const grandJuryEvidence = {
  standard:
    "None is set for a complaint. The grand jury's own findings must be supported by documented evidence (Penal Code § 916).",
  accepts: ANY_GRADE,
  basis: CODES,
};
export const controllerEvidence = {
  standard:
    "None is set for a referral. The Controller acts where there is reason to believe a report is false, incomplete or incorrect (Gov. Code § 12464(a)).",
  accepts: ANY_GRADE,
  basis: CODES,
};
export const superiorCourtEvidence = {
  standard:
    "A writing is authenticated before it is received (Evid. Code § 1401), and a witness speaks from personal knowledge (§ 702).",
  ...TO_BE_AUTHENTICATED,
  basis: CODES,
};
export const federalCourtEvidence = {
  standard:
    "An item is shown to be what it is claimed to be (Fed. R. Evid. 901(a)), and a witness has personal knowledge (Rule 602).",
  ...TO_BE_AUTHENTICATED,
  basis: EVIDENCE_RULES,
};
/** Where either court may hear the matter. */
export const eitherCourtEvidence = {
  standard:
    "A writing is authenticated and a witness has personal knowledge, in state court (Evid. Code §§ 702, 1401) and federal (Fed. R. Evid. 602, 901).",
  ...TO_BE_AUTHENTICATED,
  basis: `${CODES}; ${EVIDENCE_RULES}`,
};
