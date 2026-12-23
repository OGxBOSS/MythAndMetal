// Card effects, responses, traps and the newer keywords on arranged tables (node tests/cards.js).
const{MME,eq,mk,mv:mv0,has:has0,war:war0,fresh,myTurn,go,done,drive,nw,res,ans}=require("./table.js");
const T=(name,f,np)=>{try{const G=mk([],[],np);go(G);f(G,G.S,(p,k,z,o)=>nw(G,p,k,z,o))}catch(e){eq(e.message.slice(0,400),"",name)}};
const mv=(G,f)=>{fresh(G);mv0(G,f)},has=(G,f)=>{fresh(G);return has0(G,f)},war=(G,...a)=>{fresh(G);war0(G,...a)};
const play=(G,id,st,a="play")=>{mv(G,{a,id});drive(G,st)};
const ninjas=(S,p)=>S.p[p].field.filter(id=>/ninja/i.test(S.c[id].k)&&S.c[id].z=="field").length;
const N="deadly_ninja",z=(S,...l)=>l.map(id=>S.c[id].z);

// ---- keywords ----
T("Flying",(G,S,C)=>{const f=C(0,"t_fly","field"),n=C(1,N,"field"),b=C(1,"t_bow","field"),w=C(1,"t_fly","field");mv(G,{a:"war",q:1});ans(G,[0]);while(G.ask.q!="Block this attacker?")ans(G,G.ask.o.length-1);
 eq(G.ask.o.map(o=>o.id),[b,w],"Flying can only be blocked by Ranged or Flying")});
T("Cleave",(G,S,C)=>{const a=C(0,"t_cleave","field"),n=C(1,N,"field"),m=C(1,N,"field");mv(G,{a:"war",q:1});ans(G,[0]);while(G.ask.q!="Block this attacker?")ans(G,G.ask.o.length-1);
 eq([MME.act(G,1,[0]),MME.act(G,1,[0,1])],[false,true],"Cleave: one blocker isn't allowed, two are")});
T("Cleave 2",(G,S,C)=>{const a=C(0,"t_cleave","field"),n=C(1,N,"field"),h=S.p[1].hp;war(G,1,[a]);eq(h-S.p[1].hp,3,"Cleave can't be blocked by a lone unit")});
T("Excavate",(G,S,C)=>{res(G,0,"farm",1);const d=C(0,"t_dig","hand"),top=S.p[0].deck.slice(0,3),n=S.p[0].deck.length;play(G,d,[{q:"Pick a card for the top",id:top[2]}]);eq([S.p[0].deck[0],S.p[0].deck.length],[top[2],n],"Excavate 3 puts the picked card on top")});

// ---- answering ----
T("Provoke",(G,S,C)=>{res(G,0,"farm",2);res(G,1,"farm",3);const s=C(0,"t_shout","hand"),no=C(1,"t_no","hand"),no2=C(0,"t_no","hand"),h=S.p[0].hand.length;
 mv(G,{a:"play",id:s});eq([G.ask.p,G.ask.q,G.ask.left],[1,"Respond?",3],"Provoke: the opponent may respond with 3 actions");mv(G,{a:"play",id:no});eq([G.ask.p,G.ask.left],[1,2],"2 actions left");mv(G,{a:"pass"});
 eq([G.ask.p,G.ask.left],[0,3],"then the turn player may answer the response");mv(G,{a:"play",id:no2});drive(G);
 eq(S.p[0].hand.length,h,"their No is negated, so the draw 2 happens (2 cards played, 2 drawn)");eq(z(S,s,no,no2),["grave","grave","grave"],"all three end in the grave")});
