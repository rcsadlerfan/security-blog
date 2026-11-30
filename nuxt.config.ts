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
      sourceUrl: process.env.NUXT_PUBLIC_SOURCE_URL || ''
    }
  },
  app: {
    // GitHub Pages project sites live under /<repository-name>/.
    // Set NUXT_APP_BASE_URL=/ for a user site or custom domain.
    baseURL: process.env.NUXT_APP_BASE_URL || '/sec-blog/',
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
