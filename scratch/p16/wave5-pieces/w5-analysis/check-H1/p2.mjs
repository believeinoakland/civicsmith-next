const R='/home/user/w5-analysis/packages/substrate/datasets/';
const s=await import(R+'src/sets.ts'); const T=await import(R+'src/tables.ts');
const names=['a','b','c'];
const visits=[['a','yes'],['b','no'],['c','no']].map(([item,finding],seq)=>({draw:'d',seq,item,finding,testimony:'DOC-1',exhibits:'[]',observed_at:null,author:'ann',made_at:'2026'}));
const state={open:()=>true,sees:()=>true,rows(st){const q=JSON.stringify(st);
 if(q.includes('draw = ')||q.includes('"visit"')) return visits;
 if(q.includes('held_list')) return [{items: q.includes('drawn')?JSON.stringify(names):'["DOC-1"]'}];
 if(q.includes('frozen_set')) return [{key:'x',focus:null}];
 return [{key:'d',frame:'x',frame_size:300,focus:null,question:'q'}];}};
console.log(JSON.stringify((await s.spotCheckRun(state,{},{draw:'d',confidence:null})),null,1).slice(0,900));
const d=await import(R+'src/datasets.ts');
// decimal comma range / number of a workbook
