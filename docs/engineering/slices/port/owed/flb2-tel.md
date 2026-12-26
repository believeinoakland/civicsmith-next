# flb2-tel: a covered copy goes by the finder's own answer of what a telephone number is

Takes the requirement notice `nwa6p886w` (`vkn739` as harvest map §6 item 881 changed it).

## Met

- `slice/renditions`, "The comment of `PrintedDetail` says that a number whose digits run together isn't taken for one": the code did as the comment said, and dropped much of what `contactFinder` of `found/jurisdictions` finds: "Phone: 5105550139", "tel. 612 345 678" and "06 12 34 56 78" stayed readable. Now all it finds is found here, and the comment says so.

## Owed by others

- `found/jurisdictions` `ContactPlace`: it doesn't say by what a number was known: a word, a country's code or its shape alone. It blocks nothing. With it a member could be shown apart those known by shape alone, such as "345 2500" in a budget.
- `found/redaction` `LookedAt`: whoever looks at a table's cell isn't told the column's heading, so "612 345 678" under "Phone" is not found. It has its flaw notice, `n7x9hdwj5`.

## Must act

- `slice/renditions` `PrintedDetail` -> none: more numbers are found, by the items its users ask already.
- `slice/renditions` `tellsCovered` -> none: a number is known without its country's code too.
- `slice/renditions` `PrintedDetails`, `printedDetails` -> none: they refer to `PrintedDetail`, and are as they were.
