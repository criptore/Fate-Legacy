// Checks that the odds on the cards are the odds of the roll: for a few
// hundred choices met in random lives, with random things armed, it rolls
// the choice many times on a copy of the life and compares.
//   node tools/odds.js [choices] [rolls]
const {Engine,Arsenal}=require("./load").load();
const CASES=+(process.argv[2]||300), ROLLS=+(process.argv[3]||1500);
const pick=a=>a[Math.floor(Math.random()*a.length)];
let bad=0,seen=0,armed=0,worst=0;const natures=new Set();
while(seen<CASES){
  const s=Engine.newRun(pick(["outskirts","citadel","clan"]));let g=0;
  while(!s.dead&&g++<200&&seen<CASES){
    const e=Engine.draw(s);if(!e||s.dead)break;
    const av=e.choices.map((c,j)=>[c,j]).filter(([c])=>Engine.choiceAvailable(s,c));
    const rolls=av.filter(([c])=>c.check);
    if(rolls.length&&s.flaw&&Math.random()<.12){
      const [c,j]=pick(rolls);
      const t=Math.random()<.6?pick(Arsenal.tools(s).filter(t=>!t.why&&t.fits(c))):null;
      s.armed=t?t.id:null;
      const f=Engine.forecast(s,c),copy=JSON.stringify(s);let win=0,die=0;
      for(let i=0;i<ROLLS;i++){const o=Engine.choose(JSON.parse(copy),e,j);win+=o.ok;die+=!!o.fatal;}
      const d=Math.max(Math.abs(win/ROLLS-f.win),Math.abs(die/ROLLS-f.die)),limit=4.5*Math.sqrt(.25/ROLLS);
      seen++;armed+=!!t;worst=Math.max(worst,d);natures.add(s.aspect).add(s.flaw);
      if(d>limit){bad++;console.log(`  ${e.id}[${j}] ${s.aspect}/${s.flaw} armed=${t&&t.id}: card ${f.win.toFixed(3)}/${f.die.toFixed(3)}, rolled ${(win/ROLLS).toFixed(3)}/${(die/ROLLS).toFixed(3)}`);}
      s.armed=null;
    }
    Engine.choose(s,e,pick(av)[1]);
  }
}
console.log(`${seen} choices (${armed} with something armed), ${natures.size} Aspects and Flaws met, largest gap ${(worst*100).toFixed(1)} points, ${bad} mismatches`);
process.exitCode=bad?1:0;
