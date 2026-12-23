// The computer player against itself (node tests/brain.js [games] [players]): every answer must be allowed and every match must end.
const fs=require("fs"),{MME,cards,check,deck,seedBot}=require("./games.js");
const src=/\/\*BR\{\*\/([\s\S]*?)\/\*\}BR\*\//.exec(fs.readFileSync(__dirname+"/../index.html","utf8"))[1];
const brain=new Function("MME",src+";return brain")(MME);
const N=+process.argv[2]||100,NP=+process.argv[3]||0;let ended=0,ans=0,slow=0;const rounds=[];seedBot(77);
for(let g=0;g<N;g++){const G=MME.start(cards,{seed:g*31+5,pl:Array.from({length:NP||2+g%3},(_,i)=>({n:"P"+i,deck:deck()}))});
 while(G.ask&&!(G.S.rd>=100)){const a=G.ask.m?G.ask.m.find((q,j)=>G.mp[j]==null):G.ask,t=Date.now(),x=brain(G.S,a);slow=Math.max(slow,Date.now()-t);
  if(!MME.act(G,a.p,x)){console.log("game",g,"REFUSED",JSON.stringify(a).slice(0,300),JSON.stringify(x));process.exitCode=1;break}ans++;check(G)}
 if(G.S.end)ended++;rounds.push(G.S.rd)}
rounds.sort((a,b)=>a-b);if(ended<N)process.exitCode=1;console.log(`${N} games: ended ${ended}, ${Math.round(ans/N)} answers each, rounds median ${rounds[N>>1]} (max ${rounds[N-1]}), slowest answer ${slow} ms`);
