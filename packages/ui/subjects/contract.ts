// The contract of `ui/subjects`: the screens of what the record follows. Each is given to the shell as it is
// (`InterfaceParts.screens` of `ui/shell`), and is met at its address. None keeps anything once its member has left it.

import type { AnyScreen } from "@civicsmith/ui-shell";
import { defineScreen } from "@civicsmith/ui-shell";
import { people as peopleImpl } from "./src/people.ts";
import { person as personImpl } from "./src/person.ts";

/** People, at `/app/people`: the directory of the people and organizations the record follows, and of the offices, laws,
 *  contracts, funds and sources it follows too, which `/app/people/offices` and the like open on. Each row says who they
 *  are today and in how many documents they are named. Somebody or something is entered here. The team's own members are
 *  never among them. */
// canon:3j471j — People
export const people: AnyScreen = defineScreen(peopleImpl);

/** One person, organization, office or other thing the record follows, at `/app/person/<id>`: what is joined to it, its
 *  positions and other dated statements, what it did and said, the names it goes by, the documents that name it or may,
 *  and whether another record is the same person; with the acts that add to these, withdraw one, or remove one where the
 *  law requires it. It opens what a view names as an `entity`. */
// canon:27322k — Person
export const person: AnyScreen = defineScreen(personImpl);
