<template>
    <section class="bins">
        <header class="bins-head">
            <h2 class="bins-title">Bins logged this month</h2>
            <p class="bins-total">{{ totalKgLabel }} kg total</p>
        </header>

        <template v-if="myBins.length">
            <div class="bin" v-for="bin in myBins" :key="bin.id">
                <span class="bin-icon">
                    <AppIcon name="trash" :size="16" />
                </span>
                <div class="bin-info">
                    <p class="bin-main">{{ bin.liters }} L · {{ typeLabel(bin.type) }}</p>
                    <p class="bin-zone">
                        <span :class="['zone-dot', zoneColor(bin.zoneId)]"></span>
                        Zone {{ bin.zoneId }} · {{ zoneLabel(bin.zoneId) }}
                    </p>
                </div>
                <span class="bin-date">{{ dateLabel(bin.date) }}</span>
                <span class="bin-kg">{{ kgLabel(bin) }}</span>
            </div>
        </template>
        <p v-else class="bins-empty">No bins logged yet this month.</p>
    </section>
</template>

<script>
import { useHubStore } from '@/stores/hub';
import { useUsersStore } from '@/stores/users';
import { mapState } from 'pinia';
import AppIcon from '@/components/AppIcon.vue';
import { WASTE_TYPES, wasteWeightKg } from '@/data/metrics';
import { getHeatMapZones } from '@/data/heatMap';
import { localDate, parseLocalDate } from '@/data/dates';
export default {
    name: 'BinsLoggedList',
    components: { AppIcon },
    computed: {
        ...mapState(useUsersStore, ['currentUser']),
        ...mapState(useHubStore, ['wasteRecords', 'monthWasteRecords', 'hubZones']),
        myBins() {
            return this.monthWasteRecords
                .filter((r) => r.userId === this.currentUser.id)
                .sort((a, b) => b.date.localeCompare(a.date))
        },
        totalKgLabel() {
            return this.myBins.reduce((sum, bin) => sum + wasteWeightKg(bin), 0).toFixed(1)
        },
        heatZones() {
            return getHeatMapZones(this.hubZones, this.wasteRecords)
        },



    },
    methods: {
        typeLabel(type) {
            return WASTE_TYPES.find((t) => t.id === type)?.label ?? ''
        },
        zoneLabel(zoneId) {
            return this.hubZones.find((zone) => zone.id === zoneId)?.name ?? ''
        },
        zoneColor(zoneId) {
            return this.heatZones.find((zone) => zone.id === zoneId)?.color ?? ''
        },
        dateLabel(date) {
            const today = new Date()
            const yesterday = new Date()
            yesterday.setDate(today.getDate() - 1)

            if (date === localDate(today)) return 'Today'
            if (date === localDate(yesterday)) return 'Yesterday'
            return parseLocalDate(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
        },
        kgLabel(bin) {
            return wasteWeightKg(bin).toFixed(1) + ' kg'
        },

    }
}
</script>

<style scoped>
/* Cartão (Figma: Bins logged this month) */
.bins {
    display: flex;
    flex-direction: column;
    padding: var(--spacing-lg);
    border-radius: var(--radius-lg);
    background: var(--color-bg-page);
    box-shadow: var(--shadow-card);
}

/* ---------- Cabeçalho ---------- */
.bins-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--spacing-md);
    padding-bottom: var(--spacing-sm);
}

.bins-title {
    font-weight: 700;
    font-size: 16px;
    color: var(--color-text-primary);
}

.bins-total {
    font-weight: 700;
    font-size: 13px;
    color: var(--color-text-primary);
}

/* ---------- Cada contentor ---------- */
.bin {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: var(--spacing-sm) 0;
    border-top: 1px solid var(--color-border-default);
}

.bin-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 34px;
    flex-shrink: 0;
    border-radius: var(--radius-full);
    background: var(--color-bg-surface);
    color: var(--color-text-primary);
}

.bin-info {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
}

.bin-main {
    font-weight: 700;
    font-size: 14px;
    color: var(--color-text-primary);
}

.bin-zone {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    color: var(--color-text-secondary);
}

/* bolinha com a cor da zona no Mapa de Calor */
.zone-dot {
    width: 8px;
    height: 8px;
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

.bin-date {
    flex-shrink: 0;
    font-size: 12px;
    color: var(--color-text-secondary);
}

.bin-kg {
    width: 64px;
    flex-shrink: 0;
    text-align: right;
    font-weight: 700;
    font-size: 14px;
    color: var(--color-text-primary);
}

/* ---------- Sem registos ---------- */
.bins-empty {
    padding: var(--spacing-sm) 0;
    border-top: 1px solid var(--color-border-default);
    font-size: 13px;
    color: var(--color-text-secondary);
}
</style>
