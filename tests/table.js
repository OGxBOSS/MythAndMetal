// Shared by the rule and card tests: arranged tables on top of the real engine.
const MME=require("./load.js");
const cards=MME.cards.concat([
 {name:"T Inf",type:"Unit",subtype:"Human",cost:["GENERIC"],atk:2,def:1,keywords:["INFANTRY"]},
 {name:"T Cav",type:"Unit",subtype:"Human",cost:["GENERIC"],atk:2,def:1,keywords:["CAVALRY"]},
 {name:"T Leech",type:"Unit",subtype:"Beast",cost:["GENERIC"],atk:3,def:9,keywords:["LEECH"]},
 {name:"T Fly",type:"Unit",subtype:"Beast",cost:["GENERIC"],atk:2,def:2,keywords:["FLYING"]},
 {name:"T Bow",type:"Unit",subtype:"Beast",cost:["GENERIC"],atk:1,def:3,keywords:["RANGED"]},
 {name:"T Cleave",type:"Unit",subtype:"Beast",cost:["GENERIC"],atk:3,def:3,keywords:["CLEAVE"]},
 {name:"T Shout",type:"Story",cost:["GENERIC"],keywords:["PROVOKE"],abilities:[{trigger:"PLAY",trigger_details:{who:"SELF"},conditions:null,sequence:[{type:"action",action:"DRAW_CARD",params:{amount:2},target:{base:"YOU"}}],limit:{type:"NONE"}}]},
 {name:"T Same",type:"Story",cost:["GENERIC"],keywords:[],abilities:[{trigger:"PLAY",trigger_details:{who:"SELF"},conditions:null,sequence:[{type:"action",action:"DESTROY",params:{},target:{base:"CHOSEN_ENEMY_UNIT"}},{type:"action",action:"MOVE_CARD",params:{zone:"PRISON"},target:{base:"CHOSEN_ENEMY_UNIT",filters:[{field:"CONTROLLER",op:"=",value:"SAME_PLAYER"}]}}],limit:{type:"NONE"}}]},
 {name:"T Same Loud",type:"Story",cost:["GENERIC"],keywords:["PROVOKE"],abilities:[{trigger:"PLAY",trigger_details:{who:"SELF"},conditions:null,sequence:[{type:"action",action:"DESTROY",params:{},target:{base:"CHOSEN_ENEMY_UNIT"}},{type:"action",action:"MOVE_CARD",params:{zone:"PRISON"},target:{base:"CHOSEN_ENEMY_UNIT",filters:[{field:"CONTROLLER",op:"=",value:"SAME_PLAYER"}]}}],limit:{type:"NONE"}}]},
 {name:"T Zap",type:"Story",cost:["GENERIC"],keywords:["PROVOKE"],abilities:[{trigger:"PLAY",trigger_details:{who:"SELF"},conditions:null,sequence:[{type:"action",action:"DESTROY",params:{},target:{base:"CHOSEN_ENEMY_UNIT"}}],limit:{type:"NONE"}}]},
 {name:"T Altar",type:"Story",cost:["GENERIC"],abilities:[{trigger:"PLAY",trigger_details:{who:"SELF"},conditions:null,sequence:[{type:"action",action:"SACRIFICE",params:{},target:{base:"CHOSEN_ALLY_UNIT"}}],limit:{type:"NONE"}}]},
 {name:"T Swarm",type:"Story",cost:["GENERIC"],abilities:[{trigger:"PLAY",trigger_details:{who:"SELF"},conditions:null,sequence:[{type:"action",action:"CREATE_TOKEN",params:{amount:300,token_name:"Ninja",location:"FIELD"},target:{base:"YOU"}}],limit:{type:"NONE"}}]},
 {name:"T No",type:"Story",cost:["GENERIC"],abilities:[{trigger:"PLAY",trigger_details:{who:"SELF"},conditions:null,sequence:[{type:"action",action:"NEGATE",params:{what:"STORY"}}],limit:{type:"NONE"}}]},
 {name:"T Dig",type:"Story",cost:["GENERIC"],keywords:["EXCAVATE:3"]},
 {name:"T Tick",type:"Structure",cost:[],structure_def:1,abilities:[{trigger:"USE",trigger_details:{},conditions:null,sequence:[],limit:{type:"NONE"}}]},
 {name:"T Blend",type:"Resource",cost:[],produces:["FOOD/STEEL"]},
 {name:"T Alloy",type:"Resource",cost:[],abilities:[{trigger:"USE",trigger_details:{ex:1},conditions:null,sequence:[{type:"choose",mode:"ONE",options:[[{type:"action",action:"GAIN_RESOURCE",params:{amount:1,resource_kind:"FOOD"},target:{base:"YOU"}}],[{type:"action",action:"GAIN_RESOURCE",params:{amount:1,resource_kind:"STEEL"},target:{base:"YOU"}}]]}],limit:{type:"NONE"}}]},
 {name:"T Meal",type:"Story",cost:["FOOD"]},{name:"T Forge",type:"Story",cost:["STEEL"]},{name:"T Feast",type:"Story",cost:["FOOD","STEEL"]},{name:"T Jade",type:"Story",cost:["JADE"]},{name:"T Pane",type:"Story",cost:["GLASS"]},
 {name:"T Wall",type:"Unit",subtype:"Beast",cost:["GENERIC"],atk:0,def:20}]);
