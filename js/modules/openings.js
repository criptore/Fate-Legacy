/* =============================================================
   MODULE — OPENINGS
   The first page of a life depends on where you were born, and gets
   shorter once you have been here before: the paragraph that explains
   the mark is only shown until a first life has ended on this device
   (js/modules/legacy.js keeps that list).

   Placeholders, used by the event `as_opening` in js/data.js:
     {opening}  how the mark arrives, by origin
     {explain}  what the mark means, for new players
     {goodbye}  who you say goodbye to, by origin
   An origin added by a pack can bring its own `opening` and `goodbye`.
   ============================================================= */
(() => {
  const BY_ORIGIN = {
    outskirts: {
      opening: "There's a mark on your wrist this morning. It looks like a fingerprint, but it's bigger than any finger, and it isn't yours. You scrub it with dish soap until your skin is red. It stays where it is.\n\nYou live on the ninth floor, and the lift has been broken since before you were born. On the stairs your neighbour Dov sees your wrist. He breaks his bread in two and gives you the bigger half.",
      goodbye: "There's nobody at home, so you do the stairs. Nine floors, all the doors. Dov's little sister gives you her good scarf and tells you that she wants it back.",
    },
    citadel: {
      opening: "The school nurse finds it, at the weekly wrist check. She stops at your left hand and holds it a bit longer than she has to. There's a fingerprint on your skin, bigger than any finger, and it isn't yours.\n\nBy lunch there's a form to fill in. Your best friend Pia sits next to you the whole time and reads the questions out in a silly voice. She only stops once.",
      goodbye: "It takes a whole evening. Your mother packs you a bag, even though you both know that you can't take it with you. Pia comes by late and stays until your father turns off the lights.",
    },
    clan: {
      opening: "You asked for this. Last week you knelt in the great hall in front of forty relatives and held out your wrist until something pressed down on it. Now there's a fingerprint there, bigger than any finger.\n\n\"Good,\" your great-aunt Octavia said. It's the nicest thing she has ever said to you. Your cousin asked for his last year. His portrait is in the hall now, with a black ribbon on it.",
      goodbye: "There's a dinner. There are speeches. Afterwards you find your little brother on the back stairs, and the two of you eat stolen cake without talking.",
    },
    sworn_house: {
      opening: "It happens in the middle of sword practice. Your wrist burns, you drop the sword, and there's a fingerprint on your skin, bigger than any finger.\n\nYour father looks at it. Then he looks at the oath that's hanging over the fireplace, with your great-grandfather's name at the bottom. \"I was seventeen, too,\" he says, and he picks up your sword and hands it back to you.",
      goodbye: "Your father shakes your hand, which he has never done before. Your grandmother slaps his arm, and hugs you until your ribs hurt.",
    },
    evacuee: {
      opening: "It comes during the night, in a tent with eleven other people in it. By morning there's a fingerprint on your wrist, bigger than any finger, and it isn't yours.\n\nOld Samir in the next bed has seen a lot of them. \"Which hand?\" he asks. You say the left. He nods, as if that was good news, and goes to put the kettle on.",
      goodbye: "Word gets around. By evening the whole row is standing outside your tent with their own chairs and their own spoons, and somebody has found real sugar.",
    },
  };
  const DEFAULT = {
    opening: "You woke up with a mark on your wrist. It looks like a fingerprint, but it's bigger than any finger, and it isn't yours.",
    goodbye: "It takes a whole evening. Nobody says the word. Everybody finds a reason to come back for one more hug.",
  };
  const EXPLAIN = "Everyone knows what that is. The {{caller}} has {{chosen}} you. One of these days you'll fall asleep and wake up somewhere else, alone, in your First {{trial}}. If you survive it, you come home changed. If you don't, you don't come home.\n\n";

  const words = (s, key) => {
    const o = ORIGINS.find(x => x.id === s.origin);
    return Lexicon.text(o?.[key] ?? BY_ORIGIN[s.origin]?.[key] ?? DEFAULT[key]);
  };
  const beenHere = () => (globalThis.LegacyHall?.read() ?? []).length > 0;

  Hooks.on("text", (str, s) => !str || !s || !str.includes("{") ? str : str
    .replace("{opening}", () => words(s, "opening"))
    .replace("{goodbye}", () => words(s, "goodbye"))
    .replace("{explain}", () => beenHere() ? "" : Lexicon.text(EXPLAIN)));
})();
