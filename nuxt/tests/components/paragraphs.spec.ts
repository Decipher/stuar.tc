import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mountSuspended, mockNuxtImport } from '@nuxt/test-utils/runtime'
import type { Paragraph } from '~/utils/druxtParagraph'
import AppDruxtParagraph from '~/components/AppDruxtParagraph.vue'
import AppDruxtParagraphCard from '~/components/AppDruxtParagraphCard.vue'
import AppDruxtParagraphCardGroup from '~/components/AppDruxtParagraphCardGroup.vue'
import AppDruxtParagraphCode from '~/components/AppDruxtParagraphCode.vue'
import AppDruxtParagraphJumbotron from '~/components/AppDruxtParagraphJumbotron.vue'
import AppDruxtParagraphLink from '~/components/AppDruxtParagraphLink.vue'
import AppDruxtParagraphMedia from '~/components/AppDruxtParagraphMedia.vue'
import AppDruxtParagraphRepository from '~/components/AppDruxtParagraphRepository.vue'
import AppDruxtParagraphSection from '~/components/AppDruxtParagraphSection.vue'
import AppDruxtParagraphStackblitz from '~/components/AppDruxtParagraphStackblitz.vue'
import AppDruxtParagraphTextFormatted from '~/components/AppDruxtParagraphTextFormatted.vue'

const { trackStackblitz } = vi.hoisted(() => ({ trackStackblitz: vi.fn() }))
mockNuxtImport('useStackblitzTracking', () => () => ({ track: trackStackblitz }))

describe('AppDruxtParagraph', () => {
  it('dispatches to the renderer matching the paragraph type', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraph, {
      props: { paragraph: { type: 'code', code: 'echo hi' } as Paragraph },
    })
    expect(wrapper.text()).toContain('echo hi')
  })

  it('dispatches link paragraphs to the link renderer', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraph, {
      props: { paragraph: { type: 'link', link: { href: '/about', label: 'About' } } as Paragraph },
    })
    expect(wrapper.text()).toContain('About')
  })
})

describe('AppDruxtParagraphCard', () => {
  it('renders as a plain div with a placeholder swatch when there is no image or link', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraphCard, {
      props: { paragraph: { type: 'card', description: 'Just text.' } },
    })
    expect(wrapper.element.tagName).toBe('DIV')
    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.find('h4').exists()).toBe(false)
    expect(wrapper.text()).toContain('Just text.')
  })

  it('renders an internal NuxtLink with image and title, using a plain arrow', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraphCard, {
      props: {
        paragraph: {
          type: 'card',
          title: 'Card title',
          description: 'Description.',
          image: { src: '/img.png', alt: 'alt text', width: 100, height: 80 },
          link: { href: '/internal', label: 'Read more' },
        },
      },
    })
    const link = wrapper.find('a')
    expect(link.attributes('href')).toBe('/internal')
    expect(link.attributes('target')).toBeUndefined()
    expect(wrapper.find('img').attributes('src')).toBe('/img.png')
    expect(wrapper.find('h4').text()).toBe('Card title')
    expect(wrapper.text()).toContain('Read more')
    expect(wrapper.text()).toContain('→')
  })

  it('renders an external link with target=_blank and a ↗ arrow', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraphCard, {
      props: {
        paragraph: {
          type: 'card',
          description: 'Description.',
          link: { href: 'https://example.com', label: 'Visit' },
        },
      },
    })
    const link = wrapper.find('a')
    expect(link.attributes('target')).toBe('_blank')
    expect(link.attributes('rel')).toBe('noopener')
    expect(wrapper.text()).toContain('↗')
  })
})

describe('AppDruxtParagraphCardGroup', () => {
  it('renders a card for each entry in paragraph.cards', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraphCardGroup, {
      props: {
        paragraph: {
          type: 'card_group',
          cards: [
            { type: 'card', description: 'First card.' },
            { type: 'card', description: 'Second card.' },
          ],
        },
      },
    })
    expect(wrapper.text()).toContain('First card.')
    expect(wrapper.text()).toContain('Second card.')
  })
})

