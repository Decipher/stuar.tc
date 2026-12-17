import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { createSSRApp, h, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mountSuspended, mockNuxtImport } from '@nuxt/test-utils/runtime'
import type { Activity } from '~/data/activity'
import type { Module } from '~/data/modules'
import type { Stat } from '~/data/stats'
import type { DrupalCon } from '~/data/drupalcons'
import type { NpmModule } from '~/composables/useNpmPackages'
import AppActivityFeed from '~/components/AppActivityFeed.vue'
import AppModuleList from '~/components/AppModuleList.vue'
import AppContributionHeatmap from '~/components/AppContributionHeatmap.vue'
import AppStatBand from '~/components/AppStatBand.vue'
import AppDrupalConList from '~/components/AppDrupalConList.vue'
import AppFlagshipDruxt from '~/components/AppFlagshipDruxt.vue'
import AppOSSProfiles from '~/components/AppOSSProfiles.vue'

const mockStaticActivity = vi.hoisted(() => ({
  arr: [
    { when: '1d', repo: 'druxt/druxt', action: 'released v2.0', href: 'https://github.com/druxt/druxt' },
  ] as Activity[],
}))

vi.mock('~/data/activity', () => ({ activity: mockStaticActivity.arr }))

const activityData = ref<Activity[]>([])
const modulesData = ref<Module[]>([])
const totalCountData = ref<number>(0)
const coMaintainedData = ref<Module[]>([])
const npmPackagesData = ref<NpmModule[]>([])
const cellsData = ref<number[]>([])
const statsData = ref<Stat[]>([])
const drupalConsData = ref<DrupalCon[]>([])
const githubStatData = ref<string | null>(null)
const drupalStatData = ref<string | null>(null)
const npmStatData = ref<string | null>(null)
const showFilteredData = ref(false)
const noop = () => {}

mockNuxtImport('useLazyRefresh', () => (cb: () => void) => { cb(); return { target: ref(null) } })
mockNuxtImport('useActivity', () => () => ({ activity: activityData, refreshLive: noop }))
mockNuxtImport('useModules', () => () => ({ modules: modulesData, totalCount: totalCountData, totalDrupalStars: ref(0), refreshLive: noop }))
mockNuxtImport('useCoMaintainedModules', () => () => ({ modules: coMaintainedData, refreshLive: noop }))
mockNuxtImport('useNpmPackages', () => () => ({ packages: npmPackagesData, refreshLive: noop }))
mockNuxtImport('useContributions', () => () => ({ cells: cellsData, refreshLive: noop }))
mockNuxtImport('useStats', () => () => ({ stats: statsData, refreshLive: noop }))
mockNuxtImport('useDrupalCons', () => () => ({ drupalcons: drupalConsData, refreshLive: noop }))
mockNuxtImport('useDevPrefs', () => () => ({ showFiltered: showFilteredData }))
mockNuxtImport('useOSSProfiles', () => () => ({
  githubStat: githubStatData,
  drupalStat: drupalStatData,
  npmStat: npmStatData,
  refreshLive: noop,
}))

describe('AppActivityFeed', () => {
  beforeEach(() => {
    activityData.value = []
    mockStaticActivity.arr.length = 0
    mockStaticActivity.arr.push(
      { when: '1d', repo: 'druxt/druxt', action: 'released v2.0', href: 'https://github.com/druxt/druxt' },
    )
  })

  it('renders activity rows with fallback data', async () => {
    const wrapper = await mountSuspended(AppActivityFeed)
    expect(wrapper.findAllComponents({ name: 'SCActivityRow' }).length).toBeGreaterThan(0)
  })

  it('renders live activity rows when data is available', async () => {
    activityData.value = [
      { when: '1h', repo: 'druxt/druxt', action: 'pushed 3 commits', href: 'https://github.com/druxt/druxt' },
    ]
    const wrapper = await mountSuspended(AppActivityFeed)
    expect(wrapper.findAllComponents({ name: 'SCActivityRow' }).length).toBe(1)
  })

  describe('row times', () => {
    const live: Activity[] = [
      { when: 'Oct 23', at: '2026-10-23T09:00:00.000Z', repo: 'dev-null.sh/@Decipher', verb: 'posted', rest: 'Hello world.', source: '/DEV/NULL' },
      { when: '1d', repo: 'druxt/druxt', verb: 'released', rest: 'v1', source: 'GH' },
    ]
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] })
      vi.setSystemTime(new Date('2026-10-23T09:03:00.000Z'))
      activityData.value = live
    })
    afterEach(() => vi.useRealTimers())

    it('server-renders the absolute date inside <time datetime>', async () => {
      const html = await renderToString(createSSRApp({ render: () => h(AppActivityFeed) }))
      expect(html).toContain('<time datetime="2026-10-23T09:00:00.000Z"')
      expect(html).toMatch(/<time [^>]*>Oct 23<\/time>/)
      expect(html).not.toContain('>3m<')
    })

    it('switches to a relative age after mount and re-ticks every minute', async () => {
      const wrapper = await mountSuspended(AppActivityFeed)
      const time = () => wrapper.find('time')
      expect(time().attributes('datetime')).toBe('2026-10-23T09:00:00.000Z')
      expect(time().text()).toBe('3m')

      vi.setSystemTime(new Date('2026-10-23T11:03:00.000Z'))
      vi.advanceTimersByTime(60_000)
      await wrapper.vm.$nextTick()
      expect(time().text()).toBe('2h')

      // Rows without `at` (the static fallback) keep their label.
      expect(wrapper.findAllComponents({ name: 'SCActivityRow' })[1]!.props('when')).toBe('1d')
      wrapper.unmount()
    })
  })

  it('renders skeleton when no live or static data available', async () => {
    mockStaticActivity.arr.length = 0
    activityData.value = []
    const wrapper = await mountSuspended(AppActivityFeed)
    expect(wrapper.findComponent({ name: 'SCAppSkeleton' }).exists()).toBe(true)
    expect(wrapper.findAllComponents({ name: 'SCActivityRow' }).length).toBe(0)
  })
})

