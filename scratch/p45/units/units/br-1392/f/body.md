- Before a deletion for good the owner is told which rules' outcomes rest on the document, in each edition, whether its title stays, and that its words still stand in the signed text; where that can't be told, that is said, never that nothing was found.
- A legal threat in one project no longer breaks the queue of somebody outside it, who learns nothing of the project; and whoever is named to keep things for a hold is told so whatever is wrong with another item.
- A document filed for a docket is looked through by machine for street addresses and phone numbers, as a case's is. Each one found is shown to whoever files and whoever signs, and holds the entry until it is covered in a copy or a member says why it is no person's (item 756). What couldn't be read by machine is said.
- The public sentence on a covered photo says only that parts of it were covered; the signer isn't told that a cleaned file goes as it was brought.

## Must act
- `ui/case`: `DeletionTold` has `rules`, `titled`, and `untold` in place of `none`; `FilingShown` has `contacts` (done here).
- `edge/words`: the bar `contact_unsaid`, the code `untold` (done here).
- `slice/docket`: `DocumentSaid` has `looked`; `contactsIn` (done here).

## Added by the first reader and what was built after
- No list reads through its documents; a file that can't be read just now holds its entry until it can; what a member said of a find can be taken back on the same page; a document that no machine can read is never said to hold nothing.
- A legal threat is an item for its project's people and for whoever marked it, and for nobody else.
- A document removed for good is told as gone to whoever could see it, for good; the case asks that its finding cite something else, and sends nobody to another owner.
- A message, by the doorbell or the docket's form, that gives a response's receipt number is shown on that response's page until it is listed, with how to record that it was taken back. Nothing is held back by it.
- What was sent by the docket's own form is listed as "Sent to this docket" where nobody wrote an origin, but for a reaction, which needs its address.
Must act:
- `intake/inbox`: new op `messagesNaming`; a migration adds a column to `content` (done here).
- `slice/docket`: `bars` and `contacts` of a list say nothing of finds; `readFiling` and `mayPublish` do (done here).
- `slice/docket-documents`: `copiesFor` takes `looks`; the bar `contacts_not_looked`; `unread` may be `not_now` (done here).
