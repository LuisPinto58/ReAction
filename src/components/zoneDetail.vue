<template>
    <div v-if="selectedZone" class="zone-detail" aria-label="Selected zone details">
        <div class="zone-detail__eyebrow">
            <span>Selected zone</span>
            <span class="zone-detail__status" :class="`zone-detail__status--${selectedZone.color}`">
                {{ selectedZone.color === 'red' ? 'Critical' : selectedZone.color === 'yellow' ? 'Warning' : 'Good' }}
            </span>
        </div>

        <h1>Zone {{ selectedZone.id }} {{ selectedZone.name }}</h1>

        <div class="zone-detail__occupancy">
            <strong>{{ selectedZone.occupancy }}%</strong>
            <span>current sorting rate</span>
        </div>

        <div class="zone-detail__waste">
            <div class="zone-detail__eyebrow">
                <span>Waste logged by type</span>
                <strong>{{ wasteTotal }} kg</strong>
            </div>
            <div>
                <span>Recycled waste</span>
                <strong>{{ selectedZone.recycledWaste }} kg</strong>
            </div>
            <div>
                <span>General waste</span>
                <strong>{{ selectedZone.generalWaste }} kg</strong>
            </div>
        </div>

        <button class="zone-detail__action" type="button">
            <span>Add bin</span>
            <span class="zone-detail__arrow" aria-hidden="true">→</span>
        </button>
    </div>
</template>

<script>
    export default {
        name: 'zoneDetail',
        props: {
            info: {
                type: Object,
                required: true
            }
        },
        computed: {
            selectedZone() {
                return this.info.zones.find(zone => zone.id === this.info.selectedZone);
            },
            wasteTotal() {
                return this.selectedZone.recycledWaste + this.selectedZone.generalWaste;
            },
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
        color: #687080;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.12em;
        text-transform: uppercase;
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

    .zone-detail__status--red { background: #fa715e; }
    .zone-detail__status--yellow { background: #e4ef4b; }
    .zone-detail__status--green { background: #4bc99b; }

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

    .zone-detail__waste > div:not(.zone-detail__eyebrow) {
        display: flex;
        justify-content: space-between;
        color: #49505c;
        font-size: 10px;
    }

    .zone-detail__waste strong {
        color: #19202b;
        font-weight: 700;
    }

    .zone-detail__action {
        display: flex;
        width: 100%;
        height: 40px;
        align-items: center;
        justify-content: space-between;
        padding: 4px 4px 4px 10px;
        border: 0;
        border-radius: 20px;
        background: #e4ef4b;
        color: #131923;
        font: inherit;
        font-size: 16px;
        font-weight: 700;
        cursor: pointer;
    }

    .zone-detail__arrow {
        display: grid;
        width: 22px;
        height: 22px;
        place-items: center;
        border-radius: 50%;
        background: #111827;
        color: white;
        font-size: 16px;
        line-height: 1;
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
        .zone-detail__waste > div:not(.zone-detail__eyebrow) {
            font-size: 8px;
        }

        .zone-detail__action {
            font-size: 12px;
        }

        .zone-detail__arrow {
            font-size: 14px;
        }
    }
</style>