T("Provoke negated",(G,S,C)=>{res(G,0,"farm",1);res(G,1,"farm",1);const s=C(0,"t_shout","hand"),no=C(1,"t_no","hand"),h=S.p[0].hand.length;mv(G,{a:"play",id:s});mv(G,{a:"play",id:no});drive(G);eq(S.p[0].hand.length,h-1,"a negated Story does nothing")});
T("No Provoke",(G,S,C)=>{res(G,0,"farm",1);res(G,1,"farm",1);const s=C(0,"t_dig","hand");C(1,"t_no","hand");mv(G,{a:"play",id:s});eq(G.ask.p,0,"without Provoke nobody can respond")});
T("3 actions",(G,S,C)=>{res(G,0,"farm",1);res(G,1,"farm",6);const l=[1,2,3,4].map(()=>C(1,N,"hand")),s=C(0,"t_shout","hand");mv(G,{a:"play",id:s});let n=0;while(G.ask.p==1&&G.ask.q=="Respond?")mv(G,{a:"play",id:l[n++]});eq(n,3,"at most 3 actions in one response")});
T("Flip in war",(G,S,C)=>{const a=C(0,N,"field"),b=C(1,"faceless_bodyguard","base",{fd:1}),b2=C(1,N,"base",{fd:1,ex:1,tt:S.tn-2});mv(G,{a:"war",q:1});ans(G,[0]);eq([G.ask.p,has(G,{a:"flip",id:b}),has(G,{a:"flip",id:b2})],[1,true,true],"the defender may flip a face-down card, also one tapped on an earlier turn");
 mv(G,{a:"flip",id:b});mv(G,{a:"pass"});while(G.ask.q!="Block this attacker?")ans(G,G.ask.o.length-1);eq(G.ask.o.some(o=>o.id==b),true,"an Ambush unit flipped in a War can block at once")});

T("Answer a trap",(G,S,C)=>{res(G,0,"farm",1);res(G,1,"farm",1);const t=C(1,"broad_daylight","base",{fd:1}),n=C(0,"t_no","hand"),a=C(0,N,"field"),h=S.p[1].hp;mv(G,{a:"war",q:1});ans(G,[0]);while(!G.ask.q.startsWith("Activate"))ans(G,G.ask.o.length-1);ans(G,0);
 eq([G.ask.p,G.ask.q],[0,"Respond?"],"the attacker may answer a Trap");mv(G,{a:"pass"});drive(G);eq([S.c[a].z,S.p[1].hp],["prison",h],"then the Trap resolves and the War goes on")});
T("Traps wait",(G,S,C)=>{res(G,1,"farm",1);C(1,"broad_daylight","base",{fd:1,tt:S.tn});C(0,N,"field");let n=0;mv(G,{a:"war",q:1});ans(G,[0]);while(G.ask.q!="Your move"){n+=G.ask.q.startsWith("Activate");ans(G,G.ask.t=="multi"?[]:G.ask.o.length-1)}eq(n,0,"a Trap tapped for Tribute this turn can't be activated")});

T("Provoke 4 players",(G,S,C)=>{res(G,0,"farm",2);for(const p of[1,2,3]){res(G,p,"farm",2);C(p,"t_no","hand")}const n=C(2,N,"field"),z1=C(0,"t_zap","hand");mv(G,{a:"play",id:z1});if(G.ask.q=="Choose a card")ans(G,0);
 eq(G.ask.p,2,"Provoke: whoever the card is aimed at is asked first");mv(G,{a:"pass"});eq(G.ask.p,1,"then turn order");mv(G,{a:"play",id:S.p[1].hand.find(id=>S.c[id].k=="t_no")});const seen=[];while(G.ask.q!="Your move"){seen.push(G.ask.p);ans(G,G.ask.o.length-1)}
 eq([seen.includes(3)||seen.includes(2),S.c[n].z],[false,"field"],"once one player responds nobody else can; the response stopped it")},4);
T("Provoke target gone",(G,S,C)=>{res(G,0,"farm",1);const n=C(1,N,"field");C(1,N,"field");const k=C(0,"t_zap","hand");mv(G,{a:"play",id:k});drive(G,[{q:"Choose a card",id:n}]);eq([S.c[n].z,S.p[1].field.length],["grave",1],"a Provoke card hits the target picked when it was played")});
T("Generals and sacrifice",(G,S,C)=>{res(G,0,"farm",2);const g=C(0,"hizu_the_feudal_lord","field"),k=C(0,"t_altar","hand");play(G,k);eq(S.c[g].z,"field","a General can't be chosen for a sacrifice");C(0,N,"field");const m=S.p[0].field[1];play(G,C(0,"t_altar","hand"));eq([S.c[g].z,S.c[m].z],["field","grave"],"the other unit is")});
T("No token limit",(G,S,C)=>{res(G,0,"farm",1);const t=Date.now(),k=C(0,"t_swarm","hand");play(G,k);myTurn(G,1);myTurn(G,0);eq([S.p[0].field.length,Date.now()-t<3000],[300,true],"300 tokens at once, and the game stays quick")});

