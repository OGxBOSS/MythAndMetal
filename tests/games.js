// Engine test: many random computer games (node tests/games.js [games] [players]). Checks no card is lost or doubled, no game gets stuck, and a replay gives the same state.
const MME=require("./load.js");
const cards=MME.cards;
const slug=n=>String(n).toLowerCase().replace(/[^a-z0-9]+/g,"_");
const LIM={Stone:6,Steel:3,Gold:2,Gem:1};
let seed=12345;const R=()=>(seed=(Math.imul(seed,1103515245)+12345)>>>0)/4294967296;
const pick=a=>a[Math.floor(R()*a.length)];
const okc=c=>c.type!="Token"&&!c.tok&&LIM[c.rarity];
function deck(){const gens=cards.filter(c=>c.type=="General"),pool=cards.filter(c=>okc(c)&&c.type!="General");
 const d=[slug(pick(gens).name)],n={};const add=c=>{const k=slug(c.name);if((n[k]||0)>=LIM[c.rarity])return 0;n[k]=(n[k]||0)+1;d.push(k);return 1};
 const res=pool.filter(c=>c.type=="Resource");let g=0;while(d.length<16&&g++<500)add(pick(res));
 g=0;while(d.length<50&&g++<5000)add(pick(pool));while(d.length<50)d.push(slug(pick(pool).name));return d}
const W={play:6,res:8,trib:3,flip:2,war:4,use:3,tap:.1,end:1,pass:3};
function bot(a){
 if(a.t=="blk"){if(a.o.length&&R()<.4)return Math.floor(R()*a.o.length);const cap={...a.cap};return a.vs.map(w=>{const l=w.o.filter(b=>cap[b]>0&&R()<.35);if(w.no1&&l.length&&w.n+l.length<2)return[];l.forEach(b=>cap[b]--);return l})}
 if(a.t=="pick"){if(a.q=="Your move"||a.q=="Respond?"){const w=a.o.map(o=>W[o.a]);let r=R()*w.reduce((s,x)=>s+x,0);for(let i=0;i<w.length;i++){r-=w[i];if(r<0)return i}return a.o.length-1}return Math.floor(R()*a.o.length)}
 if(a.t=="multi"){const pr=a.q=="Pick your attackers"?.7:.45;let x=a.o.map((o,i)=>i).filter(()=>R()<pr);
  if(x.length>(a.max??99))x=x.slice(0,a.max);for(let i=0;x.length<(a.min||0);i++)if(!x.includes(i))x.push(i);if(a.no1&&x.length==1)x=[];return x}
 if(a.t=="split"){const x=a.o.map(()=>0);for(let i=0;i<a.tot;i++)x[Math.floor(R()*x.length)]++;return x}}
function check(G){const S=G.S,seen=new Map();
 S.p.forEach((P,p)=>{for(const z of["deck","hand","grave","prison","exile","base","field","imp","stack"])for(const id of P[z]){if(seen.has(id))throw Error("card twice "+id);seen.set(id,1);const c=S.c[id];if(c.z!=z||c.p!=p)throw Error("zone mismatch "+id+" "+c.z+"/"+z)}
  for(const id of P.field)for(const e of S.c[id].eq||[]){if(seen.has(e))throw Error("eq twice");seen.set(e,1);if(S.c[e].z!="eq"||S.c[e].on!=id)throw Error("eq link")}});
 S.c.forEach((c,id)=>{if(!seen.has(id)&&c.z!="gone"&&!(c.z=="new"&&/^Attach/.test(G.ask&&G.ask.q)))throw Error("lost card "+id+" "+c.z)})}
function play(cfg,acts){const G=MME.start(cards,cfg);let n=0;
 while(G.ask&&n<20000){const a=G.ask;let p,x;
  if(a.m){const i=a.m.findIndex((q,j)=>G.mp[j]==null);p=a.m[i].p;x=bot(a.m[i])}else{p=a.p;x=bot(a)}
  if(!MME.act(G,p,x))throw Error("bot answer refused "+JSON.stringify(a).slice(0,300)+" -> "+JSON.stringify(x));
  n++;check(G);if(G.S.rd>200)break}
 return G}
module.exports={MME,cards,bot,check,deck,seedBot:s=>seed=s};
if(require.main!==module)return;
const N=+process.argv[2]||300,NP=+process.argv[3]||0;const st={end:0,stuck:0,rounds:[],why:{},vp:0,acts:0};
const t0=Date.now();
for(let g=0;g<N;g++){const np=NP||2+g%3;const cfg={seed:g*7919+1,pl:Array.from({length:np},(_,i)=>({n:"P"+i,deck:deck()}))};
 let G;try{G=play(cfg)}catch(e){console.log("game",g,"FAILED:",e.stack.split("\n").slice(0,3).join(" | "));process.exitCode=1;continue}
 st.acts+=G.log.length;
 if(G.S.end){st.end++;st.rounds.push(G.S.rd);G.S.p.forEach(P=>{if(P.why)st.why[P.why]=(st.why[P.why]||0)+1});if(G.S.end.w>=0&&G.S.p[G.S.end.w].vp>=25)st.vp++}else st.stuck++;
 // Replay the same answers on a fresh game: must give the same state.
 if(g%10==0){const H=MME.start(cards,cfg);for(const[p,x]of G.log)if(!MME.act(H,p,x))throw Error("replay refused");if(MME.hash(H.S)!=MME.hash(G.S)){console.log("game",g,"REPLAY DIFFERS");process.exitCode=1}}}
const r=st.rounds.sort((a,b)=>a-b);
console.log(`${N} games in ${Date.now()-t0} ms: ended ${st.end}, stuck ${st.stuck}, won on points ${st.vp}; rounds median ${r[r.length>>1]} (min ${r[0]}, max ${r[r.length-1]}); answers/game ${Math.round(st.acts/N)}; players out by`,st.why);
