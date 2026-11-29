# Demos

Animated product demos (demo-01 … demo-07), each a Stageshow stage drawn from the app's own tokens, icons and the seeded storefront story's strings (claims.md traces each one).

`kit/` is Benji Taylor's Stageshow kit (MIT, see kit/LICENSE), copied from github.com/benjitaylor/skills (stageshow, commit 299140f) without its brand art and app icons. Import parts by file, not from `kit/index.ts`, so only the CSS in use ships.

`kit/parts/Icon.tsx` (and the parts built on it, Field and Chip, and both barrels) import lucide-react, which this site doesn't install: don't import them.

Local changes to the kit: `motion/Camera.tsx` takes `view` (the share of the stage, from its top, a push fits and centres in, for a stage whose foot is below the fold), and a push that cannot zoom past 1x does not move or feather.