describe('AppModuleList', () => {
  beforeEach(() => {
    modulesData.value = []
    totalCountData.value = 0
    coMaintainedData.value = []
    npmPackagesData.value = []
    showFilteredData.value = false
  })

  it('renders module rows with fallback Drupal data', async () => {
    const wrapper = await mountSuspended(AppModuleList)
    expect(wrapper.findAllComponents({ name: 'SCModuleRow' }).length).toBeGreaterThan(0)
  })

  it('renders live Drupal module rows', async () => {
    modulesData.value = [
      { name: 'File (Field) Paths', machine: 'filefield_paths', installs: '30,463', percent: 100, sortKey: 30463 },
    ]
    const wrapper = await mountSuspended(AppModuleList)
    expect(wrapper.findAllComponents({ name: 'SCModuleRow' }).length).toBe(1)
  })

  it('renders npm packages when available', async () => {
    npmPackagesData.value = [
      { name: 'druxt', machine: 'druxt', installs: '2,968/mo', percent: 100, href: 'https://www.npmjs.com/package/druxt', sortKey: 2968 },
    ]
    const wrapper = await mountSuspended(AppModuleList)
    expect(wrapper.findAllComponents({ name: 'SCModuleRow' }).length).toBeGreaterThan(1)
  })

  it('passes stars prop to SCModuleRow for npm packages with star counts', async () => {
    npmPackagesData.value = [
      { name: 'druxt', machine: 'druxt', installs: '2,968/mo', percent: 100, href: 'https://www.npmjs.com/package/druxt', sortKey: 2968, stars: '312' },
    ]
    const wrapper = await mountSuspended(AppModuleList)
    const npmBtn = wrapper.findAll('button').find(b => b.text() === 'npm')
    await npmBtn!.trigger('click')
    const rows = wrapper.findAllComponents({ name: 'SCModuleRow' })
    expect(rows[0]!.props('stars')).toBe('312')
  })

  it('filters to npm only when npm filter is active', async () => {
    modulesData.value = [
      { name: 'File (Field) Paths', machine: 'filefield_paths', installs: '30,463', percent: 100, sortKey: 30463 },
    ]
    npmPackagesData.value = [
      { name: 'druxt', machine: 'druxt', installs: '2,968/mo', percent: 100, href: 'https://www.npmjs.com/package/druxt', sortKey: 2968 },
    ]
    const wrapper = await mountSuspended(AppModuleList)
    const npmBtn = wrapper.findAll('button').find(b => b.text() === 'npm')
    await npmBtn!.trigger('click')
    expect(wrapper.findAllComponents({ name: 'SCModuleRow' }).length).toBe(1)
    expect(wrapper.text()).toContain('druxt')
    expect(wrapper.text()).not.toContain('File (Field) Paths')
  })

  it('filters to drupal only when drupal filter is active', async () => {
    modulesData.value = [
      { name: 'File (Field) Paths', machine: 'filefield_paths', installs: '30,463', percent: 100, sortKey: 30463 },
    ]
    npmPackagesData.value = [
      { name: 'druxt', machine: 'druxt', installs: '2,968/mo', percent: 100, href: 'https://www.npmjs.com/package/druxt', sortKey: 2968 },
    ]
    const wrapper = await mountSuspended(AppModuleList)
    const drupalBtn = wrapper.findAll('button').find(b => b.text() === 'drupal')
    await drupalBtn!.trigger('click')
    expect(wrapper.findAllComponents({ name: 'SCModuleRow' }).length).toBe(1)
    expect(wrapper.text()).toContain('File (Field) Paths')
    expect(wrapper.text()).not.toContain('druxt')
  })

  it('filters to co-maint only when co-maint filter is active', async () => {
    modulesData.value = [
      { name: 'File (Field) Paths', machine: 'filefield_paths', installs: '30,463', percent: 100, sortKey: 30463 },
    ]
    coMaintainedData.value = [
      { name: 'Decoupled Router', machine: 'decoupled_router', installs: '8,773', percent: 100, sortKey: 8773 },
    ]
    npmPackagesData.value = [
      { name: 'druxt', machine: 'druxt', installs: '2,968/mo', percent: 100, href: 'https://www.npmjs.com/package/druxt', sortKey: 2968 },
    ]
    const wrapper = await mountSuspended(AppModuleList)
    const coBtn = wrapper.findAll('button').find(b => b.text() === 'co-maint')
    await coBtn!.trigger('click')
    expect(wrapper.findAllComponents({ name: 'SCModuleRow' }).length).toBe(1)
    expect(wrapper.text()).toContain('Decoupled Router')
    expect(wrapper.text()).not.toContain('File (Field) Paths')
    expect(wrapper.text()).not.toContain('druxt')
  })

  it('shows co-maintained modules in all filter', async () => {
    modulesData.value = [
      { name: 'File (Field) Paths', machine: 'filefield_paths', installs: '30,463', percent: 100, sortKey: 30463 },
    ]
    coMaintainedData.value = [
      { name: 'Decoupled Router', machine: 'decoupled_router', installs: '8,773', percent: 100, sortKey: 8773 },
    ]
    const wrapper = await mountSuspended(AppModuleList)
    const rows = wrapper.findAllComponents({ name: 'SCModuleRow' })
    expect(rows.length).toBe(2)
    expect(wrapper.text()).toContain('File (Field) Paths')
    expect(wrapper.text()).toContain('Decoupled Router')
  })

  it('blends all types sorted by sortKey in all filter', async () => {
    modulesData.value = [
      { name: 'File (Field) Paths', machine: 'filefield_paths', installs: '30,463', percent: 100, sortKey: 30463 },
    ]
    coMaintainedData.value = [
      { name: 'Decoupled Router', machine: 'decoupled_router', installs: '8,773', percent: 100, sortKey: 8773 },
    ]
    npmPackagesData.value = [
      { name: 'druxt', machine: 'druxt', installs: '50,000', percent: 100, href: 'https://www.npmjs.com/package/druxt', sortKey: 50000 },
    ]
    const wrapper = await mountSuspended(AppModuleList)
    const text = wrapper.text()
    const druxtPos = text.indexOf('druxt')
    const ffpPos = text.indexOf('File (Field) Paths')
    const drPos = text.indexOf('Decoupled Router')
    // druxt (50k) should appear before File (Field) Paths (30k) before Decoupled Router (8k)
    expect(druxtPos).toBeLessThan(ffpPos)
    expect(ffpPos).toBeLessThan(drPos)
  })

  it('filters out items with fewer than 100 installs/downloads across all types', async () => {
    modulesData.value = [
      { name: 'File (Field) Paths', machine: 'filefield_paths', installs: '30,463', percent: 100, sortKey: 30463 },
      { name: 'Tiny Module', machine: 'tiny_module', installs: '50', percent: 1, sortKey: 50 },
    ]
    npmPackagesData.value = [
      { name: 'druxt', machine: 'druxt', installs: '2,968/mo', percent: 100, href: 'https://www.npmjs.com/package/druxt', sortKey: 2968 },
      { name: 'micro-pkg', machine: 'micro-pkg', installs: '0/mo', percent: 0, href: 'https://www.npmjs.com/package/micro-pkg', sortKey: 0 },
    ]
    const wrapper = await mountSuspended(AppModuleList)
    expect(wrapper.text()).toContain('File (Field) Paths')
    expect(wrapper.text()).toContain('druxt')
    expect(wrapper.text()).not.toContain('Tiny Module')
    expect(wrapper.text()).not.toContain('micro-pkg')
  })

  it('shows sub-100 items faded when showFiltered is true', async () => {
    modulesData.value = [
      { name: 'File (Field) Paths', machine: 'filefield_paths', installs: '30,463', percent: 100, sortKey: 30463 },
      { name: 'Tiny Module', machine: 'tiny_module', installs: '50', percent: 1, sortKey: 50 },
    ]
    showFilteredData.value = true
    const wrapper = await mountSuspended(AppModuleList)
    expect(wrapper.text()).toContain('Tiny Module')
    const fadedWrappers = wrapper.findAll('.opacity-30')
    expect(fadedWrappers.length).toBe(1)
    expect(fadedWrappers[0]!.text()).toContain('Tiny Module')
  })

  it('normal items do not get opacity-30 class', async () => {
    modulesData.value = [
      { name: 'File (Field) Paths', machine: 'filefield_paths', installs: '30,463', percent: 100, sortKey: 30463 },
    ]
    showFilteredData.value = true
    const wrapper = await mountSuspended(AppModuleList)
    expect(wrapper.findAll('.opacity-30').length).toBe(0)
  })
})

