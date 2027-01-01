// Runs the case of who can be named to read a source's link to a person.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/link-readers.cases.ts", import.meta.url));
