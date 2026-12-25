const {parseFigure,checkRecipe}=await import("/home/user/facts-1/packages/found/calc/contract.ts");
for (const t of [""," ","a lot","12%","1000","USD 12%","USD EUR 5","5 apples","$5","-5%"]) console.log(JSON.stringify(t),JSON.stringify(parseFigure(t)));
console.log(JSON.stringify(checkRecipe({method:"x",inputs:[{name:"facts",kind:"table"}],steps:[{op:"sum",as:"a",from:"nope",field:"amount"},{op:"zip"}],output:"q"})), JSON.stringify(checkRecipe(5)), JSON.stringify(checkRecipe({method:"bio-calc/1",inputs:[],steps:[{op:"ratio",as:"r",numerator:"p",denominator:"p"}],output:"r"})));
const {expandRecurrence,bounds}=await import("/home/user/facts-1/packages/found/civil-time/contract.ts");
const d=(value,precision="day",zone="America/Halifax")=>({value,precision,zone});
for (const r of ["FREQ=DAILY","whatever","FREQ=MONTHLY;BYHOUR=3","","FREQ=MONTHLY;INTERVAL=0"]) console.log(r,JSON.stringify(expandRecurrence({rrule:r,dtstart:d("2026-01-01"),zone:"America/Halifax",from:d("2026-01-01"),to:d("2026-01-01")})).slice(0,200));
console.log(JSON.stringify(expandRecurrence({rrule:"FREQ=MONTHLY",dtstart:d("2026-01-01"),zone:"Nowhere/X",from:d("2026-01-01","day","Nowhere/X"),to:d("2026-01-01","day","Nowhere/X")})));
console.log(JSON.stringify([bounds(d("2026-02-30")),bounds(d("2026-01-01","day","X/Y")),bounds(d("[2026]","edtf"))]));