describe('AppContributionHeatmap', () => {
  beforeEach(() => { cellsData.value = [] })

  it('renders heatmap with PRNG fallback when no live cells', async () => {
    const wrapper = await mountSuspended(AppContributionHeatmap)
    expect(wrapper.findComponent({ name: 'SCContributionHeatmap' }).exists()).toBe(true)
  })

  it('passes live cells to heatmap when available', async () => {
    cellsData.value = Array.from({ length: 52 * 7 }, (_, i) => i % 4)
    const wrapper = await mountSuspended(AppContributionHeatmap)
    expect(wrapper.findComponent({ name: 'SCContributionHeatmap' }).exists()).toBe(true)
  })
})

describe('AppStatBand', () => {
  it('renders stat band', async () => {
    statsData.value = [{ value: '99', label: 'test stat' }]
    const wrapper = await mountSuspended(AppStatBand)
    expect(wrapper.findComponent({ name: 'SCStatBand' }).exists()).toBe(true)
  })
})

describe('AppDrupalConList', () => {
  beforeEach(() => { drupalConsData.value = [] })

  it('renders DrupalCon cards with fallback data', async () => {
    const wrapper = await mountSuspended(AppDrupalConList)
    expect(wrapper.findAllComponents({ name: 'SCDrupalConCard' }).length).toBeGreaterThan(0)
  })

  it('renders live DrupalCon cards when data is available', async () => {
    drupalConsData.value = [{ year: '2021', city: 'Europe' }]
    const wrapper = await mountSuspended(AppDrupalConList)
    expect(wrapper.findAllComponents({ name: 'SCDrupalConCard' }).length).toBe(1)
  })

  // The lazy-refresh ref needs a wrapper element. When the grid lived on the
  // page instead, that wrapper became the grid's only item: every card
  // stacked in one 150px column and its h-full stretched it to the height of
  // the whole list.
  it('is itself the grid, so each card is a grid item', async () => {
    const wrapper = await mountSuspended(AppDrupalConList)
    expect(wrapper.element.classList.contains('grid')).toBe(true)
    const card = wrapper.findComponent({ name: 'SCDrupalConCard' })
    expect(card.element.parentElement).toBe(wrapper.element)
  })
})

