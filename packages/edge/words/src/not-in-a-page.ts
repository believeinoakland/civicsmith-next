// What stands in a browser's program for the words of the programs that are built with them (`imports` of
// `package.json`). A module that a page brings in is sent with it, used or not, and no page has a use for these: in the
// list they come with the rest.

import type { LawyersPageWords } from "@civicsmith/found-lawyer-file";
import type { FeedWords } from "@civicsmith/slice-public-read";
import type { ToolWords } from "@civicsmith/tool-browser-capture";
import type { CheckerWords } from "@civicsmith/tool-case-checker";
import type { TeamCopyWords } from "@civicsmith/tool-team-copy";

function none(): never {
  throw new Error("a page has no use for the words a program is built with");
}
const absent = <T extends object>(): T => new Proxy({}, { get: none, has: none, ownKeys: none }) as T;

export const CHECKER = absent<CheckerWords>();
export const TEAM_COPY = absent<TeamCopyWords>();
export const FEED = absent<FeedWords>();
export const BROWSER_TOOL = absent<ToolWords>();
export const LAWYERS_PAGE = absent<LawyersPageWords>();
