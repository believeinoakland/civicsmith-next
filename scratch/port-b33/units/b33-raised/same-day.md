On substrate/time `listEvents` and `timeline`, kind flaw. Weight 2, before any screen joins events (items 1400, 1418). Read in the code, not run.

Events of one day, and undated ones, are ordered by the id that stands (`sortKey(when, id)` in `placedInOrder` and `laneOf`, src/event-reads.ts), while each reader is told the id by which they knew the event (app/plane src/event-names.ts). Bo knew A alone, and A was joined into B. He is told A, but it stands in the list where B's id would. Who compares the order with the ids can see that one stands out of place, and so guess that another id is behind it.

Should: order events of one day by the id that the reader is told (`eventKnownAs`), or by something that no id shows. A position to read on from is made of the same key, so both change together. Each event would be asked its name; only one that others were joined into needs it.