describe('AppOSSProfiles', () => {
  beforeEach(() => {
    githubStatData.value = null
    drupalStatData.value = null
    npmStatData.value = null
  })

  it('renders fallback stats when data is not loaded', async () => {
    const wrapper = await mountSuspended(AppOSSProfiles)
    expect(wrapper.text()).toContain('150+ repos')
    expect(wrapper.text()).toContain('~30 modules')
    expect(wrapper.text()).toContain('25+ packages')
  })

  it('renders live stats when data is loaded', async () => {
    githubStatData.value = '40 repos · 480 ★'
    drupalStatData.value = '170 modules · 3.8k ★'
    npmStatData.value = '25 packages'
    const wrapper = await mountSuspended(AppOSSProfiles)
    expect(wrapper.text()).toContain('40 repos · 480 ★')
    expect(wrapper.text()).toContain('170 modules · 3.8k ★')
    expect(wrapper.text()).toContain('25 packages')
  })

  it('renders correct platform names and handles', async () => {
    const wrapper = await mountSuspended(AppOSSProfiles)
    expect(wrapper.text()).toContain('GitHub')
    expect(wrapper.text()).toContain('@Decipher')
    expect(wrapper.text()).toContain('Drupal.org')
    expect(wrapper.text()).toContain('deciphered')
    expect(wrapper.text()).toContain('npm')
    expect(wrapper.text()).toContain('~deciphered')
  })
})

describe('AppFlagshipDruxt', () => {
  it('renders DruxtJS flagship card with key content', async () => {
    const wrapper = await mountSuspended(AppFlagshipDruxt)
    expect(wrapper.text()).toContain('DruxtJS')
    expect(wrapper.text()).toContain('Flagship framework')
    expect(wrapper.text()).toContain('Splash Award')
  })
})
