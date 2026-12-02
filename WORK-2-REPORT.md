# Work 2.0 implementation report

Implemented locally on 2 December 2026. No GitHub push or production deployment was performed for this update.

## Root cause and resulting behavior

The original gallery rendered static cover compositions. Its limited movement was hover-triggered; it had neither preview recordings nor a visibility-aware playback controller. The updated gallery combines six actual-interface recordings with six lightweight live interface simulations. All visible cards can animate simultaneously without hover. Filters, two/four-column layouts, all twelve projects, the homepage, navigation, footer and contact integration remain intact.

Five website experiences now extend into editorial image/text sections, approach details, calls to action and a footer, in addition to their existing primary sections. Aether pairs campaign photography with interactive packaging. Existing project operations remain available through compact interactive-view controls.

## Project motion strategies

| Project | Strategy and demonstrated sequence |
| --- | --- |
| MONO | Recorded storefront → editorial scrolling → size selection → cart → storefront |
| Forma | Recorded architecture website → selected projects → services → opening |
| Habitat | Recorded property discovery → editorial sections → property detail → viewing interface |
| Solace | Recorded wellness website → services → calendar and time selection |
| Aether | Recorded packaging → edition changes → campaign → digital application |
| Meridian | Recorded advisory website → services → inquiry |
| Orbit | Live reporting-period changes, interpolated values and synchronized bars/order rows |
| Relay | Live sequential workflow nodes, inventory update, invoice and completion log |
| Ledger | Live financial periods, consistent income/expense/net values and chart transitions |
| Tablehouse | Live table, kitchen-ticket, preparation, payment and sales states |
| Dispatch | Live SVG route marker and coordinated shipment progress/status |
| Sync | Live lead movement, pipeline counters and simulated follow-up feedback |

The gallery simulations use deterministic demonstration data, not external transactions. They do not mount the twelve full demos or use twelve iframes.

## Media inventory

All six recordings: 1440 × 900 browser capture, 960 × 600 output, 30 fps, silent VP9 WebM plus H.264/yuv420p fast-start MP4 and WebP poster. File sizes below are bytes.

| Project | Duration | WebM | MP4 | Poster |
| --- | --- | ---: | ---: | ---: |
| Mono | 14 s | 305,458 | 430,174 | 17,238 |
| Forma | 15 s | 404,655 | 657,979 | 22,584 |
| Habitat | 14 s | 605,990 | 769,900 | 36,472 |
| Solace | 12 s | 329,642 | 385,751 | 23,972 |
| Aether | 12 s | 156,456 | 191,565 | 11,984 |
| Meridian | 14 s | 390,864 | 345,049 | 30,048 |

Assets and source fingerprints are in `public/work/previews/manifest.json`. Temporary JPEG frame sequences are kept outside the repository and removed after encoding. Every encoded video was checked with ffprobe for dimensions, duration, video codec and absence of audio.

## Viewer and lifecycle

The right panel has two-column icon tiles on desktop and three columns on small screens, with original functionality in a secondary chip group. Preview runs the project timeline; Laptop scrolls actual content inside a CSS device frame on a 16-second loop; Mobile uses responsive content at a phone-width frame on a 15-second loop. Explore retains manual control. Original business views remain interactive rather than being replaced with recordings.

Pause/replay controls are available for automatic presentations. Trusted manual input pauses the tour, restarts the seven-second idle window, and waits while form fields are focused. Explicit pause overrides idle resume. Mode changes, project changes, dialog close and hidden-document events stop the relevant playback work. Late module loads cannot replace a newer project selection.

Gallery playback uses IntersectionObserver and a shared animation clock. Offscreen, filtered-out and background-tab cards pause, as do cards behind the explorer. Reduced-motion and data-saver preferences suppress playback. Autoplay rejection retains the poster and retries on a subsequent pointer gesture. The global pause choice persists for the browser session.

Performance/SEO presentations animate verified implementation facts. They contain no fabricated Lighthouse scores, traffic, rankings or testimonials. Real Work-page title, description, canonical and Open Graph metadata remain present.

## Source files

