`Load` doesn't give what an archive said beside a thing that a page loaded: the answer's `memento-datetime` header, the instant the archive took that copy. `RenderedPage.observed` gives the headers of the document's answer, and `Load` none of a load's.

What goes wrong: a page that an archive served is rendered from that archive's copies, each taken at an instant of its own. `intake/fetch` tells each load's (`RenderLoad.archivedAt`), and can read it only from where the archive redirects the load, which `Leaving` doesn't tie to the load it is of. So it knows it only while a single load is in flight, and says `not_told` of nearly all that an ordinary page loads side by side. Nothing false is said, but a part made a document then lacks when the archive took it (hq1y65).

How sure: seen in the contracts (`Load`, `Leaving`, `Oversight`) and in the code of `intake/fetch`.

Recommended: `Load` gives the value of that one header as the answer that the load ended in held it, `null` where it held none or nothing answered. `intake/fetch` then reads the instant from it, and `Overseer.handedOver` goes.
