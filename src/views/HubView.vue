<script>
import { mapState } from 'pinia'
import AppNavbar from '@/components/AppNavbar.vue'
import WelcomeStorylet from '@/components/WelcomeStorylet.vue'
import { useHubStore } from '@/stores/hub'
import ZonesGlance from '@/components/ZonesGlance.vue'
import StartupList from '@/components/StartupList.vue'
import HubMetrics from '@/components/HubMetrics.vue'

export default {
  name: 'HubView',
  components: { AppNavbar, WelcomeStorylet, ZonesGlance, StartupList, HubMetrics },
  computed: {
    ...mapState(useHubStore, { hubName: 'name' }),
    ...mapState(useHubStore, ['startups', 'hubZones', 'hubConfig']),
  },
}
</script>

<template>
  <div class="hub-page">
    <AppNavbar page="Hub" />
    <main class="hub-content">
      <WelcomeStorylet />
      <header class="hub-head">
        <p class="hub-eyebrow"> HUB OVERVIEW </p>
        <h1 class="hub-title"> {{ hubName }} </h1>
        <p class="hub-subtitle"> {{ startups.length }} start-ups · {{ hubConfig.population }} collaborators ·
          {{ hubZones.length }} zones </p>
      </header>
      <HubMetrics></HubMetrics>
      <div class="hub-row">
        <StartupList />
        <ZonesGlance />
      </div>
    </main>
  </div>
</template>

<style scoped>
.hub-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 40px;
  min-height: 100vh;
  padding: 22px 32px;
  background: var(--color-bg-app);
  font-family: var(--font-body);
}

/* conteúdo da página (Figma: Hub overview) */
.hub-content {
  display: flex;
  flex-direction: column;
  gap: 28px;
  width: 100%;
  max-width: 1376px;
}

/* ---------- Cabeçalho ---------- */
.hub-head {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

.hub-eyebrow {
  font-weight: 700;
  font-size: 10px;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  color: var(--color-text-secondary);
}

.hub-title {
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 40px;
  line-height: 1.1;
  color: var(--color-text-primary);
}

.hub-subtitle {
  font-size: 14px;
  color: var(--color-text-secondary);
}

/* ---------- Start-ups e zonas lado a lado ---------- */
.hub-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--spacing-md);
  align-items: start;
}

@media (max-width: 900px) {
  .hub-page {
    padding: 16px;
  }

  .hub-title {
    font-size: 28px;
  }

  .hub-row {
    grid-template-columns: 1fr;
  }
}
</style>
