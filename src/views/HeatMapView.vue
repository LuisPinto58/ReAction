<template>
    <div class="heatmap-page">
        <div class="heatmap-nav">
            <AppNavbar page="Map" />
        </div>
        <main class="dashboard">
            <HeatMap :selected-zone-id="selectedZoneId" class="dashboard__map" @select-zone="selectedZoneId = $event" />

            <div class="dashboard__cards">
                <section class="summary-card" aria-label="Facility summary">
                    <div class="summary-card__metric">
                        <span>Hub diversion rate</span>
                        <strong>{{ Math.round(hub.diversionRate) }}%</strong>
                    </div>
                    <div class="summary-card__metric">
                        <span>Landfill occupancy</span>
                        <strong>{{ Math.round(hub.landfillOccupancy) }}%</strong>
                    </div>
                    <div class="summary-card__zones">
                        <span>Zones</span>
                        <strong>{{ hub.hubZones.length }} monitored · {{ getCriticalZoneCount() }} critical</strong>
                    </div>
                </section>

                <ZoneDetail class="dashboard__detail" :selected-zone-id="selectedZoneId" />
            </div>

            <div class="legend" aria-label="Sorting rate legend">
                <span><i class="legend__dot legend__dot--green"></i>Sorting rate ≥ 70%</span>
                <span><i class="legend__dot legend__dot--yellow"></i>Sorting rate 40-69%</span>
                <span><i class="legend__dot legend__dot--red"></i>Sorting rate < 40%</span>
                        <span><i class="legend__dot legend__dot--gray"></i>No data yet</span>
            </div>
        </main>
    </div>
</template>

<script>
import HeatMap from '@/components/HeatMap.vue';
import ZoneDetail from '@/components/ZoneDetail.vue';
import AppNavbar from '@/components/AppNavbar.vue';
import { useHubStore } from '@/stores/hub';
import { useStoryletsStore } from '@/stores/storylets';
import { getHeatMapZones } from '@/data/heatMap';

export default {
    name: 'HeatMapView',
    components: {
        HeatMap,
        ZoneDetail,
        AppNavbar
    },
    data() {
        //zona de detalhes selecionada inicialmente é a zona B, sendo central no mapa
        return {
            hub: useHubStore(),
            storylets: useStoryletsStore(),
            selectedZoneId: 'B'
        };
    },
    mounted() {
        this.showCriticalZoneStorylet();
    },
    methods: {
        showCriticalZoneStorylet() {
            const zones = getHeatMapZones(this.hub.hubZones, this.hub.wasteRecords)
                .filter(zone => zone.hasData && zone.sortingRate < 40)
                .sort((a, b) => a.sortingRate - b.sortingRate);

            for (const zone of zones) {
                const shown = this.storylets.showStorylet('S01', {
                    zoneId: zone.id,
                    zoneName: zone.name,
                    sortingRate: Math.round(zone.sortingRate)
                });
                if (shown) return;
            }
        },
        // Conta zonas críticas (>40%), verificando primeiro se a zona tem dados
        getCriticalZoneCount() {
            return getHeatMapZones(this.hub.hubZones, this.hub.wasteRecords)
                .filter(zone => zone.hasData && zone.sortingRate < 40).length;
        }
    }
};
</script>

<style scoped>
.heatmap-page {
    display: flex;
    height: 100vh;
    height: 100dvh;
    flex-direction: column;
    align-items: stretch;
    overflow: hidden;
    background: var(--color-bg-app);
}

.heatmap-nav {
    display: flex;
    width: 100%;
    flex: 0 0 auto;
    justify-content: center;
    padding: 22px 32px;
}

.dashboard {
    position: relative;
    width: 100%;
    min-height: 0;
    flex: 1 1 auto;
    overflow: hidden;
    background: var(--color-bg-app);
    color: var(--color-text-primary);
}

.dashboard__map {
    position: absolute;
    inset: 0;
}

.dashboard__cards {
    display: contents;
}

