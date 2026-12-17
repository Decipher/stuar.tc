import type { Activity } from '~/data/activity'
import type { DevNullPost } from '~~/server/api/activity-devnull.get'
import { GH_PR_EVENT_TYPES, isHeartbeatGHEvent } from '#shared/utils/heartbeat'

export type { DevNullPost }

interface GHEvent {
  type: string
  repo: { name: string }
  created_at: string
  payload: {
    size?: number
    commits?: unknown[]
    ref?: string
    ref_type?: string
    action?: string
    release?: { tag_name: string }
    pull_request?: { number: number; title?: string }
    issue?: { number: number; title?: string; pull_request?: boolean }
  }
}

export interface DrupalComment {
  created: string
  url: string
}

export interface DrupalRelease {
  created: string
  title: string
}

export interface DrupalMR {
  created_at: string
  state: string
  web_url: string
  title: string
}

export interface DrupalListResponse<T> {
  list: T[]
}

// drupal.org's node/comment JSON responses are full entities (dozens of
// unused fields — body, taxonomy, images, etc.). Trimming via `transform`
// keeps only what's rendered so it doesn't bloat the prerendered SSR
// payload. Shared with useContributions, which fetches the same URLs.
export function transformDrupalComments(
  res: DrupalListResponse<DrupalComment>,
): DrupalListResponse<DrupalComment> {
  return { list: res.list.map(c => ({ created: c.created, url: c.url })) }
}

export function transformDrupalReleases(
  res: DrupalListResponse<DrupalRelease>,
): DrupalListResponse<DrupalRelease> {
  return { list: res.list.map(r => ({ created: r.created, title: r.title })) }
}

// Drupal GitLab's merge_requests API returns full MR entities (dozens of
// unused fields — description, pipeline, assignees, etc.); trim to just
// what's rendered.
export function transformDrupalMRs(res: DrupalMR[]): DrupalMR[] {
  return res.map(mr => ({ created_at: mr.created_at, state: mr.state, web_url: mr.web_url, title: mr.title }))
}

/**
 * Formats the time since a moment as a compact age: `3m`, `2h`, `5d`, `1w`.
 * Times in the future (clock skew) read as `0m`.
 *
 * @param input - An ISO date string, or Unix seconds (drupal.org's format).
 * @param now - The current time in ms (defaults to `Date.now()`).
 * @returns The age label.
 */
