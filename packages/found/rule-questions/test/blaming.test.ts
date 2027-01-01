// Words that call a person or an office corrupt, a liar or the like, as the one judge finds them in a member's own text:
// which sentences are stopped, which pass, and a quotation of them. The names and places are made up.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as rq from "../contract.ts";
import { place } from "./support.ts";

/** The words found in a text, where nothing is given that it may quote, or what is. */
const found = (text: string, ...given: string[]) => {
  const all = rq.accusingUnlessGiven(text, place, () => given);
  assert.ok(all !== null);
  return all.map(({ words }) => words);
};

// canon:2acn4m — A member's own words never call a person or an office corrupt, a liar or the like, in a conclusion or in what leaves the team
test("what calls a person or an office corrupt, a liar or the like is found", () => {
  for (const text of [
    "The Harbour Master is corrupt and has lied to the board.",
    "Tobias Fenn is a crook who hides things on purpose.",
    "Mr. Fenn is guilty.",
    "Mayor Dunn lied to the council about the lease.",
    "The clerk has lied twice under oath.",
    "She is lying about the bids.",
    "The Port Board is guilty of misusing the fund.",
    "Director Ana Ruiz committed fraud.",
    "The contractor defrauded the city.",
    "The vendor bribed the purchasing manager.",
    "The purchasing manager was bribed.",
    "Councilmember Ortega took bribes from Harbor Paving.",
    "The police department covered up the shooting.",
    "The City Administrator covered it up for two years.",
    "The department is covering up the loss.",
    "The council members are liars.",
    "The corrupt mayor signed it on 3 May.",
    "The crooked inspector passed the building.",
    "The director of public works is corrupt.",
    "Harbor Paving LLC defrauded the Port.",
    "In our opinion, the superintendent is a fraud.",
    "We believe the chief is a pathological liar.",
    "Two residents told us that the clerk lied.",
    "The Courier reported that Mayor Dunn took bribes.",
    "The Mayor and the council lied.",
    "There is no doubt the mayor lied.",
    "There is no doubt that the clerk lied.",
    "Nobody denies that the mayor took bribes.",
    "On Monday the mayor lied to the board.",
    "At the meeting the director of public works lied.",
    "They are liars.",
    "THE MAYOR IS CORRUPT.",
    // What is denied or asked before another thought.
    "There was no lease and records show that the mayor lied.",
    "We did not say that but the clerk lied.",
    "We ask if the log exists because the mayor lied to us.",
  ])
    assert.notDeepEqual(found(text), [], text);
});