// ---- the cards ----
T("Akeda",(G,S,C)=>{res(G,0,"farm",5);const k=C(0,"akeda_of_the_7","hand"),e=C(1,"t_wall","field"),e2=C(1,"t_leech","field");play(G,k,[{q:"Choose a card",id:e}]);eq(z(S,k,e,e2),["field","grave","field"],"Akeda destroys the chosen enemy unit");eq(S.c[k].ex,1,"and comes in exhausted")});
T("Akeda flip",(G,S,C)=>{const k=C(0,"akeda_of_the_7","base",{fd:1}),e=C(1,"t_wall","field");play(G,k,[],"flip");eq(z(S,k,e),["field","field"],"a flipped card doesn't Deploy")});
T("Rai",(G,S,C)=>{res(G,0,"farm",2);const k=C(0,"rai_info_merchant","hand"),a=C(0,"faceless_bodyguard","deck");play(G,k,[{q:"Search",ids:[a]}]);eq(z(S,a),["hand"],"Rai finds an Ambush card")});
T("Watch Tower",(G,S,C)=>{const a=C(0,N,"field"),w=C(1,"watch_tower","field"),e=C(1,N,"field",{ex:1});mv(G,{a:"war",q:1});ans(G,[0]);while(G.ask&&G.ask.q!="Do you want to?")ans(G,G.ask.o.length-1);ans(G,0);eq(S.c[e].ex,undefined,"Watch Tower readies a unit when War is declared on you")});
T("Southern Trail Gang",(G,S,C)=>{res(G,1,"farm",1);const t=C(1,"southern_trail_gang","base",{fd:1}),f=C(1,"farm","deck");res(G,0,"farm",2);mv(G,{a:"end"});drive(G,[{q:"Activate",a:"yes"},{q:"Search",ids:[f]}]);eq(z(S,t,f),["grave","hand"],"Southern Trail Gang: opponent ends the turn with 2 unused resources")});
T("Propaganda",(G,S,C)=>{res(G,0,"farm",2);const k=C(0,"propaganda","hand"),a=S.p[0].hand.length,b=S.p[1].hand.length;play(G,k,[{q:"Do you agree?",a:"yes"}]);eq([S.p[0].hand.length-a,S.p[1].hand.length-b],[0,1],"Propaganda: both draw when they agree")});
T("Propaganda no",(G,S,C)=>{res(G,0,"farm",2);const k=C(0,"propaganda","hand"),b=S.p[1].hand.length;play(G,k);eq(S.p[1].hand.length-b,0,"no draw when they refuse")});
T("Propaganda war",(G,S,C)=>{res(G,1,"farm",2);const a=C(0,"t_leech","field"),k=C(1,"propaganda","hand"),h=S.p[1].hp;mv(G,{a:"war",q:1});ans(G,[0]);mv(G,{a:"play",id:k});drive(G);eq(S.p[1].hp,h,"Propaganda in a War stops the attack")});
T("Ono",(G,S,C)=>{C(0,"ono_shogun_of_death","field");const n=C(0,N,"field"),w=C(1,"t_wall","field");S.c[w].k="t_inf";const h=S.p[0].hand.length;war(G,1,[n],{[n]:[w]});eq(S.p[0].hand.length-h,1,"Ono draws when an ally unit is defeated")});
T("Jin",(G,S,C)=>{const a=C(0,N,"field"),j=C(1,"jin_the_silent_blade","field");war(G,1,[a],{[a]:[j]});eq([S.c[a].z,S.c[j].dmg],["field",undefined],"Jin negates a weaker attacker")});
T("Mugen",(G,S,C)=>{const m=C(0,"mugen_the_mad_wanderer","field"),n=C(1,N,"field"),h=S.p[1].hp;war(G,1,[m],{[m]:[n]});eq([S.c[n].z,h-S.p[1].hp],["grave",6],"Mugen kills the blocker, attacks again and hits the player")});
T("Hizu",(G,S,C)=>{const h=C(0,"hizu_the_feudal_lord","field"),n=S.p[0].hand.length;play(G,h,[],"use");eq([S.p[0].hand.length-n,S.c[h].ex,has(G,{a:"use",id:h})],[1,1,false],"Hizu: Use draws a card once")});
T("Hizu walls",(G,S,C)=>{const a=C(0,N,"field"),h=C(1,"hizu_the_feudal_lord","field"),w=C(1,"watch_tower","field"),hp=S.p[1].hp;war(G,1,[a],{[a]:[w]});eq([S.p[1].hp,S.c[w].dmg],[hp,1],"Hizu lets Structures block")});
T("Deferred Payment",(G,S,C)=>{res(G,0,"farm",4);const k=C(0,"deferred_payment","hand");play(G,k,[{q:"Choose X",x:3}]);eq([S.c[k].z,S.c[k].im],["imp",3],"Deferred Payment waits 3 turns");for(let i=0;i<3;i++){myTurn(G,1);myTurn(G,0)}eq([S.c[k].z,S.p[0].bank],["grave",["FOOD","FOOD","FOOD"]],"then gives back what was paid")});
T("7 Samurai",(G,S,C)=>{res(G,0,"farm",7);const k=C(0,"7_samurai","hand"),l=["akeda","leheart","hashi"].map(x=>C(0,x+"_of_the_7","grave"));l.push(C(0,"mitori_leader_of_the_7","grave"),C(0,"okaga_strategist_of_the_7","grave"),C(0,"tetsu_shadow_of_the_7","grave"));
 const o=C(0,"akeda_of_the_7","grave");play(G,k);eq(z(S,...l,o),Array(7).fill("grave"),"7 Samurai needs 7 different ones")});