.summary-card {
    position: absolute;
    z-index: 2;
    top: 10.5%;
    left: 2.5%;
    display: flex;
    align-items: center;
    gap: 20px;
    min-height: 58px;
    padding: 11px 16px;
    border-radius: 17px;
    background: rgba(255, 255, 255, 0.96);
    box-shadow: 0 10px 28px rgba(27, 35, 38, 0.08);
}

.summary-card__metric,
.summary-card__zones {
    display: grid;
    gap: 4px;

}

.summary-card__metric+.summary-card__metric,
.summary-card__zones {
    padding-left: 18px;
    border-left: 1px solid #e8e9e5;
}

.summary-card span {
    color: #687080;
    font-size: 7px;
    font-weight: 700;
    letter-spacing: 0.13em;
    text-transform: uppercase;
    white-space: nowrap;
}

.summary-card__metric strong {
    font-size: 25px;
    font-weight: 900;
    letter-spacing: -0.07em;
    line-height: 1;
    font-family: var(--font-display);
    color: #111827;
}

.summary-card__zones strong {
    font-size: 9px;
    font-weight: 600;
    white-space: nowrap;
}

.dashboard__detail {
    position: absolute;
    z-index: 3;
    top: 10.5%;
    right: 2.5%;
}

.legend {
    position: absolute;
    z-index: 2;
    bottom: 4.5%;
    left: 2.5%;
    display: flex;
    gap: 12px;
    align-items: center;
    padding: 9px 12px;
    border-radius: 20px;
    background: rgba(255, 255, 255, 0.96);
    box-shadow: 0 6px 20px rgba(27, 35, 38, 0.08);
    color: #39404d;
    font-size: 16px;
    white-space: nowrap;
}

.legend span {
    display: flex;
    align-items: center;
    gap: 4px;
}

.legend__dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
}

.legend__dot--green {
    background: #4bc99b;
}

.legend__dot--yellow {
    background: #d8e942;
}

.legend__dot--red {
    background: #fa715e;
}

.legend__dot--gray {
    background: #9ca3af;
}

@media (max-width: 700px) {
    .heatmap-page {
        height: auto;
        min-height: 100vh;
        min-height: 100dvh;
        overflow: visible;
    }

    .dashboard {
        display: flex;
        flex-direction: column;
        min-height: calc(78vw + 80px);
    }

    .dashboard__cards {
        position: absolute;
        z-index: 3;
        top: 12px;
        right: 12px;
        left: 12px;
        order: 0;
        display: grid;
        grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
        gap: 8px;
        align-items: start;
        box-sizing: border-box;
        pointer-events: none;
    }

    .summary-card,
    .dashboard__detail {
        pointer-events: auto;
    }

    .dashboard__map {
        position: relative;
        inset: auto;
        order: 1;
        display: block;
        flex: 1 1 78vw;
        height: 78vw;
        min-height: 0;
    }

    .summary-card {
        position: static;
        display: grid;
        grid-template-columns: repeat(1, minmax(0, 1fr));
        gap: 8px;
        min-width: 0;
        padding: 10px;
        border-radius: 13px;
    }

    .summary-card__metric+.summary-card__metric,
    .summary-card__zones {
        padding: 0;
        border: 0;
    }

    .summary-card__zones {
        grid-column: 1 / -1;
        display: flex;
        justify-content: space-between;
        padding-top: 6px;
        border-top: 1px solid #e8e9e5;
    }

    .summary-card span {
        font-size: 6px;
        letter-spacing: 0.08em;
        white-space: normal;
    }

    .summary-card__metric strong {
        font-size: 19px;
    }

    .summary-card__zones strong {
        font-size: 7px;
        text-align: right;
        white-space: normal;
    }

    .dashboard__detail {
        position: static;
        width: 100%;
        min-width: 0;
        margin: 0;
        box-sizing: border-box;
    }

    .legend {
        position: static;
        order: 2;
        align-self: flex-start;
        margin: 32px 12px 16px;
        gap: 8px;
        font-size: 10px;
    }
}
</style>
