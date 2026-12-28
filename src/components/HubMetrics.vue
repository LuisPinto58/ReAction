<template>
  <div class="kpis">
    <article class="kpi" :class="`tone-${tones.landfill}`">
      <p class="overline">LANDFILL OCCUPANCY</p>
      <p class="kpi-value">{{ Math.round(landfillOccupancy) }}% </p>
      <div class="bar">
        <div class="bar-fill" :style="{ width: `${Math.min(landfillOccupancy, 100)}%` }" />
        <div class="bar-marker risk" :style="{ left: '75%' }" />
      </div>
      <p class="note">
        {{ spaced(landfillKg) }} of {{ spaced(hubConfig.landfillCapacity) }} kg · risk at 75%
      </p>
      <p class="status-message" role="status">{{ statusMessage }}</p>
    </article>

    <article class="kpi" :class="`tone-${tones.diversion}`">
      <p class="overline">DIVERSION RATE</p>
      <p class="kpi-value">{{ diversion }}%</p>
      <div class="bar goal-bar">
        <div class="bar-track">
          <div class="bar-fill" :style="{ width: `${diversion}%` }" />
        </div>
        <div class="bar-marker goal" :style="{ left: `${hubConfig.diversionGoal}%` }" />
      </div>
      <p class="note">Monthly goal {{ hubConfig.diversionGoal }}%</p>
      <p v-if="diversionMessage" class="status-message" role="status">{{ diversionMessage }}</p>
    </article>

    <article class="kpi kpi-carbon" :class="`tone-${tones.carbon} carbon`">
      <p class="overline">CARBON FOOTPRINT</p>
      <p class="kpi-value">{{ carbonTonnes.toFixed(2) }} t</p>
      <p class="note">CO₂e · limit {{ carbonLimit.toFixed(2) }} t this month</p>
    </article>
  </div>

</template>

<script>
import { useHubStore } from '@/stores/hub';
import { mapState } from 'pinia';
import { carbonLimitTonnes, carbonStatus, diversionStatus, MAX_FINE_EUR } from '@/data/metrics'
export default {
  name: 'HubMetrics',
  computed: {
    ...mapState(useHubStore, ['landfillOccupancy', 'landfillKg', 'landfillStatus', 'diversionRate', 'carbonTonnes', 'hubConfig', 'landfillMarginKg']),
    statusMessage() {
      if (this.landfillStatus === 'exceeded')
        return `Limit exceeded! Risk of a municipal fine of up to ${this.euro(MAX_FINE_EUR)} and higher waste fees.`
      if (this.landfillStatus === 'critical')
        return `Critical margin: ${Math.round(this.landfillOccupancy)}%. Only ${this.spaced(this.landfillMarginKg)} kg left!`
      return 'Safe operation.'
    },
    diversion() {
      return Math.round(this.diversionRate)
    },
    carbonLimit() {
      return carbonLimitTonnes(this.hubConfig.landfillCapacity)
    },
    diversionState() {
      return diversionStatus(this.diversionRate, this.hubConfig.diversionGoal)
    },
    diversionMessage() {
      if (this.diversionState === 'reached') return 'Goal reached!'
      if (this.diversionState === 'close') return 'Almost there!'
      return ''
    },
    // ok verde · warning lima · danger vermelho
    tones() {
      const byLandfillStatus = { safe: 'ok', critical: 'warning', exceeded: 'danger' }
      return {
        landfill: byLandfillStatus[this.landfillStatus],
        carbon: byLandfillStatus[carbonStatus(this.carbonTonnes, this.carbonLimit)],
        diversion: { danger: 'danger', warning: 'warning', close: 'ok', reached: 'ok' }[this.diversionState],
      }
    },
  },
  methods: {
    spaced(n) {
      return Math.round(n).toLocaleString('en-US').replace(/,/g, ' ')
    },
    euro(n, decimals = 0) {
      const value = Math.abs(n).toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })
      return `${n < 0 ? '−' : ''}€${value}`
    },
  }
}
</script>

<style scoped>
/* Os três cartões (Figma: Hub overview) · mesmo estilo do "This month at a glance" do Manage */
.kpis {
  display: flex;
  gap: var(--spacing-md);
}

.kpi {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  min-height: 184px;
  padding: var(--spacing-lg);
  border-radius: var(--radius-lg);
  background: var(--color-bg-page);
  box-shadow: var(--shadow-card);
}

.kpi-carbon {
  gap: 25px;
}

.overline {
  font-weight: 600;
  font-size: 10px;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  color: var(--color-text-secondary);
}

.kpi-value {
  font-weight: 800;
  font-size: 40px;
  letter-spacing: -1.2px;
  color: var(--color-text-primary);
  white-space: nowrap;
}

.note {
  font-size: 12px;
  color: var(--color-text-secondary);
}

.status-message {
  font-weight: 600;
  font-size: 12px;
  line-height: 1.4;
  color: var(--color-text-secondary);
}

/* ---------- Barras ---------- */
.bar {
  position: relative;
  width: 100%;
  height: 8px;
  flex-shrink: 0;
  border-radius: var(--radius-full);
  background: var(--color-bg-surface);
}

/* a barra do desvio tem a marca da meta a sair por cima e por baixo */
.goal-bar {
  background: none;
}

.bar-track {
  position: relative;
  height: 8px;
  overflow: hidden;
  border-radius: var(--radius-full);
  background: var(--color-bg-surface);
}

.bar-fill {
  position: absolute;
  top: 0;
  left: 0;
  height: 8px;
  border-radius: 4px;
  transition: width 0.3s, background 0.3s;
}

.bar-marker {
  position: absolute;
  width: 2px;
}

/* marca dos 75% no aterro */
.bar-marker.risk {
  top: 0;
  height: 8px;
  background: var(--color-status-risk);
}

/* marca da meta no desvio */
.bar-marker.goal {
  top: -4px;
  height: 16px;
  background: var(--color-text-primary);
}

/* ---------- Cores dos estados: tone-ok · tone-warning · tone-danger ---------- */
.tone-ok .bar-fill {
  background: #4cc48a;
}

.carbon.tone-ok .kpi-value {
  color: var(--color-text-positive);
}

.tone-warning .bar-fill {
  background: var(--color-bg-brand);
}

.carbon.tone-warning .kpi-value {
  color: #d99a00;
}

.tone-danger .bar-fill {
  background: var(--color-status-danger);
}

.tone-danger .kpi-value,
.tone-danger .status-message {
  color: var(--color-status-danger);
}

@media (max-width: 900px) {
  .kpis {
    flex-direction: column;
  }
}
</style>