T("Green Tea",(G,S,C)=>{const t=C(0,"green_tea","base"),w=C(0,"t_wall","field",{dmg:3});play(G,t,[],"tap");eq([S.c[w].dmg,S.p[0].bank],[2,["FOOD"]],"Green Tea gives Food and heals 1")});
T("Mine",(G,S,C)=>{const m=C(0,"mine","base");play(G,m,[],"tap");eq(S.p[0].bank,["JEWEL"],"a Mine gives a Jewel")});
T("Broad Daylight",(G,S,C)=>{res(G,1,"farm",1);const t=C(1,"broad_daylight","base",{fd:1}),a=C(0,"t_leech","field"),b=C(0,N,"field"),h=S.p[1].hp;mv(G,{a:"war",q:1});ans(G,[0,1]);drive(G,[{q:"Activate",a:"yes"}]);eq([S.c[b].z,S.c[t].z,h-S.p[1].hp],["prison","grave",3],"Broad Daylight imprisons the weakest attacker")});
T("Daimyo's Manor",(G,S,C)=>{res(G,0,"farm",2);C(0,"daimyo_s_manor","field");const a=C(0,"hizu_the_feudal_lord","field"),h=S.p[0].hand.length;play(G,a,[{q:"Do you want to?",a:"yes"}],"use");eq([S.p[0].hand.length-h,S.p[0].grave.length],[2,1],"Daimyo's Manor: pay 2, keep one and sacrifice the other")});
T("Devoted Samurai",(G,S,C)=>{const a=C(0,N,"field"),d=C(1,"devoted_samurai","field",{ex:1}),h=S.p[1].hp;war(G,1,[a],{[a]:[d]});eq([S.p[1].hp,S.c[a].z],[h,"grave"],"Devoted Samurai blocks while exhausted")});
T("Emaki",(G,S,C)=>{res(G,0,"farm",6);const k=C(0,"emaki_kabuto","hand"),e=C(1,"t_wall","field");play(G,k);eq(z(S,k,e),["field","field"],"Emaki does nothing without a Kami")});
T("Invasion",(G,S,C)=>{const k=C(0,"invasion","imp",{im:1}),a=C(0,"devoted_samurai","hand"),b=C(0,"devoted_samurai","deck");myTurn(G,1);myTurn(G,0);eq(z(S,k,a,b),["grave","field","field"],"Invasion brings every Devoted Samurai from hand and deck")});
T("Koizumi",(G,S,C)=>{const k=C(0,"koizumi_emperor_s_prize","field"),w=C(1,"t_leech","field");war(G,1,[k],{[k]:[w]});eq([S.c[k].z,S.c[k].p],["grave",0],"Koizumi with no enemy General: may pay a Food, or stays in the grave")});
T("Koizumi 2",(G,S,C)=>{const k=C(0,"koizumi_emperor_s_prize","field"),w=C(1,"t_leech","field");C(1,"hizu_the_feudal_lord","field");war(G,1,[k],{[k]:[w]});eq([S.c[k].z,S.c[k].p],["prison",1],"Koizumi goes to the Prison of whoever beat her")});
T("Mitori",(G,S,C)=>{res(G,0,"farm",1);const k=C(0,"mitori_leader_of_the_7","hand"),m=C(0,"mission_accepted","deck");play(G,k,[{q:"Search",ids:[m]}]);eq(z(S,m),["hand"],"Mitori finds Mission Accepted")});
T("Not Ninja",(G,S,C)=>{const k=C(0,"not_ninja","field");G.ev=[];war(G,1,[k]);eq(G.ev.filter(e=>e.t=="look").map(e=>[e.p,e.q,e.ids.length]),[[0,1,1]],"Not Ninja spies 1 when attacking")});
T("Okaga",(G,S,C)=>{res(G,1,"farm",2);const a=C(0,"t_leech","field"),o=C(1,"okaga_strategist_of_the_7","hand"),n=C(1,"not_ninja","hand"),h=S.p[1].hp;mv(G,{a:"war",q:1});ans(G,[0]);mv(G,{a:"play",id:o});drive(G,[{q:"Choose a card",id:n}]);eq([S.p[1].hp,...z(S,o,n)],[h,"field","field"],"Okaga in a War: no hit, and a unit from hand")});
T("Okaga peace",(G,S,C)=>{res(G,0,"farm",2);const o=C(0,"okaga_strategist_of_the_7","hand"),n=C(0,"not_ninja","hand");play(G,o);eq(z(S,o,n),["field","hand"],"Okaga outside a War does nothing")});
T("Tetsu",(G,S,C)=>{res(G,0,"farm",6);const k=C(0,"tetsu_shadow_of_the_7","hand"),d=C(1,"t_wall","field");play(G,k,[{q:"Choose one",i:2}]);const e=S.c[k].eq||[];eq([e.length&&S.c[e[0]].k,MME.kws(S,k,"RANGED").length],["shuriken",1],"Tetsu's Deploy: the Shuriken makes him Ranged");
 myTurn(G,1);myTurn(G,0);const h=S.p[0].hand.length;play(G,k,[{q:"Choose one",i:1},{q:"Choose X",x:2},{q:"Discard",v:[0,1]},{q:"Choose a card",id:d}],"use");eq([S.c[d].dmg,h-S.p[0].hand.length],[2,2],"then discard 2 for 2 damage");
 myTurn(G,1);myTurn(G,0);mv(G,{a:"war",q:1});ans(G,[S.p[0].field.indexOf(k)]);drive(G);eq([S.c[k].z,S.c[e[0]].z],["hand","gone"],"after attacking he goes to hand and the Shuriken is gone")});
