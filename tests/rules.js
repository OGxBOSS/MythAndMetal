// Rule-by-rule checks with arranged tables (node tests/rules.js).
const MME=require("./load.js");
const cards=MME.cards.concat([
 {name:"T Inf",type:"Unit",subtype:"Human",cost:["GENERIC"],atk:2,def:1,keywords:["INFANTRY"]},
 {name:"T Cav",type:"Unit",subtype:"Human",cost:["GENERIC"],atk:2,def:1,keywords:["CAVALRY"]},
 {name:"T Leech",type:"Unit",subtype:"Beast",cost:["GENERIC"],atk:3,def:9,keywords:["LEECH"]},
 {name:"T Wall",type:"Unit",subtype:"Beast",cost:["GENERIC"],atk:0,def:20}]);
const slug=n=>String(n).toLowerCase().replace(/[^a-z0-9]+/g,"_");
let fails=0;const eq=(a,b,m)=>{const A=JSON.stringify(a),B=JSON.stringify(b);if(A!=B){fails++;console.log("FAIL",m,"got",A,"want",B)}else console.log("ok  ",m)};
const filler=Array(30).fill("deadly_ninja");
// A two-player game past the mulligan, both players' cards from `extra` moved where asked.
function mk(d0,d1){d1=d0=[...d0,...(d1||[])];const G=MME.start(cards,{seed:7,pl:[{n:"A",deck:["hizu_the_feudal_lord",...d0,...filler]},{n:"B",deck:["cougar_the_speed_demon",...d1,...filler]}]});
 MME.act(G,0,[]);MME.act(G,1,[]);return G}
const S_=G=>G.S;
function to(G,p,k,z,o={}){const S=G.S,P=S.p[p];for(const zz of["deck","hand","prison","grave"]){const i=P[zz].findIndex(id=>S.c[id].k==k&&S.c[id].z==zz);if(i<0)continue;const id=P[zz][i];P[zz].splice(i,1);S.c[id].z=z;S.c[id].p=p;
  if(z=="field"){P.field.push(id);S.c[id].arm=MME._arm?0:(cards.find(c=>slug(c.name)==k).armor|0)}else P[z].push(id);Object.assign(S.c[id],o);return id}throw Error("no "+k)}
// Run the active player's move whose fields match.
function mv(G,f){const a=G.ask;const i=a.o.findIndex(o=>Object.keys(f).every(k=>o[k]==f[k]));if(i<0)throw Error("move missing "+JSON.stringify(f)+" in "+JSON.stringify(a.o));return MME.act(G,a.p,i)}
const has=(G,f)=>G.ask.o.some(o=>Object.keys(f).every(k=>o[k]==f[k]));
const ids=(G,a)=>a.o.map(o=>o.id);
function war(G,q,at,blocks,split){mv(G,{a:"war",q});const A=G.ask;MME.act(G,A.p,at.map(id=>ids(G,A).indexOf(id)));
 while(G.ask&&G.ask.q=="Block this attacker?"){const b=blocks[G.ask.id]||[];MME.act(G,G.ask.p,b.map(id=>ids(G,G.ask).indexOf(id)))}
 if(G.ask&&G.ask.t=="split")MME.act(G,G.ask.p,split)}
const act=G=>G.S.a;
// Make it player p's turn, main step.
function myTurn(G,p){while(G.S.a!=p||G.ask.q!="Your move"){if(G.ask.q=="Your move")mv(G,{a:"end"});else MME.act(G,G.ask.p,G.ask.t=="multi"?[]:0)}}

