# Far years

`js/packs/far-years.js`. Scenes for Paragons, Archons and Luminaries, each once
per life. They replace most draws of the general cards (`st_centuries`,
`st_gate`, `sv_millennia`, `sv_gate`, `sc_after`, `sc_gate`), whose weight is
lowered in the pack's patch.

- Paragon: the walker and the greenhouse, Fenwick Lott's last shift, the trial
  of the Marl valley, the bargain at the door, Runa Abiodun, the vote on Low
  Sarn, the ship in the ice.
- Archon: Runa again, Low Sarn again (`fy_sarn_lake` if it was drowned,
  `fy_sarn_tram` if not), the baker, the sea that went out, the letter with
  today's date, Corvin Ashgrove.
- Luminary: Pim and the lampshade, Isaura Quill, the parcel.
- Company: `org_recruit_van`, `org_recruit_mugs`, `org_gate_school` and
  `org_gate_party` were openings of `org_recruit` and `org_gate`. Each now has
  its own choices and its own results, and all six come once.

Most choices ask for a cost, without a roll. Fights use the figures of the
general card of the same rank.
