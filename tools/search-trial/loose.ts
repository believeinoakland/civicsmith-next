// Pairs of words for one thing, a member's and a paper's, written before the search was ever run and not altered since. In
// each, ‹who› is the person or the firm that the question names. Apart from that name, and from little words that are in
// every paper, no word of a question stands in its paper's sentence.

/** What a member asks, what the paper says, and whether the two are of a person or a firm. */
export type Loose = { readonly of: "person" | "firm"; readonly asks: string; readonly says: string };

export const LOOSE: readonly Loose[] = [
  { of: "person", asks: "When was ‹who› fired?", says: "The separation of ‹who› from service took effect on ‹day›." },
  {
    of: "person",
    asks: "How big a raise did ‹who› get?",
    says: "An upward salary adjustment of ‹amount› was granted to ‹who› effective ‹day›.",
  },
  {
    of: "person",
    asks: "When did ‹who› quit?",
    says: "A letter of voluntary resignation was received from ‹who› on ‹day›.",
  },
  {
    of: "person",
    asks: "When was ‹who› hired?",
    says: "The appointment of ‹who› to the position of records clerk began on ‹day›.",
  },
  {
    of: "person",
    asks: "Was ‹who› ever laid off?",
    says: "The post of ‹who› was abolished in the reduction in force of ‹day›.",
  },
  {
    of: "person",
    asks: "How many sick days did ‹who› take?",
    says: "Absence for illness of ‹who› came to ‹count› workdays in the year.",
  },
  {
    of: "person",
    asks: "Did ‹who› get paid for overtime?",
    says: "‹who› was compensated for ‹count› hours in excess of the regular workweek.",
  },
  {
    of: "person",
    asks: "Was ‹who› punished for the missing laptop?",
    says: "‹who› received a written reprimand on ‹day› over the loss of a portable computer.",
  },
  {
    of: "person",
    asks: "What did ‹who› spend on plane tickets?",
    says: "Airfare reimbursed to ‹who› for the year totaled ‹amount›.",
  },
  {
    of: "person",
    asks: "Did ‹who› sue us?",
    says: "‹who› commenced an action against the agency in the superior court on ‹day›.",
  },
  {
    of: "person",
    asks: "When does ‹who› retire?",
    says: "‹who› will leave active employment on ‹day› and draw a pension from then on.",
  },
  {
    of: "person",
    asks: "Was ‹who› hurt on the job?",
    says: "‹who› sustained an injury in the workplace on ‹day› and filed for compensation.",
  },
  { of: "person", asks: "Who is ‹who›'s boss?", says: "‹who› reports to the deputy chief of the finance branch." },
  {
    of: "person",
    asks: "How much vacation does ‹who› have left?",
    says: "The balance of annual leave of ‹who› stood at ‹count› hours on ‹day›.",
  },
  {
    of: "firm",
    asks: "Did ‹who› pay a late fee?",
    says: "Liquidated damages of ‹amount› were withheld from ‹who› for delay.",
  },
  {
    of: "firm",
    asks: "What rent do we pay ‹who›?",
    says: "Monthly consideration under the lease with ‹who› is ‹amount›.",
  },
  {
    of: "firm",
    asks: "Why did we dump ‹who›?",
    says: "The agreement with ‹who› was terminated for default on ‹day› after repeated nonperformance.",
  },
  {
    of: "firm",
    asks: "Were there other bids besides ‹who›?",
    says: "‹count› proposals were submitted in competition with that of ‹who›.",
  },
  { of: "firm", asks: "Did ‹who› go broke?", says: "‹who› filed a petition in bankruptcy on ‹day›." },
  {
    of: "firm",
    asks: "How much did ‹who› overcharge us?",
    says: "Invoices of ‹who› exceeded the agreed rates by ‹amount›.",
  },
  {
    of: "firm",
    asks: "When do we get our money back from ‹who›?",
    says: "‹who› shall refund the deposit of ‹amount› no later than ‹day›.",
  },
  {
    of: "firm",
    asks: "Did ‹who› mess up the roof?",
    says: "Leaks traced to defective workmanship by ‹who› were found above the third floor on ‹day›.",
  },
  {
    of: "firm",
    asks: "Is ‹who› covered if somebody gets hurt?",
    says: "‹who› carries general liability insurance with a limit of ‹amount› per occurrence.",
  },
  {
    of: "firm",
    asks: "How long is the deal with ‹who›?",
    says: "The term of the agreement with ‹who› is ‹count› months from ‹day›.",
  },
  {
    of: "firm",
    asks: "Who checks the work of ‹who›?",
    says: "Performance of ‹who› is monitored by the contracting officer's representative in the facilities branch.",
  },
  {
    of: "firm",
    asks: "Did ‹who› hand the job to somebody else?",
    says: "‹who› subcontracted ‹count› percent of its tasks with written consent given on ‹day›.",
  },
];
