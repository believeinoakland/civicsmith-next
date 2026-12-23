// What a mail message carries beside its words, told from the headers of its parts, with no part decoded or opened. Any
// line that could end one part and begin another is taken to, whatever boundary the message states, and a part that is
// not plainly words counts as a file.
import type { ActivePart } from "../contract.ts";
import type { ActsReader } from "./rtf.ts";

/** The types of a part that is a message's own words, or a message or a report within it, whose parts are read too. */
const WORDS = /^(?:text\/(?:plain|html|enriched|calendar|markdown|csv|x-amp-html|rfc822-headers)|multipart\/.+)$/;
const WITHIN =
  /^message\/(?:rfc822|news|global|delivery-status|disposition-notification|feedback-report|global-[a-z-]+)$/;
const HOLDS_PARTS = /^(?:multipart|message)\//;

const HEADER = /^([!-9;-~]+)[ \t]*:(.*)$/s;
const FILE_NAMED = /(?:^|[;\s])(?:file)?name[*\d]*\s*=/i;
/** The first line of a file set among the words themselves, as mail did before it had parts. */
const UUENCODED = /^begin(?:-base64)? [0-7]{3,4} \S/;

/** The most characters kept of one line, and of the headers of one part. */
const LINE_MOST = 65_536;
const HEADERS_MOST = 1_048_576;

/** Reads a mail message. */
// canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
export function mailReader(): ActsReader {
  const active = new Set<ActivePart>();
  let unread: string | null = null;
  /** Where the reading is: in a part's headers; past them, where the headers of a message within it may begin; or in
   *  its words. */
  let place: "headers" | "after_headers" | "words" = "headers";
  let headers: string[] = [];
  let kept = 0;
  let carried = "";

  /** Takes in the headers of a part, which have ended. */
  const settle = (): void => {
    let [type, encoding] = ["", ""];
    for (const header of headers) {
      const [, name = "", given = ""] = HEADER.exec(header) ?? [];
      const value = given.replace(/\([^()]*\)/g, " ").trim();
      if (value === "") continue;
      switch (name.toLowerCase()) {
        case "content-type":
          type = (/^[^;\s]+(?:\s*\/\s*[^;\s]+)?/.exec(value)?.[0] ?? "").replace(/\s/g, "").toLowerCase();
          if (type === "message/external-body") active.add("outside_reference");
          else if (!(WORDS.test(type) || WITHIN.test(type) || type === "text") || FILE_NAMED.test(value))
            active.add("embedded_file");
          break;
        case "content-disposition":
          if (!/^inline(?=[;\s]|$)/i.test(value) || FILE_NAMED.test(value)) active.add("embedded_file");
          break;
        case "content-transfer-encoding":
          encoding = value.toLowerCase();
      }
    }
    // Parts that are themselves encoded, which no mail program should write, are not seen here.
    if (HOLDS_PARTS.test(type) && /base64|quoted|uu/.test(encoding)) unread ??= "encoded-parts";
    headers = [];
    kept = 0;
  };

  const keep = (line: string): void => {
    kept += line.length;
    if (kept > HEADERS_MOST) {
      unread ??= "headers-too-long";
      return;
    }
    // A header goes on in every line that begins with a space.
    if (/^[ \t]/.test(line) && headers.length > 0) headers.push(`${headers.pop()} ${line.trim()}`);
    else headers.push(line);
  };

  const take = (line: string): void => {
    if (line.startsWith("--")) {
      settle();
      place = "headers";
      return;
    }
    if (place === "headers") {
      if (line !== "") return keep(line);
      settle();
      place = "after_headers";
      return;
    }
    if (place === "after_headers") {
      if (line === "") return;
      place = HEADER.test(line) ? "headers" : "words";
      if (place === "headers") return keep(line);
    }
    if (UUENCODED.test(line)) active.add("embedded_file");
  };

  return {
    take(text) {
      // A NUL between letters is one of UTF-16's bytes.
      const given = carried + text.replaceAll("\0", "");
      // A line end cut in two would read as two.
      const isCut = given.endsWith("\r");
      const lines = (isCut ? given.slice(0, -1) : given).split(/\r\n|\r|\n/);
      carried = lines.pop() ?? "";
      for (const line of lines) take(line);
      if (carried.length > LINE_MOST) {
        if (place !== "words") unread ??= "headers-too-long";
        carried = carried.slice(0, LINE_MOST);
      }
      if (isCut) carried += "\r";
    },
    end() {
      take(carried.replace(/\r$/, ""));
      settle();
      return { active, unread };
    },
  };
}
