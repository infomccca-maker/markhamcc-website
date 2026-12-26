# MCC website

Source for https://markhamcc.ca, which is live. Static HTML, shared CSS and minimal JavaScript. Repository: infomccca-maker/markhamcc-website. The production branch is `main`; make changes on a separate branch.

## Preview

Use Node.js (already available in this workspace):

```text
node scripts/build.mjs
node scripts/check.mjs
node scripts/preview.mjs
```

Open http://127.0.0.1:4173. Stop the server with Ctrl+C. No npm installation is required. The preview server listens on your computer only.

## Layout

- scripts/build.mjs: editable page content and reusable page/section helpers.
- data/programs.json: central program/event names, descriptions, statuses, verified session facts, registration providers/URLs and optional approved photographs.
- scripts/program-details.mjs: content of the smaller program pages (camps, volleyball, badminton, Pakora Parties, STEM, Kids Entrepreneur Expo, Seniors in Bloom).
- scripts/page-metadata.mjs: the title, description and share image of every page. The build stops if a page has none.
- scripts/legal-identity.mjs: the single source of the operating name and the no-tax-receipt wording.
- scripts/structured-data.mjs and scripts/public-links.mjs: search data, breadcrumbs and clean link addresses.
- scripts/program-management.mjs: shared validation and registration display rules. Run node scripts/test-program-management.mjs for the local status demonstration.
- src/site.css and src/site.js: shared design and mobile navigation.
- scripts/scouts-page.mjs: 1st ISM Scouts, a program run by ISM.
- scripts/page-parts.mjs: shared steps, questions and the community idea section.
- dist/: 30 generated HTML pages plus shared assets, 404 page and preview/public robots rules.
- archive/original/: preserved original website, README and logo; excluded from deployment output.
- Root legacy HTML files remain as received; review the new site through dist or the local preview.
- WEBSITE_REVIEW_CHECKLIST.md: numbered section review, regenerated with the site.
- MAINTENANCE.md: administrator update workflow.

Home and About preserve the supplied approved substance. The three policies use MCC-approved October 12, 2026 content; unconfirmed program facts are left out of the public pages. Supplied real photographs follow approved-assets/ASSET_PLACEMENT_GUIDE.md; unmapped missing photos use clean text-only layouts. The header and footer use the official MCC SVG logos. Original TIFF and photo files remain unchanged.

Photo mapping is maintained in scripts/photo-map.mjs. Prepared responsive images are in src/images/, copied into dist/assets/images/ on build. Normal builds require only Node.js. Preparing new responsive image variants with scripts/prepare-images.cjs requires the sharp package; do this with technical assistance. Browser QA screenshots are in review/ and are not part of the deployment output.

## Review before publication

Review all section IDs, layouts and drafted wording. Provide approved assets and exact Forms/Zeffy/social URLs. MCC has approved the selected photo permissions and published Soccer/NextGen/Aaniin schedules; confirm new or changed facts before future updates. Test phone layouts and keyboard use. Canonical/share URLs and sitemap use Pages extensionless URLs. Only the production build should allow indexing (SITE_MODE=public).

Cloudflare Pages builds with `node scripts/build.mjs` and serves `dist`. Do not use the repository root as the deployment directory because it contains source and preserved originals.

**A push can deploy.** Cloudflare builds every non-production branch that is pushed, and `main` is the production branch. Check in Cloudflare Pages whether automatic production deployments are on before merging. Publishing, deployment, DNS and Microsoft 365 changes each need MCC's approval.

## Tests

```text
node scripts/build.mjs
node scripts/check.mjs
node scripts/test-program-management.mjs
node scripts/test-rc2027.mjs
node scripts/test-launch-files.mjs
node scripts/test-contact-service.mjs
node scripts/test-final-launch.mjs
node scripts/test-status-builds.mjs
```

`test-status-builds.mjs` builds the whole site in temporary folders with Ramadan Connect 2027 set to each status, to prove no page contradicts another. With the preview server running, `node scripts/check-site.cjs` opens every page at four widths in Edge; it needs playwright and axe-core. The older `scripts/check-*.cjs` browser scripts describe the October preview and are kept for history. Automated accessibility rules do not certify WCAG compliance.

## Website contact form

The Contact page uses Cloudflare Pages Functions, Turnstile and Resend, and is enabled on the live site. HTTP 202 confirms that Resend accepted the message, not that it was delivered; confirm delivery in Resend and the mailbox. Local preview never sends mail. "Ask about availability" and "Ask about future sessions" links carry only a public program ID and prefill an editable enquiry. See CONTACT_FORM_SETUP.md. The static build needs no package install; Pages must compile the root functions/ directory.

## Repository contents

Prepared web assets in src/images/ are versioned. Original photo masters, generated dist/, screenshots and local editorial reports remain on the administrator’s computer and are ignored by Git. The homepage regression fixture is versioned in scripts/fixtures/. Run the build before tests to create the ignored review output directory. Optional image preparation requires the original local asset pack and sharp; a normal build needs neither.

The Contact Function entry is functions/api/contact.js, importing lib/contact-service.mjs and its catalogue adapter for data/programs.json. The Pages build root is the repository root; static output is dist. Preview uses SITE_MODE=preview and production uses SITE_MODE=public. Never copy settings between environments implicitly.

## Release and rollback

Before a release, record the commit that is live. To roll back, redeploy that commit's deployment in Cloudflare Pages, or revert the merge on `main`. PRODUCTION_LAUNCH_PLAN.md and LAUNCH_READINESS_AUDIT_2026-10-17.md are dated October 2026 records, not the current state.
