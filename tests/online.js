// Online matches with several phones in one process (node tests/online.js [games] [seed] [wild]). Every phone must hold exactly the
// same table at every step (so nobody holds a card name the others don't), hidden cards must be "?", and matches must end.
// wild: random abilities on every card. Some phones drop out: another one stands in for them, and they come back later.
const{MME,cards,bot,deck,seedBot}=require("./games.js"),{MNT}=require("./load.js"),F=require("./fuzz.js");
const N=+process.argv[2]||60,s0=+process.argv[3]||1,W=process.argv[4]=="wild",lim=Date.now()+50000;let sd=1;const R=n=>{sd=(Math.imul(sd,1103515245)+12345)>>>0;return Math.floor(sd/4294967296*n)};
if(MNT.sha("abc")!="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")throw Error("sha");
const hidden=S=>S.p.reduce((s,P)=>s+P.hand.filter(id=>S.c[id].k=="?").length,0);
let bad=0,ends=0,steps=0,backs=0,stands=0,hid=0,done=0;
(async()=>{for(let g=0;g<N&&bad<4&&Date.now()<lim;g++){done++;sd=(s0*1000+g)*2654435761>>>0;seedBot(sd);F.seed(sd);const cs=W?F.wild():cards,np=2+g%3,hum=2+R(np-1),decks=Array.from({length:np},()=>deck());
 const secs=decks.map((d,p)=>MNT.pack(d,p)),cfg={seed:sd,pl:decks.map((d,p)=>({n:"P"+p,g:d[0],com:Object.values(secs[p]).map(MNT.seal)}))};
 const db={},SH={},esc=secs.map(s=>({...s})),order=[],ph=[],H=[];let away=-1,when=20+R(150);
 const say=(n,s,x,ex)=>{const k=n+"/"+s;if(db[k])return db[k]==JSON.stringify(x);db[k]=JSON.stringify(x);if(ex&&ex.sec)Object.assign(esc[ex.p],ex.sec);if(ex&&ex.show)SH[n]=ex;order.push([n,s]);ph.forEach(c=>c&&c.q.push([n,s]));return true};
 const mk=me=>{const my=me?[me]:[0,...decks.map((_,i)=>i).filter(i=>i>=hum)],sec=Object.assign({},...my.map(p=>esc[p]));const c={me,q:[],out:[]},A={};for(const[n,s]of order)(A[n]=A[n]||{})[s]=JSON.parse(db[n+"/"+s]);c.M=MNT.join(cs,cfg,me,my,sec,{luck:p=>p!=me,shown:async n=>SH[n]&&SH[n].to==me?SH[n].show:{},saw:Object.fromEntries(Object.entries(SH).filter(([,x])=>x.to==me).map(([n,x])=>[n,x.show])),send:(n,s,x,ex)=>c.out.push([n,s,x,ex]),fed:()=>{if(!c.M)return;const h=MME.hash(c.M.G.S);if(H[c.M.n]==null){H[c.M.n]=h;hid=Math.max(hid,hidden(c.M.G.S))}else if(H[c.M.n]!=h)throw Error("tables differ at step "+c.M.n)}},A);return c};
 try{for(let i=0;i<hum;i++)ph.push(mk(i));let idle=0;
  for(let t=0;t<120000;t++){if(t%200==0)await null;const live=ph.filter(Boolean),c=live[R(live.length)];if(!c.M.G.ask&&live.every(c=>!c.M.G.ask))break;if(c.M.n>2500)break;
   if(c.M.bad)throw Error("answer refused at step "+c.M.n+" "+JSON.stringify(db[c.M.n+"/"+c.me]));
   let did=1;if(c.out.length){const[n,s,x,ex]=c.out.shift();if(!say(n,s,x,ex)&&s[0]!="a")ph[c.me]=mk(c.me)}else if(c.q.length){const[n,s]=c.q.shift();c.M.recv(n,s,JSON.parse(db[n+"/"+s]))}
   else if(c.M.qs.length){const q=c.M.qs[R(c.M.qs.length)];if(!c.M.reply(q.i,bot(q.ask)))throw Error("reply refused "+JSON.stringify(q.ask).slice(0,200))}else{did=0;await null}
   idle=did?0:idle+1;
   if(!W&&away<0&&hum>2&&c.M.n>when){away=1+R(hum-1);ph[away]=null;when=c.M.n+30+R(80)}
   else if(away>0&&c.M.n>when){ph[away]=mk(away);away=-2;backs++}
   else if(away>0&&idle>20){stands++;live[0].M.stand(away,async ids=>Object.fromEntries(ids.map(id=>[id,esc[away][id]])));idle=0;await null;await null;await null}
   if(idle>400){throw Error("stuck at step "+c.M.n+" "+JSON.stringify(c.M.G.ask))}}
  const c=ph.find(Boolean);steps+=c.M.n;if(c.M.G.S.end)ends++}
 catch(e){bad++;console.log("game",g,"FAILED:",e.stack.split("\n").slice(0,5).join(" | "))}}
console.log(`${done} online matches${W?" (random abilities)":""}: ${bad} failed, ${ends} ended, ${Math.round(steps/done)} steps each, ${stands} stand-in answers, ${backs} came back, up to ${hid} hidden hand cards`);process.exitCode=bad?1:0})();