T("Merchant",(G,S,C)=>{res(G,1,"farm",1);const t=C(1,"trust_worthy_merchant","base",{fd:1}),n=C(1,N,"field"),f=C(0,"farm","base");play(G,f,[{q:"Activate",a:"yes"},{q:"Do you want to?",a:"yes"}],"tap");eq([S.p[0].bank,...z(S,n,t)],[[],"grave","grave"],"Trust-worthy Merchant: the resource gives nothing")});
T("Faery",(G,S,C)=>{const a=C(0,"lesser_faery","field"),b=C(0,"lesser_faery","field");play(G,a,[],"use");eq([S.c[b].z=="field",MME.atk(S,a),MME.def(S,a),has(G,{a:"use",id:a})],[false,2,2,false],"Lesser Faery consumes another for +1/+1")});
T("Path to Safety",(G,S,C)=>{const t=C(1,"path_to_safety","base",{fd:1}),h=C(0,"hizu_the_feudal_lord","field"),n=S.p[0].hand.length;play(G,h,[{q:"Activate",a:"yes"}],"use");eq([S.p[0].hand.length-n,S.p[1].bank],[0,["SAC"]],"Path to Safety: the 2nd card drawn is sacrificed and banked")});
T("Beetling",(G,S,C)=>{res(G,0,"rubber_grove",4);const k=C(0,"greater_faery_beetling","hand");eq(has(G,{a:"play",id:k}),false,"Beetling needs a Lesser Faery to sacrifice");myTurn(G,1);const f=C(0,"lesser_faery","field");myTurn(G,0);play(G,k);eq([S.c[k].z,S.c[f].z=="field"],["field",false],"and sacrifices it")});
T("Ritual + Temple",(G,S,C)=>{res(G,0,"rubber_grove",6);const r=C(0,"ritual","hand"),k=C(0,"greater_faery_beetling","hand");C(0,"temple_of_atzol","field");C(0,"lesser_faery","field");play(G,r);const h=S.p[0].hand.length;play(G,k,[{q:"Do you want to?",a:"yes"}]);eq(S.p[0].hand.length-h,1,"Ritual and Temple of Atzol both draw on a sacrifice (-1 played, +2)")});
T("Kamal",(G,S,C)=>{res(G,0,"rubber_grove",5);const k=C(0,"kamal_man_eater","hand"),a=C(1,N,"field"),b=C(1,N,"field"),w=C(1,"t_wall","field");play(G,k,[{q:"Choose a player",pl:1}]);eq([...z(S,a,b,w),MME.atk(S,k),MME.def(S,k)],["grave","grave","field",6,5],"Kamal: 2 damage to a player's units, +1/+1 for each destroyed")});
T("Fae Mother",(G,S,C)=>{res(G,0,"rubber_grove",9);const k=C(0,"the_great_fae_mother","hand");play(G,k);const f=S.p[0].field.filter(id=>S.c[id].k=="lesser_faery");eq([f.length,f.every(id=>S.c[id].ex),S.p[0].deck.filter(id=>S.c[id].k=="mass_hysteria").length],[5,true,1],"Fae Mother: 5 Lesser Faeries and a Mass Hysteria in the deck")});
T("Mass Hysteria",(G,S,C)=>{res(G,0,"rubber_grove",10);const k=C(0,"mass_hysteria","hand"),a=C(1,"t_wall","field"),b=C(1,N,"field");play(G,k,[{q:"Choose a player",pl:1}]);eq([S.c[a].p,S.c[b].p,S.p[1].field.length],[0,0,0],"Mass Hysteria takes all their units")});
T("Summer Equinox",(G,S,C)=>{C(0,"summer_equinox","imp",{im:1});const a=C(0,"t_wall","field");myTurn(G,1);myTurn(G,0);eq([MME.atk(S,a),MME.def(S,a)],[1,21],"Summer Equinox: +1/+1");myTurn(G,1);myTurn(G,0);eq(MME.atk(S,a),1,"and it stays")});
T("Ceremonial Axe",(G,S,C)=>{res(G,0,"rubber_grove",5);const x=C(0,"ceremonial_axe","hand"),w=C(0,"t_wall","field");play(G,x);eq(S.c[x].on,w,"the Axe attaches");const b=MME.atk(S,w);C(0,"lesser_faery","field");const k=C(0,"greater_faery_beetling","hand");play(G,k);eq(MME.atk(S,w)-b,1,"Ceremonial Axe gains +1 on a sacrifice")});
T("Ambush",(G,S,C)=>{res(G,0,"farm",2);const k=C(0,"ambush","hand"),n=ninjas(S,0);play(G,k);const l=S.p[0].field.slice(-3);eq([S.p[0].field.length,l.some(id=>S.c[id].ex)],[3,false],"Ambush: 3 Ninjas with Rush")});
T("Mission Accepted",(G,S,C)=>{res(G,0,"farm",2);const k=C(0,"mission_accepted","hand"),h=S.p[0].hand.length;S.c[S.p[0].deck[0]].k="akeda_of_the_7";play(G,k);eq(S.p[0].hand.length-h,1,"Mission Accepted draws again after an 'of the 7' card")});
T("Cougar",(G,S,C)=>{const a=C(0,"cougar_the_speed_demon","field");eq(MME.atk(S,a),4,"Cougar only helps Vehicles")});
T("Hashi",(G,S,C)=>{res(G,0,"farm",3);const k=C(0,"hashi_of_the_7","hand"),a=C(1,N,"field");play(G,k,[{q:"Choose a player",pl:1}]);eq(z(S,k,a),["field","grave"],"Hashi: 1 damage to a player's units")});
T("Legend",(G,S,C)=>{res(G,0,"farm",5);const k=C(0,"legend","hand"),a=C(1,"t_wall","field"),g=C(1,"hizu_the_feudal_lord","field");play(G,k,[{q:"Choose a player",pl:1}]);eq([...z(S,a,g),S.p[1].prison.filter(id=>S.c[id].k=="corrupted_legend").length],["grave","field",1],"Legend: units but not Generals to the grave, Corrupted Legend in their Prison")});
T("Leheart",(G,S,C)=>{res(G,0,"farm",4);const k=C(0,"leheart_of_the_7","hand"),a=C(1,"t_wall","field");play(G,k,[{q:"Choose a card",id:a}]);eq((S.c[a].eq||[]).map(e=>S.c[e].k),["pole_of_regret"],"Leheart hands out the Pole of Regret")});
done();
