// What in a mail message could act: what it carries beside its words, told from the headers of its parts, and what its
// words do where they are a page's. No file in it is opened. Any line that could end one part and begin another is taken
// to, whatever boundary the message states, and a part that is not plainly words counts as a file.
import type { ActivePart } from "../contract.ts";
import { markupReader } from "./markup.ts";
import { fromBase64 } from "./platform.ts";
import type { ActsReader } from "./rtf.ts";

/** The types of a part that is a message's own words, or a message or a report within it, whose parts are read too. */
const WORDS = /^(?:text\/(?:plain|html|enriched|markdown|csv|x-amp-html|rfc822-headers)|multipart\/.+)$/;
const WITHIN =
  /^message\/(?:rfc822|news|global|delivery-status|disposition-notification|feedback-report|global-[a-z-]+)$/;
/** The words that a mail program shows as a page. If any part has such words, those of every part are read as one's. */
const PAGE = /^text\/(?:html|x-amp-html)$/;
const HOLDS_PARTS = /^(?:multipart|message)\//;

const HEADER = /^([!-9;-~]+)[ \t]*:(.*)$/s;
const FILE_NAMED = /(?:^|[;\s")])(?:file)?name[*\d]*\s*=/i;
/** What a backslash stands before; what is in quotes, where a bracket is only a character; and a comment, which may hold
 *  others. */
const QUOTED_OR_COMMENT = /(\\.|"(?:[^"\\]|\\.)*")|\((?:[^()\\]|\\.)*\)/gs;
/** The first line of a file set among the words themselves, as mail did before it had parts. */
const UUENCODED = /^begin(?:-base64)? [0-7]{3,4} \S/;

/** A line that begins the next message of a mailbox. */
const NEXT_IN_MAILBOX = /^From [^\s:]/;
/** A line of base64 as mail programs write it, in which nothing stands as it is. */
const ALL_BASE64 = /^[a-z0-9+/]{40,}={0,2}\s*$/i;
const BYTE_ORDER_MARK = /^(?:\xef\xbb\xbf|\xff\xfe|\xfe\xff)/;

/** As much of a line as tells whether a file is set there. */
const LINE_START = 64;
/** The most characters kept of one line, and of the headers of one part. */
const LINE_MOST = 65_536;
const HEADERS_MOST = 1_048_576;

const isUuencoded = (line: string): boolean => UUENCODED.test(line);

/** A reader of a message's words: what in them could act if they are a page's, and whether a file is set among them. */
type Words = {
  take(line: string, isCut: boolean): void;
  end(): { readonly inPage: ReadonlySet<ActivePart>; readonly hasFile: boolean };
};

/** Reads the words of a message, line by line, as `decoded` gives them. */
function wordsReader(decoded: (line: string, isCut: boolean) => string): Words {
  const page = markupReader();
  let [last, hasFile] = ["", false];
  return {
    take(line, isCut) {
      const text = decoded(line, isCut);
      page.take(text);
      const lines = (last + text).split(/[\r\n]/);
      last = (lines.pop() ?? "").slice(0, LINE_START);
      hasFile ||= lines.some(isUuencoded);
    },
    end: () => ({ inPage: page.end(), hasFile: hasFile || isUuencoded(last) }),
  };
}

/** A line of words as it stands, and one written as quoted-printable, in which a mark at its end joins it to the next. */
const asIs = (line: string, isCut: boolean): string => (isCut ? line : `${line}\n`);
const fromQuoted = (line: string, isCut: boolean): string => {
  const text = isCut ? line : `${line.trimEnd()}\n`;
  return text
    .replace(/=\n$/, "")
    .replace(/=([0-9a-f]{2})/gi, (_, hex: string) => String.fromCharCode(Number.parseInt(hex, 16)));
};
/** The lines of one part's base64, whose letters stand for bytes by fours. A mark of its end begins the count again, and
 *  its words begin a line. */
function base64Lines(): (line: string) => string {
  let [over, before] = ["", "\n"];
  return (line) => {
    const start = before;
    before = "";
    const runs = `${over}${line}`.replace(/[^a-z0-9+/=]/gi, "").split(/=+/);
    over = "";
    const text = runs
      .map((run, i) => {
        const whole = run.length - (run.length % 4);
        if (i === runs.length - 1) over = run.slice(whole);
        // One letter alone stands for no byte.
        return fromBase64(run.slice(0, i < runs.length - 1 && run.length % 4 > 1 ? run.length : whole));
      })
      .join("");
    return start + text;
  };
}

/** Reads a mail message. */
// canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
export function mailReader(): ActsReader {
  const active = new Set<ActivePart>();
  let unread: string | null = null;
  /** Where the reading is: in a part's headers; past them, where the headers of a message within it may begin; or in
   *  its words. */
  let place: "headers" | "after_headers" | "words" = "headers";
  let headers: string[] = [];
  let [isFirst, hasBody, isPage] = [true, false, false];
  let kept = 0;
  let carried = "";
  /** How the words being read are written, as the last headers that say anything of a part's content say; what only
   *  looks like a part's end changes nothing. */
  let encoding = "";
  /** The words read as they stand; as quoted-printable, once any part is so written; and out of base64. */
  const plain = wordsReader(asIs);
  let quoted: Words | null = null;
  let base64: Words | null = null;
  let fromLetters = base64Lines();

  /** Takes in the headers of a part, which have ended. */
  const settle = (): void => {
    let [type, written, saysHow] = ["", "", false];
    for (const header of headers) {
      const [, name = "", given = ""] = HEADER.exec(header) ?? [];
      const value = given.replace(QUOTED_OR_COMMENT, (_, kept: string | undefined) => kept ?? " ").trim();
      if (value === "") continue;
      // What names a file may be hidden from one reading of the quotes and not from another.
      const namesFile = FILE_NAMED.test(value) || FILE_NAMED.test(given);
      if (/^content-/i.test(name)) saysHow = true;
      switch (name.toLowerCase()) {
        case "content-type":
          type = (/^[^;\s]+(?:\s*\/\s*[^;\s]+)?/.exec(value)?.[0] ?? "").replace(/\s/g, "").toLowerCase();
          if (type === "message/external-body") active.add("outside_reference");
          else if (!(WORDS.test(type) || WITHIN.test(type) || type === "text") || namesFile)
            active.add("embedded_file");
          isPage ||= PAGE.test(type);
          break;
        case "content-disposition":
          if (!/^inline(?=[;\s]|$)/i.test(value) || namesFile) active.add("embedded_file");
          break;
        case "content-transfer-encoding":
          written += ` ${value.toLowerCase()}`;
      }
    }
    if (written !== "" && !/^(?: (?:7bit|8bit|binary|quoted-printable|base64))+$/.test(written))
      unread ??= "unknown-encoding";
    // Parts that are themselves encoded, which no mail program should write, are not seen here.
    else if (HOLDS_PARTS.test(type) && /base64|quoted/.test(written)) unread ??= "encoded-parts";
    if (saysHow) {
      encoding = written;
      if (/quoted/.test(encoding)) quoted ??= wordsReader(fromQuoted);
      if (/base64/.test(encoding)) base64 ??= wordsReader((line) => fromLetters(line));
      fromLetters = base64Lines();
    }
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

  /** Follows where the reading is by what a line is, and keeps it if it is a header. */
  const follow = (line: string): void => {
    const isMailboxLine = place !== "headers" && NEXT_IN_MAILBOX.test(line);
    if (line.startsWith("--") || isMailboxLine) {
      settle();
      place = "headers";
    } else if (place === "headers" && line === "") {
      settle();
      place = "after_headers";
      hasBody = true;
    } else {
      if (place === "after_headers" && line !== "") place = HEADER.test(line) ? "headers" : "words";
      if (place === "headers") keep(line);
    }
  };

  /** Reads a line as words, wherever it seems to stand, since what looks like a header may be some. */
  const read = (line: string, isCut: boolean): void => {
    if (!hasBody) return;
    quoted?.take(line, isCut);
    const isBase64 = place === "words" && /base64/.test(encoding);
    if (isBase64) base64?.take(line, isCut);
    if (!/quoted/.test(encoding) && !(isBase64 && ALL_BASE64.test(line))) plain.take(line, isCut);
  };

  const take = (given: string): void => {
    const line = isFirst ? given.replace(BYTE_ORDER_MARK, "") : given;
    isFirst = false;
    follow(line);
    read(line, false);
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
        if (place === "after_headers" && !HEADER.test(carried)) place = "words";
        if (place === "words") {
          // What stands for one character may be cut in two.
          read(carried.slice(0, -2), true);
          carried = carried.slice(-2);
        } else {
          unread ??= "headers-too-long";
          carried = carried.slice(0, LINE_MOST);
        }
      }
      if (isCut) carried += "\r";
    },
    end() {
      take(carried.replace(/\r$/, ""));
      settle();
      for (const words of [plain, quoted, base64]) {
        if (words === null) continue;
        const { hasFile, inPage } = words.end();
        if (hasFile) active.add("embedded_file");
        if (isPage) for (const part of inPage) active.add(part);
      }
      return { active, unread };
    },
  };
}
