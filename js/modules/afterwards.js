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
      : !s.rival.alive ? (has(s, "killed_rival") ? "{rival}'s family heard that you were dead. They sent one line: \"Now we're even.\"" : null)
      : s.rival.standing >= 2 ? "{rival} cleared out your rooms and wouldn't let anybody help. They kept your worst coat. It didn't fit them, and they wore it for eleven winters."
      : s.rival.standing <= -2 ? "{rival} asked three different people if it was true. Then they bought everybody a drink and went home early. They never said a bad word about you again."
      : "{rival} heard about it from a stranger, in a queue. For years afterwards they told people that you had always been a step ahead of them.",
    s => !s.house ? null
      : s.house.fallen ? "The last person called {house} opened a shop, and did well. They never told the customers that there used to be a house."
      : s.house.heir ? "House {house} went to {heir}, who left your chair empty for a month and sat next to it. Then one of the children asked who it was for."
      : "You never said who should take over House {house}. The family argued about it for two days, and chose a cousin nobody had thought of. She turned out to be good at it.",
    s => !s.org ? null
      : s.org.gone ? "Two people who used to work for {org} met by accident in a railway station, years later. They talked for so long that they both missed their trains."
      : "{second} ran {org} for nine years before moving into your office. Your mug is still on the desk.",
    s => has(s, "ines") ? "Ines Calloway sorted out your accounts, though nobody had asked her to. You'd been paying too much for water since the day you moved in. She got it all back, and gave it to the school." : null,
    s => has(s, "answered_for_it") ? "Odile Marsh came to your door with two cups of tea. She hadn't heard. A neighbour told her, and she sat down on your step and drank hers, and left yours there." : null,
    s => has(s, "vance_friend") ? "Teodor Vance's granddaughter still uses the plan you worked out with the salt and the cups. It has got nineteen people home so far." : null,
    s => has(s, "beat_thale") ? "Corvin Thale's side still hurt whenever it rained. He told his daughter that he missed having somebody to blame for it." : null,
    s => has(s, "umbrella_shop") ? "Father Dunmore crossed your name off the list at the back of the umbrella shop. He put your umbrella by the door, for anybody who came in wet." : null,
    s => has(s, "carried_them") ? "One of the people you carried out named his daughter after you. She hated the name until she was twelve, when somebody told her why she had it." : null,
    s => has(s, "left_them") && s.rank >= 1 ? "One of the people you left behind had survived. She has a garden now. When she heard your name on the radio, she turned it off." : null,
    s => s.echoes?.length ? `Nobody saw ${thing(s.echoes[0])} go. There was a mark on the floor where it used to stand. It never came out, so they put a rug there.` : null,
    s => s.byname && !s.byname.secret ? "The children at the school down the road have a game where one of them has to be {byname}. They fight about whose turn it is." : null,
    s => (s.stats.renown ?? 0) >= 25 ? "The bakery on your street named a loaf after you. It's their second best." : null,
  ];

  /* There is one of these in every life. */
  const ANYBODY = [
    "Your neighbour had a key, and she went in to close the windows. There was a list on the table: milk, string, ring them back. She rang the number for you, and she and your friend talked for an hour.",
    "They gave your locker to a boy in his first week. He found half a packet of biscuits in it. He didn't dare to throw them away, so he shared them out, one each.",
    "The clerk who kept your file wrote the last date in it and tied it up with string. She'd never met you. She took the rest of the afternoon off.",
    "A man used to say good morning to you at the same corner every day. He never knew your name. He went on looking for you there until the spring.",
    "Somebody bought your boots at the market. They were good boots, and he walked across half the country in them.",
  ];

  /* The ones who never got further than the first winter. */
  const YOUNG = {
    outskirts: "The woman downstairs kept your post for a month. There were three letters, all about the rent. She paid one of them.",
    evacuee: "Somebody else had your bed at the hostel by the weekend. She found a drawing you'd done on the wall, of a street that isn't there any more. She used to live on it. She left the drawing up.",
    citadel: "The school painted your name on the board in the hall. The caretaker did the letters himself, and it took him all evening.",
    sworn_house: "The house stopped your wages at the end of the month. Somebody in the kitchen went on laying a place for you, until the housekeeper asked them to stop.",
    clan: "Your family had a photograph of you framed. It was the only one they could find where you were smiling.",
  };
  const YOUNG_ANY = [
    "The night nurse had bet herself that you'd wake up. She went out and stood in the yard until somebody called her in.",
    "Somebody had put your boots by the heater, so that they'd be warm when you woke up. They stayed there until the spring.",
    "A girl who had been asleep two beds away from you did wake up. She asked who you were, and she came to the funeral.",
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