{// Payment: Glass never takes Tribute.
 const G=mk(["farm","propaganda","ono_shogun_of_death"],[]);const S=G.S,p=0;
 const [x,y]=[0,1].map(()=>to(G,p,"deadly_ninja","base",{fd:1}));to(G,p,"farm","base");to(G,p,"propaganda","hand");to(G,p,"ono_shogun_of_death","hand");
 const pr=S.p[p].hand.find(id=>S.c[id].k=="propaganda"),on=S.p[p].hand.find(id=>S.c[id].k=="ono_shogun_of_death");
 myTurn(G,p);eq(has(G,{a:"play",id:pr}),true,"Glass + Tribute paid by a Farm and a face-down card");eq(has(G,{a:"play",id:on}),false,"Four Glass can't be paid with Tribute");}
{// First player: second card on turn 1 comes in exhausted.
 const G=mk(["farm","farm"],["farm","farm"]);const S=G.S,p=S.a;const f=S.p[p].hand.filter(id=>S.c[id].k=="farm");
 if(f.length<2){to(G,p,"farm","hand");to(G,p,"farm","hand")}const ff=S.p[p].hand.filter(id=>S.c[id].k=="farm");
 mv(G,{a:"res",id:ff[0]});mv(G,{a:"res",id:ff[1]});eq([!!S.c[ff[0]].ex,!!S.c[ff[1]].ex],[false,true],"first player's 2nd base card exhausted");eq(has(G,{a:"res"}),false,"no 3rd base card on turn 1");}
