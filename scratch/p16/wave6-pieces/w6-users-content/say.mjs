import { refusalWords } from "/home/user/w6-users-content/packages/edge/words/contract.ts";
const o="@civicsmith/found-passages";
for (const code of ["not_whole","extent_unproduced","extent_not_user_space","extent_ref_missing","blank","unknown"])
 console.log(JSON.stringify(refusalWords({code:"place_malformed",op:{owner:"@civicsmith/slice-content",name:"mark_citable"},facts:[{name:"field",value:"para"},{name:"reason",code,owner:o},{name:"size",value:3},{name:"bound",value:2}]}).facts));
