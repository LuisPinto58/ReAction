<template>
    <AppNavbar page="Map" />
    <main class="dashboard">
        <HeatMap
            :info="info"
            class="dashboard__map"
            @select-zone="info.selectedZone = $event"
        />

        <div class="dashboard__cards">
            <section class="summary-card" aria-label="Facility summary">
                <div class="summary-card__metric">
                    <span>Hub diversion rate</span>
                    <strong>{{ info.summary.diversionRate }}%</strong>
                </div>
                <div class="summary-card__metric">
                    <span>Landfill occupancy</span>
                    <strong>{{ info.summary.landfillOccupancy }}%</strong>
                </div>
                <div class="summary-card__zones">
                    <span>Zones</span>
                    <strong>{{ info.zones.length }} monitored · {{ criticalZoneCount }} critical</strong>
                </div>
            </section>

            <ZoneDetail class="dashboard__detail" :info="info" />
        </div>

        <div class="legend" aria-label="Occupancy legend">
            <span><i class="legend__dot legend__dot--green"></i>Green ≥ 70%</span>
            <span><i class="legend__dot legend__dot--yellow"></i>Yellow 40-69%</span>
            <span><i class="legend__dot legend__dot--red"></i>Red < 40%</span>
        </div>
    </main>
</template>

<script>
    import HeatMap from '@/components/HeatMap.vue';
    import ZoneDetail from '@/components/ZoneDetail.vue';
    import AppNavbar from '@/components/AppNavbar.vue';

    export default {
        name: 'heatMapView',
        components: {
            HeatMap,
            ZoneDetail,
            AppNavbar
        },
        data() {
            return {
                info: {
                    summary: {
                        diversionRate: 84,
                        landfillOccupancy: 71
                    },
                    selectedZone: 'D',
                    zones: [
                        { id: 'A', name: 'Reception', occupancy: 78, x: 18.1, y: 54, color: 'green', recycledWaste: 116, generalWaste: 84 },
                        { id: 'B', name: 'Cafeteria', occupancy: 82, x: 49, y: 34, color: 'green', recycledWaste: 165, generalWaste: 85 },
                        { id: 'C', name: 'North Offices', occupancy: 58, x: 49, y: 17.2, color: 'yellow', recycledWaste: 108, generalWaste: 92 },
                        { id: 'D', name: 'Labs', occupancy: 31, x: 68, y: 24, color: 'red', recycledWaste: 22, generalWaste: 154 },
                        { id: 'E', name: 'Parking', occupancy: 44, x: 17, y: 23.3, color: 'yellow', recycledWaste: 94, generalWaste: 106 },
                        { id: 'F', name: 'Garden', occupancy: 88, x: 60, y: 60, color: 'green', recycledWaste: 180, generalWaste: 70 },
                        { id: 'G', name: 'Loading Dock', occupancy: 35, x: 33, y: 72, color: 'red', recycledWaste: 36, generalWaste: 164 }
                    ]
                }
            };
        },
        computed: {
            criticalZoneCount() {
                return this.info.zones.filter(zone => zone.occupancy < 40).length;
            }
        }
    }
</script>

<style scoped>
    .dashboard {
        position: relative;
        height: calc(100vh - 56px);
        height: calc(100dvh - 56px);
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

    .summary-card__metric + .summary-card__metric,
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

    .legend__dot--green { background: #4bc99b; }
    .legend__dot--yellow { background: #d8e942; }
    .legend__dot--red { background: #fa715e; }

    @media (max-width: 700px) {
        .dashboard {
            display: flex;
            flex-direction: column;
            min-height: 0;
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

        .summary-card__metric + .summary-card__metric,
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