function fight(d0,d1){return mk(d0,d1)}
const go=G=>myTurn(G,0);
{// Ranged: no hit back from a plain blocker; returns to hand.
 const G=fight([],[]);const S=G.S;const y=to(G,0,"deadly_ninja","field");S.c[y].k="yari";S.c[y].arm=0;const n=to(G,1,"deadly_ninja","field");
 go(G);war(G,1,[y],{[y]:[n]});eq(S.c[n].z,"grave","Yari kills the blocker");eq(S.c[y].z,"hand","Ranged returns to hand");eq(S.c[y].dmg,undefined,"no hit back on Ranged");}
{// Flank strikes first: the blocker dies before hitting back.
 const G=fight([],[]);const S=G.S;const a=to(G,0,"deadly_ninja","field");S.c[a].k="cougar_the_speed_demon";S.c[a].o=0;const b=to(G,1,"deadly_ninja","field");S.c[b].k="devoted_samurai";S.c[b].arm=1;
 go(G);war(G,1,[a],{[a]:[b]});eq(S.c[b].z,"grave","Flank kills the blocker through armor");eq(S.c[a].dmg||0,0,"blocker never hit back");}
{// Infantry strikes first against Cavalry.
 const G=fight([],[]);const S=G.S;const a=to(G,0,"deadly_ninja","field");S.c[a].k="t_cav";const b=to(G,1,"deadly_ninja","field");S.c[b].k="t_inf";
 go(G);war(G,1,[a],{[a]:[b]});eq([S.c[a].z,S.c[b].z],["grave","field"],"Infantry kills the Cavalry first");}
{// Guard takes the hit for its type.
 const G=fight([],[]);const S=G.S;const a=to(G,0,"deadly_ninja","field");S.c[a].k="akeda_of_the_7";const g=to(G,1,"deadly_ninja","field");S.c[g].k="faceless_bodyguard";S.c[g].arm=3;const n=to(G,1,"deadly_ninja","field");
 go(G);war(G,1,[a],{[a]:[n]});eq([S.c[n].z,S.c[g].z],["field","grave"],"Bodyguard takes the 6 damage (3 armor + 3) and dies, the Ninja lives");eq(S.c[a].dmg,1,"Ninja still hits back");}
{// Pierce hits the player even when blocked; Leech heals.
 const G=fight([],[]);const S=G.S;const a=to(G,0,"deadly_ninja","field");S.c[a].k="leheart_of_the_7";const n=to(G,1,"deadly_ninja","field");const hp=S.p[1].hp;
 go(G);war(G,1,[a],{[a]:[n]});eq(hp-S.p[1].hp,1,"Pierce 1 through a blocker");
 const G2=fight([],[]);const T=G2.S;const l=to(G2,0,"deadly_ninja","field");T.c[l].k="t_leech";T.p[0].hp=40;go(G2);war(G2,1,[l],{});eq(T.p[0].hp,43,"Leech heals what it dealt");}
{// Split damage between two blockers; Nitō blocks two attackers.
 const G=fight([],[]);const S=G.S;const a=to(G,0,"deadly_ninja","field");S.c[a].k="akeda_of_the_7";const b1=to(G,1,"deadly_ninja","field"),b2=to(G,1,"deadly_ninja","field");
 go(G);war(G,1,[a],{[a]:[b1,b2]},[1,5]);eq([S.c[b1].z,S.c[b2].z],["grave","grave"],"split 1 and 5 kills both 1/1s");
 const G2=fight([],[]);const T=G2.S;const x=to(G2,0,"deadly_ninja","field"),y=to(G2,0,"deadly_ninja","field");const s=to(G2,1,"deadly_ninja","field");T.c[s].k="asa_young_duelist";T.c[s].arm=3;
 go(G2);war(G2,1,[x,y],{[x]:[s],[y]:[s]});eq([T.c[x].z,T.c[y].z],["grave","grave"],"Asa blocks and kills both attackers");}
{// A defeated General goes back to hand and gives 4 points; 25 points wins.
 const G=fight([],[]);const S=G.S;const a=to(G,0,"deadly_ninja","field");S.c[a].k="akeda_of_the_7";const h=S.p[1].hand.find(id=>S.c[id].k=="cougar_the_speed_demon")??to(G,1,"cougar_the_speed_demon","hand");
 S.p[1].hand.splice(S.p[1].hand.indexOf(h),1);S.p[1].field.push(h);S.c[h].z="field";S.c[h].k="hizu_the_feudal_lord";S.p[0].vp=21;
 go(G);war(G,1,[a],{[a]:[h]});eq(S.c[h].z,"hand","General back to hand");eq(S.p[0].vp,25,"+4 points");eq(S.end,{w:0},"25 points wins");}
{// Upkeep: can't pay, so it goes to the grave. Impending counts its owner's turns.
 const G=mk(["ancient_mercenary","summer_equinox"],[]);const S=G.S;const p=S.a;const m=to(G,p,"ancient_mercenary","field");const e=to(G,p,"summer_equinox","imp",{im:2});
 for(const id of S.p[p].base.slice()){S.p[p].base.splice(S.p[p].base.indexOf(id),1);S.p[p].grave.push(id);S.c[id].z="grave"}
 myTurn(G,1-p);myTurn(G,p);eq(S.c[m].z,"grave","unpaid Upkeep goes to the grave");eq([S.c[e].z,S.c[e].im],["imp",1],"Impending 2 after one of its owner's turns");
 myTurn(G,1-p);myTurn(G,p);eq(S.c[e].z,"grave","Impending resolves after two");}
{// Out of cards: Prison becomes the deck; both empty loses.
 const G=mk([],[]);const S=G.S,q=1-S.a;const P=S.p[q];
 for(const id of P.deck.slice()){P.deck.splice(P.deck.indexOf(id),1);P.grave.push(id);S.c[id].z="grave"}const pn=P.prison.length;
 myTurn(G,q);eq([P.deck.length,P.prison.length],[pn-1,0],"Prison shuffled in as the deck");
 for(const id of P.deck.slice()){P.deck.splice(P.deck.indexOf(id),1);P.grave.push(id);S.c[id].z="grave"}myTurn(G,1-q);
 while(G.ask&&!S.end)MME.act(G,G.ask.p,G.ask.q=="Your move"?G.ask.o.length-1:G.ask.t=="multi"?[]:0);eq([S.end&&S.end.w,P.why],[1-q,"deck"],"empty deck and Prison loses");}
console.log(fails?fails+" FAILED":"all passed");process.exitCode=fails?1:0;
