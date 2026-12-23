// Engine test: random abilities made from everything the Forge offers, on every card (node tests/fuzz.js [games] [seed]). Players can build any of these, so none may crash or hang a match.
const fs=require("fs"),path=require("path"),H=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
const cut=(a,b)=>{const i=H.indexOf(a);return H.slice(i,H.indexOf(b,i))},line=a=>cut(a,"\n");
const F=new Function([line("const TYPES="),line("const FACT="),line("const KEYW="),line("const KVAL="),cut("const TRIG=","let AO="),cut("// ---- keep every ability complete","// ---- events ----"),
 "return{TRIG,TWHO,TPL_,TWHOSE,TBI,ACTI,ZN,OPTS,DUR,LDUR,FF,LK,LIM,RPT,CHO,KEYW,KVAL,CTRL,TYPES,FACT,NOPS,STS,TK,abFix}"].join("\n"))();
const N=+process.argv[2]||100,s0=+process.argv[3]||1;let seed;
const R=()=>(seed=(Math.imul(seed,1103515245)+12345)>>>0)/4294967296,pick=a=>a[Math.floor(R()*a.length)],k=a=>pick(a)[0],P=p=>R()<p;
let names;
const filt=()=>{const f=k(F.FF);return{field:f,op:pick(["=","!=",">=","<="]),value:f=="TYPE"?pick(F.TYPES):f=="KEYWORD"?pick(F.KEYW):f=="FACTION"?pick(F.FACT):f=="CONTROLLER"?k(F.CTRL):f=="NAME"?pick(names):f=="SUBTYPE"?pick(["Human","Samurai","Ninja"]):Math.floor(R()*5)}};
const tgt=kind=>{const b=pick(Object.keys(F.TBI).filter(b=>F.TBI[b].k==kind)),t={base:P(.1)&&kind=="c"?"VAR:a":b};if(P(.2))t.n=2;if(P(.15))t.upto=1;if(P(.1))t.any=1;if(P(.05))t.each=1;if(P(.3))t.filters=[filt()];return t};
const val=()=>P(.6)?Math.floor(R()*4):pick([{v:"X"},{v:"COUNT",t:tgt("c")},{v:"STAT",s:pick(["atk","def","armor"]),t:tgt("c")},{v:"VAR",name:"n"}]);
const leaf=()=>{const l=k(F.LK);return{type:"leaf",left:l,target:tgt(/ZONE|RES|DRAWN|AGREE/.test(l)?"p":"c"),f:filt(),stat:pick(["ATK","DEF","ARMOR"]),zone:pick(["HAND","DECK","GRAVE"]),whose:pick(["MY","OPP"]),neg:P(.3)?1:undefined,name:"n",operator:k(F.NOPS),right:val()}};
const grp=()=>({type:"group",op:pick(["AND","OR"]),children:P(.6)?[]:P(.8)?[leaf()]:[leaf(),grp()]});
const step=d=>{if(d<2&&P(.35))switch(pick(["if","repeat","choose","set","listen"])){
  case"if":return{type:"if",condition:{type:"group",op:"AND",children:[leaf()]},then:steps(d+1),else:P(.4)?steps(d+1):[]};
  case"repeat":return{type:"repeat",mode:k(F.RPT),count:val(),target:tgt("c"),condition:grp(),do:steps(d+1)};
  case"choose":return{type:"choose",mode:k(F.CHO),n:2,options:[steps(d+1),steps(d+1),steps(d+1)]};
  case"set":return{type:"set_variable",name:"n",value:val()};
  case"listen":return Object.assign(trig(1),{type:"listen",duration:k(F.LDUR),do:steps(d+1)})}
 const a=pick(Object.keys(F.ACTI)),A=F.ACTI[a],p=JSON.parse(JSON.stringify(A.d));for(const f in p)if(/amount/.test(f))p[f]=val();
 if("duration"in p)p.duration=k(F.DUR);if("keyword"in p)p.keyword=pick(F.KEYW);if("token_name"in p)p.token_name=pick(names);if("stat"in p)p.stat=k(F.STS);if("resource_kind"in p)p.resource_kind=pick(["GENERIC","GLASS","JEWEL","FOOD","JADE"]);if("granted_keywords"in p&&P(.3))p.granted_keywords="RUSH,FLYING";
 for(const f in F.OPTS||{})if(f in p&&Array.isArray(F.OPTS[f]))p[f]=k(F.OPTS[f]);if(F.ZN[a])p[a=="CREATE_TOKEN"?"location":"zone"]=k(F.ZN[a]);
 return{type:"action",action:a,params:p,target:A.b?a=="SEARCH_DECK"?{base:"DECK",filters:P(.5)?[filt()]:[]}:tgt(F.TBI[A.b]&&F.TBI[A.b].k||"c"):undefined,may:P(.2)?1:undefined,save_as:P(.2)?"a":undefined}};
