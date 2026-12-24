// The functions a formula's tokens name by number (MS-XLS 2.5.198.17), with how many arguments each takes where the token
// does not say: `NAME/2`. A run of consecutive numbers is one line, by its first.

import type { OlderVersion } from "./older.ts";

const RUNS: Readonly<Record<number, string>> = {
  0:
    "COUNT IF ISNA/1 ISERROR/1 SUM AVERAGE MIN MAX ROW COLUMN NA/0 NPV STDEV DOLLAR FIXED SIN/1 COS/1 " +
    "TAN/1 ATAN/1 PI/0 SQRT/1 EXP/1 LN/1 LOG10/1 ABS/1 INT/1 SIGN/1 ROUND/2 LOOKUP INDEX REPT/2 MID/3 " +
    "LEN/1 VALUE/1 TRUE/0 FALSE/0 AND OR NOT/1 MOD/2 DCOUNT/3 DSUM/3 DAVERAGE/3 DMIN/3 DMAX/3 DSTDEV/3 " +
    "VAR DVAR/3 TEXT/2 LINEST TREND LOGEST GROWTH GOTO/1 HALT RETURN PV FV NPER PMT RATE MIRR/3 IRR " +
    "RAND/0 MATCH DATE/3 TIME/3 DAY/1 MONTH/1 YEAR/1 WEEKDAY HOUR/1 MINUTE/1 SECOND/1 NOW/0 AREAS/1 " +
    "ROWS/1 COLUMNS/1 OFFSET ABSREF/2 RELREF/2 ARGUMENT SEARCH TRANSPOSE/1 ERROR STEP/0 TYPE/1 ECHO " +
    "SET.NAME CALLER/0 DEREF/1 WINDOWS SERIES DOCUMENTS ACTIVE.CELL/0 SELECTION/0 RESULT ATAN2/2 ASIN/1 " +
    "ACOS/1 CHOOSE HLOOKUP VLOOKUP LINKS INPUT ISREF/1 GET.FORMULA/1 GET.NAME SET.VALUE/2 LOG EXEC CHAR/1 " +
    "LOWER/1 UPPER/1 PROPER/1 LEFT RIGHT EXACT/2 TRIM/1 REPLACE/4 SUBSTITUTE CODE/1 NAMES DIRECTORY FIND " +
    "CELL ISERR/1 ISTEXT/1 ISNUMBER/1 ISBLANK/1 T/1 N/1 FOPEN FCLOSE/1 FSIZE/1 FREADLN/1 FREAD/2 " +
    "FWRITELN/2 FWRITE/2 FPOS DATEVALUE/1 TIMEVALUE/1 SLN/3 SYD/4 DDB GET.DEF REFTEXT TEXTREF INDIRECT " +
    "REGISTER CALL",
  162: "CLEAN/1 MDETERM/1 MINVERSE/1 MMULT/2 FILES IPMT PPMT COUNTA",
  183:
    "PRODUCT FACT/1 GET.CELL GET.WORKSPACE/1 GET.WINDOW GET.DOCUMENT DPRODUCT/3 ISNONTEXT/1 GET.NOTE NOTE " +
    "STDEVP VARP DSTDEVP/3 DVARP/3 TRUNC ISLOGICAL/1 DCOUNTA/3",
  204: "USDOLLAR FINDB SEARCHB REPLACEB/4 LEFTB RIGHTB MIDB/3 LENB/1 ROUNDUP/2 ROUNDDOWN/2 ASC/1 DBCS/1 RANK",
  219: "ADDRESS DAYS360 TODAY/0 VDB",
  227: "MEDIAN SUMPRODUCT SINH/1 COSH/1 TANH/1 ASINH/1 ACOSH/1 ATANH/1 DGET/3",
  237: "VOLATILE",
  244: "INFO/1",
  247: "DB",
  252: "FREQUENCY/2",
  257: "EVALUATE/1",
  261: "ERROR.TYPE/1",
  267:
    "REGISTER.ID GET.WORKBOOK AVEDEV BETADIST GAMMALN/1 BETAINV BINOMDIST/4 CHIDIST/2 CHIINV/2 COMBIN/2 " +
    "CONFIDENCE/3 CRITBINOM/3 EVEN/1 EXPONDIST/3 FDIST/3 FINV/3 FISHER/1 FISHERINV/1 FLOOR/2 GAMMADIST/4 " +
    "GAMMAINV/3 CEILING/2 HYPGEOMDIST/4 LOGNORMDIST/3 LOGINV/3 NEGBINOMDIST/3 NORMDIST/4 NORMSDIST/1 " +
    "NORMINV/3 NORMSINV/1 STANDARDIZE/3 ODD/1 PERMUT/2 POISSON/3 TDIST/3 WEIBULL/4 SUMXMY2/2 SUMX2MY2/2 " +
    "SUMX2PY2/2 CHITEST/2 CORREL/2 COVAR/2 FORECAST/3 FTEST/2 INTERCEPT/2 PEARSON/2 RSQ/2 STEYX/2 SLOPE/2 " +
    "TTEST/4 PROB DEVSQ GEOMEAN HARMEAN SUMSQ KURT SKEW ZTEST LARGE/2 SMALL/2 QUARTILE/2 PERCENTILE/2 " +
    "PERCENTRANK MODE TRIMMEAN/2 TINV/2",
  336: "CONCATENATE POWER/2",
  342: "RADIANS/1 DEGREES/1 SUBTOTAL SUMIF COUNTIF/2 COUNTBLANK/1",
  350: "ISPMT/4 DATEDIF/3 DATESTRING/1 NUMBERSTRING/2 ROMAN",
  358:
    "GETPIVOTDATA HYPERLINK PHONETIC/1 AVERAGEA MAXA MINA STDEVPA VARPA STDEVA VARA BAHTTEXT/1 " +
    "THAIDAYOFWEEK/1 THAIDIGIT/1 THAIMONTHOFYEAR/1 THAINUMSOUND/1 THAINUMSTRING/1 THAISTRINGLENGTH/1 " +
    "ISTHAIDIGIT/1 ROUNDBAHTDOWN/1 ROUNDBAHTUP/1 THAIYEAR/1 RTD",
};

