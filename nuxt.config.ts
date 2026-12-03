const configuredNavLinks: Array<{ label: string, to: string }> = (() => {
  if (!process.env.NUXT_PUBLIC_NAV_LINKS) return []

  try {
    const value: unknown = JSON.parse(process.env.NUXT_PUBLIC_NAV_LINKS)
    if (!Array.isArray(value)) return []
    return value.filter((item): item is { label: string, to: string } =>
      Boolean(item) && typeof item === 'object' && typeof item.label === 'string' && typeof item.to === 'string'
    )
  } catch {
    return []
  }
})()

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  modules: ['@nuxt/ui', '@nuxt/content'],
  css: ['~/assets/css/main.css'],
  runtimeConfig: {
    public: {
      siteName: process.env.NUXT_PUBLIC_SITE_NAME || 'Security Blog',
      siteTagline: process.env.NUXT_PUBLIC_SITE_TAGLINE || 'Notes on security engineering',
      siteDescription: process.env.NUXT_PUBLIC_SITE_DESCRIPTION || 'Independent notes on application security, detection, and secure engineering.',
      siteLogo: process.env.NUXT_PUBLIC_SITE_LOGO || '',
      sourceUrl: process.env.NUXT_PUBLIC_SOURCE_URL || '',
      navLinks: configuredNavLinks
    }
  },
  app: {
    // GitHub Pages project sites live under /<repository-name>/.
    // Set NUXT_APP_BASE_URL to that subpath for project sites. Custom domains use '/'.
    baseURL: process.env.NUXT_APP_BASE_URL || '/',
    head: { titleTemplate: '%s' }
  },
  nitro: { prerender: { crawlLinks: true, routes: ['/'] } },
  content: {
    build: {
      markdown: {
        highlight: { theme: { default: 'github-dark', light: 'github-light' } }
      }
    }
  }
})
