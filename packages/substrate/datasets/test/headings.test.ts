// Runs, in workerd and by themselves, the cases of the columns told of the tables read from a document's file.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/headings.cases.ts", import.meta.url));
