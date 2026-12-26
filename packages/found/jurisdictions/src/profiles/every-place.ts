// What holds in every place, whichever profiles a team has active: the limit that the federal law sets on the use of
// campaign finance reports. It belongs to one register and to no place, so no profile has to state it. It is written as
// an entry of a profile's `limits` of public registers is.
import type { RegisterUseLimit } from "../../contract.ts";

// The law, in the Code and in the Commission's regulation, whose section 1.2 names the Commission's own site; and the
// headings, in the program by which that site writes the files of contributions it gives for download, as the
// Commission publishes it.
const REPORTS_USE_READ =
  "2026-12-25 https://uscode.house.gov/us/usc/t52/s30111; 2026-12-25 https://www.govinfo.gov/content/pkg/CFR-2026-title11-vol1/xml/CFR-2026-title11-vol1-sec104-15.xml; 2026-12-25 https://www.govinfo.gov/content/pkg/CFR-2026-title11-vol1/xml/CFR-2026-title11-vol1-sec1-2.xml; 2026-12-25 https://raw.githubusercontent.com/fecgov/openFEC/22a6789408e6c7eff591c8de389822f8cb001b3f/webservices/common/models/itemized.py; 2026-12-25 https://raw.githubusercontent.com/fecgov/openFEC/22a6789408e6c7eff591c8de389822f8cb001b3f/webservices/tasks/download.py; 2026-12-26 https://www.fec.gov/files/bulk-downloads/data_dictionaries/indiv_header_file.csv; 2026-12-26 https://www.fec.gov/files/bulk-downloads/data_dictionaries/pas2_header_file.csv; 2026-12-26 https://www.fec.gov/files/bulk-downloads/data_dictionaries/oth_header_file.csv";

// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export const federalCampaignFinance: RegisterUseLimit & { readonly basis: string } = {
  limit: "federal_campaign_finance",
  law: "52 U.S.C. § 30111(a)(4); 11 C.F.R. § 104.15",
  words:
    'Individual contributors\' data from this register may not be sold, nor used to solicit contributions or for commercial purposes. In the words of the law: "any information copied from such reports or statements may not be sold or used by any person for the purpose of soliciting contributions or for commercial purposes, other than using the name and address of any political committee to solicit contributions from such committee."',
  hosts: ["fec.gov"],
  // The files of contributions, processed and as filed, all have these together.
  headings: ["contributor_employer", "contributor_occupation", "contribution_receipt_date", "image_number"],
  basis: REPORTS_USE_READ,
};
/** The same four facts as the Commission's bulk files name them. The files of its three kinds of contributions
 *  (`indiv`, `pas2`, `oth`) all have these together, in the file of headings that it gives beside each. */
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export const federalBulkHeadings: readonly string[] = ["EMPLOYER", "OCCUPATION", "TRANSACTION_DT", "IMAGE_NUM"];
