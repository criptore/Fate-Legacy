/* =============================================================
   MODULE — AFTERWARDS
   The page between the death and the end card: two or three of the
   people who were in this life, and what became of them. A long
   life used to stop on one die and one sentence.

   Every line is true to this life: it is there because of something
   in the state. The strongest ones go first, and what is left over
   is filled from people who are in every life. The text is made once
   and kept in s.afterwards, so a reload shows the same page.

   Packs add their own with Hooks.on("afterwards", s => "a line" or
   null): those go before everything here.
   See docs/content/afterwards.md.
   ============================================================= */
(() => {
  const has = (s, f) => s.flags.includes(f);
  const thing = id => ECHOES[id]?.name.replace(/^(A|An|The) /, m => m.toLowerCase());

  /* In order: who mattered most comes first. */
  const PEOPLE = [
    s => !s.rival ? null
      : !s.rival.alive ? (has(s, "killed_rival") ? "{rival}'s family sent one line when they heard. It said: We are even." : null)
      : s.rival.standing >= 2 ? "{rival} cleared out your rooms and let nobody help. They kept the bad coat. It didn't fit them, and they wore it for eleven winters."
      : s.rival.standing <= -2 ? "{rival} asked three different people if it was true. Then they paid for everybody's drinks and went home early. They never said a word against you after that, and they never let anyone else do it either."
      : "{rival} heard about it from a stranger, in a queue. For years afterwards they told people that you had been a step ahead of them, that first winter, at the end. It had been the other way round.",
    s => !s.house ? null
      : s.house.fallen ? "The last person called {house} opened a shop, and did well, and never told the customers that there had been a house."
      : s.house.heir ? "{heir} had the chair at the head of House {house} from then on, and sat beside it for a month, until one of the children asked who it was being kept for."
      : "Nobody had been told who came next in House {house}. They talked about it for two days, with the doors shut, and came out with a cousin nobody had thought of, who turned out to be good at it.",
    s => !s.org ? null
      : s.org.gone ? "Two people who had been in {org} met by accident in a railway station, years later. They both missed their trains."
      : "{second} ran {org} for nine years without moving into your office. In the tenth they needed the room.",
    s => has(s, "ines") ? "Ines Calloway did your accounts, which nobody had asked her to do. It took her a week. She found that you had been overcharged for water since the day you moved in, and she got it all back." : null,
    s => has(s, "answered_for_it") ? "Odile Marsh brought two cups that year, as always. She drank hers. Then she sat for a while, and drank the other one." : null,
    s => has(s, "vance_friend") ? "Teodor Vance laid out the salt and the cups the way you had corrected them, and left them like that until his granddaughter needed the table." : null,
    s => has(s, "beat_thale") ? "Corvin Thale's side went on hurting when it rained. He told his daughter that he missed having somebody to blame for it." : null,
    s => has(s, "umbrella_shop") ? "Father Dunmore crossed your name off the list at the back of the umbrella shop. Then he mended the umbrella you had left there, and put it in the stand by the door, for whoever came in wet." : null,
    s => has(s, "carried_them") ? "A man you once carried out of a building named his daughter after you. She hated it until she was twelve, and somebody told her why." : null,
    s => has(s, "left_them") && s.rank >= 1 ? "One of the people you left behind had lived. She has a garden now. She heard your name on the radio, turned it up, and then turned it off." : null,
    s => s.echoes?.length ? `Nobody saw ${thing(s.echoes[0])} go. There was a mark on the floor where it used to stand, and it never came out, and after a while they put a rug there.` : null,
    s => s.byname && !s.byname.secret ? "There is a game that children play in the yard behind the school. One of them has to be {byname}. They fight about whose turn it is." : null,
    s => (s.stats.renown ?? 0) >= 25 ? "The bakery on your street named a loaf after you. It is the second best one that they do." : null,
  ];

  /* There is one of these in every life. */
  const ANYBODY = [
    "Your neighbour had the key, and went in to see to the windows. There was a list on the table: milk, string, ring them back. She rang the number. Whoever answered talked to her for an hour.",
    "They gave your locker to a boy in his first week. He found half a packet of biscuits in it and was afraid to throw them away, so he shared them out, one each, and nobody said anything until they were gone.",
    "The clerk who had your file wrote the last date in it and tied it up with string. She had been filling it in for as long as she had worked there. She looked for a while at the place on the shelf where it wasn't.",
    "There was a man who had said good morning to you at the same corner every day for years. He never knew your name. He went on looking up at that corner until the spring.",
    "Somebody bought your boots at the market. They were good boots. He walked across half the country in them and never once got lost, and he put it down to the boots.",
  ];

  /* The ones who never got further than the first winter. */
  const YOUNG = {
    outskirts: "The woman downstairs kept your post for a month. There were three letters, all of them about the rent. She paid one, and could not have told you why.",
    evacuee: "Your bed at the hostel had somebody else in it by the weekend. She found a drawing you had done on the wall, of a street that isn't there now. She knew the street. She left it up.",
    citadel: "The school painted your name on the board in the hall. The caretaker did the letters himself. He took more trouble over yours than he was paid to.",
    sworn_house: "The house stopped your wages at the end of the month, and somebody in the kitchen went on laying a place for you until the housekeeper had a word. It was the housekeeper who took it hardest.",
    clan: "Your family had the good photograph framed. They had to ask each other what year it was from.",
  };
  const YOUNG_ANY = [
    "The night nurse had made a bet with herself about you. She does it with all of them. She went out and stood in the yard until somebody called her in.",
    "Somebody had put your boots by the heater, so that they would be warm when you woke up. They stayed there until the spring.",
    "A girl who had been asleep two beds away from you woke up. She asked who had been humming. They told her that nobody had.",
  ];

  function text(s) {
    if (!s.dead) return null;
    if (s.afterwards) return s.afterwards;
    const from = (list, n) => list[(s.eventCount + (s.name ?? "").length + n) % list.length];
    let lines;
    if (s.rank === 0) lines = [YOUNG[s.origin] ?? YOUNG_ANY[2], from(YOUNG_ANY, 0)];
    else {
      const own = [...Hooks.collect("afterwards", s), s.thread?.end].filter(Boolean);
      const met = PEOPLE.map(f => f(s)).filter(Boolean);
      lines = [...new Set([...own, ...met])].slice(0, 3);
      for (let i = 0; lines.length < 2; i++) lines.push(from(ANYBODY, i));
    }
    return s.afterwards = Engine.told([...new Set(lines)].join("\n\n"), s);
  }

  globalThis.Afterwards = { text };
})();