- `public/work/experience.js`, `experience.css`: extended website content and visual treatments.
- `public/work/motion-config.js`, `choreography.js`: shared project timelines and presentation lifecycle.
- `public/work/live-previews.js`, `playback.js`, `previews.css`: live miniatures, video loading and gallery playback.
- `public/work/fact-presentation.js`: factual Performance/SEO walkthroughs.
- `public/work/overlay.js`, `overlay.css`: presentation tiles, device frames, controls and lifecycle integration.
- `public/work/demos/aether.css`: packaging/campaign composition refinement.
- `public/work/gallery.js`, `index.html`, `scripts/render-work.mjs`: gallery integration and generated indexable markup.
- `scripts/record-work-previews.mjs`: executed reusable recording/encoding/validation pipeline.
- `scripts/dev-server.cjs`: video MIME types and byte-range responses.
- `scripts/test-work-motion.cjs`, `scripts/test-work-lifecycle.cjs`: added motion and lifecycle checks.
- `README.md`, this report, and the generated media directory: maintenance instructions and deliverables.

## Tools and commands

Used the existing Node 24.22.3, Playwright 1.57.0, Chromium 156, FFmpeg/ffprobe 7.1.5. No new runtime library, package installation, paid service or backend was introduced.

Commands executed (browser commands use `PLAYWRIGHT_MODULE=/opt/codex/cua_node/lib/node_modules/playwright` and `CHROMIUM_PATH=/usr/bin/chromium`):

```sh
node scripts/dev-server.cjs
node scripts/record-work-previews.mjs
node scripts/record-work-previews.mjs --project=forma --force
node scripts/render-work.mjs
node scripts/test-work.cjs
node scripts/test-work-motion.cjs
node scripts/test-work-lifecycle.cjs
node --test scripts/test-inquiry-api.cjs
git diff --check
```

The full generation pipeline and a forced single-project regeneration were actually run. A subsequent unchanged-input generation run skipped all six projects. `TEST_URL` supports a different local server; final video-server checks also used port 8091.

## Validation

- `test-work.cjs`: PASS — all 12 projects, all 57 original views, seven viewport widths (320–1920px), filters, layout persistence, cart/admin calculations, workflow acceptance/rejection, bookings, Back/Forward and focus restoration.
- `test-work-motion.cjs`: PASS — all 12 previews advance, multiple cards advance simultaneously, offscreen/global/overlay pause and resume, actual laptop scrolling, responsive phone frame, commerce interaction, reduced motion and data saver. Final run used the updated video server on port 8091.
- `test-work-lifecycle.cjs`: PASS — simulated autoplay rejection and gesture retry, hidden-document pause/resume, form editing protection, seven-second idle resume, explicit-pause precedence, factual SEO controls, cleanup and rapid navigation with an intentionally delayed module response.
- `node --test scripts/test-inquiry-api.cjs`: PASS — 5 API tests. Expected simulated failure logs are part of the tests; no real inquiry was sent.
- Static-output check: PASS — all local HTML media/style/script/link references resolve, and all six manifest entries have generated assets.
- Video delivery: PASS — MP4 range request returned HTTP 206, `video/mp4`, a correct Content-Range and the requested 100-byte content length.
- Source checks: JavaScript syntax and `git diff --check` passed. Static index regeneration ran successfully. Existing Vercel static output remains deployable without a bundler.
- Media tooling: full generation, forced Forma-only regeneration, ffprobe validation and unchanged-input skipping all executed successfully.
- Visual inspection: desktop gallery, compact gallery, laptop presentation, phone-width content, SEO panel and narrow-screen overlay screenshots were inspected. Test screenshots are in `/tmp/work-*.png` and `/tmp/work2-*.png`.

A timing assertion was changed to wait for observed scrolling (up to ten seconds) instead of assuming a fixed 3.2-second wall-clock delay while video encoding competed for CPU. A case-sensitive assertion was corrected to match Orbit’s lowercase product wordmark. The final runs above passed. No production speed score is claimed.

## Limits

The site remains a static `public` deployment with a separate existing inquiry handler. There is no package manifest, bundler or `npm run build`; the generated static output and referenced assets are the deployable artifact. Vercel configuration was preserved.

No production performance audit or real-device Safari test was run. Browser verification uses headless Chromium. No separate 640px video variant was necessary; the same optimized 960px asset is used on mobile, with posters under reduced motion or data saving. The optional related-project strip was omitted to preserve canvas space; previous/next project navigation remains available. Original interactive business views are manually controlled; automatic tours are offered through presentation modes. Nothing in this report claims a production deployment.
