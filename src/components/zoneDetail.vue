<template>
    <div v-if="selectedZone" class="zone-detail" aria-label="Selected zone details">
        <div class="zone-detail__eyebrow">
            <span>Selected zone</span>
            <span class="zone-detail__status" :class="`zone-detail__status--${selectedZone.color}`">
                {{ !selectedZone.hasData ? 'No data yet' : selectedZone.color === 'red' ? 'Critical' :
                    selectedZone.color === 'yellow' ? 'Warning' : 'Good' }}
            </span>
        </div>

        <h1>Zone {{ selectedZone.id }} {{ selectedZone.name }}</h1>

        <div class="zone-detail__occupancy">
            <strong v-if="selectedZone.hasData" class="dynamic-text">{{ Math.round(selectedZone.sortingRate) }}%</strong>
            <strong v-else>—</strong>
            <span>current sorting rate</span>
        </div>

        <div v-if="selectedZone.hasData" class="zone-detail__waste">
            <div class="zone-detail__eyebrow">
                <span>Waste logged by type</span>
                <strong>{{ Math.round(wasteTotal) }} kg</strong>
            </div>
            <div>
                <span>Recycled waste</span>
                <strong>{{ Math.round(selectedZone.recycledWaste) }} kg</strong>
            </div>
            <div>
                <span>General waste</span>
                <strong>{{ Math.round(selectedZone.generalWaste) }} kg</strong>
            </div>
        </div>
        <p v-else class="zone-detail__no-data">No data yet this month.</p>

        <BrandButton type="button" arrow-circle class="zone-detail__action" @click="openAddBinForm">
            Add bin
        </BrandButton>
    </div>
</template>

<script>
import { useHubStore } from '@/stores/hub';
import { getHeatMapZones } from '@/data/heatMap';
import BrandButton from '@/components/BrandButton.vue';

export default {
    name: 'zoneDetail',
    components: {
        BrandButton
    },
    data() {
        return {
            hub: useHubStore()
        };
    },
    props: {
        selectedZoneId: {
            type: String,
            default: null
        },
    },
    computed: {
        selectedZone() {
            return getHeatMapZones(this.hub.hubZones, this.hub.wasteRecords)
                .find(zone => zone.id === this.selectedZoneId);
        },
        wasteTotal() {
            return this.selectedZone
                ? this.selectedZone.recycledWaste + this.selectedZone.generalWaste
                : 0;
        },
    },
    methods: {
        openAddBinForm() {
            this.$router.push({
                name: 'profile',
                query: { zoneId: this.selectedZone.id }
            });
        }
    }
};
</script>

<style scoped>

.zone-detail {
    width: 300px;
    padding: 14px;
    border-radius: 17px;
    background: rgba(255, 255, 255, 0.97);
    box-shadow: 0 12px 30px rgba(27, 35, 38, 0.12);
}

.zone-detail__eyebrow {
    display: flex;
    align-items: center;
    justify-content: space-between;
    color: #6B7280;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
}

.dynamic-text {
    font-family: var(--font-display);
    font-weight: 800;
    font-size: 34px;
    line-height: 1.2;
    letter-spacing: -1.1px;
    color: #111827;
}

h1 {
    margin: 4px 0 8px;
    font-size: 22px;
    font-weight: 800;
    line-height: 1.15;
}

.zone-detail__status {
    padding: 4px 7px;
    border-radius: 12px;
    color: #000000;
    font-size: 12px;
    letter-spacing: 0;
}

.zone-detail__status--red {
    background: #fa715e;
}

.zone-detail__status--yellow {
    background: #e4ef4b;
}

.zone-detail__status--green {
    background: #4bc99b;
}

.zone-detail__status--gray {
    background: #d1d5db;
}

.zone-detail__occupancy {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 8px 0 12px;
}

.zone-detail__occupancy strong {
    font-size: 32px;
    font-weight: 900;
    letter-spacing: -0.08em;
    line-height: 1;
}

.zone-detail__occupancy span {
    color: #89909d;
    font-size: 12px;
}

.zone-detail__waste {
    display: grid;
    gap: 7px;
    margin-bottom: 12px;

}

.zone-detail__waste .zone-detail__eyebrow {
    margin-bottom: 1px;
}

.zone-detail__waste .zone-detail__eyebrow strong {
    color: #19202b;
    font-size: 10px;
    letter-spacing: normal;
}

.zone-detail__waste>div:not(.zone-detail__eyebrow) {
    display: flex;
    justify-content: space-between;
    color: #111827;
    font-size: 10px;
}

.zone-detail__waste strong {
    color: #19202b;
    font-weight: 700;
}

.zone-detail__no-data {
    margin: 0 0 12px;
    color: #687080;
    font-size: 12px;
}

@media (max-width: 700px) {
    .zone-detail {
        width: 100%;
        box-sizing: border-box;
        padding: 10px;
    }

    .zone-detail__eyebrow {
        font-size: 8px;
    }

    h1 {
        font-size: 16px;
    }

    .zone-detail__status {
        font-size: 10px;
    }

    .zone-detail__occupancy strong {
        font-size: 28px;
    }

    .zone-detail__occupancy span {
        font-size: 8px;
    }

    .zone-detail__waste .zone-detail__eyebrow strong,
    .zone-detail__waste>div:not(.zone-detail__eyebrow) {
        font-size: 8px;
    }

}
</style>
