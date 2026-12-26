import { filingsSuite } from "./suite.ts";

filingsSuite(new URL("./workers/imported.cases.ts", import.meta.url), {
  "@civicsmith/slice-standing-acts": new URL("./workers/pausing.ts", import.meta.url),
});
