<script setup lang="ts">
const { decided, accept, reject } = useConsent()
</script>

<template>
  <div v-if="!decided" class="consent" role="dialog" aria-label="Cookie consent">
    <div class="consent__inner container">
      <p class="consent__text">
        We use cookies for analytics and to show relevant ads that keep this site free. See our
        <NuxtLink to="/privacy">Privacy Policy</NuxtLink>.
      </p>
      <div class="consent__actions">
        <button class="consent__btn consent__btn--ghost" type="button" @click="reject">Reject</button>
        <button class="consent__btn consent__btn--primary" type="button" @click="accept">Accept</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.consent {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1000;
  background: #111;
  color: #f2f2f2;
  border-top: 3px solid var(--brand);
}
.consent__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 16px;
  flex-wrap: wrap;
}
.consent__text {
  font-family: var(--sans);
  font-size: 13px;
  margin: 0;
  line-height: 1.4;
  flex: 1 1 320px;
}
.consent__text a { color: #f6c; }
.consent__actions { display: flex; gap: 8px; flex: 0 0 auto; }
.consent__btn {
  font-family: var(--sans);
  font-size: 13px;
  font-weight: 700;
  padding: 8px 18px;
  border-radius: 3px;
  border: 1px solid #555;
  cursor: pointer;
}
.consent__btn--ghost { background: transparent; color: #ddd; }
.consent__btn--primary { background: var(--brand); border-color: var(--brand); color: #fff; }
.consent__btn:hover { filter: brightness(1.1); }
</style>
