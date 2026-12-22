# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.20.0] - 2026-12-22

### Added

- The Druxt 0.26.0 post at
  `/writing/druxt-0260-multilingual-drupal-sites-without-en-prefix-or-patch-20261222`,
  on multilingual Drupal sites rendering at the URL prefix Drupal gives each
  language, without the Decoupled Router patch, with field labels in the
  language of the page, and what to check before upgrading
- The StackBlitz paragraph shows a poster image behind its placeholder until a
  reader runs the embed

### Fixed

- The story sync role can read path aliases, so a post's related picks resolve
  when it is synced from Drupal

## [1.19.0] - 2026-12-18

### Added

- The Heartbeat groups GitHub activity into one row per PR or issue, at the
  time of its latest event: "opened and merged PR" instead of two rows.
  Reviews and comments after the last state change collapse to "reviewed" or
  "commented on", so replying to a review bot's threads no longer fills the
  feed, and an issue closed by a merged PR that names it in its title is left
  to the PR's row
- Visiting with `?internal=1` marks that browser's visits as internal traffic
  in GA4, by setting `traffic_type`, until `?internal=0` clears it
- The StackBlitz paragraph sends `stackblitz_run` when a reader runs the embed
  and `stackblitz_open` when they open the project, with which link they used

### Changed

- The GitHub stats, contributions and repositories routes are cached at
  Netlify's edge, like the Heartbeat routes, so most visits no longer call
  GitHub's API
- The Lighthouse audit installs Noto Sans, so text before the web font loads
  is drawn in a font the fallback is sized for, as on readers' devices

### Fixed

- The DrupalCon cards on `/community` lay out as a grid again, instead of one
  card per row
- giscus loads the site's light and dark comment themes, which it fetches
  cross-origin
- Text no longer reflows when Archivo loads. The size-adjusted Noto Sans
  fallback now matches the installed font by its full name, and semibold and
  bold text get Noto Sans Bold, so posts stop shifting by a line per paragraph
  on Linux and in the Lighthouse audit

## [1.18.0] - 2026-12-15

### Added

- The Decoupled Router 2.1.0 post at
  `/writing/decoupled-router-210-multilingual-paths-fully-decoupled-drupal-20261215`,
  on 2.1.0 reading the language from the path it resolves, so prefixed aliases,
  front pages and redirects return the right translation, and what to check
  before updating
- A Multilingual topic

## [1.17.1] - 2026-12-10

### Changed

- Production is built and deployed by a GitHub Actions workflow with the
  Netlify CLI, on every push to `main`, in place of Netlify's own Git build.
  The workflow sets the production context, uploads the server function that
  backs `/api/*` and `/q/*`, and fails if the live site does not serve the new
  build or `/q/` does not redirect. Netlify's Git build is switched off

### Fixed

- The Eddy post's install commands are joined with `&&`, so the installer runs
  only after it has downloaded and passed `gh attestation verify`, and the
  setup section lists the GitHub CLI among its prerequisites

## [1.17.0] - 2026-12-10

### Added

- The Eddy post at `/writing/why-my-drupal-modules-are-moving-eddy-20261210`, on why every
  Drupal module I maintain is moving to Eddy for its tests and gates, locally
  and on GitHub, before Drupal.org

### Fixed

- `nuxt generate` on Node 22 no longer exits 0 partway through prerendering
  and leaves the build without its `_nuxt` assets. A GitHub activity request
  whose body stalled was cancelled after five seconds, but Node 22 never
  settled the cancelled body read, so nothing kept the process alive. Body
  reads in the GitHub and devnull activity endpoints now give up at the
  timeout whether or not the read settles
- Visual snapshots of the home page mask the newest post's reading time and
  topics, not its excerpt, so a new post no longer changes the baseline

## [1.16.0] - 2026-12-01

### Added

- The Vale (for Drupal) 1.1.0 post at
  `/writing/vale-110-drupal-prose-checks-while-you-type-20261201`, on style
  guide findings in CKEditor while editors write, each translation checked in
  its own language, and Drupal Canvas pages checked on publish
- Four StuartVoice rules for article prose: too little first person, a short
  average sentence, too many sentences closing on "too", and things given a
  person's verb

### Changed

- Article prose is linted with ai-tells v1.37.0, up from v1.31.0. Posts
  published before this keep the rule set they were published under, and new
  posts get the full set
