# ProbenFolge

In which order should tonight's scenes or pieces be rehearsed, so that people do not sit around? You enter who is needed in what. ProbenFolge finds the order in which everybody together waits least, and prints who has to come when.

![Result for the built-in example](docs/screenshot.png)

German and English.

## Try it

Download `release/ProbenFolge.html`, open it in a browser and choose "Load an example". It is one file. It makes no network requests; a content security policy blocks them.

## What goes in, what comes out

- In: one line per piece (title; minutes; names). "all" means everyone, "Strings x12" is a group of twelve. Optional: a break, which piece comes first or last, who can only be there part of the time.
- Out: the running order with times, and for each person when to come, when to leave and how long they wait in between.
- You can move pieces with arrows. The waiting is calculated again, and the page says when an order breaks one of your entries.

Waiting means the minutes between a person's first and last own piece in which they are not needed. Breaks do not count.

## Is it worth it?

We compared it with three simple rules on 240 invented rehearsals (theatre and orchestra, 5 to 10 pieces): the order as typed, big scenes first, and always taking the next piece that shares most people. In the middle case the best of the three still caused 2 to 3 times as much waiting as the best order. A person who thinks about it may do better than these rules. We have no figures from real rehearsals.

## Tests

| Command | What it does |
| --- | --- |
| `npm test` | 500 small random rehearsals against trying every order, some with limited times and some that cannot work |
| `npm run test:browser` | Built file in Microsoft Edge, desktop and phone size. Needs `playwright-core` |

## Limits

- Not tried at a real rehearsal yet.
- It does not know whether an order makes artistic sense.
- One rehearsal, at most 18 pieces. No set changes, delays or travel, and no planning across several days.
- Everybody's minute counts the same. One person can end up waiting long if that saves more for the others.
- Browser tests ran in Microsoft Edge only.

## Made with AI assistance

Code, tests and texts were written with AI assistants.

## License

No license has been chosen yet, so the usual copyright applies.