const slug=n=>String(n).toLowerCase().replace(/[^a-z0-9]+/g,"_");
let fails=0;const eq=(a,b,m)=>{const A=JSON.stringify(a),B=JSON.stringify(b);if(A!=B){fails++;console.log("FAIL",m,"got",A,"want",B)}else console.log("ok  ",m)};
const filler=Array(30).fill("deadly_ninja");
// A two-player game past the mulligan, both players' cards from `extra` moved where asked.
function mk(d0,d1,np=2){d1=d0=[...d0,...(d1||[])];const G=MME.start(cards,{seed:7,pl:[{n:"A",deck:["hizu_the_feudal_lord",...d0,...filler]},{n:"B",deck:["cougar_the_speed_demon",...d1,...filler]},...Array.from({length:np-2},(_,i)=>({n:"P"+i,deck:["ono_shogun_of_death",...filler]}))]});
 for(let p=0;p<np;p++)MME.act(G,p,G.ask.o.length-1);return G}
function to(G,p,k,z,o={}){const S=G.S,P=S.p[p];for(const zz of["deck","hand","prison","grave"]){const i=P[zz].findIndex(id=>S.c[id].k==k&&S.c[id].z==zz);if(i<0)continue;const id=P[zz][i];P[zz].splice(i,1);S.c[id].z=z;S.c[id].p=p;
  if(z=="field"){P.field.push(id);S.c[id].arm=(cards.find(c=>slug(c.name)==k).armor|0)}else P[z].push(id);Object.assign(S.c[id],o);return id}throw Error("no "+k)}
// Run the active player's move whose fields match.
function mv(G,f){const a=G.ask;const i=a.o.findIndex(o=>Object.keys(f).every(k=>o[k]==f[k]));if(i<0)throw Error("move missing "+JSON.stringify(f)+" in "+JSON.stringify(a.o));return MME.act(G,a.p,i)}
// The move list is made when the question is asked: ask it again after moving cards by hand (a no-op ability is used).
function fresh(G){if(G.ask.q!="Your move")return;const S=G.S,id=S.c.length;S.c.push({k:"t_tick",o:S.a,p:S.a,z:"gone",tok:1});G.ask.o.push({a:"use",id,i:0});MME.act(G,S.a,G.ask.o.length-1)}
const has=(G,f)=>G.ask.o.some(o=>Object.keys(f).every(k=>o[k]==f[k]));
const ids=(G,a)=>a.o.map(o=>o.id);
// The plain answer to any question: pass, no, the first option, as few cards as allowed.
const dflt=a=>a.t=="blk"?a.vs.map(()=>[]):a.t=="pick"?/^(Respond|Swap)/.test(a.q)?a.o.length-1:/^(Activate|Do you)/.test(a.q)?1:0:a.t=="split"?a.o.map((_,i)=>i?0:a.tot):Array.from({length:a.min||0},(_,i)=>i);
const ans=(G,x)=>{const a=G.ask;if(!MME.act(G,a.p,x))throw Error("refused "+JSON.stringify(x)+" for "+JSON.stringify(a))};
// Answers questions until the next "Your move". Each step is {q, id | a | x | ids | p}: used at the first question starting with q; everything else gets the plain answer.
function drive(G,steps=[]){steps=steps.slice();let n=0;while(G.ask&&G.ask.q!="Your move"){if(n++>300)throw Error("stuck");const a=G.ask,s=steps[0];
  if(!s||!a.q.startsWith(s.q)||s.p!=null&&s.p!=a.p){ans(G,dflt(a));continue}steps.shift();
  if("ids"in s)ans(G,s.ids.map(id=>a.o.findIndex(o=>o.id==id)));else if("v"in s)ans(G,s.v);
  else{const i=a.o.findIndex(o=>["id","a","p","x","i","at"].every(k=>!(k in s)||k=="p"||o[k]==s[k])&&(s.pl==null||o.p==s.pl));if(i<0)throw Error("option missing "+JSON.stringify(s)+" in "+JSON.stringify(a));ans(G,i)}}
 if(steps.length)throw Error("never asked "+JSON.stringify(steps[0]))}
function war(G,q,at,blocks={},split){mv(G,{a:"war",q});ans(G,at.map(id=>ids(G,G.ask).indexOf(id)));
 while(G.ask&&G.ask.q!="Your move"){const a=G.ask;ans(G,a.t=="blk"?a.vs.map(w=>(blocks[w.id]||[]).filter(b=>w.o.includes(b))):a.t=="split"?split:dflt(a))}}
// Make it player p's turn, main step.
function myTurn(G,p){while(G.S.a!=p||G.ask.q!="Your move"){if(G.ask.q=="Your move")mv(G,{a:"end"});else ans(G,dflt(G.ask))}}
// A new card k for player p in zone z (made from a filler card), and n ready Resources.
function nw(G,p,k,z,o){const id=to(G,p,"deadly_ninja",z,o),c=cards.find(c=>slug(c.name)==k);if(!c)throw Error("no card "+k);G.S.c[id].k=k;if(z=="field")G.S.c[id].arm=c.armor|0;return id}
const res=(G,p,k,n)=>{for(let i=0;i<n;i++)nw(G,p,k,"base")};
const fight=mk,go=G=>myTurn(G,0);
function done(){console.log(fails?fails+" FAILED":"all passed");process.exitCode=fails?1:0;}
module.exports={fresh,drive,nw,res,ans,MME,cards,slug,eq,mk,to,mv,has,ids,war,myTurn,fight,go,done};