// canon:2acn4m — A member's own words never call a person or an office corrupt, a liar or the like, in a conclusion or in what leaves the team
test("the same words said of a file, a unit, a law or a court's act pass, and so do a denial and a question", () => {
  for (const text of [
    "The file you sent on 3 May was corrupt and could not be opened.",
    "The copy sent by the clerk was corrupt.",
    "The PDF was corrupt.",
    "The clerk sent a corrupt file.",
    "The city's data was corrupt.",
    "The Fraud Unit answered on 4 June.",
    "We ask the Controller's Fraud Hotline for its log of complaints.",
    "The anti-corruption board met on Tuesday.",
    "Please send all reports of the Fraud, Waste and Abuse Program for 2025.",
    "The Public Corruption Unit of the District Attorney holds the file.",
    "The complaint is made under the False Claims Act and the civil fraud statute.",
    "Section 72 makes it a crime to present a fraudulent claim.",
    "The officer was found not guilty by the jury.",
    "The manager is not guilty.",
    "The former treasurer pleaded guilty on 9 March 2024.",
    "The jury found the former treasurer guilty on two counts.",
    "The former clerk was charged with bribery on 2 May 2025.",
    "The mayor was accused of fraud by two residents.",
    "The mayor never lied to the council.",
    "The director of public works never lied.",
    "Neither the mayor nor the clerk lied.",
    "No officers lied.",
    "Did the mayor lie to the council?",
    "Has the mayor lied?",
    "We ask whether the clerk lied.",
    "The auditor will look into whether the department covered up the loss.",
    "If the mayor lied, the minutes will show it.",
    "Nobody has shown that anyone was bribed.",
    "Public Works covered up the mural with grey paint.",
    "The county covered up to 80 percent of the cost.",
    "The office lies to the north of the pier.",
    "The man was lying on the pavement when officers came.",
    "Ms. Ruiz is a fraud investigator in the Auditor's office.",
    "The bribery law applies to every officer of the city.",
    "Any person who bribes an officer is guilty of a felony.",
    "Commissioner Crook voted against the lease.",
    "The Crook County Board met.",
    "Measure Q is a fraud.",
    "The mayor said on 3 May that no lease existed. The lease is dated 11 April.",
    // Denials, and what isn't shown.
    "The clerk has never been corrupt.",
    "Fenn has not been guilty of anything.",
    "They are not liars.",
    "The council members are never crooks.",
    "The clerk of the board hasn't lied to anybody.",
    "The clerk of the board wasn’t bribed.",
    "The director of finance cannot have lied.",
    "There is no evidence that the clerk was bribed.",
    "We found no evidence that Mayor Dunn took bribes.",
    "The record doesn't show that the mayor lied.",
    "Nothing shows that two officers lied.",
    // What is asked, with another subject between.
    "We ask whether the clerk or the mayor lied.",
    "Tell us whether the minutes show that she lied.",
    "If the minutes show that Dunn lied, we will say so.",
    // What a court did, and things.
    "The clerk pleaded guilty in county court.",
    "He was convicted of lying to police.",
    "Attachment B was corrupt and could not be opened.",
    "SCAN_0042.TIF was corrupt.",
    "We have the corrupt copy staff sent.",
    "The city committed three fraud investigators to it.",
    "The office took bribe complaints by telephone.",
    "The files of the three largest departments were corrupt.",
    "The copy sent by former clerk Ann Dunn was corrupt.",
  ])
    assert.deepEqual(found(text), [], text);
});

test("known and not wanted: harmless sentences that are stopped, and charges that are missed", () => {
  for (const text of [
    "The officer is guilty of a misdemeanor under this section.",
    "The recording that the clerk gave the board was corrupt.",
    "The office denied that the manager had been bribed by anyone.",
    "The Board covered up the leak with a tarpaulin.",
  ])
    assert.notDeepEqual(found(text), [], text);
  for (const text of [
    "MAYOR DUNN IS CORRUPT.",
    "The mayor's corruption has cost the city $3 million.",
    "The mayor, who signed the lease, lied.",
    "The city was robbed by a corrupt official.",
  ])
    assert.deepEqual(found(text), [], text);
});

// canon:2acn4m — A member's own words never call a person or an office corrupt, a liar or the like, in a conclusion or in what leaves the team
test("a quotation that says it passes only where its words stand in what is given", () => {
  const says = "The audit says: “the clerk lied to the board”.";
  assert.deepEqual(found(says, "We found that the clerk lied to the board on 3 May."), []);
  assert.deepEqual(found(says), ["lied"]);
  // Marks around what is said, and not around of whom.
  assert.deepEqual(found("Mayor Dunn “lied” to the council."), ["lied"]);
  assert.deepEqual(found("The clerk “is corrupt”."), ["is corrupt"]);
  assert.deepEqual(found("The clerk “lied to the board”.", "We found that the clerk lied to the board."), []);
  // Double marks within what is quoted are written as single.
  const law = "The audit says: “the mayor broke the ‘law’”.";
  assert.deepEqual(found(law, "On 3 May the mayor broke the “law”, we found."), []);
  assert.deepEqual(found(law), ["broke the ‘law"]);
  // Marks around the word alone.
  assert.deepEqual(found("The clerk is a “crook”."), ["is a “crook"]);
});
