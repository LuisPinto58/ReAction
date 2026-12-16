<template>
    <div class="heat-map" aria-label="Facility occupancy heat map">
        <div class="heat-map__canvas">
            <img class="heat-map__image" :src="backgroundImage" alt="Map of the Hub with marked zones">
            <div class="heat-map__glow"></div>
            <button
                v-for="zone in info.zones"
                :key="zone.id"
                class="zone-marker"
                :class="[
                    `zone-marker--${zone.color}`,
                    { 'zone-marker--selected': zone.id === info.selectedZone }
                ]"
                :style="{ left: `${zone.x}%`, top: `${zone.y}%` }"
                type="button"
                @click="$emit('select-zone', zone.id)">
                <span>Zone {{ zone.id }} · {{ zone.occupancy }}%</span>
            </button>
        </div>
    </div>
</template>

<script>
    import img from '../assets/img/Map.png';

    export default {
        name: 'heatMap',
        props: {
            info: {
                type: Object,
                required: true
            }
        },
        emits: ['select-zone'],
        data() {
            return {
                backgroundImage: img
            };
        }
    };
</script>

<style scoped>
    .heat-map {
        position: relative;
        width: 100%;
        height: 100%;
        overflow: hidden;
    }

    .heat-map__canvas {
        position: relative;
        width: 100%;
        height: 100%;
    }

    .heat-map__image {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: fill;
    }

    .heat-map__glow {
        position: absolute;
        inset: 25% 45% 12% 5%;
        border-radius: 30px;
        background:
            radial-gradient(ellipse at 16% 16%, rgba(216, 233, 66, 0.62) 0%, rgba(216, 233, 66, 0.38) 13%, transparent 28%),
            radial-gradient(ellipse at 58% 8%, rgba(216, 233, 66, 0.6) 0%, rgba(216, 233, 66, 0.32) 12%, transparent 25%),
            radial-gradient(ellipse at 82% 14%, rgba(250, 113, 94, 0.68) 0%, rgba(250, 113, 94, 0.4) 15%, transparent 29%),
            radial-gradient(ellipse at 16% 48%, rgba(75, 201, 155, 0.66) 0%, rgba(75, 201, 155, 0.34) 17%, transparent 32%),
            radial-gradient(ellipse at 58% 27%, rgba(75, 201, 155, 0.62) 0%, rgba(75, 201, 155, 0.33) 16%, transparent 28%),
            radial-gradient(ellipse at 72% 59%, rgba(75, 201, 155, 0.65) 0%, rgba(75, 201, 155, 0.37) 20%, transparent 36%),
            radial-gradient(ellipse at 32% 71%, rgba(250, 113, 94, 0.68) 0%, rgba(250, 113, 94, 0.4) 16%, transparent 30%);
        filter: blur(13px);
        mix-blend-mode: multiply;
        pointer-events: none;
    }

    .zone-marker {
        position: absolute;
        z-index: 1;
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

    .zone-marker:hover,
    .zone-marker--selected {
        transform: translate(-50%, -50%) scale(1.06);
        box-shadow: 0 3px 10px rgba(30, 40, 35, 0.2);
    }

    .zone-marker--selected {
        border-color: #111827;
    }

    .zone-marker--green { background: #4bc99b; }
    .zone-marker--yellow { background: #e4ef4b; }
    .zone-marker--red { background: #fa715e; }

    @media (max-width: 700px) {
        .heat-map__canvas {
            position: absolute;
            top: -47%;
            left: -9.25%;
            width: 200%;
            height: auto;
        }

        .heat-map__glow {
            inset: 25% 45% 12% 5%;
            filter: blur(8px);
        }

        .zone-marker {
            padding: 4px 6px;
            font-size: 7px;
        }
    }
</style>
