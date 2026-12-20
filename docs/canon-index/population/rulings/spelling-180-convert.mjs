import { readFileSync, writeFileSync } from "node:fs";
const M = {
 labelled:"labeled",labelling:"labeling",relabelled:"relabeled",relabelling:"relabeling",unlabelled:"unlabeled",
 modelled:"modeled",cancelled:"canceled",signalled:"signaled",signalling:"signaling",travelling:"traveling",
 judgement:"judgment",judgements:"judgments",acknowledgement:"acknowledgment",acknowledgements:"acknowledgments",
 catalogue:"catalog",catalogues:"catalogs",colour:"color",colours:"colors",coloured:"colored",
 behaviour:"behavior",behaviours:"behaviors",neighbour:"neighbor",neighbours:"neighbors",neighbouring:"neighboring",neighbourhood:"neighborhood",neighbourhoods:"neighborhoods",
 honour:"honor",honours:"honors",honoured:"honored",favoured:"favored",favourable:"favorable",unfavourable:"unfavorable",favour:"favor",
 rigour:"rigor",labour:"labor",rumour:"rumor",
 organisation:"organization",organisations:"organizations",organised:"organized",organise:"organize",organising:"organizing",organisational:"organizational",
 recogniser:"recognizer",recognisers:"recognizers",recognised:"recognized",recognises:"recognizes",recognise:"recognize",recognising:"recognizing",unrecognised:"unrecognized",
 normalised:"normalized",normalises:"normalizes",normalise:"normalize",normalising:"normalizing",normalisation:"normalization",
 authorised:"authorized",authorises:"authorizes",authorise:"authorize",authorisation:"authorization",unauthorised:"unauthorized",authorising:"authorizing",
 hypothesised:"hypothesized",optimisation:"optimization",serialised:"serialized",weaponised:"weaponized",characterising:"characterizing",characterise:"characterize",
 neutralising:"neutralizing",neutralises:"neutralizes",generalised:"generalized",generalisation:"generalization",materialised:"materialized",canonicalise:"canonicalize",
 localised:"localized",itemised:"itemized",itemises:"itemizes",harmonisation:"harmonization",summarised:"summarized",legalise:"legalize",
 analysing:"analyzing",analysed:"analyzed",analyse:"analyze",analyses_v:null,
 defence:"defense",offence:"offense",licence:"license",licences:"licenses",centre:"center",centres:"centers",
 enrolment:"enrollment",enrolments:"enrollments",enrol:"enroll",enrols:"enrolls",greyed:"grayed",grey:"gray",ageing:"aging",programme:"program",programmes:"programs",
};
const cap = (src, dst) => src === src.toUpperCase() && src.length > 1 ? dst.toUpperCase() : src[0] === src[0].toUpperCase() ? dst[0].toUpperCase() + dst.slice(1) : dst;
const RE = new RegExp(`\\b(${Object.keys(M).filter(k=>M[k]).join("|")})\\b`, "gi");
const words = s => s.trim().split(/\s+/).length;
let skipped = [];
function convPlain(s){ return s.replace(RE, (w) => cap(w, M[w.toLowerCase()])); }
function conv(s, key){
  if (!s) return s;
  // split into code spans, quotes, and plain text
  return s.replace(/(`[^`]*`)|("[^"\n]*")|(“[^”\n]*”)|([^`"“]+|["“`])/g, (m, code, q1, q2, plain) => {
    if (code) return code;
    const q = q1 || q2;
    if (q) { RE.lastIndex=0; if (RE.test(q)) skipped.push([key, q.slice(0,140)]); RE.lastIndex=0; return convPlain(q); }
    return convPlain(m);
  });
}
const a = JSON.parse(readFileSync("entries.json"));
const changes = [];
for (const e of a) {
  const n = { title: conv(e.title, e.key), why: conv(e.why, e.key), body: conv(e.body, e.key) };
  const d = {};
  for (const f of ["title","why","body"]) if ((n[f]||"") !== (e[f]||"")) d[f] = n[f];
  if (Object.keys(d).length) changes.push({ key: e.key, guarded: e.guarded, path: e.path, old: e, d });
}
writeFileSync("changes.json", JSON.stringify(changes));
writeFileSync("skipped.json", JSON.stringify(skipped, null, 1));
console.log("entries changed", changes.length, "guarded", changes.filter(c=>c.guarded).length, "long quotes kept", skipped.length);
