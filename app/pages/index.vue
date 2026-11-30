<script setup lang="ts">
const { data: posts } = await useAsyncData('blog-posts', () => {
  const query = queryCollection('blog').order('date', 'DESC')
  return import.meta.dev ? query.all() : query.where('draft', '<>', true).all()
})
const config = useRuntimeConfig()
const route = useRoute()
const router = useRouter()

function queryValue(key: string, fallback = '') {
  const value = route.query[key]
  return typeof value === 'string' ? value : fallback
}

function updateQuery(key: string, value: string) {
  const query = { ...route.query }
  if (value) query[key] = value
  else delete query[key]
  void router.replace({ query })
}

const searchQuery = computed({
  get: () => queryValue('q'),
  set: (value: string) => updateQuery('q', value)
})
const selectedCategory = computed({
  get: () => queryValue('category', 'All'),
  set: (value: string) => updateQuery('category', value === 'All' ? '' : value)
})
const selectedTag = computed({
  get: () => queryValue('tag'),
  set: (value: string) => updateQuery('tag', value)
})
const selectedTechnology = computed({
  get: () => queryValue('technology'),
  set: (value: string) => updateQuery('technology', value)
})

useSeoMeta({
  title: () => config.public.siteName,
  description: () => config.public.siteDescription
})

const categories = computed(() => [...new Set((posts.value ?? []).map(post => post.category || 'General'))].sort())
const tags = computed(() => [...new Set((posts.value ?? []).flatMap(post => post.tags ?? []))].sort())
const technologies = computed(() => [...new Set((posts.value ?? []).flatMap(post => post.technologies ?? []))].sort())

function contentText(value: unknown): string {
  if (typeof value === 'string') return value
  if (Array.isArray(value)) return value.map(contentText).join(' ')
  if (value && typeof value === 'object') {
    const node = value as Record<string, unknown>
    return [node.value, node.children].map(contentText).join(' ')
  }
  return ''
}

const filteredPosts = computed(() => {
  const query = searchQuery.value.trim().toLocaleLowerCase()
  return (posts.value ?? []).filter((post) => {
    const matchesSearch = !query || [post.title, post.summary, post.category, ...(post.tags ?? []), ...(post.technologies ?? []), contentText(post.body)]
      .some(value => value?.toLocaleLowerCase().includes(query))
    const matchesCategory = selectedCategory.value === 'All' || post.category === selectedCategory.value
    const matchesTag = !selectedTag.value || post.tags?.includes(selectedTag.value)
    const matchesTechnology = !selectedTechnology.value || post.technologies?.includes(selectedTechnology.value)
    return matchesSearch && matchesCategory && matchesTag && matchesTechnology
  })
})

const pinnedPosts = computed(() => (posts.value ?? []).filter(post => post.pinned))
const hasFilters = computed(() => Boolean(searchQuery.value || selectedCategory.value !== 'All' || selectedTag.value || selectedTechnology.value))

