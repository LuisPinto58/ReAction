<script >
import { photoDataUrl } from '@/data/photos'

export default {
    name: 'SwapCard',
    props: {
        item: { type: Object, required: true },
        ownerLabel: { type: String, default: '' },
        selected: { type: Boolean, default: false },
    },
    emits: ['select'],
    methods: {
        photoDataUrl,
    },
}
</script>

<template>
    <button
        type="button"
        class="swap-card"
        :class="{
            'swap-card-selected': selected,
            'swap-card-swapped': item.status === 'swapped',
        }"
        :aria-pressed="selected"
        @click="$emit('select', item)"
    >
        <img v-if="item.photo" class="item-photo" :src="photoDataUrl(item.photo)" alt="" />
        <div class="item-tags">
            <span class="item-category">{{ item.category }}</span>
            <span class="item-status" :class="{ 'item-status-swapped': item.status === 'swapped' }">
                {{ item.status }}
            </span>
        </div>
        <h2>{{ item.title }}</h2>
        <div class="item-meta">
            <span v-if="ownerLabel" class="item-owner">{{ ownerLabel }}</span>
            <span class="item-condition">{{ item.condition }}</span>
        </div>
    </button>
</template>

<style scoped>
.swap-card {
    display: flex;
    min-width: 0;
    flex-direction: column;
    gap: 10px;
    padding: var(--spacing-md);
    border: 1px solid transparent;
    border-radius: var(--radius-lg);
    background: var(--color-bg-page);
    box-shadow: var(--shadow-card);
    color: var(--color-text-primary);
    cursor: pointer;
    font: inherit;
    text-align: left;
}

.item-photo {
    width: 100%;
    aspect-ratio: 1.9 / 1;
    border-radius: var(--radius-md);
    object-fit: cover;
}

.swap-card:hover,
.swap-card:focus-visible {
    border-color: var(--color-border-default);
}

.swap-card-selected {
    border-color: var(--color-bg-inverse);
}

.swap-card-swapped {
    opacity: 0.62;
}

.item-tags,
.item-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--spacing-xs);
}

.item-category {
    color: var(--color-text-secondary);
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 1.5px;
    text-transform: uppercase;
}

.item-status {
    padding: 3px var(--spacing-xs);
    border-radius: var(--radius-full);
    background: var(--color-bg-surface-mint);
    color: var(--color-text-positive);
    font-size: 11px;
    font-weight: 700;
    text-transform: capitalize;
    white-space: nowrap;
}

.item-status-swapped {
    background: var(--color-bg-surface);
    color: var(--color-text-secondary);
}

.swap-card h2 {
    font-size: 15px;
    font-weight: 700;
}

.item-meta {
    flex-wrap: wrap;
}

.item-owner,
.item-condition {
    color: var(--color-text-secondary);
    font-size: 12px;
}
</style>