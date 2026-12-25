const S="/home/user/p16-fetch-archived/packages/intake/fetch/src/";
const {Overseer}=await import(S+"overseer.ts"); const {copyAt}=await import(S+"memento.ts");
const st="20200102030405", W="https://web.archive.org/web/";
const mk=()=>new Overseer({},{goes(){return{arrived(){},neverLeft(){}}}},{of:"document",signedIn:false,led:"rides",leads:()=>true,http:null,asked:"http://a.gov/",archive:{leads:()=>true,answers:a=>copyAt(a)??(a.startsWith(W.slice(0,24))?null:{stamp:st,original:a})}});
const r=(o,address,by)=>o.rule({address,given:"whole",for:"part",by,kind:"fetch"});
let o=mk(); const x="http://a.gov/x",y="http://a.gov/y";
// old redirect repeated, then archive's own 404 for a page it never held
await r(o,x,"page"); console.log(await r(o,W+"20190101000000id_/"+y,"redirect")); o.answered("web.archive.org",404,null);
console.log("own 404 after a repeated redirect:",o.handedOver(x));
o=mk(); await r(o,x,"page"); await r(o,W+"20190101000000id_/"+x,"redirect"); o.answered("web.archive.org",429,"60"); console.log("429 after redirect:",o.handedOver(x));
o=mk(); await r(o,x,"page"); await r(o,W+"20190199000000id_/"+x,"redirect"); console.log("unreadable:",o.handedOver(x));
o=mk(); await r(o,x,"page"); await r(o,W+"20190101000000id_/"+x,"redirect"); await r(o,"http://a.gov/z","redirect"); console.log("led on to live address:",o.handedOver(x));
o=mk(); await r(o,x,"page"); /* page moves; x never handed over */ await r(o,y,"page"); await r(o,W+"20190101000000id_/"+y,"redirect"); console.log("after an abandoned load:",o.handedOver(y));
