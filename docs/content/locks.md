# Locked choices

`js/modules/locks.js`. A greyed-out choice says what would have opened it. The
sentence is found, not written: the module looks for the choice that leaves the
missing flag and quotes it, so new packs get it for free. If several choices leave it, one that
simply sets it is quoted before a success, and a success before a failure.

A locked choice is shown only if its key was on offer in this life: when none of
the scenes that leave the flag came up, the choice is hidden instead of greyed.
