# Afterwards

`js/modules/afterwards.js`. Between the death and the end card there is one more
page: two or three of the people who were in this life, and what became of them.
Every line is there because of something in the state (`PEOPLE`, most important
first), and people who are in every life fill the rest (`ANYBODY`). Someone who
died in the first winter gets a line by origin instead.

A pack adds its own people with `Hooks.on("afterwards", s => "a line" or null)`.
They go before the others. `s.thread.end`, the last sentence of a long story, is
used the same way.

The page is made once and kept in `s.afterwards`.