describe('AppDruxtParagraphCode', () => {
  it('passes the code and filename through to SCCodeBlock', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraphCode, {
      props: { paragraph: { type: 'code', title: 'example.php', code: '<?php echo 1;' } },
    })
    expect(wrapper.text()).toContain('<?php echo 1;')
    expect(wrapper.text()).toContain('example.php')
  })

  it('renders without a filename when the paragraph has no title', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraphCode, {
      props: { paragraph: { type: 'code', code: 'no filename here' } },
    })
    expect(wrapper.text()).toContain('no filename here')
  })

  it('renders stored Prism markup, and labels it with the language', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraphCode, {
      props: {
        paragraph: {
          type: 'code',
          language: 'js',
          code: 'const a = 1',
          highlighted: '<span class="token keyword">const</span> a = 1',
        },
      },
    })
    const code = wrapper.find('code')
    expect(code.classes()).toContain('language-js')
    expect(code.html()).toContain('token keyword')
  })
})

describe('AppDruxtParagraphJumbotron', () => {
  it('renders a title and recurses into nested paragraph content', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraphJumbotron, {
      props: {
        paragraph: {
          type: 'jumbotron',
          title: 'Heads up',
          content: [{ type: 'code', code: 'nested code' }],
        },
      },
    })
    expect(wrapper.find('h4').text()).toBe('Heads up')
    expect(wrapper.text()).toContain('nested code')
  })

  it('omits the heading when the paragraph has no title', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraphJumbotron, {
      props: { paragraph: { type: 'jumbotron', content: [] } },
    })
    expect(wrapper.find('h4').exists()).toBe(false)
  })
})

describe('AppDruxtParagraphLink', () => {
  it('renders an internal link with a plain arrow', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraphLink, {
      props: { paragraph: { type: 'link', link: { href: '/writing', label: 'Read the blog' } } },
    })
    expect(wrapper.text()).toContain('Read the blog →')
    expect(wrapper.find('a').attributes('target')).toBeUndefined()
  })

  it('renders an external link with target=_blank and a ↗ arrow', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraphLink, {
      props: { paragraph: { type: 'link', link: { href: 'https://github.com/Decipher', label: 'GitHub' } } },
    })
    expect(wrapper.text()).toContain('GitHub ↗')
    expect(wrapper.find('a').attributes('target')).toBe('_blank')
    expect(wrapper.find('a').attributes('rel')).toBe('noopener')
  })
})

describe('AppDruxtParagraphMedia', () => {
  it('passes image fields through to SCImageLightbox', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraphMedia, {
      props: {
        paragraph: {
          type: 'media',
          src: '/photo.jpg',
          alt: 'A photo',
          width: 640,
          height: 480,
          caption: 'A caption',
        },
      },
    })
    expect(wrapper.find('img').attributes('src')).toBe('/photo.jpg')
    expect(wrapper.find('img').attributes('alt')).toBe('A photo')
    expect(wrapper.text()).toContain('A caption')
  })
})

