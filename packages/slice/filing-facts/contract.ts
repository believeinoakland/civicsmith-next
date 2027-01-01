// The contract of `slice/filing-facts`: what the record gives for a letter, a filing or a packet for counsel. For now it
// only passes on what `slice/filings` holds of it, so that whoever uses it takes it from here already.
export type {
  AccountPoint,
  BlankFilled,
  Exhibit,
  FaceDisclosure,
  FaultShown,
  Filings as FilingFacts,
  PassageRemoved,
  RuleOtherwise,
  StatedAs,
  TextNotice,
  VenueStandard,
} from "@civicsmith/slice-filings";
export {
  disclosuresFor,
  exhibitsFor,
  rulesToldOtherwise,
  stampFor,
  statementOutside,
} from "@civicsmith/slice-filings";
