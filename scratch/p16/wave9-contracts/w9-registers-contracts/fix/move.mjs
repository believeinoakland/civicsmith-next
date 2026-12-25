export function move(out,parse,reflow){
  const names=["NamePart","DayOrder","ColumnLeftOut","CellRead","REGISTER_LIMITS","KEPT_FILE_MAX","FILTER_LIMITS","RowNotTaken"]; const R="slice-registers",F="found-register-files";
  const got={}; for(const i of parse(out[R])) if(names.includes(i.name)){ got[i.name]=i.text; out[R]=out[R].replace(i.text+"\n\n",()=>""); }
  const fix=(n,a,b)=>{ if(got[n].replace(/\n \*  /g," ").split(a).length!==2) throw Error(n+a); got[n]=reflow(got[n].replace(/\n \*  /g," ").replace(a,()=>b)); };
  fix("CellRead","told it so (`Cell`)","told it so (`Cell` of `slice/registers`)");
  fix("REGISTER_LIMITS","as is a record longer in its source than `RECORD_CHARS_MAX` of `found/register-files`,","as is a record longer in its source than `RECORD_CHARS_MAX`,");
  fix("RowNotTaken","(`RowUnread` of `found/register-files`)","(`RowUnread`)");
  const sec="// ---- what a register's columns and cells hold, and its bounds ----\n\n"+names.map(n=>got[n]).join("\n\n")+"\n\n";
  const at="// ---- what is left out of a row ----"; if(out[F].split(at).length!==2) throw Error("at"); out[F]=out[F].replace(at,()=>sec+at).trimEnd()+"\n";
  // AddressKept stays below; order is no matter to types
  out[F]=out[F].replace('import type { Branded, Outcome, Sha256Hex } from','import type { Branded, Instant, Outcome, Sha256Hex } from');
  const rep=(a,b)=>{ if(out[R].split(a).length!==2) throw Error("rep "+a); out[R]=out[R].replace(a,()=>b); };
  const i=out[R].indexOf("/** How a register's file is written; and what stands in a kept file"); const j=out[R].indexOf("\n\n",i);
  out[R]=out[R].slice(0,i)+reflow("/** How a register's file is written, its columns and cells read, contacts left out of them, and how much is taken,\n *  as `found/register-files` declares it, which does all this. */")+`
export type { AddressKept, CellRead, ColumnLeftOut, DayOrder, NamePart, RegisterForm, RowNotTaken } from "@civicsmith/found-register-files";
export { ADDRESS_LEFT_OUT, FILTER_LIMITS, KEPT_FILE_MAX, PHONE_LEFT_OUT, REGISTER_LIMITS } from "@civicsmith/found-register-files";`+out[R].slice(j);
  out[R]=out[R].replace(/import type \{([^}]*)\} from "@civicsmith\/found-register-files";/,(m,b)=>{ const s=new Set([...b.split(",").map(x=>x.trim()).filter(Boolean),"CellRead","ColumnLeftOut","DayOrder","NamePart","RowNotTaken"]); const body=out[R].replace(/\/\*\*[\s\S]*?\*\//g,"").replace(/^import[\s\S]*?;$/gm,"").replace(/^export (type )?\{[\s\S]*?;$/gm,""); const u=[...s].filter(n=>new RegExp("\\b"+n+"\\b").test(body)||["ADDRESS_LEFT_OUT","PHONE_LEFT_OUT"].includes(n)&&false); return `import type { ${u.sort().join(", ")} } from "@civicsmith/found-register-files";`; });
}
