import { z } from '@nuxt/content'
import { defineSitemapSchema } from '@nuxtjs/sitemap/content'
import { SUPPORTED_LANGUAGES } from './lib/highlightCode.mjs'

// Mirrors the paragraph bundle types nuxt/scripts/sync-content.mjs emits
// (buildParagraph()) — every paragraph bundle Drupal's field_content
// allows (see SUPPORTED_PARAGRAPH_BUNDLES in sync-content.mjs and
// checkParagraphSchema(), which warns if Drupal's schema ever grows a
// bundle not listed here). `section`/`jumbotron`/`card_group` nest other
// paragraphs, so the schema is self-referential via z.lazy().
//
// Kept in a plain module separate from content.config.ts (which wraps it in
// `defineCollection()`) because `defineCollection()` calls into
// @nuxt/content's zod-to-json-schema conversion as a side effect, which only
// works inside a full Nuxt build context — importing content.config.ts
// directly from a plain Vitest test throws. This file has no such
// dependency, so tests/content/articles-data.spec.ts can import
// `articleEntrySchema` from here and run real, enforced `.safeParse()`
// validation against every article file, independent of whatever
// @nuxt/content itself does or doesn't enforce at runtime (confirmed it
// does not: a deliberately broken `path` was accepted into the content
// database with no error).
const linkSchema = z.object({
  href: z.string(),
  label: z.string(),
})

const cardSchema = z.object({
  type: z.literal('card'),
  title: z.string().optional(),
  description: z.string(),
  image: z.object({
    src: z.string(),
    alt: z.string(),
    width: z.number().optional(),
    height: z.number().optional(),
  }).optional(),
  link: linkSchema.optional(),
})