- Post topics use sentence case, such as "Editing" and "Decoupled config",
  with names like JSON:API and CORS kept as they are. A `/writing?topic=` link
  still works whatever its case

## [1.15.1] - 2026-11-24

### Fixed

- The StackBlitz demo in the Druxt 0.25.2 post runs in the page. StackBlitz
  showed "Unable to run Embedded Project", because WebContainers need a cross-origin
  isolated page. Articles that embed StackBlitz are now served with
  `Cross-Origin-Opener-Policy: same-origin` and
  `Cross-Origin-Embedder-Policy: credentialless`, and the embed asks for
  isolation too. Other pages are unchanged

## [1.15.0] - 2026-11-24

### Added

- The Druxt 0.25.2 post at
  `/writing/druxt-0252-drupal-canvas-sites-no-drupal-required-20261124`, on
  Drupal Canvas sites building and rendering in Nuxt, with a demo of Drupal
  CMS's Dashi site that runs in the reader's browser, and the release's cache,
  `v-model` and resource error fixes
- A `stackblitz` paragraph type that embeds a StackBlitz project. Nothing from
  StackBlitz loads until the reader presses Run, and an "Open on StackBlitz"
  link works without JavaScript and stays beside the running frame

### Fixed

- Long inline code in post text wraps instead of running past the edge of the
  column on phones

## [1.14.0] - 2026-11-12

### Added

- The Consumer Node Preview 1.0.0-rc1 post at
  `/writing/consumer-node-preview-100-rc1-preview-fully-decoupled-drupal-sites-20261112`,
  on preview for Fully Decoupled Drupal sites: unsaved edits rendered by the
  frontend readers see, the editor's session or a short-lived token to read
  them with, and Druxt Node Preview 0.1.0 as the Nuxt side
- A post can opt into a lead image in its RSS description with `feedImage`,
  so its first image shows in feed readers and on Planet Drupal

### Fixed

- `feedImage` on a post is no longer dropped without effect: the Druxt 0.25.0
  post set it, and its feed item was text only

## [1.13.0] - 2026-10-28

### Added

- The Vale 1.0.0 post at
  `/writing/vale-100-prose-linting-drupal-20261028`, on prose linting for
  Drupal: refusing a save that breaks your style guide, from the node form or
  over JSON:API, checking text before it is saved, and holding a workspace
  publish to the same rules

## [1.12.0] - 2026-10-24

### Added

- A "Read next" section at the end of every article: one post as a full card
  with its excerpt, and two compact cards beside it. Posts I pick come first
  (a new ordered `field_related` on articles, the first flagged "Picked"), then
  a Drupal view ranking posts by the topics and categories they share, then the
  latest posts, so there are always three
- Topics: a second, finer tag vocabulary on articles, shown after the
  categories as quieter `#topic` links and filterable on `/writing`.
  Categories can now be marked non-public, so Planet Drupal, a syndication
  flag, no longer shows as a tag
