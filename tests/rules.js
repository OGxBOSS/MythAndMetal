// Rule-by-rule checks with arranged tables (node tests/rules.js).
const{MME,cards,eq,mk,to,mv,has,war,myTurn,fight,go,done,fresh}=require("./table.js");
{// Payment: Glass never takes Tribute.
 const G=mk(["farm","propaganda","ono_shogun_of_death"],[]);const S=G.S,p=0;
 const [x,y]=[0,1].map(()=>to(G,p,"deadly_ninja","base",{fd:1}));to(G,p,"farm","base");to(G,p,"propaganda","hand");to(G,p,"ono_shogun_of_death","hand");
 const pr=S.p[p].hand.find(id=>S.c[id].k=="propaganda"),on=S.p[p].hand.find(id=>S.c[id].k=="ono_shogun_of_death");
 myTurn(G,p);eq(has(G,{a:"play",id:pr}),true,"Glass + Tribute paid by a Farm and a face-down card");eq(has(G,{a:"play",id:on}),false,"Four Glass can't be paid with Tribute");}
{// Mulligan: one card at a time, the new card stays, the General stays.
 const G=MME.start(cards,{seed:7,pl:["hizu_the_feudal_lord","cougar_the_speed_demon"].map(g=>({n:g,deck:[g,...Array(49).fill("deadly_ninja")]}))}),S=G.S,h=S.p[0].hand.slice(),a=G.ask;
 eq([a.p,a.q,a.o.length,a.h.length],[0,"Swap a card?",8,8],"7 cards can be swapped, not the General");const x=a.o[2].id,n=S.p[0].deck[0];MME.act(G,0,2);
 eq([G.ask.p,G.ask.nw,G.ask.h[h.indexOf(x)]],[0,[n],n],"the new card takes its place");eq(G.ask.o.some(o=>o.id==n),false,"and can't be swapped");MME.act(G,0,G.ask.o.length-1);MME.act(G,1,G.ask.o.length-1);
 eq([S.c[x].z,S.c[n].z,S.p[0].prison.length],["prison","hand",6],"the swapped card is in the Prison");}
{// First player: second card on turn 1 comes in exhausted.
 const G=mk(["farm","farm"],["farm","farm"]);const S=G.S,p=S.a;const f=S.p[p].hand.filter(id=>S.c[id].k=="farm");
 if(f.length<2){to(G,p,"farm","hand");to(G,p,"farm","hand")}const ff=S.p[p].hand.filter(id=>S.c[id].k=="farm");
 mv(G,{a:"res",id:ff[0]});mv(G,{a:"res",id:ff[1]});eq([!!S.c[ff[0]].ex,!!S.c[ff[1]].ex],[false,true],"first player's 2nd base card exhausted");eq(has(G,{a:"res"}),false,"no 3rd base card on turn 1");}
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
 while(G.ask&&!S.end)MME.act(G,G.ask.p,G.ask.q=="Your move"?G.ask.o.length-1:G.ask.t=="multi"?[]:G.ask.t=="blk"?G.ask.vs.map(()=>[]):0);eq([S.end&&S.end.w,P.why],[1-q,"deck"],"empty deck and Prison loses");}
{// A resource that gives either of two materials: one at a time, never both, and plain ones are spent first.
 const G=mk(["t_blend","t_alloy","t_blend","farm","t_meal","t_forge","t_feast","t_jade","t_pane"],[]),S=G.S,p=S.a,P=S.p[p],h=k=>to(G,p,k,"hand"),C={};for(const k of["meal","forge","feast","jade","pane"])C[k]=h("t_"+k);
 const base=(...k)=>{for(const id of P.base.splice(0)){P.prison.push(id);S.c[id].z="prison"}P.bank=[];return k.map(k=>to(G,p,k,"base",{ex:0}))},can=()=>Object.keys(C).filter(k=>MME.pays(S,p,C[k])).join(" ");
 base("t_blend");eq(can(),"meal forge pane","one FOOD/STEEL pays either, not both, not JADE");base("t_alloy");eq(can(),"meal forge pane","the same made with Choose one");
 base("t_blend","t_alloy");eq(can(),"meal forge feast pane","two pay for FOOD and STEEL");const[b,f]=base("t_blend","farm");fresh(G);mv(G,{a:"play",id:C.meal});eq([!!S.c[b].ex,!!S.c[f].ex],[false,true],"the plain one is spent first");
 eq(MME.pays(S,p,C.forge),true,"so the other still pays STEEL");mv(G,{a:"tap",id:b});eq(P.bank,["FOOD/STEEL"],"in the Bank it is still either");mv(G,{a:"play",id:C.forge});eq(P.bank,[],"then spent as STEEL");}
done();
