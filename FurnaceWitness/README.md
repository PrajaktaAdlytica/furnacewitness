# FurnaceWitness local review build

Open **Open FurnaceWitness.command** on macOS to start the site in your browser. The launcher uses Python 3 and an available loopback port. Closing its terminal stops that copy of the preview.

To launch from a terminal, run this command from the project folder.

```sh
python3 source/preview.py --open
```

## Review the experience

The homepage follows the approved **After the Run** direction. The opening film animates the approved furnace artwork with a moving viewpoint, localized heat shimmer and reflected light. A synchronized overlay draws the two bays and identifies the hold. Pause it with the control above the miniature trace. Scroll into Follow the evidence to move through the tag, placement record, trace and reviewer disposition. The chart plays through the simulated interval and supports keyboard scrubbing. The product gallery uses native horizontal scrolling and previous/next controls. Reduced-motion mode starts with the poster and allows manual source selection.

Open **Explore the demo** to inspect FW-024. Read TAG-024 and PL-024, confirm witness 618, inspect CH-02, then hold Bay B and mark the finding reviewed. The downloadable JSON preserves the simulated-data label, source revisions, reviewer history and per-bay disposition. FW-025 remains unresolved until its missing placement record and clock offset become available. Both cases reset from the workbench.

Pilot, contact and guided-demo forms validate the fields and generate downloadable local drafts. The concept sign-in opens the sample reviewer account without collecting credentials. Demo state and event-name counters use tab-scoped session storage. Form text is held in memory until the page is closed or navigated away.

## Project structure

- The route directories contain pre-rendered HTML. The preview has 26 pages and a custom 404.
- The Python templates in `source/` generate those pages. Run `python3 source/build.py` after changing the templates.
- `assets/site.css` and `assets/site.js` control responsive styling, navigation, motion, forms and local event counters. `assets/demo.js` owns the simulated review workflow.
- `assets/products/` contains original SVG case illustrations. The furnace hall is AI-generated project artwork from the selected direction. MP4 and WebM renditions of the animated still are served locally; the source review and scope animation live in assets/motion.js and assets/motion.css. Local font licenses are in `assets/fonts/`.

## Scope for review

The public-copy pricing hypothesis is US$60,000 per year. Internally, 17 equivalent customers at that price imply US$1.02M ARR. Both buyer count and pricing need validation. The proposed domain is furnacewitness.com. The supplied brief records a US$11.90 first-year Vercel lookup on 9 December 2026. Current availability and brand clearance remain unverified.

Consultants and furnace-system integrators are the intended referral channels. Evaluate the problem-led message and annotated-case message against qualified conversations, authorized sample access and funded evaluations. Start with one furnace family before testing a processor handoff.
