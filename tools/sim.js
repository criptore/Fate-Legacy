// Loads every script index.html loads (packs and modules included).
// Every life is a player's first: the game keeps what a player has read between
// lives (js/modules/pacing.js), and would deal the later ones fewer scenes.
let box={};
const localStorage={getItem:k=>box[k]??null,setItem:(k,v)=>{box[k]=String(v);},removeItem:k=>{delete box[k];}};
const {Engine,RANKS,Arsenal}=require("./load").load({localStorage});

// A competent player: estimates the odds, avoids obvious suicide, but still
// takes the doors, because refusing every door is its own kind of death.
function score(s,c){
  let v=0;
  if(c.check){
    // The same odds the cards show: every rule, bonus and shield included.
    const {win:ps,die:pf}=Engine.forecast(s,c);
    v += -260*pf + 30*ps;
  } else v += 12;
  // A choice's rewards do not all live in c.effects. Every Nightmare puts its
  // rank-up inside success.effects, so a policy that only reads c.effects
  // sees no reason at all to conquer one and always turns around — which is
  // why this harness used to report zero Sovereigns.
  const fx=c.effects||{}, sfx=(c.success&&c.success.effects)||{}, ffx=(c.failure&&c.failure.effects)||{};
  const climbs=[fx,sfx,ffx].some(x=>x.rank||(x.nightmare&&!x.overreach)||x.solstice||x.seek);
  // How much a policy wants to climb. Priced correctly, the personal trials
  // are genuinely bad bets, so `skilled` weighs them only slightly and
  // `climber` takes them anyway — the two answer different questions.
  if(climbs)v+=(POL==="climber"?260:40);
  if(fx.overreach)v-=300;
  if(fx.death||sfx.death||ffx.death)v-=1000;
  for(const src of [fx,sfx])
    for(const[k,d]of Object.entries(src.stats||{}))v+=(k==="vitality"?2.5:2)*d;
  return v;
}
// policy: random | skilled | climber, the last two with an optional +tools  (see score() for the difference)
const TOOLS=/\+tools$/.test(process.argv[2]||"");
const POL=(process.argv[2]||"skilled").replace("+tools",""), ORIGIN=process.argv[3]||"citadel", N=+(process.argv[4]||6000);
const ranks={},died={},kinds={},ages=[],ev=[];let weaver=0;
for(let i=0;i<N;i++){
  box={};
  const s=Engine.newRun(ORIGIN);let g=0;
  while(!s.dead&&g++<4000){
    const e=Engine.draw(s);if(!e||s.dead)break;
    const av=e.choices.map((c,j)=>[c,j]).filter(([c])=>Engine.choiceAvailable(s,c));
    if(!av.length)break;
    let pick;
    // `+tools` also arms whatever is at hand when it helps the choice taken.
    if(TOOLS&&POL!=="random"){
      let best=null;
      for(const t of [null,...Arsenal.tools(s).filter(t=>!t.why)]){
        s.armed=t&&t.id;
        for(const [c,j] of av){
          if(t&&(!c.check||!t.fits(c)))continue;
          const v=score(s,c)-(t?4:0);
          if(!best||v>best.v)best={v,j,armed:s.armed};
        }
      }
      s.armed=best.armed;pick=best.j;
    }
    else if(POL==="random")pick=av[Math.floor(Math.random()*av.length)][1];
    else pick=av.reduce((a,b)=>score(s,b[0])>score(s,a[0])?b:a)[1];
    // ... and takes a failed throw back when something held can do it.
    Engine.throwFor(s,e,pick);
    const late=TOOLS?Arsenal.late(s,e.choices[pick])[0]:null;
    Engine.choose(s,e,pick,{late:late&&late.use()});
  }
  ranks[Engine.rank(s).common]=(ranks[Engine.rank(s).common]||0)+1;
  died[s.diedIn]=(died[s.diedIn]||0)+1;kinds[s.causeKind]=(kinds[s.causeKind]||0)+1;
  ages.push(Engine.years(s));ev.push(s.eventCount);if(s.lineage==="weaver")weaver++;
}
const pc=v=>(v/N*100).toFixed(2)+"%";
const med=a=>[...a].sort((x,y)=>x-y)[Math.floor(N/2)];
console.log(`policy=${POL} origin=${ORIGIN} n=${N}  age median=${med(ages)} max=${Math.max(...ages)}  events median=${med(ev)}`);
console.log("  furthest:", RANKS.filter(r=>ranks[r.common]).map(r=>`${r.common} ${pc(ranks[r.common])}`).join("  "));
console.log("  cause   :", Object.entries(kinds).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${k} ${pc(v)}`).join("  "));
console.log("  weaver  :", (weaver/N*100).toFixed(3)+"%", "(the only lineage gained in play, via ev_weave)");