/** A function: its name, and its arguments' number where that is fixed, else null. */
export type Func = { readonly name: string; readonly takes: number | null };

// What was otherwise before Excel 5: the last version it was so in, the name, and how many arguments it took where the
// token did not say.
const FORMER: ReadonlyMap<number, readonly [last: OlderVersion, name: string, takes: number | null]> = new Map([
  [14, [3, "FIXED", 2]],
  [70, [4, "WEEKDAY", 1]],
  [101, [4, "HLOOKUP", 3]],
  [102, [4, "VLOOKUP", 3]],
  [197, [2, "TRUNC", 1]],
  [204, [3, "YEN", null]],
  [215, [3, "JIS", 1]],
  [220, [4, "DAYS360", 2]],
]);

/** The number of a function the workbook itself or an add-in defines, whose name is the call's first argument. */
export const USER_DEFINED = 255;

const FUNCTIONS: ReadonlyMap<number, Func> = new Map(
  Object.entries(RUNS).flatMap(([first, run]) =>
    run.split(" ").map((one, i): [number, Func] => {
      const [name = "", takes] = one.split("/");
      return [Number(first) + i, { name, takes: takes === undefined ? null : Number(takes) }];
    }),
  ),
);

/** The function of this number in a workbook of this version, null for one of Excel 5 or later. */
export function functionOf(number: number, older: OlderVersion | null): Func | undefined {
  const former = older === null ? undefined : FORMER.get(number);
  if (former === undefined || older === null || older > former[0]) return FUNCTIONS.get(number);
  return { name: former[1], takes: former[2] };
}
