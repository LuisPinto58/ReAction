<template>
  <section class="zones">
    <div class="zones-head">
      <h2 class="zones-title">Zones at a glance</h2>
      <p class="zones-critical">{{ criticalCount }} critical</p>
    </div>
    <div class="zone" v-for="zone in heatZones" :key="zone.id">
      <span :class="['zone-dot', zone.color]"></span>
      <span class="zone-name">Zone {{ zone.id }} · {{ zone.name }}</span>
      <span class="zone-rate">{{ zone.sortingRate === null ? '—' : Math.round(zone.sortingRate) + '%' }}</span>
    </div>
    <BrandButton type="button" arrow-circle @click="$router.push({ name: 'heat-map' })">Open heat map</BrandButton>

  </section>
</template>

<script>
import { useHubStore } from '@/stores/hub';
import BrandButton from './BrandButton.vue';
import { mapState } from 'pinia';
import { getHeatMapZones } from '@/data/heatMap';

export default {
  name: 'ZonesGlance',
  components: { BrandButton },
  computed: {
    ...mapState(useHubStore, ['hubZones', 'wasteRecords']),
    heatZones() {
      return getHeatMapZones(this.hubZones, this.wasteRecords)
    },
    criticalCount() {
      return this.heatZones.filter((zone) => zone.color === 'red').length
    },
  }
}
</script>

<style scoped>
/* Cartão "Zones at a glance" (Figma: Hub overview) */
.zones {
  display: flex;
  flex-direction: column;
  padding: var(--spacing-lg);
  border-radius: var(--radius-lg);
  background: var(--color-bg-page);
  box-shadow: var(--shadow-card);
}

.zones-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--spacing-md);
  padding-bottom: var(--spacing-sm);
}

.zones-title {
  font-weight: 700;
  font-size: 18px;
  color: var(--color-text-primary);
}

/* "2 critical" a vermelho */
.zones-critical {
  font-weight: 600;
  font-size: 12px;
  color: var(--color-text-critical);
}

/* ---------- Cada zona ---------- */
.zone {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: 10px 0;
  border-top: 1px solid var(--color-border-default);
}

/* bolinha com a cor da zona no Mapa de Calor (green · yellow · red · gray) */
.zone-dot {
  width: 10px;
  height: 10px;
  flex-shrink: 0;
  border-radius: var(--radius-full);
  background: var(--color-border-default);
}

.zone-dot.green {
  background: var(--color-status-ok);
}

.zone-dot.yellow {
  background: var(--color-status-warning);
}

.zone-dot.red {
  background: var(--color-status-danger);
}

.zone-name {
  flex: 1;
  font-weight: 500;
  font-size: 14px;
  color: var(--color-text-primary);
}

.zone-rate {
  font-weight: 700;
  font-size: 14px;
  color: var(--color-text-primary);
}

/* espaço antes do botão "Open heat map" */
.zones :deep(.brand-button) {
  margin-top: var(--spacing-md);
}
</style>