function formatDate(value: string) {
  return new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`))
}

function clearFilters() {
  const query = { ...route.query }
  for (const key of ['q', 'category', 'tag', 'technology']) delete query[key]
  void router.replace({ query })
}
</script>

<template>
  <UContainer class="py-8 sm:py-12">
    <section v-if="pinnedPosts.length" aria-labelledby="pinned-heading" class="mb-10">
      <div class="mb-4 flex items-center gap-3">
        <h1 id="pinned-heading" class="text-lg font-semibold text-highlighted">Pinned</h1>
        <UBadge color="primary" variant="subtle">{{ pinnedPosts.length }}</UBadge>
      </div>
      <div class="grid gap-4 sm:grid-cols-2">
        <UCard v-for="post in pinnedPosts" :key="post.path">
          <article>
            <div class="flex flex-wrap items-center gap-2 text-sm text-muted">
              <time :datetime="post.date">{{ formatDate(post.date) }}</time>
              <span aria-hidden="true">·</span>
              <UButton :to="{ path: '/', query: { category: post.category } }" color="neutral" variant="outline" size="xs">{{ post.category }}</UButton>
              <UBadge v-if="post.draft" color="warning" variant="subtle">Draft</UBadge>
            </div>
            <h2 class="mt-3 text-lg font-semibold text-highlighted">
              <NuxtLink :to="post.path" class="hover:underline">{{ post.title }}</NuxtLink>
            </h2>
            <p class="mt-2 text-sm leading-6 text-muted">{{ post.summary }}</p>
            <div class="mt-4 flex flex-wrap gap-2">
              <UButton v-for="tag in post.tags" :key="tag" :to="{ path: '/', query: { tag } }" color="neutral" variant="outline" size="xs">{{ tag }}</UButton>
            </div>
            <div v-if="post.technologies?.length" class="mt-3 flex flex-wrap items-center gap-2">
              <span class="text-xs text-muted">Technology</span>
              <UButton v-for="technology in post.technologies" :key="technology" :to="{ path: '/', query: { technology } }" color="primary" variant="outline" size="xs">{{ technology }}</UButton>
            </div>
          </article>
        </UCard>
      </div>
    </section>

    <section aria-labelledby="articles-heading">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <h1 id="articles-heading" class="text-lg font-semibold text-highlighted">Articles</h1>
          <UBadge color="neutral" variant="subtle">{{ filteredPosts.length }}</UBadge>
        </div>
        <UInput v-model="searchQuery" icon="i-lucide-search" placeholder="Search articles" aria-label="Search articles" class="w-full sm:max-w-xs" />
      </div>

      <div class="mb-4 flex flex-wrap gap-2" aria-label="Filter by category">
        <UButton :color="selectedCategory === 'All' ? 'primary' : 'neutral'" :variant="selectedCategory === 'All' ? 'subtle' : 'outline'" size="sm" @click="selectedCategory = 'All'">All categories</UButton>
        <UButton v-for="category in categories" :key="category" :color="selectedCategory === category ? 'primary' : 'neutral'" :variant="selectedCategory === category ? 'subtle' : 'outline'" size="sm" @click="selectedCategory = category">{{ category }}</UButton>
      </div>

      <div v-if="tags.length" class="mb-6 flex flex-wrap items-center gap-2" aria-label="Filter by tag">
        <span class="mr-1 text-sm text-muted">Tags</span>
        <UButton :color="selectedTag === '' ? 'primary' : 'neutral'" :variant="selectedTag === '' ? 'subtle' : 'ghost'" size="xs" @click="selectedTag = ''">Any</UButton>
        <UButton v-for="tag in tags" :key="tag" :color="selectedTag === tag ? 'primary' : 'neutral'" :variant="selectedTag === tag ? 'subtle' : 'ghost'" size="xs" @click="selectedTag = selectedTag === tag ? '' : tag">{{ tag }}</UButton>
      </div>

      <div v-if="technologies.length" class="mb-6 flex flex-wrap items-center gap-2" aria-label="Filter by technology">
        <span class="mr-1 text-sm text-muted">Technologies</span>
        <UButton :color="selectedTechnology === '' ? 'primary' : 'neutral'" :variant="selectedTechnology === '' ? 'subtle' : 'ghost'" size="xs" @click="selectedTechnology = ''">Any</UButton>
        <UButton v-for="technology in technologies" :key="technology" :color="selectedTechnology === technology ? 'primary' : 'neutral'" :variant="selectedTechnology === technology ? 'subtle' : 'ghost'" size="xs" @click="selectedTechnology = selectedTechnology === technology ? '' : technology">{{ technology }}</UButton>
      </div>

      <div v-if="filteredPosts.length" class="grid gap-3">
        <UCard v-for="post in filteredPosts" :key="post.path">
          <article class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div class="flex flex-wrap items-center gap-2 text-sm text-muted">
                <time :datetime="post.date">{{ formatDate(post.date) }}</time>
                <span aria-hidden="true">·</span>
                <UButton :to="{ path: '/', query: { category: post.category } }" color="neutral" variant="outline" size="xs">{{ post.category }}</UButton>
                <UBadge v-if="post.draft" color="warning" variant="subtle">Draft</UBadge>
              </div>
              <h2 class="mt-2 text-lg font-semibold text-highlighted">
                <NuxtLink :to="post.path" class="hover:underline">{{ post.title }}</NuxtLink>
              </h2>
              <p class="mt-1 text-sm leading-6 text-muted">{{ post.summary }}</p>
              <div class="mt-3 flex flex-wrap gap-2">
                <UButton v-for="tag in post.tags" :key="tag" :to="{ path: '/', query: { tag } }" color="neutral" variant="outline" size="xs">{{ tag }}</UButton>
              </div>
              <div v-if="post.technologies?.length" class="mt-3 flex flex-wrap items-center gap-2">
                <span class="text-xs text-muted">Technology</span>
                <UButton v-for="technology in post.technologies" :key="technology" :to="{ path: '/', query: { technology } }" color="primary" variant="outline" size="xs">{{ technology }}</UButton>
              </div>
            </div>
            <UButton :to="post.path" color="neutral" variant="ghost" trailing-icon="i-lucide-arrow-up-right" class="shrink-0">Read</UButton>
          </article>
        </UCard>
      </div>

      <UCard v-else-if="!filteredPosts.length">
        <div class="py-6 text-center">
          <h2 class="font-medium text-highlighted">{{ hasFilters ? 'No articles found' : 'No articles yet' }}</h2>
          <p v-if="hasFilters" class="mt-1 text-sm text-muted">Try changing your search or filters.</p>
          <UButton v-if="hasFilters && !filteredPosts.length" color="neutral" variant="link" class="mt-2" @click="clearFilters">Clear filters</UButton>
        </div>
      </UCard>
    </section>
  </UContainer>
</template>
