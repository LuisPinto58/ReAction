<template>
    <div ref="viewport" class="heat-map" aria-label="Facility sorting-rate heat map. Swipe to explore the map."
        tabindex="0">
        <div ref="canvas" class="heat-map__canvas">
            <img class="heat-map__image" :src="backgroundImage" alt="Map of the Hub with marked zones"
                @load="scrollToSelectedZone">
            <button v-for="zone in zones" :key="zone.id" class="zone-marker" :class="[
                `zone-marker--${zone.color}`,
                { 'zone-marker--selected': zone.id === selectedZoneId }
            ]" :style="{ left: `${zone.x}%`, top: `${zone.y}%` }" type="button" @click="$emit('select-zone', zone.id)">
                <span v-if="zone.hasData">Zone {{ zone.id }} · {{ Math.round(zone.sortingRate) }}%</span>
                <span v-else>Zone {{ zone.id }} · No data yet</span>
            </button>
        </div>
    </div>
</template>

<script>
import img from '../assets/img/Map.png';
import { useHubStore } from '@/stores/hub';
import { getHeatMapZones } from '@/data/heatMap';

export default {
    name: 'HeatMap',
    props: {
        selectedZoneId: {
            type: String,
            default: null
        },
    },
    emits: ['select-zone'],
    computed: {
        zones() {
            return getHeatMapZones(this.hub.hubZones, this.hub.wasteRecords);
        }
    },
    data() {
        return {
            backgroundImage: img,
            hub: useHubStore(),
        };
    },
    mounted() {
        this.$nextTick(this.scrollToSelectedZone);
    },
    watch: {
        //watcher to trigger scrolling when the selected zone changes
        selectedZoneId() {
            this.$nextTick(this.scrollToSelectedZone);
        }
    },
    methods: {
        //method to scroll the heat map to the selected zone
        scrollToSelectedZone() {
            const viewport = this.$refs.viewport;
            const canvas = this.$refs.canvas;
            const selectedZone = this.zones.find(zone => zone.id === this.selectedZoneId);

            if (!viewport || !canvas || !selectedZone || !canvas.scrollWidth || !canvas.scrollHeight) {
                return;
            }
            // Calculate the scroll position to center the selected zone in the viewport
            viewport.scrollTo({
                left: canvas.scrollWidth * selectedZone.x / 100 - viewport.clientWidth / 2,
                top: canvas.scrollHeight * selectedZone.y / 100 - viewport.clientHeight / 2,
                behavior: 'smooth'
            });
        }
    }
};
</script>

<style scoped>
.heat-map {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: auto;
    overscroll-behavior: contain;
    touch-action: pan-x pan-y;
    scrollbar-width: thin;
    -webkit-overflow-scrolling: touch;
}

.heat-map__canvas {
    position: relative;
    width: 100%;
    height: auto;
}

.heat-map__image {
    display: block;
    width: 100%;
    height: auto;
    object-fit: contain;
}

.zone-marker {
    position: absolute;
    z-index: 1;
    isolation: isolate;
    transform: translate(-50%, -50%);
    padding: 5px 9px;
    border: 1px solid transparent;
    border-radius: 20px;
    color: #17202a;
    font: inherit;
    font-size: clamp(7px, 0.7vw, 9px);
    font-weight: 700;
    white-space: nowrap;
    cursor: pointer;
    box-shadow: 0 2px 6px rgba(30, 40, 35, 0.1);
    transition: transform 140ms ease, box-shadow 140ms ease;
}

.zone-marker::before {
    position: absolute;
    z-index: -1;
    inset: -150px;
    border-radius: 50%;
    background: radial-gradient(circle, var(--zone-glow) 0%, transparent 72%);
    content: "";
    filter: blur(8px);
    pointer-events: none;
}

.zone-marker:hover,
.zone-marker--selected {
    transform: translate(-50%, -50%) scale(1.06);
    box-shadow: 0 3px 10px rgba(30, 40, 35, 0.2);
}

.zone-marker--selected {
    border-color: #111827;
}

.zone-marker--green {
    --zone-glow: rgba(75, 201, 155, 0.8);
    background: #4bc99b;
}

.zone-marker--yellow {
    --zone-glow: rgba(216, 233, 66, 0.8);
    background: #e4ef4b;
}

.zone-marker--red {
    --zone-glow: rgba(250, 113, 94, 0.8);
    background: #fa715e;
}

.zone-marker--gray {
    --zone-glow: rgba(156, 163, 175, 0.7);
    background: #d1d5db;
}

@media (max-width: 700px) {
    .heat-map__canvas {
        margin-top: 30%;
        width: 160%;
    }

    .zone-marker::before {
        inset: -70px;
    }

    .zone-marker {
        padding: 4px 6px;
        font-size: 7px;
    }
}
</style>
