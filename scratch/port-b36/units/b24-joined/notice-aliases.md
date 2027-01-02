On substrate/time `Event.aliases`, kind flaw. Weight 4. Read in the code on main 735553c0ac (src/events.ts:1209); no screen shows it, but `readEvent` answers it.
Once two events were joined, whoever sees only the one that stands is given the id of the other among its aliases, and so learns that there was another, which they may see nothing of.
Should: an id of a joined event is named only to whoever sees something of it (8vc2p7).
To mind: obligations (the amounts held of an event, src/condition-read.ts:34), calendar (its placings) and office-acts go by these ids, and would find less for such a reader: they want all the ids between packages, by a read that is named to nobody (`eventIdsSeen`, which comes with np05e9esh), and the answer only those with no `since`.
Found by reading the code; nothing was run.
