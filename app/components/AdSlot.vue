<script setup lang="ts">
// Reusable ad unit. When ADSENSE_CLIENT is set it renders a real Google AdSense
// responsive unit; otherwise it shows a labelled placeholder so you can see the
// layout before you're approved. Give each placement a unique `slot` id from
// your AdSense dashboard.
const props = withDefaults(
  defineProps<{
    slot?: string
    format?: string
    label?: string
    minHeight?: number
  }>(),
  { slot: '', format: 'auto', label: 'Advertisement', minHeight: 100 },
)

const { public: cfg } = useRuntimeConfig()
const enabled = computed(() => !!cfg.adsenseClient && !!props.slot)

onMounted(() => {
  if (enabled.value) {
    try {
      // @ts-expect-error adsbygoogle is injected by the AdSense script
      ;(window.adsbygoogle = window.adsbygoogle || []).push({})
    } catch {
      /* ignore — script may be blocked by an ad blocker */
    }
  }
})
</script>

<template>
  <aside class="ad">
    <div class="ad__label">{{ label }}</div>
    <ins
      v-if="enabled"
      class="adsbygoogle"
      style="display: block"
      :style="{ minHeight: `${minHeight}px` }"
      :data-ad-client="cfg.adsenseClient"
      :data-ad-slot="slot"
      :data-ad-format="format"
      data-full-width-responsive="true"
    />
    <div v-else class="ad--placeholder" :style="{ minHeight: `${minHeight}px` }">
      Ad space — {{ format }}
    </div>
  </aside>
</template>
