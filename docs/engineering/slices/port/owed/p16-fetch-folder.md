# `p16-fetch-folder`: the folder of a document no act captured

The flaw notice `nsw2rrypj` (`archiveFolder` of `intake/fetch`), mended: it takes the scheduler's order under no act for an address that `keepIndexRows` has kept a document by, and for no other. Nothing else of the package takes such an order.

## Owes

- `intake/fetch` `keepIndexRows`: in a team's copy put back, no address is known any longer that a document was held from, since the table of them (`held_address`) is never exported. The folder of a document that no act captured, unread when the copy was taken, is then not read, and later index rows aren't kept with their document. The flaw notice `ndmg2ygz7` stands on it. It was left because it widens what an export carries, whose classes the units of the two kinds of a team's copy are changing.

## Must act

- `intake/fetch` * -> none: `archiveFolder` takes one order more, and refuses none it took; `Order` and `FetchNotCallers` say so. `intake/review` asks again as the document next falls due.
