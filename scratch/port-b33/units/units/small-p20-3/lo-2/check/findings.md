V1 defect packages/substrate/analysis/src/workbooks.ts:999-1004 (with 948-951, 1041, agrees() 939)
workedOut cuts the cached text and the engine's text, then compares what is left. Cached "Call 510-555-0123" and computed "Call 510-555-0147" both become "Call [telephone number left out]", so agrees() returns true: counted in counts.agree, outcome "agrees", status set to agrees, carried into a case. The two differ. The design's point 7 (a left-out cell "never equal to another") and hh9c9q (compares each with the cached value), 7maxag. The original file is in hand (captured.value.bytes). Reverse: held envelope was cut under the profiles of its reading; if a profile was since dropped, the engine's text is uncut, so a false "differ" is told and the street is kept in differing[].computed.

V2 defect packages/substrate/datasets/src/datasets.ts:331-350, leaving.ts:29-31,43
A cell whose source already holds a mark, in a column of numbers, days or yes-and-no, is searched, cut === cell, so null is answered; it is then counted and listed in undetermined as type_mismatch (and its column doubted), while leftOut counts it too. contract.ts, rule on what is left out: "A cell with a mark ... is not undetermined"; CellWhy: such a cell "has none of these". Arises when a table carried or exported with marks is captured and declared again.

V3 gap packages/substrate/analysis/src/workbooks.ts:636-650, 704, 716
Formulas and defined names are held whole: =HYPERLINK("tel:510-555-0123","Ada Park") or ="12 Oak Street" on each row leaves each number and address in heldAs.envelope, which is exported. vkn739 (no phone number of a person into Civicsmith's own data). contract.ts:1343 speaks only of "a text in a cell" and does not say that a formula's own texts stay.

V4 gap packages/substrate/datasets/src/leaving.ts:49 (cause: found/register-files headingReads)
headingReads answers "address" for "Number of addresses" and "Addresses inspected", so an integer column of counts is replaced whole by "[street address left out]". vkn739: a number that a source gives as one is kept as a number; the heading names no column of street addresses. Probed with every shipped profile.

V5 gap packages/substrate/datasets/src/leaving.ts:52
In a column of numbers headed "Phone", a number that a workbook stores in exponent form (5.105550123E9, as Apache POI writes a double) reads as its type, is searched as written, is not found, and is held. The same number stored 5105550123 is cut. The cell is a telephone number under a telephone heading and is neither left out nor told. vkn739. Probed on leavingOf; found/formats gives a stored number's text as the file has it (xlsx.ts resolveCell, case "n").

V6 gap packages/ui/subjects/src/calculation-forms.ts:131-136,170
The member's word is kept by the column's place (contacts-<nth>). Typing another list of columns and pressing again keeps the choice at that place: said of "site" at place 0, it is sent for "home phone" once that stands at place 0. Column.contacts is what a member says of that column.

V7 gap packages/substrate/datasets/src/datasets.ts:883-893,920
Declared again from the same capture when the profiles have since gained a language, a table whose rows come out alike answers the old leftOut: streetsSought false, and the screen says streets could not be looked for, though they just were. TableLeftOut: "whether street addresses were looked for".
