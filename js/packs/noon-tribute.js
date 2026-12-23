/* =============================================================
   SECOND ORDEAL — THE NOON GATE
   A city that buys each day with one life. See docs/content/noon-tribute.md.
   ============================================================= */
Pack.add({
  id: "noon-tribute",

  nightmares: {
    second: [ { id:"sn_noon", name:"The Noon Gate", entry:"sn4_1" } ],
  },

  memories: {
    noon_bell: { name:"Clapper of the Noon Bell", type:"Weapon", rank:"Awakened",
      desc:"It rang for the lottery in Varrow for three hundred years. It makes a very good hammer.",
      stats:{ willpower:2, perception:2 } },
  },

  echoes: {
    siege_warden: { name:"A Grey Soldier", rank:"Ascended", bound:4,
      desc:"One of the thousands that walked around Varrow. It still walks in circles when it's bored.",
      stats:{ vitality:3, perception:2 } },
  },

  achievements: {
    ended_the_siege: { name:"The Last Noon", desc:"You ended the siege of Varrow. Nobody has to go out of the gate any more." },
  },

  events: [
{
  id:"sn4_1", scripted:true, once:true, days:2, fixedTime:true,
  title:"The Noon Gate",
  text:"You wake up on top of a city wall, in armour that belongs to somebody else. The {{caller}} has put you in the body of a soldier. The city is called Varrow, and it has been under siege for three hundred years.\n\nOutside, thousands of grey things from the {{dark3}} are walking around the walls in a circle. They never attack. They don't have to. Every day at noon the gate opens and the city sends one person out, chosen by a lottery. The circle takes them, and Varrow gets another day.\n\nFive other {{r1s}} woke up in the city this morning. It's easy to tell who they are. They're the ones staring at the gate.",
  choices:[
    { label:"Find the other five and make a plan before noon.", hint:"Cunning",
      check:{ stat:"cunning", dc:15 },
      success:{ text:"By the second bell you know five names and what each of them can do. Tomas, who used to be an accountant, has looked at the lottery and says that it's fixed. He doesn't know who's doing it.", effects:{ stats:{ cunning:2, renown:2 }, flags:{ add:["noon_allies"] } } },
      failure:{ text:"Two of them will talk to you. The other three think that only one of you gets out of here.", effects:{ stats:{ willpower:1 } } },
      effects:{ goto:"sn4_2" } },
    { label:"Climb the tower and study the circle.", hint:"Perception",
      check:{ stat:"perception", dc:15 },
      success:{ text:"They walk exactly one gate's width apart. And the big one in the middle, the one that takes people, never looks at the city. It looks at the clock tower.", effects:{ stats:{ perception:3 }, flags:{ add:["noon_watched"] } } },
      failure:{ text:"You watch them walk for six hours. You're still up there when the bell rings for noon, and you see it happen.", effects:{ stats:{ vitality:-1 } } },
      effects:{ goto:"sn4_2" } },
    { label:"Put your name in today's lottery, and see who draws.", hint:"Willpower",
      effects:{ stats:{ willpower:2, renown:1 }, flags:{ add:["noon_volunteered"] }, goto:"sn4_2" },
      text:"An old woman draws. She reads your name, looks straight at you, and puts it back. She draws another one. Nobody else seems to have noticed." },
  ]
},
{
  id:"sn4_2", scripted:true, once:true, days:20, fixedTime:true,
  title:"The Noon Gate",
  text:"You've been here for twenty days.\n\nThe old woman who draws the lottery is called the Keeper of Hours. She lives in the clock tower, she founded this city three hundred years ago, and nobody thinks that's strange. They love her. They say Varrow is only standing thanks to her.\n\nYesterday she drew the name of a little girl called Wenna. One of the other {{r1s}} went out instead. He didn't come back, and the circle didn't care about the swap.\n\nEvery day it gets a bit closer to the walls.",
  choices:[
    { label:"Break into the clock tower at night.", hint:"Perception",
      check:{ stat:"perception", dc:17, fatal:5, fatalKind:"nightmare",
        fatalText:"The clock tower has a guard. It's very quiet, and it never sleeps.",
        fatalCause:"Killed in the dark, in the clock tower of Varrow." },
      success:{ text:"Behind the clock you find a book with every name they ever sent out. On the first page there's a promise: one life a day, for as long as Varrow stands. The Keeper signed it. So did something else, with a fingerprint as big as a plate.", effects:{ stats:{ perception:3, cunning:1 }, flags:{ add:["noon_pact"] } } },
      failure:{ text:"You've just reached the clock when something moves above you. You run, with a cut along your ribs that takes weeks to close.", effects:{ stats:{ vitality:-4 } } },
      effects:{ goto:"sn4_3" } },
    { label:"Go outside at night and kill one of them.", hint:"Vitality. One creature of the {{dark3}}, alone.",
      check:{ stat:"vitality", dc:17, fatal:5, fatalKind:"nightmare",
        fatalText:"You get as far as the circle. It opens for you, and then it closes.",
        fatalCause:"Killed at night outside the walls of Varrow." },
      success:{ text:"It dies without a sound. At once, the ones on either side of it move together and close the gap. They didn't look, and they didn't need to. It isn't an army. It's one single thing with thousands of bodies.", effects:{ stats:{ vitality:-4, renown:4 }, kill:{ rank:2, size:2 }, echo:"siege_warden", flags:{ add:["noon_blooded"] } } },
      failure:{ text:"You hurt it, and you run. It doesn't chase you. Why would it? You'll have to come out sooner or later.", effects:{ stats:{ vitality:-5, willpower:1 } } },
      effects:{ goto:"sn4_3" } },
    { label:"Get to know the people here, and ask what they think.", hint:"Willpower",
      check:{ stat:"willpower", dc:16 },
      success:{ text:"They know. A baker called Hob explains it to you while he's kneading dough. One life a day, and everyone else gets to live. His brother went out four years ago. Hob still thinks it's a fair price. His hands have stopped moving.", effects:{ stats:{ willpower:3, renown:2 }, flags:{ add:["noon_heard"] } } },
      failure:{ text:"They're kind to you, and they change the subject. On the twentieth day the woman who gave you bread gets chosen. She waves to you on her way out.", effects:{ stats:{ willpower:-1, vitality:-1 } } },
      effects:{ goto:"sn4_3" } },
  ]
},
{
  id:"sn4_3", scripted:true, once:true, days:3, fixedTime:true,
  title:"The Noon Gate",
  text:"Tomorrow the circle will reach the walls. That's never happened before, and the Keeper of Hours is scared.\n\nYou've understood the deal. The city stays alive because it feeds the circle, and the circle stays alive because the city feeds it. Break that, one way or another, and the {{trial}} ends.\n\nThe gate opens at noon. You won't get another chance.",
  choices:[
    { label:"Read the promise out loud to the whole city.", requires:{ flags:{ all:["noon_pact"] } }, hint:"Cunning. You've found the book.",
      check:{ stat:"cunning", dc:4, dcSelf:true, fatal:3, fatalKind:"nightmare",
        fatalText:"You tear up the page. It doesn't change anything, except that now the whole city knows who tried to end the deal that keeps them alive.",
        fatalCause:"Killed by the people of Varrow, for telling them the truth." },
      success:{ text:"You stand on the clock tower and read them all of it, including the second signature. It gets very quiet.\n\nThe Keeper of Hours has drawn more than a hundred thousand names. She puts her hand in the box one last time, and reads out her own. At noon she walks out of the gate with her back straight. The circle takes her, and stops. All over the plain, the grey things lie down.", effects:{ stats:{ cunning:4, renown:8 }, memory:"noon_bell", flags:{ add:["ended_the_siege"] }, goto:"sn_resolve" } },
      failure:{ text:"First they turn on you. Then, slowly, they turn on her. By the time the circle stops walking, half of Varrow is on fire and you've lost most of your left hand.", effects:{ stats:{ vitality:-8, cunning:2 }, goto:"sn_resolve" } } },
    { label:"Walk out at noon and fight the big one.", hint:"Willpower. It's from the {{dark4}}.",
      check:{ stat:"willpower", dc:4, dcSelf:true, fatal:3, fatalKind:"nightmare",
        fatalText:"You walk out at noon like everyone before you, and it takes you like everyone before you.",
        fatalCause:"Taken at noon outside the gate of Varrow." },
      success:{ text:"It has been fed every day for three hundred years, so it has never had to fight. That helps.\n\nIt still takes you all day. The walls are full of people, and nobody makes a sound. When it falls, the whole circle falls with it.", effects:{ stats:{ willpower:4, renown:8, vitality:-4 }, kill:{ rank:3, size:1 }, flags:{ add:["ended_the_siege"] }, goto:"sn_resolve" } },
      failure:{ text:"You kill it. You can't get up afterwards. The others carry you, and you're still lying in the road when the {{trial}} ends.", effects:{ stats:{ vitality:-10, willpower:2 }, kill:{ rank:3, size:1 }, goto:"sn_resolve" } } },
    { label:"Take everyone out through the gate, all at once.", requires:{ flags:{ any:["noon_heard", "noon_allies"] } }, hint:"Willpower. Ten thousand people who've never been outside.",
      check:{ stat:"willpower", dc:5, dcSelf:true, fatal:3, fatalKind:"nightmare",
        fatalText:"The gate opens, and the circle closes. It had never been offered so many at once.",
        fatalCause:"Killed outside Varrow with the people they were leading." },
      success:{ text:"At noon the gate opens, and ten thousand people come out. The circle was expecting one. It stops. It doesn't know who to take.\n\nYou don't give it time to decide. Hob is carrying Wenna on his shoulders. By evening everybody is across, and the circle is walking around an empty city.", effects:{ stats:{ willpower:4, renown:10 }, flags:{ add:["ended_the_siege", "carried_them"] }, goto:"sn_resolve" } },
      failure:{ text:"Most of them get across. You know exactly how many don't, and you'll always know.", effects:{ stats:{ vitality:-7, willpower:-1, renown:4 }, goto:"sn_resolve" } } },
    { label:"Slip out while everyone is watching the lottery.", hint:"Cunning. You can't leave {{a trial}} without ending it.",
      check:{ stat:"cunning", dc:7, dcSelf:true, fatal:3, fatalKind:"nightmare",
        fatalText:"Out on the plain, one small thing is walking in the wrong direction. The circle notices.",
        fatalCause:"Caught outside Varrow, trying to run away." },
      success:{ text:"You get out, and you walk, and after a day you're back at the walls. There's nowhere else in here.\n\nBut now you're behind the circle, and the big one in the middle is staring at the clock tower, as it always does. It never hears you.", effects:{ stats:{ cunning:4, renown:6 }, kill:{ rank:3, size:1 }, flags:{ add:["ended_the_siege"] }, goto:"sn_resolve" } },
      failure:{ text:"They see you leave. You have to run back in, bleeding, with everyone watching. That night the other {{r1s}} end it without you. The {{trial}} doesn't ask who did the work.", effects:{ stats:{ vitality:-6, renown:-4 }, goto:"sn_resolve" } } },
  ]
},
  ],
});
