<script setup lang="ts">
const route = useRoute()
const path = computed(() => `/blog/${(route.params.slug as string[]).join('/')}`)
const { data: post } = await useAsyncData(() => queryCollection('blog').path(path.value).first())

if (!post.value || (post.value.draft && !import.meta.dev)) {
  throw createError({ statusCode: 404, statusMessage: 'Article not found' })
}

useSeoMeta({ title: () => post.value?.title, description: () => post.value?.summary })

const tocLinks = computed(() => post.value?.body?.toc?.links?.map(link => ({
  label: link.text,
  to: `#${link.id}`
})) ?? [])

function formatDate(value: string) {
  return new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`))
}
</script>

<template>
  <UContainer class="py-8 sm:py-10">
    <UPage v-if="post" :ui="{ root: 'min-w-0', center: 'min-w-0', right: 'min-w-0' }">
      <UBreadcrumb :items="[{ label: 'Articles', to: '/' }, { label: post.title }]" class="mb-4" />
      <UPageHeader
        :title="post.title"
        :description="post.summary"
      >
        <template #headline>
          <div class="flex items-center gap-2">
            <UBadge v-if="post.draft" color="warning" variant="subtle">Draft</UBadge>
            <UButton :to="{ path: '/', query: { category: post.category } }" color="primary" variant="link" size="xs" class="p-0">{{ post.category }}</UButton>
            <span aria-hidden="true">·</span>
            <time :datetime="post.date">{{ formatDate(post.date) }}</time>
          </div>
        </template>
      </UPageHeader>

      <div v-if="post.tags?.length || post.technologies?.length || post.links?.length" class="space-y-5 py-5 lg:hidden">
        <div v-if="post.tags?.length" class="flex flex-wrap items-center gap-2">
          <span class="text-sm text-muted">Tags</span>
          <UButton v-for="tag in post.tags" :key="tag" :to="{ path: '/', query: { tag } }" color="neutral" variant="outline" size="xs">{{ tag }}</UButton>
        </div>
        <div v-if="post.technologies?.length" class="flex flex-wrap items-center gap-2">
          <span class="text-sm text-muted">Technologies</span>
          <UButton v-for="technology in post.technologies" :key="technology" :to="{ path: '/', query: { technology } }" color="primary" variant="outline" size="xs">{{ technology }}</UButton>
        </div>
        <UPageLinks v-if="post.links?.length" title="Links" :links="post.links" />
      </div>

      <UPageBody>
        <ContentRenderer :value="post" class="space-y-5 text-base leading-8 text-toned [&_a]:text-primary [&_a]:underline [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-highlighted [&_h3]:mt-8 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-highlighted [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:p-4 [&_pre]:text-sm [&_blockquote]:border-l-2 [&_blockquote]:border-primary [&_blockquote]:pl-4" />
      </UPageBody>

      <template #left>
        <UPageAside v-if="tocLinks.length">
          <UPageLinks title="On this page" :links="tocLinks" />
        </UPageAside>
      </template>

      <template #right>
        <UPageAside v-if="post.tags?.length || post.technologies?.length || post.links?.length" class="min-w-0 max-w-full overflow-x-clip">
          <div v-if="post.tags?.length" class="mb-6">
            <h2 class="mb-3 text-sm font-semibold text-highlighted">Tags</h2>
            <div class="flex flex-wrap gap-2">
              <UButton v-for="tag in post.tags" :key="tag" :to="{ path: '/', query: { tag } }" color="neutral" variant="outline" size="xs">{{ tag }}</UButton>
            </div>
          </div>
          <div v-if="post.technologies?.length" class="mb-6">
            <h2 class="mb-3 text-sm font-semibold text-highlighted">Technologies</h2>
            <div class="flex flex-wrap gap-2">
              <UButton v-for="technology in post.technologies" :key="technology" :to="{ path: '/', query: { technology } }" color="primary" variant="outline" size="xs">{{ technology }}</UButton>
            </div>
          </div>
          <UPageLinks v-if="post.links?.length" title="Links" :links="post.links" class="mb-6" />
        </UPageAside>
      </template>
    </UPage>
  </UContainer>
</template>