const paragraphSchema: z.ZodTypeAny = z.lazy(() =>
  z.discriminatedUnion('type', [
    z.object({
      type: z.literal('text_formatted'),
      html: z.string(),
    }),
    z.object({
      type: z.literal('code'),
      title: z.string().optional(),
      code: z.string(),
      // Validated rather than free text: an unrecognised language would render
      // unhighlighted with no error, which is the kind of thing you only spot
      // once it is published. SUPPORTED_LANGUAGES is the highlighter's own
      // list, so the two cannot drift.
      language: z.enum(SUPPORTED_LANGUAGES as [string, ...string[]]).optional(),
      // Prism's token markup, written by scripts/highlight-code.mjs. Derived
      // from `code` and `language`, and stored rather than computed so no
      // highlighter reaches the browser; tests/content/highlightCode.spec.ts
      // fails if it ever falls out of step with them.
      highlighted: z.string().nullable().optional(),
    }),
    z.object({
      type: z.literal('repository'),
      description: z.string(),
      url: z.string(),
      gitpod: z.boolean(),
      // Populated from Drupal's `field_drupal_url` (a Link field on the
      // `repository` paragraph bundle) by sync-content.mjs — optional since
      // not every repository has a Drupal.org project page.
      drupalUrl: z.string().optional(),
    }),
    z.object({
      type: z.literal('media'),
      alt: z.string(),
      caption: z.string().optional(),
      width: z.number().optional(),
      height: z.number().optional(),
      src: z.string(),
    }),
    z.object({
      type: z.literal('section'),
      title: z.string().optional(),
      layout: z.string(),
      regions: z.record(z.string(), z.array(paragraphSchema)),
    }),
    cardSchema,
    z.object({
      type: z.literal('card_group'),
      cards: z.array(cardSchema),
    }),
    z.object({
      type: z.literal('jumbotron'),
      title: z.string().optional(),
      content: z.array(paragraphSchema),
    }),
    z.object({
      type: z.literal('link'),
      link: linkSchema,
    }),
    z.object({
      type: z.literal('stackblitz'),
      // Names the embedded frame for screen readers, and heads the
      // click-to-load placeholder.
      title: z.string().min(1),
      // A project URL as StackBlitz shares it. The component adds the embed
      // options, so the same URL also works as the "open in a new tab" link.
      url: z.string().regex(/^https:\/\/stackblitz\.com\//, 'url must be a https://stackblitz.com/ project URL'),
      caption: z.string().optional(),
      // A picture of the running demo, shown behind the click-to-load
      // placeholder. It is the site's own file, so it costs no request to
      // StackBlitz. It carries no alt text: the title names the demo.
      // `wide` is the same demo as a wide window shows it, used where the
      // block is wide enough that the first picture would be stretched.
      // Neither path may hold a comma or whitespace: `wide` goes into a
      // `srcset`, which would read those as a list of further sources.
      poster: z.object({
        src: z.string().regex(/^\/images\/[^\s,]+$/, 'poster.src must be a file under /images/, with no comma or space'),
        width: z.number().int().positive().optional(),
        height: z.number().int().positive().optional(),
        wide: z.object({
          src: z.string().regex(/^\/images\/[^\s,]+$/, 'poster.wide.src must be a file under /images/, with no comma or space'),
          width: z.number().int().positive().optional(),
          height: z.number().int().positive().optional(),
        }).optional(),
      }).optional(),
    }),
  ]),
)

// Article paths follow pathauto's `writing/<title-slug>-<created:Ymd>`
// convention; see articleEntrySchema below.
const ARTICLE_PATH = /^\/writing\/[a-z0-9]+(?:-[a-z0-9]+)*-\d{8}$/

// One "Read next" entry, written by sync-content.mjs (resolveRelated()).
// Only the path is stored: the page resolves it against this collection for
// the title, date and excerpt, so a related card never carries a stale copy
// of another post. `source` says how the entry was chosen: a manual pick in
// Drupal's field_related, the related_articles view, or the latest posts.
// Only `picked` entries are written back to Drupal by push-story.mjs.
const relatedEntrySchema = z.object({
  path: z.string().regex(ARTICLE_PATH, 'related path must be /writing/<slug>-<YYYYMMDD>'),
  source: z.enum(['picked', 'view', 'latest']),
})

// Articles published in the current year or the preceding year are
// considered "recent" for sitemap priority purposes. This auto-advances
// each calendar year so fresh content always gets the higher priority
// without manual threshold bumps.
const RECENT_ARTICLE_YEAR_THRESHOLD = new Date().getFullYear() - 1

/**
 * Derive sitemap ``<lastmod>``, ``<priority>``, and ``<changefreq>`` for an
 * article from its ``date`` field (the Drupal ``field_published`` timestamp,
 * synced as a full ISO 8601 string).
 *
 * - ``lastmod``: set to the publish date. A reasonable proxy for the true
 *   modification date without requiring a sync-script change to map Drupal's
 *   ``changed`` field.
 * - ``priority``: 0.6 for recent articles, 0.3 for older ones, so Google
 *   focuses crawl budget on fresh content.
 * - ``changefreq``: ``monthly`` for recent articles (may receive edits),
 *   ``yearly`` for historical content.
 *
 * @param date - ISO 8601 timestamp string from the article's ``date`` field.
 * @returns Sitemap entry metadata ({ lastmod, priority, changefreq }).
 */
export function deriveArticleSitemapMeta(date: string) {
  const year = Number.parseInt(date.slice(0, 4), 10)
  const isRecent = year >= RECENT_ARTICLE_YEAR_THRESHOLD
  return {
    lastmod: new Date(date),
    priority: isRecent ? 0.6 : 0.3,
    changefreq: isRecent ? 'monthly' as const : 'yearly' as const,
  }
}

// Enforces the pathauto convention every real article gets
// (`writing/<title-slug>-<created:Ymd>`, e.g. `/writing/hello-world-20211126`)
// — Drupal's own computed alias for synced content, or the hand-rolled
// slugify() fallback for anything without one yet.
export const articleEntrySchema = z.object({
  title: z.string(),
  path: z.string().regex(ARTICLE_PATH, 'article path must be /writing/<slug>-<YYYYMMDD>'),
  // Full ISO 8601 timestamp (not truncated to a date) — two articles
  // can share the same calendar day but genuinely different
  // publish times, and truncating loses the only thing that sorts
  // them correctly. Display code is responsible for formatting this
  // down to just the date portion.
  date: z.string(),
  description: z.string(),
  readingTime: z.string(),
  articleType: z.string(),
  // Opt-in, per post, to a lead image in the RSS description. Planet Drupal
  // passes inline images through and few publishers use one, so it draws the
  // eye — but an image on every item is not the house style and is not what
  // the aggregator's readers expect. Absent means no feed image.
  feedImage: z.boolean().optional(),
  // Public category terms only: these render on cards and the article page.
  categories: z.array(z.string()),
  // Non-public category terms (field_public off): never rendered, kept so
  // the Planet Drupal feed can select on them and push-story.mjs writes
  // them back. Omitted when there are none.
  hiddenCategories: z.array(z.string()).optional(),
  // Topics (article_topic terms): what the post is about, finer than its
  // categories. Rendered quieter than categories, linking to
  // /writing?topic=<name>, and ranked first when choosing related posts.
  topics: z.array(z.string()),
  paragraphs: z.array(paragraphSchema),
  // The "Read next" section, in display order. tests/content/articles-data
  // checks every article has three that resolve to other articles.
  related: z.array(relatedEntrySchema),
  // @nuxtjs/sitemap needs this field. Without it, the module skips this
  // collection entirely. .default({}) gives every article a value, even
  // when its JSON file has none. The onUrl callback (registered via
  // defineSitemapSchema below) derives per-article <lastmod>, <priority>,
  // and <changefreq> from the date field at sitemap-generation time.
  //
  // The module's content:file:afterParse hook runs before the zod schema
  // transform, so a .transform() approach does not populate the sitemap
  // field at the right time. onUrl is the module's supported extension
  // point for per-entry metadata.
  //
  // The onUrl callback inlines the same logic as deriveArticleSitemapMeta()
  // (exported above for unit testing) because the module serializes the
  // callback via .toString() into a Nitro virtual module at build time —
  // it cannot reference module-scope functions or closures.
  sitemap: defineSitemapSchema({
    z,
    name: 'articleEntries',
    onUrl: (url: Record<string, unknown>, data: { date?: string }) => {
      if (typeof data.date !== 'string') return
      const year = Number.parseInt(data.date.slice(0, 4), 10)
      const isRecent = year >= new Date().getFullYear() - 1
      url.lastmod = new Date(data.date)
      url.priority = isRecent ? 0.6 : 0.3
      url.changefreq = isRecent ? 'monthly' : 'yearly'
    },
  }).default({}),
})
