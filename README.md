# My 2026 in ten knots

The year of a full-stack developer, told on one page: ten knots on a red thread, like the one my grandfather tied in his handkerchief so that he would not forget what mattered.

**[Open the page](https://softandarts.github.io/my-2026/)** and press **As an AI reads it**: labels take the place of the names, and the same name always gets the same label.

![The top of the page: the breast pocket of a dark jacket, with a white handkerchief tied in a knot](images/preview.png)

## How it works

- Plain HTML, CSS and JavaScript: no framework, no build, no request to other sites. Open `index.html` and it runs.
- The names to hide are marked by hand with `data-kind`. `script.js` numbers them and swaps the text.
- The red thread is an SVG path that `script.js` computes from the position of the ten stops, so it always passes through them. The needle follows the reader, and stands still for those who prefer no motion.
- A smaller needle ties a knot in the bar at the top and points at the switch.
- Without JavaScript the whole story is still there: only the switch and the thread are missing.
- The drawings are SVG inside the page, not picture files.

The idea comes from [CryptoChat4AI](https://cryptochat4.ai), where an engine finds the names by itself before a text reaches the AI. Its code is not here.

Told by Luca Formica in Italian, written in English and in code together with Claude. Made for the [DEV New Year Challenge](https://dev.to/challenges/new-year-2026-12-30).
