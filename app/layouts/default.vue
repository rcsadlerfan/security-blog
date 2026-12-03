<script setup lang="ts">
const config = useRuntimeConfig()
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <header class="border-b border-default">
      <UContainer class="flex h-16 items-center justify-between">
        <UButton to="/" color="neutral" variant="ghost" size="lg" class="font-semibold">
          <img v-if="config.public.siteLogo" :src="config.public.siteLogo" :alt="`${config.public.siteName} logo`" class="h-8 w-auto object-contain">
          {{ config.public.siteName }}
        </UButton>
        <nav v-if="config.public.sourceUrl || config.public.navLinks.length" aria-label="Main navigation" class="ml-auto flex items-center gap-1">
          <UButton v-if="config.public.sourceUrl" :to="config.public.sourceUrl" target="_blank" rel="noreferrer" color="neutral" variant="ghost" size="sm">
            Source <span aria-hidden="true">↗</span>
          </UButton>
          <UButton v-for="link in config.public.navLinks" :key="`${link.label}-${link.to}`" :to="link.to" color="neutral" variant="ghost" size="sm">
            {{ link.label }}
          </UButton>
        </nav>
      </UContainer>
    </header>
    <main class="flex-1"><slot /></main>
    <footer class="border-t border-default">
      <UContainer class="flex flex-col gap-2 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <span>{{ config.public.siteDescription }}</span>
      </UContainer>
    </footer>
  </div>
</template>