const steps=d=>Array.from({length:1+Math.floor(R()*2)},()=>step(d));
const trig=l=>{let t;do t=k(pick(F.TRIG)[2]);while(l&&!/[ctp]/.test(F.TK[t].k));return{trigger:t,trigger_details:{who:pick(["SELF","EQUIPPED","ALLY","ENEMY","ANY","MY_CARD","ANY_CARD","YOU","OPP","ANYP"]),whose:k(F.TWHOSE),filters:P(.2)?[filt()]:undefined,keyword:P(.1)?"RUSH":"",ex:P(.5)?1:undefined,dep:P(.3)?1:undefined,trib:P(.2)?1:undefined,disc:P(.1)?1:undefined,sac:P(.1)?1:undefined}}};
const ability=()=>F.abFix(Object.assign(trig(),{conditions:grp(),sequence:steps(0),limit:{type:k(F.LIM),n:2}}));
const{MME,cards,bot,check,deck,seedBot}=require("./games.js");names=cards.map(c=>c.name);
const wild=()=>cards.map(c=>Object.assign({},c,{keywords:[...(c.keywords||[]),...(P(.4)?[pick(F.KEYW)].map(w=>w in F.KVAL?w+":"+F.KVAL[w]:w):[])],abilities:Array.from({length:1+Math.floor(R()*2)},ability)}));
module.exports={wild,seed:n=>seed=n};if(require.main!==module)return;
let bad=0,most=0,ends=0,asks=0;
for(let g=0;g<N&&bad<5;g++){seed=(s0*100000+g)*2654435761>>>0;seedBot(seed);
 const cs=wild();
 const np=2+g%3,cfg={seed:seed,pl:Array.from({length:np},(_,i)=>({n:"P"+i,deck:deck()}))},t0=Date.now();let G,a;
 try{G=MME.start(cs,cfg);let n=0;while(G.ask&&n++<1500){a=G.ask;let q=a;if(a.m)q=a.m[a.m.findIndex((_,j)=>G.mp[j]==null)];const x=bot(q);if(!MME.act(G,q.p,x))throw Error("refused "+JSON.stringify(q).slice(0,300)+" -> "+JSON.stringify(x));check(G);}
  asks+=n;if(G.S.end)ends++;if(g%5==0){const I=MME.start(cs,cfg);for(const[p,x]of G.log)MME.act(I,p,x);if(MME.hash(I.S)!=MME.hash(G.S))throw Error("replay differs")}}
 catch(e){bad++;console.log("game",g,"FAILED:",e.stack.split("\n").slice(0,5).join(" | "),"| last ask",JSON.stringify(a&&a.m?0:a).slice(0,200))}
 if(Date.now()-t0>8000)console.log('game',g,'slow:',Date.now()-t0,'ms, cards',G.S.c.length,'effects',G.S.fx.length,'listeners',G.S.ls.length);
 most=Math.max(most,Date.now()-t0)}
console.log(`${N} games with random abilities (seed ${s0}): ${bad} failed, ${ends} ended, ${Math.round(asks/N)} answers each, slowest ${most} ms`);process.exitCode=bad?1:0;
