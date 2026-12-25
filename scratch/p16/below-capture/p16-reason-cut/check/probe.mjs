import {isSameAddress as s} from "/home/user/p16-reason-cut/packages/kernel/provenance/src/address.ts";
const P="https://paid.example.org/people/results?name=jane+doe";
for (const t of [P,` ${P} `,P+"/",P.replace("results?","results/?"),"http"+P.slice(5),P.slice(8),P.toUpperCase(),P.replace("+","%20"),P.replace("+"," "),P.replace("jane","%6Aane"),P+".",`<${P}>`,`"${P}"`,P+"&",P+"#top",P+"#top shows the home address of a minor",P+"# see my note",P+" see",P+"\nsee","Address: "+P,P.replace("https://","https://www."),P.replace("paid.example.org","paid.example.org:443"),P.replace("paid.example.org","paid.example.org."), "//"+P.slice(8),"view-source:"+P]) console.log(s(t,P),JSON.stringify(t));
const Q="https://paid.example.org/people/jane-doe";
for (const t of [Q+"/",Q+"?utm=1",Q.replace("-","%2D"),Q.replace("-","%2d")]) console.log(s(t,Q),t);
console.log(s("https://p.org/p/J%C3%A9r","https://p.org/p/Jér"), s("https://p.org/p/J%c3%a9r","https://p.org/p/Jér"));
