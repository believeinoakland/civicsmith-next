// The text each procedure guide of the first profile that names a dated reading as its basis rests on, by its citation:
// quoted from the copy opened that day, with that copy's address and hash. For a code or the Constitution that is one
// file of the Legislature's archive, named after the #.

export type Read = { readonly url: string; readonly sha256: string; readonly quote: string };

export const GUIDES_LAW: Readonly<Record<string, Read>> = {
  "Cal. Gov. Code § 12464(a)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_92257.lob",
    sha256: "a7ec2b2dc2d1f4eaa10f55441fd6d842f72a81046b89cdee72f98a544481d00b",
    quote:
      "(a)If the county, city, or district reports are not made in the time, form, and manner required or there is reason to believe that a report is false, incomplete, or incorrect, the Controller shall appoint a qualified accountant to make an investigation and to obtain the information required. The accountant appointed shall report to the Controller the results of investigation, and a copy shall be filed with the legislative body of the county, city, or district, the accounts of which were investigated.",
  },
  "Cal. Gov. Code § 53891(a)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_129734.lob",
    sha256: "4cce68861efbd6427325d53cdcee2c456d9d542285bb1708248e152d3a29ba62",
    quote:
      "(a)The officer of each local agency who has charge of the financial records shall furnish to the Controller a report of all the financial transactions of the local agency during the preceding fiscal year. The report shall contain underlying data from audited financial statements prepared in accordance with generally accepted accounting principles, if this data is available. The report shall be furnished within seven months after the close of each fiscal year or within the time prescribed by the Controller, whichever is later, and shall be in the form and manner required by the Controller.",
  },
  "Cal. Gov. Code § 53895(a)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_129766.lob",
    sha256: "01972fea58b1181685ea08597ee133a7363238e44fa3d8932b242102dddc3c73",
    quote:
      "(a)An officer of a local agency who fails or refuses to make and file their report within 10 months after the end of the local agency's fiscal year, or within the time prescribed by the Controller, whichever is later, shall forfeit to the state: (1)One thousand dollars ($1,000)",
  },
  "Cal. Gov. Code § 12410.5(b)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_26998.lob",
    sha256: "7c0d28150974af67ffc7b3f7e3f8d2649a9fed3bf589de16d206d00edfd9db63",
    quote:
      "(b)The audit report shall be submitted to the Controller within nine months after the end of the period audited or pursuant to applicable federal or state law.",
  },
  "Cal. Gov. Code § 12410.5(d)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_26998.lob",
    sha256: "7c0d28150974af67ffc7b3f7e3f8d2649a9fed3bf589de16d206d00edfd9db63",
    quote:
      "(d)If a local agency does not submit the audit report required by this section to the Controller by the due date established in subdivision (b) of this section, the Controller may appoint a qualified certified public accountant or public accountant to complete the report and to obtain the information required. Any cost incurred by the Controller pursuant to this subdivision, including a contract with, or the employment of, the certified public accountant or public accountant, in completing the audit shall be borne by the local agency and shall be a charge against any unencumbered funds of the local agency.",
  },
  "Cal. Gov. Code § 12410.5(e)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_26998.lob",
    sha256: "7c0d28150974af67ffc7b3f7e3f8d2649a9fed3bf589de16d206d00edfd9db63",
    quote:
      "(e)Before appointing a certified public accountant or public accountant pursuant to subdivision (d), the Controller shall first notify a local agency of its failure to submit the audit report and give the local agency a reasonable amount of time to submit the report.",
  },
  "Cal. Gov. Code § 12422.5(e)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_91676.lob",
    sha256: "0aecb676aa973aa3943718577c34bbf30aa2a1c20ad70f97c91468cffb9693d3",
    quote:
      "(e)The Controller may audit any local agency for purposes of determining whether the agency's internal controls are adequate to detect and prevent financial errors and fraud.",
  },
  "Cal. Gov. Code § 12422.5(f)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_91676.lob",
    sha256: "0aecb676aa973aa3943718577c34bbf30aa2a1c20ad70f97c91468cffb9693d3",
    quote:
      '(f)For purposes of this section, "local agency" means a city, county, city and county, special district, or any other local governmental entity, except a school district.',
  },
  "Cal. Gov. Code § 12410": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_76330.lob",
    sha256: "fc6c07984f9b572328da31ae0a50d98328e5ff3cb931d75f430f969b7d71460c",
    quote:
      "The Controller shall superintend the fiscal concerns of the state. The Controller shall audit all claims against the state, and may audit the disbursement of any state money, for correctness, legality, and for sufficient provisions of law for payment. Whenever, in the Controller's opinion, the audit provided for by Chapter 4 (commencing with Section 925), Part 3, Division 3.6 of Title 1 of this code is not adequate, the Controller may make a field or other audit of any claim or disbursement of state money as may be appropriate to that determination.",
  },
  "Cal. Gov. Code § 12463(a)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_27125.lob",
    sha256: "aa1a58a37e3f05e9d083d3e5c56d86318ee1293fbe5877684096a0e6fba591b3",
    quote:
      "(a)The Controller shall compile, publish, and make publicly available on the Controller's website, in a format that may be printed and downloaded, reports of the financial transactions and information on annual compensation, consistent with subdivision (l) of Section 53892, of each county, city, and special district, respectively, within this state, together with any other matter the Controller deems of public interest.",
  },
  "Cal. Gov. Code § 12463(b)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_27125.lob",
    sha256: "aa1a58a37e3f05e9d083d3e5c56d86318ee1293fbe5877684096a0e6fba591b3",
    quote:
      "(b)The Controller shall compile and publish reports of the financial transactions of each county, city, and special district pursuant to subdivision (a) on or before November 1 of each year following the end of the annual reporting period. The Controller shall make data collected pursuant to this subdivision available upon request to the Legislature and its agents, on or before April 1 of each year.",
  },
  "Cal. Gov. Code § 53087.6(a)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_74849.lob",
    sha256: "1c495c99908bfe0b3f78c7122b807353419e1c590c190658a271383bbd790dc4",
    quote:
      "(a)(1)A city, county, or city and county auditor or controller who is elected to office may maintain a whistleblower hotline to receive calls from persons who have information regarding fraud, waste, or abuse or improper governmental activity.",
  },
  "Cal. Gov. Code § 53087.6(e)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_74849.lob",
    sha256: "1c495c99908bfe0b3f78c7122b807353419e1c590c190658a271383bbd790dc4",
    quote:
      "(e)(1)Upon receiving specific information regarding fraud, waste, or abuse or improper governmental activity, a city or county auditor or controller, or auditor's or controller's designee, may conduct an investigative audit of the matter. The identity of the person providing the information that initiated the investigative audit shall not be disclosed without the written permission of that person, unless the disclosure is to a law enforcement agency that is conducting a criminal investigation. If the specific information is in regard to fraud, waste, or abuse or improper governmental activity that occurred under the jurisdiction of another city, county, or city and county, the information shall be forwarded to the appropriate auditor or controller for that city, county, or city and county. (2)Any investigative audit conducted pursuant to this subdivision shall be kept confidential, except to issue any report of an investigation that has been substantiated, or to release any findings resulting from a completed investigation that are deemed necessary to serve the interests of the public. In any event, the identity of the individual or individuals reporting the fraud, waste, or abuse or improper governmental activity and the subject employee or employees shall be kept confidential.",
  },
  "Cal. Gov. Code § 8547.5(a)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_14904.lob",
    sha256: "9372459ed0fbec6545672a9fe44b863d8d60e986aa2ac31a8f9fb499ee3ec655",
    quote:
      "(a)The California State Auditor shall create the means for the submission of allegations of improper governmental activity both by transmission via mail or other carrier to a specified mailing address and electronic submission through an internet website portal. The California State Auditor may request that a person submitting an allegation provide their name and contact information and provide the names and contact information for any persons who could help to substantiate the claim. However, the California State Auditor shall not require any person submitting an allegation to provide their name or contact information and shall clearly state on the agency internet website that this information is not required in order to submit an allegation.",
  },
  "Cal. Gov. Code § 8547.5(b)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_14904.lob",
    sha256: "9372459ed0fbec6545672a9fe44b863d8d60e986aa2ac31a8f9fb499ee3ec655",
    quote:
      "(b)Upon receiving specific information that any employee or state agency has engaged in an improper governmental activity, the California State Auditor may conduct an investigation of the matter. The identity of the person providing the information that initiated the investigation, or of any person providing information in confidence to further an investigation, shall not be disclosed without the express permission of the person providing the information except that the California State Auditor may make the disclosure to a law enforcement agency that is conducting a criminal investigation.",
  },
  "Cal. Code Civ. Proc. § 2015.5": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_12062.lob",
    sha256: "d669c5499d99217cd2bc9cf2b6ecb503ffe31426dbacd83b940362368fb37701",
    quote:
      "Whenever, under any law of this state or under any rule, regulation, order or requirement made pursuant to the law of this state, any matter is required or permitted to be supported, evidenced, established, or proved by the sworn statement, declaration, verification, certificate, oath, or affidavit, in writing of the person making the same (other than a deposition, or an oath of office, or an oath required to be taken before a specified official other than a notary public), such matter may with like force and effect be supported, evidenced, established or proved by the unsworn statement, declaration, verification, or certificate, in writing of such person which recites that it is certified or declared by him or her to be true under penalty of perjury, is subscribed by him or her, and (1), if executed within this state, states the date and place of execution, or (2), if executed at any place, within or without this state, states the date of execution and that it is so certified or declared under the laws of the State of California.",
  },
  "Cal. Evid. Code § 1530(a)(2)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_1080.lob",
    sha256: "7f0a59248690fbc7e14641a1b79651613275c82a2e5c8632434b4824dd7d9523",
    quote:
      "(a)A purported copy of a writing in the custody of a public entity, or of an entry in such a writing, is prima facie evidence of the existence and content of such writing or entry if: … (2)The office in which the writing is kept is within the United States or within the Panama Canal Zone, the Trust Territory of the Pacific Islands, or the Ryukyu Islands, and the copy is attested or certified as a correct copy of the writing or entry by a public employee, or a deputy of a public employee, having the legal custody of the writing; or",
  },
  "Cal. Evid. Code § 1531": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_1082.lob",
    sha256: "a2da606740ce824273bee3910187e946ea644d29a126eaa6bef9a7b4b4a235f8",
    quote:
      "For the purpose of evidence, whenever a copy of a writing is attested or certified, the attestation or certificate must state in substance that the copy is a correct copy of the original, or of a specified part thereof, as the case may be.",
  },
  "Cal. Code Civ. Proc. § 2020.410(c)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_30394.lob",
    sha256: "7b96e36d07b86731e62d5f38b365f15d54eff920e0ddd2904e3c8964b93433c9",
    quote:
      "(c)A deposition subpoena that commands only the production of business records for copying need not be accompanied by an affidavit or declaration showing good cause for the production of the business records designated in it. It shall be directed to the custodian of those records or another person qualified to certify the records. It shall command compliance in accordance with Section 2020.430 on a date that is no earlier than 20 days after the issuance, or 15 days after the service, of the deposition subpoena, whichever date is later.",
  },
  "Cal. Code Civ. Proc. § 2020.430(a)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_11882.lob",
    sha256: "3b83cd33881e1855a2bb389591f10a8f5a4d336d2faa2fa7cbd0597b2837c4f4",
    quote:
      "(a)Except as provided in subdivision (e), if a deposition subpoena commands only the production of business records for copying, the custodian of the records or other qualified person shall, in person, by messenger, or by mail, deliver both of the following only to the deposition officer specified in the subpoena: (1)A true, legible, and durable copy of the records. (2)An affidavit in compliance with Section 1561 of the Evidence Code.",
  },
  "Cal. Evid. Code § 1270": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_1006.lob",
    sha256: "f6f8ecb8b53c064778bca5b5e85a325b0fd0bf6c4b8000041f361255a5f5ee2c",
    quote:
      'As used in this article, "a business" includes every kind of business, governmental activity, profession, occupation, calling, or operation of institutions, whether carried on for profit or not.',
  },
  "Cal. Evid. Code § 1561(a)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_3229.lob",
    sha256: "009df0fffa9b30eccc41b0389ad3dc951d8ba179dbb2af4608432676d7b9e9f4",
    quote:
      "(a)The records shall be accompanied by the affidavit of the custodian or other qualified witness, stating in substance each of the following: (1)The affiant is the duly authorized custodian of the records or other qualified witness and has authority to certify the records. (2)The copy is a true copy of all the records described in the subpoena duces tecum or search warrant, or pursuant to subdivision (e) of Section 1560, the records were delivered to the attorney, the attorney's representative, or deposition officer for copying at the custodian's or witness' place of business, as the case may be. (3)The records were prepared by the personnel of the business in the ordinary course of business at or near the time of the act, condition, or event. (4)The identity of the records. (5)A description of the mode of preparation of the records.",
  },
  "Cal. Evid. Code § 1563(b)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_1086.lob",
    sha256: "af0b0b26d986d7d6ddfd4f5527f74d7317d610387fbfe22fc2725ea7f852f96a",
    quote:
      "(b)All reasonable costs incurred in a civil proceeding by a witness who is not a party with respect to the production of all or any part of business records requested pursuant to a subpoena duces tecum shall be charged against the party serving the subpoena duces tecum.",
  },
  "Cal. Code Civ. Proc. § 1987.1(a)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_29576.lob",
    sha256: "30a6f910101d45e3570d83d1dcc27cfd6c9c023b72a65287d471433eef3bb56f",
    quote:
      "(a)If a subpoena requires the attendance of a witness or the production of books, documents, electronically stored information, or other things before a court, or at the trial of an issue therein, or at the taking of a deposition, the court, upon motion reasonably made by any person described in subdivision (b), or upon the court's own motion after giving counsel notice and an opportunity to be heard, may make an order quashing the subpoena entirely, modifying it, or directing compliance with it upon those terms or conditions as the court shall declare, including protective orders. In addition, the court may make any other order as may be appropriate to protect the person from unreasonable or oppressive demands, including unreasonable violations of the right of privacy of the person.",
  },
  "Cal. Code Civ. Proc. § 1987.1(b)(2)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_29576.lob",
    sha256: "30a6f910101d45e3570d83d1dcc27cfd6c9c023b72a65287d471433eef3bb56f",
    quote: "(2)A witness.",
  },
  "Fed. R. Civ. P. 45(d)(2)(B)": {
    url: "https://www.uscourts.gov/sites/default/files/document/federal-rules-of-civil-procedure.pdf",
    sha256: "bd8705fc038d87e4fe222a7ea2e4324222c9430e2373fce56826bd2dfa2f8baf",
    quote:
      "(B) Objections. A person commanded to produce documents or tangible things or to permit inspection may serve on the party or attorney designated in the subpoena a written objection to inspecting, copying, testing, or sampling any or all of the materials or to inspecting the premises—or to producing electronically stored information in the form or forms requested. The objection must be served before the earlier of the time specified for compliance or 14 days after the subpoena is served. If an objection is made, the following rules apply: (i) At any time, on notice to the commanded person, the serving party may move the court for the district where compliance is required for an order compelling production or inspection. (ii) These acts may be required only as directed in the order, and the order must protect a person who is neither a party nor a party's officer from significant expense resulting from compliance.",
  },
  "Fed. R. Civ. P. 45(d)(3)(A)": {
    url: "https://www.uscourts.gov/sites/default/files/document/federal-rules-of-civil-procedure.pdf",
    sha256: "bd8705fc038d87e4fe222a7ea2e4324222c9430e2373fce56826bd2dfa2f8baf",
    quote:
      "(A) When Required. On timely motion, the court for the district where compliance is required must quash or modify a subpoena that: (i) fails to allow a reasonable time to comply; (ii) requires a person to comply beyond the geographical limits specified in Rule 45(c); (iii) requires disclosure of privileged or other protected matter, if no exception or waiver applies; or (iv) subjects a person to undue burden.",
  },
  "Cal. Rules of Court, rule 8.200(c)": {
    url: "https://courts.ca.gov/cms/rules/index/eight/rule8_200",
    sha256: "c8dc45a6f6c464f7dd73b7cb91f33fde5d188ed85aa39530c7f12787f303642c",
    quote:
      "(1) Within 14 days after the last appellant's reply brief is filed or could have been filed under rule 8.212, whichever is earlier, any person or entity may serve and file an application for permission of the presiding justice to file an amicus curiae brief. If no respondent's brief is filed, the application is due within 34 days after the respondent's brief could have been filed. For good cause, the presiding justice may allow later filing. (2) The application must state the applicant's interest and explain how the proposed amicus curiae brief will assist the court in deciding the matter. … (4) The proposed brief must be served and must accompany the application, and may be combined with it. … (6) If the court grants the application, any party may file an answer within the time the court specifies. The answer must be served on all parties and the amicus curiae.",
  },
  "Cal. Rules of Court, rule 8.520(f)": {
    url: "https://courts.ca.gov/cms/rules/index/eight/rule8_520",
    sha256: "88e8226dc512338d723846220c2a00b2a340ba15f48c2c8fb4202ccb9268d17c",
    quote:
      "(1) After the court orders review, any person or entity may serve and file an application for permission of the Chief Justice to file an amicus curiae brief. (2) The application must be filed no later than 30 days after all briefs that the parties may file under this rule-other than supplemental briefs-have been filed or were required to be filed. For good cause, the Chief Justice may allow later filing. (3) The application must state the applicant's interest and explain how the proposed amicus curiae brief will assist the court in deciding the matter. … (5) The proposed brief must be served. It must accompany the application and may be combined with it. … (7) If the court grants the application, any party may file either an answer to the individual amicus curiae brief or a consolidated answer to multiple amicus curiae briefs filed in the case. The answer must be filed within 30 days after either the court rules on the last timely filed application to file an amicus curiae brief or the time for filing applications to file an amicus curiae brief expires, whichever is later. The answer must be served on all parties and the amicus curiae.",
  },
  "Cal. Code Civ. Proc. § 387(c)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_5200.lob",
    sha256: "4052aebc72ce58d51a3200747fa9703920107f7658bdfb22256aef3a7d130c2c",
    quote:
      "(c)A nonparty shall petition the court for leave to intervene by noticed motion or ex parte application. The petition shall include a copy of the proposed complaint in intervention or answer in intervention and set forth the grounds upon which intervention rests.",
  },
  "Cal. Code Civ. Proc. § 387(d)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_5200.lob",
    sha256: "4052aebc72ce58d51a3200747fa9703920107f7658bdfb22256aef3a7d130c2c",
    quote:
      "(d)(1)The court shall, upon timely application, permit a nonparty to intervene in the action or proceeding if either of the following conditions is satisfied: (A)A provision of law confers an unconditional right to intervene. (B)The person seeking intervention claims an interest relating to the property or transaction that is the subject of the action and that person is so situated that the disposition of the action may impair or impede that person's ability to protect that interest, unless that person's interest is adequately represented by one or more of the existing parties. (2)The court may, upon timely application, permit a nonparty to intervene in the action or proceeding if the person has an interest in the matter in litigation, or in the success of either of the parties, or an interest against both.",
  },
  "Cal. Code Civ. Proc. § 387(e)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_5200.lob",
    sha256: "4052aebc72ce58d51a3200747fa9703920107f7658bdfb22256aef3a7d130c2c",
    quote:
      "(e)If leave to intervene is granted by the court, the intervenor shall do both of the following: (1)Separately file the complaint in intervention, answer in intervention, or both. (2)Serve a copy of the order, or notice of the court's decision or order, granting leave to intervene and the pleadings in intervention as follows: (A)A party to the action or proceeding who has not yet appeared shall be served in the same manner for service of summons pursuant to Article 3 (commencing with Section 415.10) of Chapter 4 of Title 5 of Part 2. (B)A party who has appeared in the action or proceeding, whether represented by an attorney or not represented by an attorney, shall be served in the same manner for service of summons pursuant to Article 3 (commencing with Section 415.10) of Chapter 4 of Title 5 of Part 2, or in the manner provided by Chapter 5 (commencing with Section 1010) of Title 14 of Part 2.",
  },
  "Cal. Code Civ. Proc. § 387(f)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_5200.lob",
    sha256: "4052aebc72ce58d51a3200747fa9703920107f7658bdfb22256aef3a7d130c2c",
    quote:
      "(f)Within 30 days after service of a complaint in intervention or answer in intervention, a party may move, demur, or otherwise plead to the complaint in intervention or answer in intervention in the same manner as to an original complaint or answer.",
  },
  "Fed. R. Civ. P. 24(a)": {
    url: "https://www.uscourts.gov/sites/default/files/document/federal-rules-of-civil-procedure.pdf",
    sha256: "bd8705fc038d87e4fe222a7ea2e4324222c9430e2373fce56826bd2dfa2f8baf",
    quote:
      "(a) INTERVENTION OF RIGHT. On timely motion, the court must permit anyone to intervene who: (1) is given an unconditional right to intervene by a federal statute; or (2) claims an interest relating to the property or transaction that is the subject of the action, and is so situated that disposing of the action may as a practical matter impair or impede the movant's ability to protect its interest, unless existing parties adequately represent that interest.",
  },
  "Fed. R. Civ. P. 24(b)": {
    url: "https://www.uscourts.gov/sites/default/files/document/federal-rules-of-civil-procedure.pdf",
    sha256: "bd8705fc038d87e4fe222a7ea2e4324222c9430e2373fce56826bd2dfa2f8baf",
    quote:
      "(b) PERMISSIVE INTERVENTION. (1) In General. On timely motion, the court may permit anyone to intervene who: (A) is given a conditional right to intervene by a federal statute; or Rule 25 FEDERAL RULES OF CIVIL PROCEDURE 38 (B) has a claim or defense that shares with the main action a common question of law or fact. (2) By a Government Officer or Agency. On timely motion, the court may permit a federal or state governmental officer or agency to intervene if a party's claim or defense is based on: (A) a statute or executive order administered by the officer or agency; or (B) any regulation, order, requirement, or agreement issued or made under the statute or executive order. (3) Delay or Prejudice. In exercising its discretion, the court must consider whether the intervention will unduly delay or prejudice the adjudication of the original parties' rights.",
  },
  "Fed. R. Civ. P. 24(c)": {
    url: "https://www.uscourts.gov/sites/default/files/document/federal-rules-of-civil-procedure.pdf",
    sha256: "bd8705fc038d87e4fe222a7ea2e4324222c9430e2373fce56826bd2dfa2f8baf",
    quote:
      "(c) NOTICE AND PLEADING REQUIRED. A motion to intervene must be served on the parties as provided in Rule 5. The motion must state the grounds for intervention and be accompanied by a pleading that sets out the claim or defense for which intervention is sought.",
  },
  "Cal. Gov. Code § 11440.50(a)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_25841.lob",
    sha256: "490bd6c625cafe9bdfc6cd3d4402cdf7588715be6027b15481d07d3202d2f3de",
    quote:
      "(a)This section applies in adjudicative proceedings of an agency if the agency by regulation provides that this section is applicable in the proceedings.",
  },
  "Cal. Gov. Code § 11440.50(b)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_25841.lob",
    sha256: "490bd6c625cafe9bdfc6cd3d4402cdf7588715be6027b15481d07d3202d2f3de",
    quote:
      "(b)The presiding officer shall grant a motion for intervention if all of the following conditions are satisfied: (1)The motion is submitted in writing, with copies served on all parties named in the agency's pleading. (2)The motion is made as early as practicable in advance of the hearing. If there is a prehearing conference, the motion shall be made in advance of the prehearing conference and shall be resolved at the prehearing conference. (3)The motion states facts demonstrating that the applicant's legal rights, duties, privileges, or immunities will be substantially affected by the proceeding or that the applicant qualifies as an intervenor under a statute or regulation. (4)The presiding officer determines that the interests of justice and the orderly and prompt conduct of the proceeding will not be impaired by allowing the intervention.",
  },
  "Cal. Gov. Code § 11440.50(c)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_25841.lob",
    sha256: "490bd6c625cafe9bdfc6cd3d4402cdf7588715be6027b15481d07d3202d2f3de",
    quote:
      "(c)If an applicant qualifies for intervention, the presiding officer may impose conditions on the intervenor's participation in the proceeding, either at the time that intervention is granted or at a subsequent time. Conditions may include the following: (1)Limiting the intervenor's participation to designated issues in which the intervenor has a particular interest demonstrated by the motion. (2)Limiting or excluding the use of discovery, cross-examination, and other procedures involving the intervenor so as to promote the orderly and prompt conduct of the proceeding. (3)Requiring two or more intervenors to combine their presentations of evidence and argument, cross-examination, discovery, and other participation in the proceeding. (4)Limiting or excluding the intervenor's participation in settlement negotiations.",
  },
  "Cal. Gov. Code § 11440.50(d)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_25841.lob",
    sha256: "490bd6c625cafe9bdfc6cd3d4402cdf7588715be6027b15481d07d3202d2f3de",
    quote:
      "(d)As early as practicable in advance of the hearing the presiding officer shall issue an order granting or denying the motion for intervention, specifying any conditions, and briefly stating the reasons for the order. The presiding officer may modify the order at any time, stating the reasons for the modification. The presiding officer shall promptly give notice of an order granting, denying, or modifying intervention to the applicant and to all parties.",
  },
  "CPUC Rules of Practice and Procedure (May 2021), rule 1.4": {
    url: "https://docs.cpuc.ca.gov/PublishedDocs/Published/G000/M381/K267/381267826.PDF",
    sha256: "0c568affba0fa5e81c5fc3dc26d4a169c30efdc1c312420c5583d72889fa0ee0",
    quote:
      "1.4. (Rule 1.4) Party Status. (a) A person may become a party to a proceeding by: (1) filing an application (other than an application for rehearing pursuant to Rule 16.1), petition, or complaint; (2) filing (i) a protest or response to an application (other than an application for rehearing pursuant to Rule 16.1) or petition, or (ii) comments in response to an order instituting rulemaking; -2- 5/1/2021 (3) making an oral motion to become a party at a prehearing conference or hearing; or (4) filing a motion to become a party. (b) A person seeking party status by motion pursuant to subsection (a)(3) or (a)(4) of this rule shall: (1) fully disclose the persons or entities in whose behalf the filing, appearance or motion is made, and the interest of such persons or entities in the proceeding; and (2) state the factual and legal contentions that the person intends to make and show that the contentions will be reasonably pertinent to the issues already presented. (c) The assigned Administrative Law Judge may, where circumstances warrant, deny party status or limit the degree to which a party may participate in the proceeding. (d) Any person named as a defendant to a complaint, or as a respondent to an investigation or a rulemaking, is a party to the proceeding. Note: Authority cited: Section 1701, Public Utilities Code. Reference: Section 1701, Public Utilities Code.",
  },
  "CPUC Rules of Practice and Procedure (May 2021), rule 1.18": {
    url: "https://docs.cpuc.ca.gov/PublishedDocs/Published/G000/M381/K267/381267826.PDF",
    sha256: "0c568affba0fa5e81c5fc3dc26d4a169c30efdc1c312420c5583d72889fa0ee0",
    quote:
      '1.18 (Rule 1.18) Public Participation in Proceedings Any member of the public may submit written comment in any Commission proceeding using the "Public Comment" tab of the online Docket Card for that proceeding on the Commission\'s website. (a) All written public comment submitted in a proceeding that is received prior to the submission of the record in the proceeding, as defined by Rule 13.15.(a), will be entered into the administrative record of that proceeding. (b) Relevant written comment submitted in a proceeding will be summarized in the final decision issued in that proceeding. (c) Parties may respond to, and cite to, any public comment submitted in a proceeding in their submissions to the Commission in that proceeding. (d) The assigned Commissioner and/or Administrative Law Judge may invite parties to a proceeding to comment on any matter identified in public comment submitted in that proceeding. Note: Authority cited: Section 1701, Public Utilities Code. Reference: Sections 1701 and 1701.1(g), Public Utilities Code.',
  },
  "Cal. Const. art. XIII D, § 4(d)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_163071.lob",
    sha256: "d4b9e40f9c31efb8c27a844df8b849561b07e77ca03ec654c73ec1906da9beae",
    quote:
      "(d)Each notice mailed to owners of identified parcels within the district pursuant to subdivision (c) shall contain a ballot which includes the agency's address for receipt of the ballot once completed by any owner receiving the notice whereby the owner may indicate his or her name, reasonable identification of the parcel, and his or her support or opposition to the proposed assessment.",
  },
  "Cal. Const. art. XIII D, § 4(e)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_163071.lob",
    sha256: "d4b9e40f9c31efb8c27a844df8b849561b07e77ca03ec654c73ec1906da9beae",
    quote:
      "(e)The agency shall conduct a public hearing upon the proposed assessment not less than 45 days after mailing the notice of the proposed assessment to record owners of each identified parcel. At the public hearing, the agency shall consider all protests against the proposed assessment and tabulate the ballots. The agency shall not impose an assessment if there is a majority protest. A majority protest exists if, upon the conclusion of the hearing, ballots submitted in opposition to the assessment exceed the ballots submitted in favor of the assessment. In tabulating the ballots, the ballots shall be weighted according to the proportional financial obligation of the affected property.",
  },
  "Cal. Gov. Code § 53753(c)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_74303.lob",
    sha256: "a0900b49eb4857b3a5e24672d967ed8ca5aa2bdbb69816bd82bc7fc60a336775",
    quote:
      "Assessment ballots shall remain sealed until the tabulation of ballots pursuant to subdivision (e) commences, provided that an assessment ballot may be submitted, or changed, or withdrawn by the person who submitted the ballot prior to the conclusion of the public testimony on the proposed assessment at the hearing required pursuant to subdivision (d).",
  },
  "Cal. Const. art. XIII D, § 6(a)(2)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_163072.lob",
    sha256: "1609b6af1803bb9a23805b30050293237de4d7c1579e8cac3ddd23a5f5469f90",
    quote:
      "(2)The agency shall conduct a public hearing upon the proposed fee or charge not less than 45 days after mailing the notice of the proposed fee or charge to the record owners of each identified parcel upon which the fee or charge is proposed for imposition. At the public hearing, the agency shall consider all protests against the proposed fee or charge. If written protests against the proposed fee or charge are presented by a majority of owners of the identified parcels, the agency shall not impose the fee or charge.",
  },
  "Cal. Gov. Code § 53759.1(b)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_74309.lob",
    sha256: "dd8dc46db3682434c1b9be330e25fbec89747cfc26506692e03c6dbe11600723",
    quote:
      "(b)For purposes of any fee or assessment adopted by a local agency pursuant to Section 4 or 6 of Article XIIID of the California Constitution, if the local agency complies with the procedures described in subdivision (c), a person or entity shall be prohibited from bringing a judicial action or proceeding alleging noncompliance with Article XIII D of the California Constitution for any new, increased, or extended fee or assessment, unless that person or entity has timely submitted to the local agency a written objection to that fee or assessment that specifies the grounds for alleging noncompliance.",
  },
  "Cal. Gov. Code § 53759.1(c)(4)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_74309.lob",
    sha256: "dd8dc46db3682434c1b9be330e25fbec89747cfc26506692e03c6dbe11600723",
    quote:
      "(4)Provides at least 45 days for a property owner to review the proposed fee or assessment and to timely submit to the local agency a written objection to that fee or assessment that specifies the grounds for alleging noncompliance. To be considered timely, any written objection shall be submitted by a deadline established by the local agency, which shall be no less than 45 days after notice is provided pursuant to subdivision (c) of Section 4 or paragraph (1) of subdivision (a) of Section 6 of Article XIII D of the California Constitution, as applicable.",
  },
  "Cal. Gov. Code § 53759.1(c)(5)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_74309.lob",
    sha256: "dd8dc46db3682434c1b9be330e25fbec89747cfc26506692e03c6dbe11600723",
    quote:
      "(5)Considers and responds in writing, including the grounds for which a challenge is not resulting in amendments to the proposed fee or assessment, to any timely submitted written objections prior to the close of the protest hearing or ballot tabulation hearing required under Section 4 or 6 of Article XIIID of the California Constitution. The agency's response shall explain the substantive basis for retaining or altering the proposed fee or assessment in response to the written objection. Timely submitted written objections and agency responses required by this subdivision shall be presented to the local agency's governing body for consideration prior to or during a protest hearing or ballot tabulation hearing required under Section 4 or 6 of Article XIIID of the California Constitution.",
  },
  "Cal. Const. art. XIII C, § 2(b)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_163195.lob",
    sha256: "3d6239839bee53e791564da00ed99c61c27e7e5ca90a2b33a35680de79cebadf",
    quote:
      "(b)No local government may impose, extend, or increase any general tax unless and until that tax is submitted to the electorate and approved by a majority vote. A general tax shall not be deemed to have been increased if it is imposed at a rate not higher than the maximum rate so approved. The election required by this subdivision shall be consolidated with a regularly scheduled general election for members of the governing body of the local government, except in cases of emergency declared by a unanimous vote of the governing body.",
  },
  "Cal. Const. art. XIII C, § 2(d)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_163195.lob",
    sha256: "3d6239839bee53e791564da00ed99c61c27e7e5ca90a2b33a35680de79cebadf",
    quote:
      "(d)No local government may impose, extend, or increase any special tax unless and until that tax is submitted to the electorate and approved by a two-thirds vote. A special tax shall not be deemed to have been increased if it is imposed at a rate not higher than the maximum rate so approved.",
  },
  "Cal. Const. art. XIII D, § 6(c)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_163072.lob",
    sha256: "1609b6af1803bb9a23805b30050293237de4d7c1579e8cac3ddd23a5f5469f90",
    quote:
      "(c)Voter Approval for New or Increased Fees and Charges. Except for fees or charges for sewer, water, and refuse collection services, no property related fee or charge shall be imposed or increased unless and until that fee or charge is submitted and approved by a majority vote of the property owners of the property subject to the fee or charge or, at the option of the agency, by a two-thirds vote of the electorate residing in the affected area. The election shall be conducted not less than 45 days after the public hearing. An agency may adopt procedures similar to those for increases in assessments in the conduct of elections under this subdivision.",
  },
  "Cal. Const. art. XIII C, § 3": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_163068.lob",
    sha256: "fe25c847e3aebb795590eb4d563f759e509f69eaac1ed490a115b86020d2ef6e",
    quote:
      "Initiative Power for Local Taxes, Assessments, Fees and Charges. Notwithstanding any other provision of this Constitution, including, but not limited to, Sections 8 and 9 of Article II, the initiative power shall not be prohibited or otherwise limited in matters of reducing or repealing any local tax, assessment, fee or charge. The power of initiative to affect local taxes, assessments, fees and charges shall be applicable to all local governments and neither the Legislature nor any local government charter shall impose a signature requirement higher than that applicable to statewide statutory initiatives.",
  },
  "Cal. Const. art. XIII D, § 4(f)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_163071.lob",
    sha256: "d4b9e40f9c31efb8c27a844df8b849561b07e77ca03ec654c73ec1906da9beae",
    quote:
      "(f)In any legal action contesting the validity of any assessment, the burden shall be on the agency to demonstrate that the property or properties in question receive a special benefit over and above the benefits conferred on the public at large and that the amount of any contested assessment is proportional to, and no greater than, the benefits conferred on the property or properties in question.",
  },
  "Cal. Const. art. XIII D, § 6(b)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_163072.lob",
    sha256: "1609b6af1803bb9a23805b30050293237de4d7c1579e8cac3ddd23a5f5469f90",
    quote:
      "(3)The amount of a fee or charge imposed upon any parcel or person as an incident of property ownership shall not exceed the proportional cost of the service attributable to the parcel. … In any legal action contesting the validity of a fee or charge, the burden shall be on the agency to demonstrate compliance with this article.",
  },
  "Cal. Gov. Code § 53758.5(a)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_128790.lob",
    sha256: "cee9e11028df93941a3dd1ac41971323d66224bf33e4162be0a8e0b6f64d5783",
    quote:
      "(a)If a court determines that a fee or charge for a property-related service, including water, sewer, and refuse collection, violates Section 6 of Article XIIID of the California Constitution, then the local agency shall, in the next procedure to impose or increase the fee or charge, credit the amount of the fee or charge attributable to the violation against the amount of the revenues required to provide the property-related service unless a refund is explicitly provided for by statute.",
  },
  "Cal. Gov. Code § 53759(a)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_74308.lob",
    sha256: "66d57bc441aab034975dce52549f33b6db34bea38730a11abac6e9ab3cbe06d5",
    quote:
      "(a)Any judicial action or proceeding to attack, review, set aside, void, validate, or annul an ordinance, resolution, or motion adopting a fee or charge for water or sewer service, or modifying or amending an existing fee or charge for water or sewer service, shall be commenced within 120 days of the effective date or of the date of the final passage, adoption, or approval of the ordinance, resolution, or motion, whichever is later.",
  },
  "Cal. Gov. Code § 53759(b)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_74308.lob",
    sha256: "66d57bc441aab034975dce52549f33b6db34bea38730a11abac6e9ab3cbe06d5",
    quote:
      "(b)Any action under this section by a local agency or interested person shall be brought pursuant to Chapter 9 (commencing with Section 860) of Title 10 of Part 2 of the Code of Civil Procedure, except that the time limits of subdivision (a) shall apply.",
  },
  "Cal. Gov. Code § 53759(c)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_74308.lob",
    sha256: "66d57bc441aab034975dce52549f33b6db34bea38730a11abac6e9ab3cbe06d5",
    quote:
      "(c)This section does not apply to any fee or charge for water or sewer service for which another statute establishes a specific time and procedure for bringing a judicial action or proceeding to attack, review, set aside, void or annul a fee or charge of that type.",
  },
  "Cal. Code Civ. Proc. § 863": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_28418.lob",
    sha256: "1003adeeb0cad260a2ee0c9e922b310b21f61ea56f1b57129d710963be5fad21",
    quote:
      'If no proceedings have been brought by the public agency pursuant to this chapter, any interested person may bring an action within the time and in the court specified by Section 860 to determine the validity of such matter. The public agency shall be a defendant and shall be served with the summons and complaint in the action in the manner provided by law for the service of a summons in a civil action. In any such action the summons shall be in the form prescribed in Section 861.1 except that in addition to being directed to "all persons interested in the matter of [specifying the matter]," it shall also be directed to the public agency. If the interested person bringing such action fails to complete the publication and such other notice as may be prescribed by the court in accordance with Section 861 and to file proof thereof in the action within 60 days from the filing of his complaint, the action shall be forthwith dismissed on the motion of the public agency unless good cause for such failure is shown by the interested person.',
  },
  "Cal. Const. art. XIII C, § 1(e)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_163069.lob",
    sha256: "86c3e1e706cc4a7c2518e024e92e7052d9448f3e747ec1aa650227d0a6013324",
    quote:
      '(e)As used in this article, "tax" means any levy, charge, or exaction of any kind imposed by a local government … The local government bears the burden of proving by a preponderance of the evidence that a levy, charge, or other exaction is not a tax, that the amount is no more than necessary to cover the reasonable costs of the governmental activity, and that the manner in which those costs are allocated to a payor bear a fair or reasonable relationship to the payor\'s burdens on, or benefits received from, the governmental activity.',
  },
  "Cal. Code Civ. Proc. § 526a(a)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_5544.lob",
    sha256: "eff0d0338fa39c542cad7545b9d7f7f552a5d3396af0e67a2f9462d04a120a1a",
    quote:
      "(a)An action to obtain a judgment, restraining and preventing any illegal expenditure of, waste of, or injury to, the estate, funds, or other property of a local agency, may be maintained against any officer thereof, or any agent, or other person, acting in its behalf, either by a resident therein, or by a corporation, who is assessed for and is liable to pay, or, within one year before the commencement of the action, has paid, a tax that funds the defendant local agency, including, but not limited to, the following: (1)An income tax. (2)A sales and use tax or transaction and use tax initially paid by a consumer to a retailer. (3)A property tax, including a property tax paid by a tenant or lessee to a landlord or lessor pursuant to the terms of a written lease. (4)A business license tax.",
  },
  "Cal. Code Civ. Proc. § 526a(b)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_5544.lob",
    sha256: "eff0d0338fa39c542cad7545b9d7f7f552a5d3396af0e67a2f9462d04a120a1a",
    quote:
      "(b)This section does not affect any right of action in favor of a local agency, or any public officer; provided, that no injunction shall be granted restraining the offering for sale, sale, or issuance of any municipal bonds for public improvements or public utilities.",
  },
  "Cal. Code Civ. Proc. § 526a(c)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_5544.lob",
    sha256: "eff0d0338fa39c542cad7545b9d7f7f552a5d3396af0e67a2f9462d04a120a1a",
    quote:
      "(c)An action brought pursuant to this section to enjoin a public improvement project shall take special precedence over all civil matters on the calendar of the court except those matters to which equal precedence on the calendar is granted by law.",
  },
  "Cal. Code Civ. Proc. § 526a(d)(2)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_5544.lob",
    sha256: "eff0d0338fa39c542cad7545b9d7f7f552a5d3396af0e67a2f9462d04a120a1a",
    quote:
      '(2)"Resident" means a person who lives, works, owns property, or attends school in the jurisdiction of the defendant local agency.',
  },
  "Cal. Code Civ. Proc. § 1085(a)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_28038.lob",
    sha256: "32893111e8eca9922e2f12c378f7f85ecf84704fa99d2d334a37dd29605899b2",
    quote:
      "(a)A writ of mandate may be issued by any court to any inferior tribunal, corporation, board, or person, to compel the performance of an act which the law specially enjoins, as a duty resulting from an office, trust, or station, or to compel the admission of a party to the use and enjoyment of a right or office to which the party is entitled, and from which the party is unlawfully precluded by that inferior tribunal, corporation, board, or person.",
  },
  "Cal. Code Civ. Proc. § 1086": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_9107.lob",
    sha256: "285cc6d5ad69bed364c4ba0243527d22528d6010f30871fb4a58791d7fc31784",
    quote:
      "The writ must be issued in all cases where there is not a plain, speedy, and adequate remedy, in the ordinary course of law. It must be issued upon the verified petition of the party beneficially interested.",
  },
  "Cal. Code Civ. Proc. § 860": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_28389.lob",
    sha256: "d77b10a786073bc7018f974791873c549bee86b4e044ba8f178a2b8da43860d4",
    quote:
      "A public agency may upon the existence of any matter which under any other law is authorized to be determined pursuant to this chapter, and for 60 days thereafter, bring an action in the superior court of the county in which the principal office of the public agency is located to determine the validity of such matter. The action shall be in the nature of a proceeding in rem.",
  },
  "Cal. Code Civ. Proc. § 869": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_28440.lob",
    sha256: "1321e72388c326f48d7195d98babda093fc9e49c5f3fa862b6cdd29e6c7492c1",
    quote:
      "No contest except by the public agency or its officer or agent of any thing or matter under this chapter shall be made other than within the time and the manner herein specified. The availability to any public agency, including any local agency, or to its officers or agents, of the remedy provided by this chapter, shall not be construed to preclude the use by such public agency or its officers or agents, of mandamus or any other remedy to determine the validity of any thing or matter.",
  },
  "Cal. Gov. Code § 53511(a)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_129853.lob",
    sha256: "db125dcb822a0e4d6d6c7ee4bdb2cf658d6a6f99663dd5f727f5f8a058cfc7f9",
    quote:
      "(a)A local agency may bring an action to determine the validity of its bonds, warrants, contracts, obligations or evidences of indebtedness pursuant to Chapter 9 (commencing with Section 860) of Title 10 of Part 2 of the Code of Civil Procedure.",
  },
  "Cal. Gov. Code § 12652(c)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_26766.lob",
    sha256: "50d38e28d1a0ec2b5ba62bd72ad7026800665312a121d7e9261a11c58cb9beb2",
    quote:
      '(1)A person may bring a civil action for a violation of this article for the person and either for the State of California in the name of the state, if any state funds are involved, or for a political subdivision in the name of the political subdivision, if political subdivision funds are exclusively involved. … (2)A complaint filed by a private person under this subdivision shall be filed in superior court in camera and may remain under seal for up to 60 days. No service shall be made on the defendant until after the complaint is unsealed. (3)On the same day as the complaint is filed pursuant to paragraph (2), the qui tam plaintiff shall serve by mail with "return receipt requested" the Attorney General with a copy of the complaint and a written disclosure of substantially all material evidence and information the person possesses. … (5)The Attorney General may, for good cause shown, move the court for extensions of the time during which the complaint remains under seal pursuant to paragraph (2). … (6)Before the expiration of the 60-day period or any extensions obtained under paragraph (5), the Attorney General shall do either of the following: (A)Notify the court that it intends to proceed with the action, in which case the action shall be conducted by the Attorney General and the seal shall be lifted. (B)Notify the court that it declines to proceed with the action, in which case the seal shall be lifted and the qui tam plaintiff shall have the right to conduct the action. (7)(A)Within 15 days after receiving a complaint alleging violations that exclusively involve political subdivision funds, the Attorney General shall forward copies of the complaint and written disclosure of material evidence and information to the appropriate prosecuting authority for disposition, and shall notify the qui tam plaintiff of the transfer. (B)Within 45 days after the Attorney General forwards the complaint and written disclosure pursuant to subparagraph (A), the prosecuting authority may elect to intervene and proceed with the action. (C)The prosecuting authority may, for good cause shown, move for extensions of the time during which the complaint remains under seal. The motion may be supported by affidavits or other submissions in camera. (D)Before the expiration of the 45-day period or any extensions obtained under subparagraph (C), the prosecuting authority shall do either of the following: (i)Notify the court that it intends to proceed with the action, in which case the action shall be conducted by the prosecuting authority and the seal shall be lifted. (ii)Notify the court that it declines to proceed with the action, in which case the seal shall be lifted and the qui tam plaintiff shall have the right to conduct the action. (8)(A)Within 15 days after receiving a complaint alleging violations that involve both state and political subdivision funds, the Attorney General shall forward copies of the complaint and written disclosure to the appropriate prosecuting authority, and shall coordinate its review and investigation with those of the prosecuting authority. (B)Within 60 days after receiving a complaint and written disclosure of material evidence and information alleging violations that involve both state and political subdivision funds, the Attorney General or the prosecuting authority, or both, may elect to intervene and proceed with the action. (C)The Attorney General or the prosecuting authority, or both, may, for good cause shown, move the court for extensions of the time during which the complaint remains under seal under paragraph (2). The motion may be supported by affidavits or other submissions in camera. (D)Before the expiration of the 60-day period or any extensions obtained under subparagraph (C), the Attorney General shall do one of the following: (i)Notify the court that it intends to proceed with the action, in which case the action shall be conducted by the Attorney General and the seal shall be lifted. (ii)Notify the court that it declines to proceed with the action but that the prosecuting authority of the political subdivision involved intends to proceed with the action, in which case the seal shall be lifted and the action shall be conducted by the prosecuting authority. (iii)Notify the court that both it and the prosecuting authority decline to proceed with the action, in which case the seal shall be lifted and the qui tam plaintiff shall have the right to conduct the action.',
  },
  "Cal. Gov. Code § 12652(d)(3)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_26766.lob",
    sha256: "50d38e28d1a0ec2b5ba62bd72ad7026800665312a121d7e9261a11c58cb9beb2",
    quote:
      "(3)(A)The court shall dismiss an action or claim under this section, unless opposed by the Attorney General or prosecuting authority of a political subdivision, if substantially the same allegations or transactions as alleged in the action or claim were publicly disclosed in any of the following: (i)A criminal, civil, or administrative hearing in which the state or prosecuting authority of a political subdivision or their agents are a party. (ii)A report, hearing, audit, or investigation of the Legislature, the state, or governing body of a political subdivision. (iii)The news media. (B)Subparagraph (A) shall not apply if the action is brought by the Attorney General or prosecuting authority of a political subdivision, or the person bringing the action is an original source of the information.",
  },
  "Cal. Code Civ. Proc. § 1021.5": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_28173.lob",
    sha256: "768d6e47b884a0702d4f65aa78e1af44b820444555733d8afc010e23b60f27f0",
    quote:
      "Upon motion, a court may award attorneys' fees to a successful party against one or more opposing parties in any action which has resulted in the enforcement of an important right affecting the public interest if: (a) a significant benefit, whether pecuniary or nonpecuniary, has been conferred on the general public or a large class of persons, (b) the necessity and financial burden of private enforcement, or of enforcement by one public entity against another public entity, are such as to make the award appropriate, and (c) such fees should not in the interest of justice be paid out of the recovery, if any. With respect to actions involving public entities, this section applies to allowances against, but not in favor of, public entities, and no claim shall be required to be filed therefor, unless one or more successful parties and one or more opposing parties are public entities, in which case no claim shall be required to be filed therefor under Part 3 (commencing with Section 900) of Division 3.6 of Title 1 of the Government Code. Attorneys' fees awarded to a public entity pursuant to this section shall not be increased or decreased by a multiplier based upon extrinsic circumstances, as discussed in Serrano v. Priest, 20 Cal. 3d 25, 49.",
  },
  "Fed. R. Civ. P. 79(a)": {
    url: "https://www.uscourts.gov/sites/default/files/document/federal-rules-of-civil-procedure.pdf",
    sha256: "bd8705fc038d87e4fe222a7ea2e4324222c9430e2373fce56826bd2dfa2f8baf",
    quote:
      "(1) In General. The clerk must keep a record known as the ''civil docket'' in the form and manner prescribed by the Director of the Administrative Office of the United States Courts with the approval of the Judicial Conference of the United States. The clerk must enter each civil action in the docket. … (C) appearances, orders, verdicts, and judgments.",
  },
  "City of Oakland, Statement from Mayor Barbara Lee on Ending Federal Oversight for OPD (September 29, 2026)": {
    url: "https://www.oaklandca.gov/News-Releases/Mayor-Babara-Lee/Statement-from-Mayor-Barbara-Lee-on-Ending-Federal-Oversight-for-OPD",
    sha256: "8c556450ad49f9118eb759e10454442506c9374fcc09e13b85aa8eb16d17ec95",
    quote:
      "Published on September 29, 2026 Today is a historic day for Oakland. After 23 years, the longest in the country's history, the federal court has determined that the Oakland Police Department (OPD) has achieved substantial compliance with the Negotiated Settlement Agreement (NSA), bringing an end to over two decades of federal oversight. When I took office 16 months ago, I made a firm commitment to build on the cultural transformation already underway within OPD. … Judge Orrick commended City leadership for embodying these standards, concluding that a final order of dismissal will be issued in the coming months.",
  },
  "Fed. R. Civ. P. 71": {
    url: "https://www.uscourts.gov/sites/default/files/document/federal-rules-of-civil-procedure.pdf",
    sha256: "bd8705fc038d87e4fe222a7ea2e4324222c9430e2373fce56826bd2dfa2f8baf",
    quote:
      "Rule 71. Enforcing Relief For or Against a Nonparty When an order grants relief for a nonparty or may be enforced against a nonparty, the procedure for enforcing the order is the same as for a party.",
  },
  "Fed. R. Civ. P. 24(a)(2)": {
    url: "https://www.uscourts.gov/sites/default/files/document/federal-rules-of-civil-procedure.pdf",
    sha256: "bd8705fc038d87e4fe222a7ea2e4324222c9430e2373fce56826bd2dfa2f8baf",
    quote:
      "(a) INTERVENTION OF RIGHT. On timely motion, the court must permit anyone to intervene who: … (2) claims an interest relating to the property or transaction that is the subject of the action, and is so situated that disposing of the action may as a practical matter impair or impede the movant's ability to protect its interest, unless existing parties adequately represent that interest.",
  },
  "Fed. R. Civ. P. 60(b)(5)": {
    url: "https://www.uscourts.gov/sites/default/files/document/federal-rules-of-civil-procedure.pdf",
    sha256: "bd8705fc038d87e4fe222a7ea2e4324222c9430e2373fce56826bd2dfa2f8baf",
    quote:
      "(b) GROUNDS FOR RELIEF FROM A FINAL JUDGMENT, ORDER, OR PROCEEDING. On motion and just terms, the court may relieve a party or its legal representative from a final judgment, order, or proceeding for the following reasons: … (5) the judgment has been satisfied, released, or discharged; it is based on an earlier judgment that has been reversed or vacated; or applying it prospectively is no longer equitable; or",
  },
  "Fed. R. Civ. P. 60(c)": {
    url: "https://www.uscourts.gov/sites/default/files/document/federal-rules-of-civil-procedure.pdf",
    sha256: "bd8705fc038d87e4fe222a7ea2e4324222c9430e2373fce56826bd2dfa2f8baf",
    quote:
      "(c) TIMING AND EFFECT OF THE MOTION. (1) Timing. A motion under Rule 60(b) must be made within a reasonable time—and for reasons (1), (2), and (3) no more than a year after the entry of the judgment or order or the date of the proceeding. Rule 61 FEDERAL RULES OF CIVIL PROCEDURE 86 (2) Effect on Finality. The motion does not affect the judgment's finality or suspend its operation.",
  },
  "N.D. Cal. Civ. L.R. 7-2": {
    url: "https://cand.uscourts.gov/media-library/uploads/local-rule/civil-local-rules",
    sha256: "1407f4d60e542d9b0233495f4df55510ec682f6432ee672b0569350555b182ec",
    quote:
      "7-2. Notice and Supporting Papers (a) Time. Except as otherwise ordered or permitted by the assigned Judge or these Local Rules, and except for motions made during the course of a trial or hearing, all motions must be filed, served and noticed in writing on the motion calendar of the assigned Judge for hearing not less than 35 days after filing of the motion. Fed. R. Civ. P. 6(d), which extends deadlines that are tied to service (as opposed to filing), does not apply and thus does not extend this deadline. (b) Form. In one filed document not exceeding 25 pages in length, a motion must contain: (1) On the first page in the space opposite the caption and below the case number, the noticed hearing date and time; (2) In the first paragraph, notice of the motion including date and time of hearing; (3) In the second paragraph, a concise statement of what relief or Court action the movant seeks; and (4) In the succeeding paragraphs, the points and authorities in support of the motion — in compliance with Civil L.R. 7-4(a). (c) Proposed Order. Unless excused by the Judge who will hear the motion, each motion must be accompanied by a proposed order. (d) Affidavits or Declarations. Each motion must be accompanied by affidavits or declarations pursuant to Civil L.R. 7-5. Commentary The time periods set forth in Civil L.R. 7-2 and 7-3 regarding notice, response, and reply to motions are minimum time periods. For complex motions, parties are encouraged to stipulate to or seek a Court order establishing a longer notice period with correspondingly longer periods for response or reply. See Civil L.R. 1-4 and 1-5.",
  },
  "N.D. Cal. Civ. L.R. 7-3": {
    url: "https://cand.uscourts.gov/media-library/uploads/local-rule/civil-local-rules",
    sha256: "1407f4d60e542d9b0233495f4df55510ec682f6432ee672b0569350555b182ec",
    quote:
      "(a) Opposition. Any opposition to a motion may include a proposed order, affidavits, or declarations, as well as a brief or memorandum under Civil L.R. 7-4. Any evidentiary and procedural objections to the motion must be contained within the brief or memorandum. Pursuant to Civil L.R. 7-4(b), such brief or memorandum may not exceed 25 pages of text. The opposition must be filed and served not more than 14 days after the motion was filed. Fed. R. Civ. P. 6(d), which extends deadlines that are tied to service (as opposed to filing), does not apply and thus does not extend this deadline. … (b) Statement of Nonopposition. If the party against whom the motion is directed does not oppose the motion, that party must file with the Court a Statement of Nonopposition within the time for filing and serving any opposition. … (c) Reply. Any reply to an opposition may include affidavits or declarations, as well as a supplemental brief or memorandum under Civil L.R. 7-4. Any evidentiary and procedural objections to the opposition must be contained within the reply brief or memorandum. Pursuant to Civil L.R. 7-4(b), the reply brief or memorandum may not exceed 15 pages of text. The reply to an opposition must be filed and served not more than 7 days after the opposition was due. Fed. R. Civ. P. 6(d), which extends deadlines that are tied to service (as opposed to filing), does not apply and thus does not extend this deadline.",
  },
  "N.D. Cal. Civ. L.R. 7-5(a)": {
    url: "https://cand.uscourts.gov/media-library/uploads/local-rule/civil-local-rules",
    sha256: "1407f4d60e542d9b0233495f4df55510ec682f6432ee672b0569350555b182ec",
    quote:
      "(a) Affidavit or Declaration Required. Factual contentions made in support of or in opposition to any motion must be supported by an affidavit or declaration and by appropriate references to the record. Extracts from depositions, interrogatory answers, requests for admission and other evidentiary matters must be appropriately authenticated by an affidavit or declaration.",
  },
  "42 U.S.C. § 1983": {
    url: "https://uscode.house.gov/us/usc/t42/s1983",
    sha256: "e9f8591cbc81d8a94a0c8433e91274022e8dc92623802c30b2640d980c97eced",
    quote:
      "§1983. Civil action for deprivation of rights Every person who, under color of any statute, ordinance, regulation, custom, or usage, of any State or Territory or the District of Columbia, subjects, or causes to be subjected, any citizen of the United States or other person within the jurisdiction thereof to the deprivation of any rights, privileges, or immunities secured by the Constitution and laws, shall be liable to the party injured in an action at law, suit in equity, or other proper proceeding for redress, except that in any action brought against a judicial officer for an act or omission taken in such officer's judicial capacity, injunctive relief shall not be granted unless a declaratory decree was violated or declaratory relief was unavailable. For the purposes of this section, any Act of Congress applicable exclusively to the District of Columbia shall be considered to be a statute of the District of Columbia. (R.S. § 1979; Pub. L. 96-170, § 1 , Dec. 29, 1979 , 93 Stat. 1284 ; Pub. L. 104-317, title III, § 309(c) , Oct. 19, 1996 , 110 Stat. 3853 .)",
  },
  "42 U.S.C. § 1988(b)": {
    url: "https://uscode.house.gov/us/usc/t42/s1988",
    sha256: "a586a334ee0b288eea68ea0a5edd7ef30b2d88d4b2ceb943803cfcd356970651",
    quote:
      "(b) Attorney's fees In any action or proceeding to enforce a provision of sections 1981, 1981a, 1982, 1983, 1985, and 1986 of this title, title IX of Public Law 92–318 [20 U.S.C. 1681 et seq.], the Religious Freedom Restoration Act of 1993 [42 U.S.C. 2000bb et seq.], the Religious Land Use and Institutionalized Persons Act of 2000 [42 U.S.C. 2000cc et seq.], title VI of the Civil Rights Act of 1964 [42 U.S.C. 2000d et seq.], or section 12361 of title 34, the court, in its discretion, may allow the prevailing party, other than the United States, a reasonable attorney's fee as part of the costs, except that in any action brought against a judicial officer for an act or omission taken in such officer's judicial capacity such officer shall not be held liable for any costs, including attorney's fees, unless such action was clearly in excess of such officer's jurisdiction.",
  },
  "28 U.S.C. § 1331": {
    url: "https://uscode.house.gov/us/usc/t28/s1331",
    sha256: "4e883af427ccd4c2b92a205604df78a61d8f07c419e0b3ef420631cf6790ec4e",
    quote:
      "§1331. Federal question The district courts shall have original jurisdiction of all civil actions arising under the Constitution, laws, or treaties of the United States.",
  },
  "28 U.S.C. § 1343(a)(3)": {
    url: "https://uscode.house.gov/us/usc/t28/s1343",
    sha256: "a670f5322e222bc50057a952dff8ca877e00f5e399aa87e962495fd93c7f3b36",
    quote:
      "(3) To redress the deprivation, under color of any State law, statute, ordinance, regulation, custom or usage, of any right, privilege or immunity secured by the Constitution of the United States or by any Act of Congress providing for equal rights of citizens or of all persons within the jurisdiction of the United States;",
  },
  "28 U.S.C. § 2201(a)": {
    url: "https://uscode.house.gov/us/usc/t28/s2201",
    sha256: "673b958d84d427fafa4ba83f503cee3e595fb7012cb425fb24f2eff6b24637d5",
    quote:
      "(a) In a case of actual controversy within its jurisdiction, except with respect to Federal taxes other than actions brought under section 7428 of the Internal Revenue Code of 1986, a proceeding under section 505 or 1146 of title 11, or in any civil action involving an antidumping or countervailing duty proceeding regarding a class or kind of merchandise of a free trade area country (as defined in section 516A(f)(9) of the Tariff Act of 1930), as determined by the administering authority, any court of the United States, upon the filing of an appropriate pleading, may declare the rights and other legal relations of any interested party seeking such declaration, whether or not further relief is or could be sought. Any such declaration shall have the force and effect of a final judgment or decree and shall be reviewable as such.",
  },
  "Cal. Code Civ. Proc. § 1060": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_28377.lob",
    sha256: "b0bc2163da62a2c09821368cbe59b314c6bd496ea90fe4578647508d1b7b7ea5",
    quote:
      "Any person interested under a written instrument, excluding a will or a trust, or under a contract, or who desires a declaration of his or her rights or duties with respect to another, or in respect to, in, over or upon property, or with respect to the location of the natural channel of a watercourse, may, in cases of actual controversy relating to the legal rights and duties of the respective parties, bring an original action or cross-complaint in the superior court for a declaration of his or her rights and duties in the premises, including a determination of any question of construction or validity arising under the instrument or contract. He or she may ask for a declaration of rights or duties, either alone or with other relief; and the court may make a binding declaration of these rights or duties, whether or not further relief is or could be claimed at the time. The declaration may be either affirmative or negative in form and effect, and the declaration shall have the force of a final judgment. The declaration may be had before there has been any breach of the obligation in respect to which said declaration is sought.",
  },
  "Cal. Civ. Code § 52.1(b)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_9595.lob",
    sha256: "cd3a4fb4417f7fe99385e7eb3ab81c5a4995e3a715d4cd162db63b469e9053a1",
    quote:
      "(b)If a person or persons, whether or not acting under color of law, interferes by threat, intimidation, or coercion, or attempts to interfere by threat, intimidation, or coercion, with the exercise or enjoyment by any individual or individuals of rights secured by the Constitution or laws of the United States, or of the rights secured by the Constitution or laws of this state",
  },
  "Cal. Civ. Code § 52.1(c)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_9595.lob",
    sha256: "cd3a4fb4417f7fe99385e7eb3ab81c5a4995e3a715d4cd162db63b469e9053a1",
    quote:
      "(c)Any individual whose exercise or enjoyment of rights secured by the Constitution or laws of the United States, or of rights secured by the Constitution or laws of this state, has been interfered with, or attempted to be interfered with, as described in subdivision (b), may institute and prosecute in their own name and on their own behalf a civil action for damages, including, but not limited to, damages under Section 52, injunctive relief, and other appropriate equitable relief to protect the peaceable exercise or enjoyment of the right or rights secured, including appropriate equitable and declaratory relief to eliminate a pattern or practice of conduct as described in subdivision (b).",
  },
  "Cal. Civ. Code § 52.1(i)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_9595.lob",
    sha256: "cd3a4fb4417f7fe99385e7eb3ab81c5a4995e3a715d4cd162db63b469e9053a1",
    quote:
      "(i)In addition to any damages, injunction, or other equitable relief awarded in an action brought pursuant to subdivision (c), the court may award the petitioner or plaintiff reasonable attorney's fees.",
  },
  "Cal. Civ. Code § 52.1(k)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_9595.lob",
    sha256: "cd3a4fb4417f7fe99385e7eb3ab81c5a4995e3a715d4cd162db63b469e9053a1",
    quote:
      "(k)Speech alone is not sufficient to support an action brought pursuant to subdivision (b) or (c), except upon a showing that the speech itself threatens violence against a specific person or group of persons; and the person or group of persons against whom the threat is directed reasonably fears that, because of the speech, violence will be committed against them or their property and that the person threatening violence had the apparent ability to carry out the threat.",
  },
  "Cal. Gov. Code § 905": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_11227.lob",
    sha256: "0bfc5e53b23caa6d196bce1698b273903cc729114fa42635f92552f598bfa32e",
    quote:
      "There shall be presented in accordance with Chapter 1 (commencing with Section 900) and Chapter 2 (commencing with Section 910) all claims for money or damages against local public entities except any of the following: (a)Claims under the Revenue and Taxation Code or other statute prescribing procedures for the refund, rebate, exemption, cancellation, amendment, modification, or adjustment of any tax, assessment, fee, or charge or any portion of the charge, or of any penalties, costs, or related charges.",
  },
  "Cal. Gov. Code § 911.2(a)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_77577.lob",
    sha256: "0f0887e2dc6e491fe4f12123f0f76b66167053d4efb21445fde22ef888d67c54",
    quote:
      "(a)A claim relating to a cause of action for death or for injury to person or to personal property or growing crops shall be presented as provided in Article 2 (commencing with Section 915) not later than six months after the accrual of the cause of action. A claim relating to any other cause of action shall be presented as provided in Article 2 (commencing with Section 915) not later than one year after the accrual of the cause of action.",
  },
  "Cal. Gov. Code § 912.4": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_77639.lob",
    sha256: "11d802eafa21c490a17a927e89378904588d9afba23e0656c5c27b17bf522177",
    quote:
      "(a)The board shall act on a claim in the manner provided in Section 912.6, 912.7, or 912.8 within 45 days after the claim has been presented. If a claim is amended, the board shall act on the amended claim within 45 days after the amended claim is presented. (b)The claimant and the board may extend the period within which the board is required to act on the claim by written agreement made either: (1)Before the expiration of the period. (2)After the expiration of the period if an action based on the claim has not been commenced and is not yet barred by the period of limitations provided in Section 945.6. (c)If the board fails or refuses to act on a claim within the time prescribed by this section, the claim shall be deemed to have been rejected by the board on the last day of the period within which the board was required to act upon the claim. If the period within which the board is required to act is extended by agreement pursuant to this section, the last day of the period within which the board is required to act shall be the last day of the period specified in the agreement.",
  },
  "Cal. Gov. Code § 945.4": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_77391.lob",
    sha256: "582fb2abd4e72d41ff5274d26159ef3741897ebbd428e52bf5ae3e7c4bacb442",
    quote:
      "Except as provided in Sections 946.4 and 946.6, no suit for money or damages may be brought against a public entity on a cause of action for which a claim is required to be presented in accordance with Chapter 1 (commencing with Section 900) and Chapter 2 (commencing with Section 910) of Part 3 of this division until a written claim therefor has been presented to the public entity and has been acted upon by the board, or has been deemed to have been rejected by the board, in accordance with Chapters 1 and 2 of Part 3 of this division.",
  },
  "Cal. Gov. Code § 911.4(a)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_11257.lob",
    sha256: "6977677957ef3e41ea3f562b4c840bd91c98afec3df677b57eceb512b8da0a60",
    quote:
      "(a)When a claim that is required by Section 911.2 to be presented not later than six months after the accrual of the cause of action is not presented within that time, a written application may be made to the public entity for leave to present that claim.",
  },
  "Cal. Gov. Code § 911.4(b)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_11257.lob",
    sha256: "6977677957ef3e41ea3f562b4c840bd91c98afec3df677b57eceb512b8da0a60",
    quote:
      "(b)The application shall be presented to the public entity as provided in Article 2 (commencing with Section 915) within a reasonable time not to exceed one year after the accrual of the cause of action and shall state the reason for the delay in presenting the claim. The proposed claim shall be attached to the application.",
  },
  "Cal. Gov. Code § 911.4(c)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_11257.lob",
    sha256: "6977677957ef3e41ea3f562b4c840bd91c98afec3df677b57eceb512b8da0a60",
    quote:
      "(c)In computing the one-year period under subdivision (b), the following shall apply: (1)The time during which the person who sustained the alleged injury, damage, or loss as a minor shall be counted, but the time during which he or she is mentally incapacitated and does not have a guardian or conservator of his or her person shall not be counted. (2)The time shall not be counted during which the person is detained or adjudged to be a dependent child of the juvenile court under the Arnold-Kennick Juvenile Court Law (Chapter 2 (commencing with Section 200) of Part 1 of Division 2 of the Welfare and Institutions Code), if both of the following conditions exist: (A)The person is in the custody and control of an agency of the public entity to which a claim is to be presented. (B)The public entity or its agency having custody and control of the minor is required by statute or other law to make a report of injury, abuse, or neglect to either the juvenile court or the minor's attorney, and that entity or its agency fails to make this report within the time required by the statute or other enactment, with this time period to commence on the date on which the public entity or its agency becomes aware of the injury, neglect, or abuse. In circumstances where the public entity or its agency makes a late report, the claim period shall be tolled for the period of the delay caused by the failure to make a timely report. (3)The time shall not be counted during which a minor is adjudged to be a dependent child of the juvenile court under the Arnold-Kennick Juvenile Court Law (Chapter 2 (commencing with Section 200) of Part 1 of Division 2 of the Welfare and Institutions Code), if the minor is without a guardian ad litem or conservator for purposes of filing civil actions.",
  },
  "Cal. Gov. Code § 911.6(a)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_11258.lob",
    sha256: "145323ae2a3001ff34183b3380c306df61a634d5223492439fa4e3b8836ee420",
    quote:
      "(a)The board shall grant or deny the application within 45 days after it is presented to the board. The claimant and the board may extend the period within which the board is required to act on the application by written agreement made before the expiration of the period.",
  },
  "Cal. Gov. Code § 911.6(c)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_11258.lob",
    sha256: "145323ae2a3001ff34183b3380c306df61a634d5223492439fa4e3b8836ee420",
    quote:
      "(c)If the board fails or refuses to act on an application within the time prescribed by this section, the application shall be deemed to have been denied on the 45th day or, if the period within which the board is required to act is extended by agreement pursuant to this section, the last day of the period specified in the agreement.",
  },
  "Cal. Gov. Code § 946.6(a)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_11142.lob",
    sha256: "db7fd6d24c47fa80663bcf04133e151ca171710d9ed34ee7771395b8ff39c2ee",
    quote:
      "(a)If an application for leave to present a claim is denied or deemed to be denied pursuant to Section 911.6, a petition may be made to the court for an order relieving the petitioner from Section 945.4. The proper court for filing the petition is a superior court that would be a proper court for the trial of an action on the cause of action to which the claim relates. If the petition is filed in a court which is not a proper court for the determination of the matter, the court, on motion of any party, shall transfer the proceeding to a proper court. If an action on the cause of action to which the claim relates would be a limited civil case, a proceeding pursuant to this section is a limited civil case.",
  },
  "Cal. Gov. Code § 946.6(b)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_11142.lob",
    sha256: "db7fd6d24c47fa80663bcf04133e151ca171710d9ed34ee7771395b8ff39c2ee",
    quote:
      "(b)The petition shall show each of the following: (1)That application was made to the board under Section 911.4 and was denied or deemed denied. (2)The reason for failure to present the claim within the time limit specified in Section 911.2. (3)The information required by Section 910. The petition shall be filed within six months after the application to the board is denied or deemed to be denied pursuant to Section 911.6.",
  },
  "Cal. Gov. Code § 946.6(c)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_11142.lob",
    sha256: "db7fd6d24c47fa80663bcf04133e151ca171710d9ed34ee7771395b8ff39c2ee",
    quote:
      "(c)The court shall relieve the petitioner from the requirements of Section 945.4 if the court finds that the application to the board under Section 911.4 was made within a reasonable time not to exceed that specified in subdivision (b) of Section 911.4 and was denied or deemed denied pursuant to Section 911.6 and that one or more of the following is applicable: (1)The failure to present the claim was through mistake, inadvertence, surprise, or excusable neglect unless the public entity establishes that it would be prejudiced in the defense of the claim if the court relieves the petitioner from the requirements of Section 945.4. (2)The person who sustained the alleged injury, damage, or loss was a minor during all of the time specified in Section 911.2 for the presentation of the claim. (3)The person who sustained the alleged injury, damage, or loss was a minor during any of the time specified in Section 911.2 for the presentation of the claim, provided the application is presented within six months of the person turning 18 years of age or a year after the claim accrues, whichever occurs first. (4)The person who sustained the alleged injury, damage, or loss was physically or mentally incapacitated during all of the time specified in Section 911.2 for the presentation of the claim and by reason of that disability failed to present a claim during that time. (5)The person who sustained the alleged injury, damage, or loss was physically or mentally incapacitated during any of the time specified in Section 911.2 for the presentation of the claim and by reason of that disability failed to present a claim during that time, provided the application is presented within six months of the person no longer being physically or mentally incapacitated, or a year after the claim accrues, whichever occurs first. (6)The person who sustained the alleged injury, damage, or loss died before the expiration of the time specified in Section 911.2 for the presentation of the claim.",
  },
  "Cal. Gov. Code § 946.6(f)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_11142.lob",
    sha256: "db7fd6d24c47fa80663bcf04133e151ca171710d9ed34ee7771395b8ff39c2ee",
    quote:
      "(f)If the court makes an order relieving the petitioner from Section 945.4, suit on the cause of action to which the claim relates shall be filed with the court within 30 days thereafter.",
  },
  "Cal. Gov. Code § 945.6(a)(1)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_11144.lob",
    sha256: "f485af6f8f2de6b81bdb0671370e0596de8f1f6771a71cdd8544187cda9fc0e2",
    quote:
      "(1)If written notice is given in accordance with Section 913, not later than six months after the date such notice is personally delivered or deposited in the mail.",
  },
  "Cal. Gov. Code § 945.6(a)(2)": {
    url: "https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip#LAW_SECTION_TBL_11144.lob",
    sha256: "f485af6f8f2de6b81bdb0671370e0596de8f1f6771a71cdd8544187cda9fc0e2",
    quote:
      "(2)If written notice is not given in accordance with Section 913, within two years from the accrual of the cause of action. If the period within which the public entity is required to act is extended pursuant to subdivision (b) of Section 912.4, the period of such extension is not part of the time limited for the commencement of the action under this paragraph.",
  },
  "Fed. R. Civ. P. 5.1(a)": {
    url: "https://www.uscourts.gov/sites/default/files/document/federal-rules-of-civil-procedure.pdf",
    sha256: "bd8705fc038d87e4fe222a7ea2e4324222c9430e2373fce56826bd2dfa2f8baf",
    quote:
      "(a) NOTICE BY A PARTY. A party that files a pleading, written motion, or other paper drawing into question the constitutionality of a federal or state statute must promptly: (1) file a notice of constitutional question stating the question and identifying the paper that raises it, if: (A) a federal statute is questioned and the parties do not include the United States, one of its agencies, or one of its officers or employees in an official capacity; or (B) a state statute is questioned and the parties do not include the state, one of its agencies, or one of its officers or employees in an official capacity; and (2) serve the notice and paper on the Attorney General of the United States if a federal statute is questioned—or on the state attorney general if a state statute is questioned—either by certified or registered mail or by sending it to an electronic address designated by the attorney general for this purpose.",
  },
  "Fed. R. Civ. P. 5.1(c)": {
    url: "https://www.uscourts.gov/sites/default/files/document/federal-rules-of-civil-procedure.pdf",
    sha256: "bd8705fc038d87e4fe222a7ea2e4324222c9430e2373fce56826bd2dfa2f8baf",
    quote:
      "(c) INTERVENTION; FINAL DECISION ON THE MERITS. Unless the court sets a later time, the attorney general may intervene within 60 days after the notice is filed or after the court certifies the challenge, whichever is earlier. Before the time to intervene expires, the court may reject the constitutional challenge, but may not enter a final judgment holding the statute unconstitutional.",
  },
  "Cal. Rules of Court, rule 8.29(c)(1)": {
    url: "https://courts.ca.gov/cms/rules/index/eight/rule8_29",
    sha256: "0fb58aa12c77d59c2e62e3e797dd1165e7127c054e2209dff905d5e07d597260",
    quote:
      "(c) Service on the Attorney General In addition to any statutory requirements for service of briefs on public officers or agencies, a party must serve its brief or petition on the Attorney General if the brief or petition: (1) Questions the constitutionality of a state statute; or",
  },
};