describe('AppDruxtParagraphRepository', () => {
  it('renders only the source link for a minimal, non-sponsor-eligible repository', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraphRepository, {
      props: {
        paragraph: {
          type: 'repository',
          description: '<p>Some repo.</p>',
          url: 'https://github.com/someone-else/project',
          gitpod: false,
        },
      },
    })
    expect(wrapper.text()).toContain('View source ↗')
    expect(wrapper.text()).not.toContain('Open in Gitpod')
    expect(wrapper.text()).not.toContain('View on Drupal.org')
    expect(wrapper.text()).not.toContain('Sponsor')
    expect(wrapper.html()).toContain('Some repo.')
  })

  it('renders Gitpod, Drupal.org, and Sponsor links when eligible', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraphRepository, {
      props: {
        paragraph: {
          type: 'repository',
          description: '<p>Druxt core.</p>',
          url: 'https://github.com/Druxt/druxt',
          gitpod: true,
          drupalUrl: 'https://www.drupal.org/project/druxt',
        },
      },
    })
    expect(wrapper.text()).toContain('Open in Gitpod ↗')
    expect(wrapper.text()).toContain('View on Drupal.org ↗')
    expect(wrapper.text()).toContain('Sponsor ↗')
    const gitpodLink = wrapper.findAll('a').find(a => a.attributes('href')?.startsWith('https://gitpod.io/#'))
    expect(gitpodLink?.attributes('href')).toBe('https://gitpod.io/#https://github.com/Druxt/druxt')
  })

  it('adds UTM campaign params to the sponsor link for eligible repos', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraphRepository, {
      props: {
        paragraph: {
          type: 'repository',
          description: '<p>Druxt core.</p>',
          url: 'https://github.com/Druxt/druxt',
          gitpod: false,
        },
      },
    })
    const sponsorLink = wrapper.findAll('a').find(a => a.text().includes('Sponsor'))
    expect(sponsorLink).toBeTruthy()
    const href = sponsorLink!.attributes('href')!
    expect(href).toContain('utm_source=stuar.tc')
    expect(href).toContain('utm_medium=web')
    expect(href).toContain('utm_campaign=sponsor')
    expect(href).toContain('utm_content=article-repo-card')
  })

  it('fires sponsor_click tracking when the sponsor button is clicked', async () => {
    window.dataLayer = []
    const wrapper = await mountSuspended(AppDruxtParagraphRepository, {
      props: {
        paragraph: {
          type: 'repository',
          description: '<p>Druxt core.</p>',
          url: 'https://github.com/Druxt/druxt',
          gitpod: false,
        },
      },
    })
    const sponsorLink = wrapper.findAll('a').find(a => a.text().includes('Sponsor'))
    expect(sponsorLink).toBeTruthy()
    await sponsorLink!.trigger('click')
    // Dispatch goes through nuxt-gtag, never onto the queue directly: gtag.js
    // ignores array literals, so a direct push delivers nothing to GA4. See
    // tests/composables/useSponsorTracking.spec.ts.
    expect(window.dataLayer).toHaveLength(0)
  })

  it('does not offer a sponsor link for a github.com URL outside the eligible owners', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraphRepository, {
      props: {
        paragraph: {
          type: 'repository',
          description: '<p>Third party.</p>',
          url: 'https://github.com/some-other-org/thing',
          gitpod: false,
        },
      },
    })
    expect(wrapper.text()).not.toContain('Sponsor')
  })

  it('applies the theme-accent chip classes to the prose container', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraphRepository, {
      props: {
        paragraph: {
          type: 'repository',
          description: '<p>Repo with <code>inline code</code>.</p>',
          url: 'https://github.com/someone/project',
          gitpod: false,
        },
      },
    })
    const proseDiv = wrapper.find('.prose')
    expect(proseDiv.attributes('class')).toContain('prose-code:text-primary')
    expect(proseDiv.attributes('class')).toContain(
      'prose-code:bg-[color-mix(in_oklab,var(--ui-primary)_12%,var(--ui-bg-muted))]',
    )
  })
})

describe('AppDruxtParagraphSection', () => {
  it('renders regions named first/second side by side', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraphSection, {
      props: {
        paragraph: {
          type: 'section',
          title: 'Two columns',
          layout: 'layout_twocol',
          regions: {
            first: [{ type: 'code', code: 'left' }],
            second: [{ type: 'code', code: 'right' }],
          },
        },
      },
    })
    expect(wrapper.find('h3').text()).toBe('Two columns')
    expect(wrapper.text()).toContain('left')
    expect(wrapper.text()).toContain('right')
    expect(wrapper.find('.grid').exists()).toBe(true)
  })

  it('flattens non first/second regions into a single stacked column', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraphSection, {
      props: {
        paragraph: {
          type: 'section',
          layout: 'layout_onecol',
          regions: {
            content: [{ type: 'code', code: 'only region' }],
          },
        },
      },
    })
    expect(wrapper.find('h3').exists()).toBe(false)
    expect(wrapper.text()).toContain('only region')
  })
})

describe('AppDruxtParagraphTextFormatted', () => {
  it('renders inline code and applies the theme-accent chip classes', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraphTextFormatted, {
      props: {
        paragraph: {
          type: 'text_formatted',
          html: '<p>Inline <code>code</code> chip.</p>',
        },
      },
    })
    expect(wrapper.find('code').exists()).toBe(true)
    expect(wrapper.text()).toContain('code')
    const proseDiv = wrapper.find('.prose')
    expect(proseDiv.attributes('class')).toContain('prose-code:text-primary')
    expect(proseDiv.attributes('class')).toContain(
      'prose-code:bg-[color-mix(in_oklab,var(--ui-primary)_12%,var(--ui-bg-muted))]',
    )
  })
})

