// Loads the rules engine (between the MME markers in index.html) for Node tests.
const fs=require("fs"),path=require("path"),s=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
const E=new Function(s.slice(s.indexOf("/*MME{*/"),s.indexOf("/*}MNT*/"))+";return{MME,MNT}")();
module.exports=E.MME;module.exports.MNT=E.MNT;
module.exports.cards=JSON.parse(fs.readFileSync(path.join(__dirname,"../cards.json"))).cards;