- My [/dev/null](https://dev-null.sh/@Decipher) posts in the home page
  Heartbeat, read server-side from its Atom feed, and /dev/null in the footer,
  the mobile menu and on `/about`, with `rel="me"` and a matching
  `<link rel="me">` in the head

### Changed

- The favicon and logo are the knocked-out Sc mark, drawn as one path so no
  seams show between its stripes
- The Heartbeat reads as sentences: every GitHub event has a human verb (a
  pull request review read as `pullrequestreview`), and rows show titles for
  issues, pull requests, drupal.org merge requests and /dev/null posts. Its
  subtitle says "releases, PRs & posts", which is what it shows
- The Heartbeat's API routes are cached at the CDN for five minutes, and their
  calls to GitHub and dev-null.sh are time-boxed to stay inside the function
  time limit

### Fixed

- Heartbeat times were baked in at build, so a static page said "3m" for
  days. The built page now shows the date, and the browser switches to a
  relative age once it loads
- The contribution heatmap on `/open-source` refreshes its GitHub data in the
  browser, not just at build, so it no longer shows build-day counts
- The Druxt (for Drupal) 1.3.x and Decoupled Settings posts are in the Tome
  export, so a fresh Drupal install has every article

## [1.11.0] - 2026-10-23

### Added

- The Druxt 0.25.0 post at
  `/writing/druxt-0250-caching-and-performance-buffs-20261023`, covering the
  server cache, the cache clear endpoint Drupal calls through Purge, and
  schemas that follow Manage display without a rebuild
- A "Lead image in RSS" checkbox on articles (`field_feed_image`).
  `push-story.mjs` already sent the field and the content sync already read it,
  but it never existed in Drupal, so pushing a new article failed with a 422.
  It is off by default, and the feeds do not read it yet

## [1.10.1] - 2026-10-02

### Added

- Every page now points to `/llms.txt` with `rel="describedby"`, the
  discovery link relation added in llms.txt v2: as a `<link>` in the page
  head, and as an HTTP `Link` header on every response, so an assistant that
  lands on any URL can find the site index without guessing its path

## [1.10.0] - 2026-10-01

### Added

- An `/llms-full.txt`, the companion to `/llms.txt`: the site in full as one
  Markdown file, about 79KB. The About, Open source and Community pages come
  first, built from the same data the pages render, then every article, newest
  first. Each document opens with a rule, its title and a `Source:` URL to
  cite. Articles keep their code blocks, image alt text and captions, and
  internal links are made absolute so they still resolve once the text is read
  away from the site. `/llms.txt` links to it under Optional. Both files are
  now checked in the Playwright suite for a 200 and `text/plain`, which the
  llms.txt directories record

### Changed

- CodeRabbit now reviews pull requests into `develop` automatically. It only
  reviewed pull requests into `main`, the default branch, so every feature pull
  request was skipped
- The drupal.org usage figures the site falls back to, when the live figures
  cannot be fetched, are current again: File (Field) Paths is on 32,140 sites,
  up from 29,589, and DruxtJS now appears in the module list at 1,142

### Fixed

- DrupalCon Sydney is dated 2013, when it ran, not 2012
- DrupalCon Europe 2020 is no longer listed as attended, so the count is ten
  DrupalCons, not eleven. Both corrections come from the drupal.org profile
  the list is read from, and apply until that profile is updated

## [1.9.0] - 2026-10-01

### Added

- The File (Field) Paths 8.x-1.0 post at
  `/writing/file-field-paths-8x-10-stable-and-back-under-maintenance-20261001`,
  covering the stable release and the module being back under maintenance
- The Drupal backend now runs File (Field) Paths, and article images are filed
  under the article they belong to: `writing/<article slug>/<file name>`, in
  Drupal and at `/images/writing/<article slug>/` on the site. The images
  already published moved to match
- The content sync now writes Drupal's redirects into `public/_redirects` at
  build time, in a generated block between markers so hand-written rules are
  left alone. Every image URL that moved above redirects to its new location,
  so links to the old paths keep working
- A release workflow that promotes `develop` to `main` when a version tag is
  pushed, as a merge commit, and then fast-forwards `develop` back onto `main`.
  It refuses a tag that is not on `develop` or that has no matching CHANGELOG
  section. It stays behind the `RELEASE_PROMOTE` repository variable, so until
  that is set it only verifies

### Changed

- The SEO/performance audit is advisory for now. The Druxt Auth 0.5.0 page sits
  on the performance budget and fails on timing alone, on `develop` as well as
  on pull requests, which blocked unrelated changes. The report is still posted
  on every run

### Fixed

- Pushing an article to Drupal no longer loses content. Only the main content
  region and none of the section layouts were sent, so articles built from
  layout sections came back from Drupal incomplete. Every region and layout is
  pushed now, an existing file is reused rather than uploaded again, and the
  media item is named after the article

## [1.8.1] - 2026-09-28

### Fixed

- Analytics and the QR-code tracking redirects, both of which had been failing
  silently while the site itself served normally. The preview workflow ran on a
  push to `main`, and because it names the
  alias after the branch it deployed with `--alias=main`. Netlify publishes an
  alias matching the production branch *as* production, so a prebuilt upload
  from CI replaced Netlify's own build of the same commit: a three-second deploy
  with no commit ref and no build log. Two things broke as a result, neither
  with an error. `CONTEXT` is only set by a Netlify build, so
  `gtag.enabled: process.env.CONTEXT === 'production'` was false, nuxt-gtag
  swapped in its no-op mock, and GA4 recorded nothing for two days, which is not
  recoverable. And `netlify deploy` is called without `--functions`, so the Nitro
  server function was never uploaded: `/q/*` returned 404, so the QR code on
  every share image led nowhere, and `/api/*` returned 404, which degraded the
  client-side refreshes over already-prerendered content so those sections
  showed build-time data. Every page kept returning 200 throughout. The workflow
  no longer runs
  on a push to `main`, refuses an alias of `main` outright if the trigger is ever
  widened again, and a test asserts both

## [1.8.0] - 2026-09-26

### Added

- An `/llms.txt` site index, in the format at <https://llmstxt.org>: a summary
  of who the site belongs to, then every article and page with a description of
  what it covers. Assistants already reach the site (`chatgpt.com` shows up as a
  referrer) but had to infer its shape from the sitemap, which carries URLs and
  nothing else. Article and page links are UTM-tagged so the channel is
  measurable, which is the only way to judge whether the file earns its keep;
  the RSS links are left bare, since a subscriber never arrives from one
- `/feed.xml` and `/rss.xml` now redirect to `/blog.xml`. The real feed is
  advertised in `<head>` and needs no guessing, but readers, browser extensions
  and link checkers try the two conventional names first, and both returned 404.
  The canonical path is unchanged, as Planet Drupal and existing subscribers
  depend on it
- The Druxt Auth 0.5.0 post at
  `/writing/druxt-auth-050-two-ways-to-sign-in-20260926`, covering the two
  sign-in flows the release adds

### Fixed

- The Lighthouse audit now measures the site rather than the runner.
  Unlighthouse defaults `maxConcurrency` to `floor(cpus / 2)`: 9 on the GitLab
  runner host and 2 on a GitHub Actions runner, so several headless Chrome
  instances audited in parallel and substantially recorded each other's CPU
  contention. On GitLab a static site reported TBT of 2.2s and 4.5s and a
  different arbitrary subset of pages breached the budget every run, while every
  other job passed; on GitHub the same page scored 0.79 and 0.74 on consecutive
  runs. It now audits one page at a time. Orphaned browsers are also reaped in
  the GitLab job's `after_script`: Chromium outlives the job when an audit dies
  mid-route, and those orphans degrade the next run, which made the failure look
  self-sustaining
- Playwright now runs 2 workers in CI instead of the default half-the-cores,
  which was 9 on the GitLab runner. One run produced 34 test timeouts, 6 "Page
  crashed" and 6 "Target crashed" with **no** pixel diffs among them: the
  browsers were dying, not the pages changing. Screenshot comparison is
  timing-sensitive as well, so a starved worker yields a spurious diff as
  readily as a crash

## [1.7.0] - 2026-09-09

### Added

- Syntax highlighting for code blocks, using Prism. Highlighting runs at build
  time: `scripts/highlight-code.mjs` writes the token markup into the article
  JSON, which is already generated content, so no highlighter reaches the
  browser. Two other placements were tried first and are recorded in
  `lib/highlightCode.mjs`, because both look correct and are not. Doing it in
  the component put 28kB across three prefetched chunks in front of every
  article page, for code no reader executes. A zod transform in the content
  schema runs, but @nuxt/content stores the parsed input and discards the
  transform's output, so the markup never reached the page. Derived data in a
  repository drifts, so a test re-derives every committed block and fails if one
  does not match; `pnpm highlight:check` is the same gate for CI. The palette is
  a six-role token map ported from druxtjs.org, in this site's own colours
- A `language` field on the `code` paragraph, so the Drupal round trip carries
  it. Without it, a sync returned every code block with no language, which
  discarded the highlighting on the way back with nothing to report it
- A new article, "Druxt (for Drupal) 1.3.x; the resource list is yours"

### Fixed

- Code blocks had no copy button. `SCCodeBlock` has always accepted a `copy`
  prop and the paragraph renderer never supplied one, so every code block on the
  site was missing it
- `push-story.mjs` wrapped media captions in `<p>` unconditionally, on the
  assumption that a caption is plain text. Article captions are authored as
  HTML, so Drupal received `<p><p>...</p></p>`. Captions are now wrapped only
  when they do not already open with a paragraph

## [1.6.2] - 2026-08-28

### Fixed

- Sponsor CTA clicks now reach GA4. The `sponsor_click` event was pushed onto
  `window.dataLayer` as an array literal, and gtag.js only dispatches queue
  entries that are `arguments` objects, so each event was queued and then
  ignored. It recorded nothing for 400 days, and the unit test passed
  throughout because it asserted the queue's contents rather than delivery.
  Dispatch now goes through nuxt-gtag's `useGtag()`, and the payload moved to a
  pure `trackSponsorClick()` helper that can be asserted directly
- Article comments stay visible when moving between posts. The Giscus container
  is keyed on the article path, so a client-side navigation replaced the element
  holding the iframe while `onMounted` did not fire again, leaving an empty
  comments block until a full-page load. The client is now re-injected when the
  path changes

### Added

- A CI check that every known Giscus comment thread still resolves to its own
  GitHub Discussion. Giscus maps a page to a discussion by pathname and renders
  an empty state rather than an error when that mapping breaks, so no test, log
  or monitor reported it. Two discussions had been stranded under the site's
  previous `articles/` and `blog/` path schemes, one of them holding a reader's
  comment that had been unreachable since the URL scheme changed; both are
  reattached. The check reads the same public resolver a visitor's browser
  calls, needs no credentials, and also catches a thread resolving to a
  neighbouring article's discussion, which Giscus's loose title matching allows

### Changed

- Vale prose lint findings cleared across `README.md`, `AGENTS.md`,
  `CONTRIBUTING.md` and `CHANGELOG.md`, with the rule set extended in
  `.vale.ini`

## [1.6.1] - 2026-08-26

### Changed

- Internal links inside article bodies now navigate through the router instead
  of a full document load. Article HTML arrives from Drupal and renders through
  `v-html`, so its anchors were invisible to Vue; a new `v-interpolation`
  directive intercepts same-origin clicks and hands them to the router, leaving
  the markup exactly as authored. Modifier clicks, downloads, external and
  explicitly-targeted links stay with the browser, and `target="_blank"` links
  gain `rel="noopener"` whatever the attribute's case

## [1.6.0] - 2026-08-26

### Added

- Decoupled Settings release post at
  `/writing/drupal-site-settings-over-jsonapi-consumer-20260826`, covering the
  new `decoupled_settings` Drupal module: allowlisted simple config over
  JSON:API with per-consumer overrides. Every technical claim verified against
  a clean build of the tagged 1.0.0-beta2 release, and the content
  round-tripped through the Drupal pipeline before publication. The 2022
  Config Pages post, which closed by predicting exactly this module, gains a
  forward link
- Vale prose lint for article content: an `ai-tells` style package plus
  committed `House`/`StuartVoice` rules, run over prose extracted from the
  article JSON by `scripts/extract-article-prose.mjs`, with a `lint:vale` CI
  job (advisory while legacy findings remain)

### Changed

- The post screenshots ship palette-quantized (174KB to 66KB across the pair),
  keeping the article page inside the Lighthouse performance budget

## [1.5.0] - 2026-08-13

### Added

- GA4 `sponsor_click` event tracking on the open-source page and article
  repository card sponsor CTAs, plus UTM campaign parameters
  (`utm_source=stuar.tc&utm_medium=web&utm_campaign=sponsor&utm_content=<location>`)
  on outbound GitHub Sponsors URLs, so sponsor clicks are attributable both
  in GA4 and in GitHub's own referral data
- `<lastmod>`, `<priority>`, and `<changefreq>` on every `sitemap.xml` URL entry.
  Static pages carry per-page priority (homepage 1.0 → `/about`,`/community` 0.7)
  and `autoLastmod` (build date). Articles derive metadata from their publish
  date: recent articles (current or preceding year) get priority 0.6/monthly,
  older articles get 0.3/yearly - signalling Google Search Console to prioritise
  fresh content in recrawl scheduling
- `BlogPosting` JSON-LD on every `/writing/*` article page (headline,
  description, datePublished, author/publisher referencing the site-wide
  Person node), extending the previously site-wide-only structured data
- UTM parameters (`utm_medium=rss&utm_campaign=syndication`, with
  `utm_source` of `planet-drupal` or `blog-rss`) on RSS/Planet Drupal feed
  item links, so syndication-driven clicks are distinguishable from generic
  Referral/Direct traffic in GA4

### Fixed

- Every canonical URL, OG tag, and `sitemap.xml` entry used the no-trailing-
  slash form, but Netlify's static file serving redirected that bare path to
  a trailing-slash URL before this app's own redirect rules ever ran  -
  meaning every sitemap URL hit an extra, unintended redirect hop. Nitro now
  emits flat `<route>.html` files instead of `<route>/index.html`
  directories (`nitro.prerender.autoSubfolderIndex: false`), so the no-slash
  form is what actually serves 200. The four legacy `/articles/*` redirects
  had the same problem one layer deeper: since Nitro prerenders `redirect`
  route rules as real stub files too, Netlify served that file directly
  (200 + client-side meta-refresh) instead of applying the intended 301  -
  fixed by forcing those four rules to win over their own stub files via
  `public/_redirects`' `!` syntax
- Every page's `<title>` had "· stuar.tc" appended twice (e.g. "About ·
  stuar.tc · stuar.tc") - each page's own `useSeoMeta({ title })` already
  included the suffix, and the global `titleTemplate` appended it again.
  Pages now pass the bare title and let the template add the suffix once

## [1.4.0] - 2026-08-12

### Added

- QR campaign tracking - QR codes on OG share images now encode `/q/`-prefixed
  tracking URLs (e.g. `stuar.tc/q/about`). Netlify 302-redirects `/q/<path>` to
  `/<path>` with UTM parameters (`utm_medium=qr`, `utm_source=share-card`,
  `utm_campaign=og-image`), making QR-code-acquired sessions visible in GA4's
  Traffic Acquisition report with source/medium `share-card / qr`, separate from
  direct traffic. The visible URL caption and canonical URL are unaffected.
- Re-designed the `/writing` listing as a searchable, filterable, sortable
  table (`UTable`, search + OR tag-filter + sortable date column) with a
  matching stacked card layout below `sm:`, replacing the single-row listing
- Netlify preview deploy workflow - every PR and branch push gets a preview
  URL, commented on the PR and updated in place on re-push
- Per-metric Lighthouse budget gating (FCP/LCP/CLS/TBT/performance) on the
  unlighthouse audit, on both GitLab CI and GitHub Actions, posted as a
  sticky MR/PR comment
- The JSON:API Views 8.x-1.2 blog post

### Changed

- Replaced the full-screen splash overlay with per-section skeleton loaders;
  below-the-fold sections now defer their data refresh until scrolled into
  view
- Refreshed README and CONTRIBUTING for the current project state: the
  `.devtools/` backend workflow, `/writing` now live, the Drupal content
  sync pipeline, corrected component/composable inventories, and a new
  Releases section documenting the GitFlow branching model
- Bumped `actions/checkout`, `actions/setup-node`, and `actions/cache` to
  their latest major versions across all GitHub Actions workflows

### Fixed

- Inline `<code>` chip in prose used a neutral background; now uses a
  theme-primary tint matching `apps/ui`'s `Steps.vue`
- `open-source` page visual-regression flakiness caused by live
  drupal.org/npm ranking data reaching screenshots unmasked, so results now
  stay deterministic regardless of when a build runs
- `push-story.mjs`: Layout Paragraphs nesting (`behavior_settings`) and
  card/link entity references (`field_link`) were silently never applied
  when syncing articles into Drupal - both fields require Drupal's own PHP
  API rather than JSON:API, which can't set either - so they're now applied
  via a `drush` fixup after creation

### Security

- Updated `storybook` to 9.1.19, fixing a GHSA-flagged vulnerability
- Normalised leading slashes in the `/q/` QR-redirect handler - `/q//evil.example`
  previously produced a protocol-relative `Location` header, which browsers
  treat as an external redirect off the trusted `stuar.tc` domain

## [1.3.2] - 2026-08-04

### Fixed

- `sitemap.xml` listed a Netlify branch-deploy URL
  (`main--stuartclark.netlify.app`) instead of `https://stuar.tc`, and
  included only the site's static pages, missing every individual writing
  article. The site URL trusted a Netlify env var that resolves incorrectly
  when the `main` branch build isn't classified as production, the writing
  content collection had no field for the sitemap module to pick it up, and
  dynamic article routes were never discovered by the prerender crawler

## [1.3.1] - 2026-07-25

### Added

- CI badges to the README: build status, license, GitHub Sponsors, and
  Codecov coverage
- Codecov integration - CI now uploads coverage reports and actually
  enforces the coverage thresholds it was previously only advertising

### Fixed

- GitHub Actions PHPCS lint failure caused by inline fully-qualified class
  references instead of `use` imports

## [1.3.0] - 2026-07-25

### Added

- Backend PHPUnit test coverage for the Drupal JSON:API/router surface the
  frontend and Druxt actually depend on: the article collection endpoint and
  its taxonomy/paragraph includes, taxonomy term collections, media and file
  resources, custom blocks, config pages, menu items, and path-alias
  resolution via `decoupled_router`
- `.devtools/` - a Composer + PHP built-in server + SQLite local dev
  workflow for the Drupal backend, replacing DDEV. No Docker required;
  includes an optional Cloudflare tunnel for sharing a live local preview

### Changed

- Upgraded the Drupal backend from 9.5 to 11.4.4, PHP from 8.1 to 8.3, and
  around 60 contrib modules to their latest Drupal 11-compatible releases
- Removed four long-unmaintained contrib modules with no Drupal 10/11
  upgrade path, none of which were doing anything active on the live site: a
  content-display-mode picker, a title-visibility admin toggle, a
  link-revision admin UI, and filename transliteration (superseded by
  Drupal core's own filename sanitization setting)
- Migrated the one CKEditor 4 text format still in use to CKEditor 5

## [1.2.1] - 2026-07-23

### Fixed

- `/blog.xml` and `/planet-drupal.xml` item links were baking in the
  prerender crawler's internal `localhost` origin instead of
  `https://stuar.tc`, since both feeds derived their base URL from the
  request rather than a fixed value

## [1.2.0] - 2026-07-23

### Added

- Re-launched `/writing`, sourced from the Drupal backend instead of
  hand-written markdown, preserving the full Layout Paragraphs structure of
  each post via a small set of paragraph-renderer components
- `/blog.xml` and `/planet-drupal.xml` RSS feeds, restoring the site's
  original two-feed setup (the latter for Drupal Planet syndication), with
  feed autodiscovery `<link>` tags
- Four new paragraph types for richer post layouts: card, card group,
  jumbotron, and link
- Repository cards can link out to a project's Drupal.org page, and show a
  GitHub Sponsors button when the linked repo is one of Stuart's own or a
  Druxt project
- Branded per-page Open Graph share images (title, eyebrow, and a QR code to
  the page) for every route, not just the homepage

### Changed

- Article URLs now use Drupal's own computed alias
  (`/writing/<title>-<published-date>`) instead of a hand-rolled slug,
  matching the site's real historical URL pattern
- Article ordering now uses full-precision publish timestamps instead of a
  date-only value, fixing non-deterministic ordering between posts published
  on the same day
- Only body text is constrained to a readable prose width now - code blocks,
  images, and cards use the full column width instead of being squeezed to
  match the surrounding paragraph text
- The nav header switches to its mobile layout at a wider breakpoint so it
  no longer crowds itself at in-between viewport widths

### Fixed

- `og:title`, `og:description`, `og:url`, and `og:type` were hardcoded to
  the homepage's values on every page; they're now route- and
  article-specific, and article pages generate their own share image
  instead of the generic section one
- Added 301 redirects from the four previously-live `/articles/...` URLs to
  their new `/writing/...` equivalents
- Article descriptions carrying literal CRLF line breaks from the original
  Drupal content no longer leak into `og:description` or the RSS feeds as
  broken multi-line text
- A leftover, unused dependency of the Drupal content sync tooling was
  pulling in two old CommonJS-only package builds that clashed with newer
  copies the rest of the app expects, breaking the production build and
  crashing the deployed server function at runtime

### Security

- Fixed an incomplete HTML-tag-sanitization pattern in the content sync
  script that could be bypassed by nested tags reconstructing a live tag
  after a single stripping pass

## [1.1.2] - 2026-07-14

### Fixed

- Splash screen hid on a fixed `fonts.ready + 300ms` timer with no relationship
  to actual content readiness, so it would disappear only for the homepage's
  activity feed to keep visibly loading in underneath it. It now waits for the
  feed's first load to settle (success or error), capped at a 2.5s timeout so
  a slow upstream API can't strand it, and fades in to match its existing
  fade-out.
- The prerendered homepage was baking full, untrimmed drupal.org/GitHub API
  responses into the SSR payload - hundreds of unused fields per item (body,
  taxonomy, images, actor, full pull_request/issue objects, etc.). Trimmed to
  only the fields actually rendered, dropping homepage weight from ~628KB to
  ~122KB (flagged as excessive by an OG share tester).
- Pre-existing markdownlint config gap causing false-positive duplicate-heading
  errors on this CHANGELOG's repeated per-version headings.

### Added

- `size-limit` check for the client JS bundle (200 KB brotli budget, ~157 KB
  baseline) in both GitLab CI and GitHub Actions, so bundle growth from new
  features is visible in every pipeline run.

## [1.1.1] - 2026-07-14

### Fixed

- GA4 tracking never actually fired in production: v1.1.0 gated it on
  `NETLIFY_CONTEXT`, which isn't a real Netlify build variable - the correct
  one is `CONTEXT`. Confirmed the v1.1.0 production deploy built and
  published successfully but shipped with no tracking script at all.
  Verified live traffic on stuar.tc showed nothing in GA4 Realtime.

## [1.1.0] - 2026-07-14

### Added

- Google Analytics 4 pageview tracking via `nuxt-gtag` (property `G-X1BRPZD4K2`),
  reusing the identity of the legacy `vue-gtag` plugin dropped in the Nuxt 4
  rewrite. Gated to `NETLIFY_CONTEXT === 'production'` - silent in local dev,
  deploy previews, and branch deploys, so preview traffic doesn't pollute
  production analytics (caught in CodeRabbit review, GitHub PR #126)

### Known gaps

- Micro-interaction tracking (contact form open/submit, theme toggle, sponsor
  CTA) is not yet in place - tracked as GitLab issue #10

## [1.0.0] - 2026-07-13

### Added

- Nuxt 4 rewrite of stuar.tc (replaces the legacy Nuxt 2 / DruxtJS app)
- Nuxt UI v3 + Tailwind v4 design system (`@stuartclark/ui`)
- `@nuxt/content` v3 typed article collections (headless - no Druxt)
- `@nuxt/fonts` self-hosting (Archivo + JetBrains Mono)
- 10 routes: home, about, open-source, community, writing (+ article detail), uses, drupalgive, photos, styleguide
- `useContactModal` composable - SSR-safe shared `useState` so any page can open the layout-level contact modal
- `useStats` exposes `ffpSites` - live File (Field) Paths install count from Drupal.org API (with static fallback)
- About page "Get in touch" button opens the contact modal (was a plain LinkedIn link)
- About page bio renders the FFP install count from live data (was hardcoded text)
- Standardised hero spacing across all hero pages (`pt-20 pb-12`, `mt-7` gaps)
- Live data composables: `useModules`, `useCoMaintainedModules`, `useNpmPackages`,
  `useActivity`, `useContributions`, `useDrupalCons`, `useOSSProfiles`
- Storybook 9 with co-located stories
- Vitest unit/component tests with 100% coverage enforcement and axe a11y checks
- Playwright visual regression (4 breakpoints) + SEO metadata suite
- `nuxt-cloudflared-tunnel` module for dev live preview (site + Storybook tunnels)
- mise tooling config (Node 24, pnpm 10)
- Linting: ESLint, Stylelint, Markdownlint, cspell, knip, commitlint
- GitLab CI pipeline mirroring `@stuartclark/ui`
  (lint, linkcheck, test, typecheck, build, visual + seo, unlighthouse audit, live preview)
- `.gitlab/scripts/` helper suite: MR-note upsert/delete, live-preview tunnel, visual-failure comments
- Mise-driven git hooks (`.githooks/`) + `hooks:install` task
- `unlighthouse.config.ts`, `.lychee.toml`, `packageManager` field
- Repo-level docs: `AGENTS.md`, `CONTRIBUTING.md`, `CHANGELOG.md`
- GitHub Actions workflow modernised to mirror the GitLab pipeline
- `drupal` CI job (PHPCS, PHPStan, PHPUnit via DDEV) for the retained backend
- `stuar.tc` Netlify production site (`stuartclark`) repointed to build this
  Nuxt 4 app from `main` via `nuxt/netlify.toml` (was previously deployed by
  a manual GitHub Actions push job with no git integration)

### Known gaps

- Google Analytics (`vue-gtag`) was dropped as a side effect of removing the
  legacy `nuxt/` tree - tracked in `openspec/changes/add-analytics-gtag/`
- `wiki/architecture.md` etc. describe the current headless setup; Druxt
  re-integration is planned post-launch (see `wiki/upgrade-notes/drupal-11.md`)

### Disabled (first launch)

- `/writing` and `/writing/[slug]` - hidden from nav, accessible via direct URL
- `/photos` - hidden from nav and homepage teaser, accessible via direct URL