export function formatAge(input: string | number, now: number = Date.now()): string {
  const ms = typeof input === 'number' ? input * 1000 : new Date(input).getTime()
  const diff = Math.max(0, now - ms)
  const minutes = Math.floor(diff / 60_000)
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d`
  return `${Math.floor(days / 7)}w`
}

// Fixed locale and zone so the server and the hydrating client render the
// same label. Melbourne is the author's zone (Ballarat).
const SHORT_DATE = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'Australia/Melbourne' })

/**
 * Formats a moment as a short absolute date ("Oct 23"), the label a
 * prerendered row carries until the client can compute a relative age.
 *
 * @param iso - An ISO 8601 date string.
 * @returns The date label, in the author's time zone.
 */
export function formatShortDate(iso: string): string {
  return SHORT_DATE.format(new Date(iso))
}

/**
 * Joins a `#123` reference and a title with a middle dot, dropping whichever is missing.
 *
 * @param ref - Reference such as "#209" or "!70", or `''`.
 * @param title - Optional title.
 * @returns e.g. "#209 · chore(release): cut v1.11.0".
 */
export function withTitle(ref: string, title?: string): string {
  const t = title?.trim()
  return [ref, t].filter(Boolean).join(' · ')
}

/**
 * Turns an unknown GitHub event type into words: "DiscussionEvent" → "discussion".
 *
 * @param type - GitHub event type.
 * @returns Lower-case words.
 */
function humanizeEventType(type: string): string {
  return type.replace(/Event$/, '').replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()
}

/**
 * Describes a GitHub event as a verb and the detail that follows it.
 * Every type gets a readable verb; no raw event name reaches the UI.
 *
 * @param event - A trimmed GitHub event.
 * @returns `{ verb, rest }`, e.g. `{ verb: 'reviewed PR', rest: '#209 · Title' }`.
 */
export function formatGHAction(event: GHEvent): { verb: string; rest: string } {
  const p = event.payload
  const pr = p.pull_request?.number ? withTitle(`#${p.pull_request.number}`, p.pull_request.title) : ''
  const issue = p.issue?.number ? withTitle(`#${p.issue.number}`, p.issue.title) : ''
  switch (event.type) {
    case 'PushEvent': {
      const n = p.size ?? p.commits?.length ?? 1
      return { verb: 'pushed', rest: n === 1 ? '' : `${n} times` }
    }
    case 'ReleaseEvent':
      return { verb: 'released', rest: p.release?.tag_name ?? 'new version' }
    case 'PullRequestEvent':
      return { verb: `${p.action ?? 'updated'} PR`, rest: pr }
    case 'PullRequestReviewEvent':
      return { verb: 'reviewed PR', rest: pr }
    case 'PullRequestReviewCommentEvent':
      return { verb: 'commented on PR', rest: pr }
    case 'CreateEvent':
      return { verb: `created ${p.ref_type ?? ''}`.trim(), rest: p.ref ?? '' }
    case 'IssuesEvent':
      return { verb: `${p.action ?? 'updated'} issue`, rest: issue }
    case 'IssueCommentEvent':
      return { verb: p.issue?.pull_request ? 'commented on PR' : 'commented on issue', rest: issue }
    case 'WatchEvent':
      return { verb: 'starred', rest: '' }
    case 'ForkEvent':
      return { verb: 'forked', rest: '' }
    case 'PublicEvent':
      return { verb: 'open-sourced', rest: '' }
    case 'CommitCommentEvent':
      return { verb: 'commented on commit', rest: '' }
    case 'GollumEvent':
      return { verb: 'edited wiki', rest: '' }
    case 'MemberEvent':
      return { verb: 'added collaborator', rest: '' }
    default:
      return { verb: `${p.action ?? 'updated'} ${humanizeEventType(event.type)}`, rest: '' }
  }
}

/**
 * Links a GitHub event to the page it is about.
 *
 * @param event - A trimmed GitHub event.
 * @returns The PR, issue or releases URL, else the repository.
 */
export function getGHHref(event: GHEvent): string {
  const base = `https://github.com/${event.repo.name}`
  const p = event.payload
  switch (event.type) {
    case 'PullRequestEvent':
    case 'PullRequestReviewEvent':
    case 'PullRequestReviewCommentEvent':
      return p.pull_request?.number ? `${base}/pull/${p.pull_request.number}` : base
    case 'IssuesEvent':
      return p.issue?.number ? `${base}/issues/${p.issue.number}` : base
    case 'IssueCommentEvent':
      if (!p.issue?.number) return base
      return p.issue.pull_request ? `${base}/pull/${p.issue.number}` : `${base}/issues/${p.issue.number}`
    case 'ReleaseEvent':
      return `${base}/releases`
    default:
      return base
  }
}

/** One Heartbeat row built from one or more GitHub events. */
export interface GHRow {
  /** Time of the newest event in the row, in ms. */
  ts: number
  repo: string
  verb: string
  rest: string
  href: string
}

/** PR and issue actions that change state, as opposed to reviews and comments. */
const LIFECYCLE_ACTIONS: ReadonlySet<string | undefined> = new Set(['opened', 'closed', 'merged', 'reopened'])

/**
 * Identifies the PR or issue a GitHub event is about.
 *
 * @param event - A trimmed GitHub event.
 * @returns `{ kind, number }`, or `null` for events about neither.
 */
function ghItem(event: GHEvent): { kind: 'PR' | 'issue'; number: number } | null {
  const p = event.payload
  if (GH_PR_EVENT_TYPES.has(event.type)) return p.pull_request?.number ? { kind: 'PR', number: p.pull_request.number } : null
  if (event.type === 'IssuesEvent' && p.issue?.number) return { kind: 'issue', number: p.issue.number }
  if (event.type === 'IssueCommentEvent' && p.issue?.number) return { kind: p.issue.pull_request ? 'PR' : 'issue', number: p.issue.number }
  return null
}

/**
 * Describes an event that is not a state change, for the end of a row's verb.
 *
 * @param event - A trimmed GitHub event about a PR or issue.
 * @returns "reviewed", "commented on", or the event's own action ("assigned").
 */
function trailingWord(event: GHEvent): string {
  if (event.type === 'PullRequestReviewEvent' || event.type === 'PullRequestReviewCommentEvent') return 'reviewed'
  if (event.type === 'IssueCommentEvent') return 'commented on'
  return event.payload.action ?? 'updated'
}

/**
 * Joins words as prose: "opened", "opened and merged", "opened, closed and reopened".
 *
 * @param words - The words, in order.
 * @returns The joined phrase.
 */
function joinWords(words: string[]): string {
  if (words.length < 2) return words.join('')
  return `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`
}

/**
 * Groups GitHub events into Heartbeat rows, one per PR or issue.
 *
 * A PR's opening, merge, reviews and review replies used to be a row each,
 * and replying to a review bot's threads alone could fill the feed. Now:
 *
 * - every event about the same PR or issue becomes one row, at the time of
 *   the newest, whose verb lists the state changes in order ("opened and
 *   merged PR");
 * - reviews and comments collapse to one word, "reviewed" or "commented on",
 *   shown only when they came after the last state change ("opened and
 *   reviewed PR") or there was no state change ("reviewed PR"); other
 *   actions there (assigned, unlabeled) name themselves ("unlabeled issue");
 * - an issue's close is dropped when a PR merged in the same repo names it
 *   in its title (`fix(#1135): ...`), since the PR's row already says so.
 *
 * Events about neither a PR nor an issue (releases, stars) stay a row each.
 *
 * @param events - Trimmed GitHub events, in any order.
 * @returns Rows, newest first.
 */
export function groupGHEvents(events: GHEvent[]): GHRow[] {
  const shown = events.filter(isHeartbeatGHEvent)

  // A PR's title may arrive on any of its events (the route looks titles up
  // for only some), so gather them before checking which merges name issues.
  const prTitles = new Map<string, string>()
  const mergedPRs: GHEvent[] = []
  for (const e of shown) {
    const n = e.payload.pull_request?.number
    if (!n || !GH_PR_EVENT_TYPES.has(e.type)) continue
    if (e.payload.pull_request?.title) prTitles.set(`${e.repo.name}#${n}`, e.payload.pull_request.title)
    if (e.type === 'PullRequestEvent' && e.payload.action === 'merged') mergedPRs.push(e)
  }
  const closedByPR = new Set<string>()
  for (const e of mergedPRs) {
    const title = prTitles.get(`${e.repo.name}#${e.payload.pull_request!.number}`) ?? ''
    for (const m of title.matchAll(/#(\d+)/g)) closedByPR.add(`${e.repo.name}#issue${m[1]}`)
  }

  const groups = new Map<string, { item: { kind: 'PR' | 'issue'; number: number }; events: GHEvent[] }>()
  const rows: GHRow[] = []
  for (const e of shown) {
    const ts = new Date(e.created_at).getTime()
    if (Number.isNaN(ts)) continue
    const item = ghItem(e)
    if (!item) {
      rows.push({ ts, repo: e.repo.name, ...formatGHAction(e), href: getGHHref(e) })
      continue
    }
    const key = `${e.repo.name}#${item.kind === 'PR' ? 'pr' : 'issue'}${item.number}`
    if (e.type === 'IssuesEvent' && e.payload.action === 'closed' && closedByPR.has(key)) continue
    const group = groups.get(key) ?? { item, events: [] }
    group.events.push(e)
    groups.set(key, group)
  }

  for (const { item, events: group } of groups.values()) {
    group.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    const newest = group.at(-1)!
    const isLifecycle = (e: GHEvent) => (e.type === 'PullRequestEvent' || e.type === 'IssuesEvent') && LIFECYCLE_ACTIONS.has(e.payload.action)
    const actions: string[] = []
    for (const e of group.filter(isLifecycle)) {
      if (actions.at(-1) !== e.payload.action) actions.push(e.payload.action!)
    }
    // The row sits at the newest event's time, so say what happened after the
    // last state change: "opened and reviewed PR". A review outranks a
    // comment, and anything else (assigned, unlabeled) names its own action.
    const lastLifecycle = group.findLastIndex(isLifecycle)
    const after = group.slice(lastLifecycle + 1)
    if (after.length) {
      const words = after.map(trailingWord)
      actions.push(['reviewed', 'commented on'].find(w => words.includes(w)) ?? words.at(-1)!)
    }
    const verb = `${joinWords(actions)} ${item.kind}`
    const title = [...group].reverse().map(e => e.payload.pull_request?.title ?? e.payload.issue?.title).find(Boolean)
    const base = `https://github.com/${newest.repo.name}`
    rows.push({
      ts: new Date(newest.created_at).getTime(),
      repo: newest.repo.name,
      verb,
      rest: withTitle(`#${item.number}`, title),
      href: `${base}/${item.kind === 'PR' ? 'pull' : 'issues'}/${item.number}`,
    })
  }

  return rows.sort((a, b) => b.ts - a.ts)
}

export function extractDrupalProject(url: string): string {
  const match = url.match(/\/project\/([^/]+)\//)
  return match ? `drupal/${match[1]}` : 'drupal.org'
}

export function extractDrupalMRProject(webUrl: string): string {
  const match = webUrl.match(/git\.drupalcode\.org\/project\/([^/]+)/)
  return match ? `drupal/${match[1]}` : 'drupal.org'
}

/**
 * Reads the merge request number from a GitLab MR URL.
 *
 * @param webUrl - e.g. https://git.drupalcode.org/project/x/-/merge_requests/70
 * @returns "!70", or `''` if the URL has no number.
 */
export function drupalMRRef(webUrl: string): string {
  const match = webUrl.match(/\/merge_requests\/(\d+)/)
  return match ? `!${match[1]}` : ''
}

export function parseDrupalRelease(title: string): { module: string; version: string } {
  const i = title.lastIndexOf(' ')
  if (i === -1) return { module: title, version: '' }
  return { module: title.slice(0, i), version: title.slice(i + 1) }
}

interface ActivityWithTs extends Activity {
  ts: number
}

/** Repository column for /dev/null rows. */
export const DEVNULL_REPO = 'dev-null.sh/@Decipher'

/**
 * Merges every Heartbeat source into rows, newest first, at most 30.
 *
 * @param ghEvents - Trimmed GitHub events from `/api/activity-gh`.
 * @param drupalComments - drupal.org comments.
 * @param drupalReleases - drupal.org releases.
 * @param drupalMRs - git.drupalcode.org merge requests.
 * @param devnullPosts - /dev/null posts from `/api/activity-devnull`.
 * @returns Rows carrying an ISO `at` and a short absolute `when`.
 */
export function mergeActivity(
  ghEvents: GHEvent[] | null,
  drupalComments: DrupalListResponse<DrupalComment> | null,
  drupalReleases: DrupalListResponse<DrupalRelease> | null,
  drupalMRs: DrupalMR[] | null,
  devnullPosts: DevNullPost[] | null = null,
): Activity[] {
  const items: ActivityWithTs[] = []

  function push(ts: number, row: Omit<Activity, 'when' | 'at'>) {
    if (Number.isNaN(ts)) return
    const at = new Date(ts).toISOString()
    items.push({ ts, at, when: formatShortDate(at), ...row })
  }

  for (const { ts, ...row } of groupGHEvents(ghEvents ?? [])) {
    push(ts, { ...row, source: 'GH' })
  }

  for (const comment of drupalComments?.list ?? []) {
    push(Number(comment.created) * 1000, {
      repo: extractDrupalProject(comment.url),
      verb: 'commented',
      rest: 'on issue',
      source: 'D.O',
      href: comment.url,
    })
  }

  for (const release of drupalReleases?.list ?? []) {
    const { module, version } = parseDrupalRelease(release.title)
    push(Number(release.created) * 1000, {
      repo: `drupal/${module}`,
      verb: 'released',
      rest: version,
      source: 'D.O',
      href: `https://www.drupal.org/project/${module}`,
    })
  }

  for (const mr of drupalMRs ?? []) {
    const verb = mr.state === 'merged' ? 'merged MR' : mr.state === 'closed' ? 'closed MR' : 'opened MR'
    push(new Date(mr.created_at).getTime(), {
      repo: extractDrupalMRProject(mr.web_url),
      verb,
      rest: withTitle(drupalMRRef(mr.web_url), mr.title),
      source: 'D.O',
      href: mr.web_url,
    })
  }

  for (const post of devnullPosts ?? []) {
    push(new Date(post.published).getTime(), {
      repo: DEVNULL_REPO,
      verb: 'posted',
      rest: post.text,
      source: '/DEV/NULL',
      href: post.url,
    })
  }

  return items
    .sort((a, b) => b.ts - a.ts)
    .slice(0, 30)
    .map(({ ts: _ts, ...row }) => row)
}

const DRUPAL_UID = 103796

/**
 * Live Heartbeat data: GitHub, drupal.org, git.drupalcode.org and /dev/null,
 * merged into rows. Fetched at prerender; `refreshLive` fetches every
 * source on the client.
 *
 * @returns `{ activity, refreshLive }`.
 */
export function useActivity() {
  const { data: ghEvents, refresh: refreshGH } = useFetch<GHEvent[]>(
    '/api/activity-gh',
  )
  // Server-side because the feed sends no CORS header. Prerendered like the
  // GitHub source, and refreshed with it on the client.
  const { data: devnullPosts, refresh: refreshDevNull } = useFetch<DevNullPost[]>(
    '/api/activity-devnull',
  )
  const { data: drupalComments, refresh: refreshComments } = useFetch<DrupalListResponse<DrupalComment>>(
    `https://www.drupal.org/api-d7/comment.json?author=${DRUPAL_UID}&sort=created&direction=DESC&limit=50`,
    { transform: transformDrupalComments },
  )
  const { data: drupalReleases, refresh: refreshReleases } = useFetch<DrupalListResponse<DrupalRelease>>(
    `https://www.drupal.org/api-d7/node.json?type=project_release&author=${DRUPAL_UID}&sort=created&direction=DESC&limit=50`,
    { transform: transformDrupalReleases },
  )
  const { data: drupalMRs, refresh: refreshMRs } = useFetch<DrupalMR[]>(
    'https://git.drupalcode.org/api/v4/merge_requests?author_username=deciphered&state=all&per_page=100&scope=all',
    { transform: transformDrupalMRs },
  )

  function refreshLive() {
    refreshGH()
    refreshComments()
    refreshReleases()
    refreshMRs()
    refreshDevNull()
  }

  const activity = computed<Activity[]>(() =>
    mergeActivity(
      ghEvents.value ?? null,
      drupalComments.value ?? null,
      drupalReleases.value ?? null,
      drupalMRs.value ?? null,
      devnullPosts.value ?? null,
    ),
  )

  return { activity, refreshLive }
}
