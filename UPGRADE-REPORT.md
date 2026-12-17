# Dropdown Digital upgrade

The static site now puts project references and three working demos ahead of pricing. Eight service pages and a partnership page lead into the existing inquiry form. No production deployment, external account changes, live submissions or email sends were made.

## Local measurements

Chromium at 1440 × 936 with motion enabled. Offsets are measured from the document top.

| Measurement | Before | After |
| --- | ---: | ---: |
| Homepage height | 12,748 px | 11,909 px |
| First project references | 10,029 px | 527 px |
| Services height | 1,470 px | 1,470 px |
| Launch story height | 4,118 px | 2,434 px |
| Studio study height | 1,437 px | 1,440 px |
| Desktop animated background | 2,639,413 bytes | 122,474 bytes |
| Mobile animated background | 593,340 bytes | 57,382 bytes |

The original GIFs remain available as source material. Pages now request animated WebP, with a still for reduced motion or data saving.

### Lighthouse

| Local run | Performance | Accessibility | Best practices | SEO |
| --- | ---: | ---: | ---: | ---: |
| Original home, mobile | 97 | 97 | 96 | 100 |
| Updated home, mobile | 98 | 100 | 100 | 100 |
| Updated Works, mobile | 98 | 100 | 100 | 100 |
| Updated home, desktop | 100 | 100 | 100 | 100 |
| Updated Works, desktop | 100 | 100 | 100 | 100 |

These are individual local runs. The original homepage logged external network errors. Updated analytics run on the official domains only. Production latency, consent settings, third-party script cost and real-user performance remain unverified.

## Completed

- Preserved the logo, two themes, price list, launch chapters, original studio study and 12 interactive demos. Added selectable Build, Grow and Automate stages, early project references, Selected Work, studio background, tools and direct partnership links. Distinguish the internal menswear project from the 11 studio concepts.
- Generated /services/web-development, /services/shopify-development, /services/ecommerce-development, /services/performance-marketing, /services/branding, /services/business-software, /services/ai-automation, /services/ai-product-photography and /agency-partnership. Each has a project reference, interactive process illustration, scope, FAQs and contextual inquiry. Photography and agency work use custom quotes.
- Added canonicals, social metadata, JSON-LD, robots.txt and an 11-URL XML sitemap. Shared demo URLs retain the Works canonical. They update the document title on open. The 404 page returns an error status in the local server.
- Replaced a CommonJS analytics package imported as a browser ES module with Vercel’s static analytics script. Preserved Meta Pixel and optional server conversion reporting. Removed contact hashes and business names from server conversion payloads. Verified page and lead event queues with intercepted requests.
- Changed public contact links to hello@dropdowndigital.com and contextual WhatsApp. Business name is optional. The existing Google Sheet stores source, project and campaign context alongside the goal. The backend checks existing submission IDs and shares concurrent requests in one function instance.
- Verified the 11 canonical routes in light and dark mode at 320, 375, 390, 430, 768, 1024, 1280, 1440, 1920 and 2560 px. Checked direct loads, refresh, horizontal overflow, theme persistence, inquiry preselection, all 12 demo mappings, service and gallery filters, keyboard controls, 57 demo modes, history, preview playback and reduced motion. Tested a 740 × 360 landscape touch journey. Reviewed representative screenshots and validated local link, anchor and media targets.
- Addressed contrast in hero notes, launch controls, project previews and workspace labels. Sample axe scans of the homepage, partnership, Works, Orbit and Tablehouse reported no violations in the tested WCAG A/AA rule sets in either theme.

## Partially completed

- Chromium device emulation and automated scans cannot establish full WCAG compliance, performance on physical devices or compatibility with every browser. No live analytics dashboard was checked.
- Project highlights use supplied material. The website has no independent case-study route or verified paid-client gallery category. No invented outcomes or empty case studies were added.
- Simultaneous retries on separate server instances could still race because Sheets lacks atomic unique inserts.

## Blocked by external dependency

- The network proxy denied the live domain, sitemap, robots, Wear Mono, Diffo, Nogor Essentials, Sunlight Dyeing, Facebook and Instagram. The supplied links were preserved. The Nogor naming discrepancy and reported Sunlight HTTP 445 remain unresolved. No verified LinkedIn URL was available.
- No authorized outgoing mail transport was available. The private HTML and text notification template was tested with a mock transport only. Success still means a confirmed Google Sheets save. Live saving requires valid Google credentials and sheet access. No provider, DNS or mailbox settings were changed.

## Not applicable

This project has no production bundle, configured lint task or TypeScript build. The static generator, JavaScript syntax checks, browser and API tests, link checks and repeat-generation checks cover the available workflow.

## Files and preview

- Shared content and rendering live in scripts/offerings.mjs, diagrams.mjs, seo.mjs and render-site.mjs alongside the updated client, service, Works and offline renderers.
- public/ contains the generated HTML, sitemap, robots file, animated assets, editorial.css, events.js and updates to hero, navigation, gallery, overlays, form and background code.
- api/inquiry.js, lib/inquiry-notification.cjs, vercel.json and scripts/dev-server.cjs cover submissions and routing. Test changes include scripts/test-journey.cjs and regression checks for current hero, background and anchor behaviour.
- Run `node scripts/render-site.mjs` to regenerate pages. Run `node scripts/dev-server.cjs` and open http://127.0.0.1:8090/. See README.md for Playwright environment variables and maintenance instructions.