describe('AppDruxtParagraphStackblitz', () => {
  const paragraph = {
    type: 'stackblitz' as const,
    title: 'Druxt 0.25.2 on the Dashi mock',
    url: 'https://stackblitz.com/github/Decipher/druxt-canvas-demo?file=pages/_.vue',
    caption: '<p>A <code>druxt-site</code> demo.</p>',
  }

  it('loads nothing from StackBlitz until the reader presses Run', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraphStackblitz, { props: { paragraph } })
    expect(wrapper.find('iframe').exists()).toBe(false)
    expect(wrapper.find('[data-testid="stackblitz-placeholder"]').text()).toContain(paragraph.title)
  })

  it('shows no picture, and no card around the text, without a poster', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraphStackblitz, { props: { paragraph } })
    expect(wrapper.find('[data-testid="stackblitz-poster"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="stackblitz-card"]').classes()).not.toContain('shadow-xl')
  })

  it('shows the poster behind a card, from the site and with no alt text', async () => {
    const poster = { src: '/images/writing/demo/poster.jpg', width: 1600, height: 894 }
    const wrapper = await mountSuspended(AppDruxtParagraphStackblitz, { props: { paragraph: { ...paragraph, poster } } })
    const image = wrapper.find('[data-testid="stackblitz-poster"]')
    expect(image.attributes('src')).toBe(poster.src)
    expect(image.attributes('alt')).toBe('')
    expect(image.attributes('width')).toBe('1600')
    expect(image.attributes('height')).toBe('894')
    expect(wrapper.find('[data-testid="stackblitz-card"]').classes()).toContain('shadow-xl')
    expect(wrapper.find('iframe').exists()).toBe(false)
  })

  it('gives the block the poster\'s shape until the demo runs', async () => {
    const poster = { src: '/images/writing/demo/poster.jpg', width: 760, height: 560 }
    const wrapper = await mountSuspended(AppDruxtParagraphStackblitz, { props: { paragraph: { ...paragraph, poster } } })
    const box = wrapper.find('[data-testid="stackblitz-box"]')
    expect(box.attributes('style')).toContain('--poster-shape: 760 / 560')
    // Without a wide picture, a wide window keeps the same shape.
    expect(box.attributes('style')).toContain('--poster-shape-wide: 760 / 560')
    await wrapper.find('[data-testid="stackblitz-run"]').trigger('click')
    expect(box.attributes('style') ?? '').not.toContain('--poster-shape')
  })

  it('gives a wide window the wide picture\'s shape', async () => {
    const poster = { src: '/images/writing/demo/poster.jpg', width: 760, height: 560, wide: { src: '/images/writing/demo/poster-wide.jpg', width: 1920, height: 720 } }
    const wrapper = await mountSuspended(AppDruxtParagraphStackblitz, { props: { paragraph: { ...paragraph, poster } } })
    expect(wrapper.find('[data-testid="stackblitz-box"]').attributes('style')).toContain('--poster-shape-wide: 1920 / 720')
  })

  it('keeps the fixed height without a poster', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraphStackblitz, { props: { paragraph } })
    expect(wrapper.find('[data-testid="stackblitz-box"]').attributes('style') ?? '').not.toContain('--poster-shape')
  })

  it('offers the wide picture to wide windows only, and none without one', async () => {
    const poster = { src: '/images/writing/demo/poster.jpg', width: 760, height: 560 }
    const narrow = await mountSuspended(AppDruxtParagraphStackblitz, { props: { paragraph: { ...paragraph, poster } } })
    expect(narrow.find('[data-testid="stackblitz-poster-wide"]').exists()).toBe(false)
    const wide = { src: '/images/writing/demo/poster-wide.jpg', width: 1920, height: 720 }
    const wrapper = await mountSuspended(AppDruxtParagraphStackblitz, { props: { paragraph: { ...paragraph, poster: { ...poster, wide } } } })
    const source = wrapper.find('[data-testid="stackblitz-poster-wide"]')
    expect(source.attributes('srcset')).toBe(wide.src)
    expect(source.attributes('media')).toBe('(min-width: 1024px)')
    expect(wrapper.find('[data-testid="stackblitz-poster"]').attributes('src')).toBe(poster.src)
  })

  it('takes the poster away with the placeholder when Run is pressed', async () => {
    const poster = { src: '/images/writing/demo/poster.jpg' }
    const wrapper = await mountSuspended(AppDruxtParagraphStackblitz, { props: { paragraph: { ...paragraph, poster } } })
    await wrapper.find('[data-testid="stackblitz-run"]').trigger('click')
    expect(wrapper.find('[data-testid="stackblitz-poster"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="stackblitz-frame"]').exists()).toBe(true)
  })

  it('links to the project itself, for readers who would rather open it in a tab', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraphStackblitz, { props: { paragraph } })
    const open = wrapper.findAll('a').find(a => a.text().includes('Open on StackBlitz'))
    expect(open?.attributes('href')).toBe(paragraph.url)
    expect(open?.attributes('target')).toBe('_blank')
    expect(open?.attributes('rel')).toBe('noopener')
  })

  it('swaps in a titled frame with the embed options when Run is pressed', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraphStackblitz, { props: { paragraph } })
    await wrapper.find('[data-testid="stackblitz-run"]').trigger('click')
    const frame = wrapper.find('[data-testid="stackblitz-frame"]')
    expect(frame.attributes('title')).toBe(paragraph.title)
    const src = new URL(frame.attributes('src')!)
    expect(src.origin + src.pathname).toBe('https://stackblitz.com/github/Decipher/druxt-canvas-demo')
    expect(src.searchParams.get('embed')).toBe('1')
    expect(src.searchParams.get('corp')).toBe('1')
    expect(frame.attributes('allow')).toContain('cross-origin-isolated')
    expect(src.searchParams.get('view')).toBe('preview')
    expect(src.searchParams.get('file')).toBe('pages/_.vue')
    expect(wrapper.find('[data-testid="stackblitz-placeholder"]').exists()).toBe(false)
  })

  it('keeps the open link beside the frame after Run, for a browser that cannot run the embed', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraphStackblitz, { props: { paragraph } })
    expect(wrapper.find('[data-testid="stackblitz-open-running"]').exists()).toBe(false)
    await wrapper.find('[data-testid="stackblitz-run"]').trigger('click')
    const open = wrapper.find('[data-testid="stackblitz-open-running"]')
    expect(open.attributes('href')).toBe(paragraph.url)
    expect(open.attributes('target')).toBe('_blank')
    expect(open.attributes('rel')).toBe('noopener')
  })

  describe('tracking', () => {
    beforeEach(() => trackStackblitz.mockClear())

    it('records nothing until the reader acts', async () => {
      await mountSuspended(AppDruxtParagraphStackblitz, { props: { paragraph } })
      expect(trackStackblitz).not.toHaveBeenCalled()
    })

    it('records a run when Run is pressed', async () => {
      const wrapper = await mountSuspended(AppDruxtParagraphStackblitz, { props: { paragraph } })
      await wrapper.find('[data-testid="stackblitz-run"]').trigger('click')
      expect(trackStackblitz).toHaveBeenCalledExactlyOnceWith('run', paragraph.url)
    })

    it('records an open from the placeholder', async () => {
      const wrapper = await mountSuspended(AppDruxtParagraphStackblitz, { props: { paragraph } })
      await wrapper.find('[data-testid="stackblitz-open"]').trigger('click')
      expect(trackStackblitz).toHaveBeenCalledExactlyOnceWith('open', paragraph.url, 'placeholder')
    })

    it('records an open from beside the running frame', async () => {
      const wrapper = await mountSuspended(AppDruxtParagraphStackblitz, { props: { paragraph } })
      await wrapper.find('[data-testid="stackblitz-run"]').trigger('click')
      await wrapper.find('[data-testid="stackblitz-open-running"]').trigger('click')
      expect(trackStackblitz).toHaveBeenLastCalledWith('open', paragraph.url, 'running')
    })
  })

  it('keeps a view the author put in the URL', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraphStackblitz, {
      props: { paragraph: { ...paragraph, url: 'https://stackblitz.com/github/Decipher/druxt-canvas-demo?view=both' } },
    })
    await wrapper.find('[data-testid="stackblitz-run"]').trigger('click')
    expect(new URL(wrapper.find('iframe').attributes('src')!).searchParams.get('view')).toBe('both')
  })

  it('keeps a hideNavigation the author put in the URL', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraphStackblitz, {
      props: { paragraph: { ...paragraph, url: 'https://stackblitz.com/github/Decipher/druxt-canvas-demo?hideNavigation=0' } },
    })
    await wrapper.find('[data-testid="stackblitz-run"]').trigger('click')
    expect(new URL(wrapper.find('iframe').attributes('src')!).searchParams.get('hideNavigation')).toBe('0')
  })

  it('renders the caption, and none when there is no caption', async () => {
    const withCaption = await mountSuspended(AppDruxtParagraphStackblitz, { props: { paragraph } })
    expect(withCaption.find('figcaption code').text()).toBe('druxt-site')
    const without = await mountSuspended(AppDruxtParagraphStackblitz, {
      props: { paragraph: { ...paragraph, caption: undefined } },
    })
    expect(without.find('figcaption').exists()).toBe(false)
  })

  it('is reached through the paragraph dispatcher', async () => {
    const wrapper = await mountSuspended(AppDruxtParagraph, { props: { paragraph: paragraph as Paragraph } })
    expect(wrapper.find('[data-testid="stackblitz-placeholder"]').exists()).toBe(true)
  })
})
