<template>
    <button
        type="button"
        class="request-entry"
        :class="{ 'request-entry-selected': selected }"
        :aria-pressed="selected"
        @click="$emit('select', proposal)"
    >
        <span class="request-content">
            <img v-if="item.photo" class="item-photo" :src="photoDataUrl(item.photo)" alt="" />
            <span class="request-summary">
                <span class="request-title">{{ item.title }}</span>
                <span class="request-description">{{ fromUserLabel }} offers {{ offeredItem.title }}</span>
                <span v-if="proposal.meetingSpot" class="meeting-spot">
                    <span class="meeting-spot-dot" aria-hidden="true"></span>
                    {{ proposal.meetingSpot }}
                </span>
            </span>
        </span>
        <span class="request-meta">
            <span class="request-status" :class="`request-status-${proposal.status}`">
                {{ proposal.status }}
            </span>
            <time :datetime="proposal.createdAt">{{ formatDate(proposal.createdAt) }}</time>
        </span>
        <AppIcon class="request-arrow" name="arrow-right" :size="18" />
    </button>
</template>

<script>
import AppIcon from '@/components/AppIcon.vue'
import { photoDataUrl } from '@/data/photos'

export default {
    name: 'SwapInboxEntry',
    components: {
        AppIcon,
    },
    props: {
        proposal: { type: Object, required: true },
        item: { type: Object, required: true },
        offeredItem: { type: Object, required: true },
        fromUserLabel: { type: String, required: true },
        selected: { type: Boolean, default: false },
    },
    emits: ['select'],
    methods: {
        photoDataUrl,
        formatDate(value) {
            return new Intl.DateTimeFormat(undefined, {
                month: 'short',
                day: 'numeric',
            }).format(new Date(value))
        },
    },
}
</script>

<style scoped>
.request-entry {
    display: flex;
    width: 100%;
    align-items: center;
    gap: var(--spacing-md);
    padding: var(--spacing-md) 0;
    border: 0;
    border-top: 1px solid var(--color-border-default);
    background: transparent;
    color: var(--color-text-primary);
    cursor: pointer;
    font: inherit;
    text-align: left;
}

.request-entry-selected {
    background: var(--color-bg-surface);
}

.request-entry:focus-visible {
    outline: 2px solid var(--color-bg-inverse);
    outline-offset: 2px;
}

.request-summary {
    display: flex;
    min-width: 0;
    flex: 1;
    flex-direction: column;
}

.request-content {
    display: flex;
    min-width: 0;
    flex: 1 1 0;
    align-items: center;
    gap: var(--spacing-sm);
}

.item-photo {
    width: 48px;
    height: 48px;
    flex: 0 0 48px;
    border-radius: var(--radius-sm);
    object-fit: cover;
}

.request-title {
    color: var(--color-text-primary);
    font-size: 15px;
    font-weight: 700;
}

.request-description,
.meeting-spot,
.request-meta time {
    margin-top: var(--spacing-2xs);
    color: var(--color-text-secondary);
    font-size: 12px;
}

.meeting-spot {
    display: flex;
    align-items: center;
    gap: var(--spacing-2xs);
    color: var(--color-bg-inverse);
}

.meeting-spot-dot {
    width: 6px;
    height: 6px;
    flex: 0 0 6px;
    border-radius: 50%;
    background: var(--color-bg-inverse);
}

.request-meta {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: var(--spacing-2xs);
    white-space: nowrap;
}

.request-status {
    display: inline-flex;
    align-items: center;
    padding: 4px var(--spacing-xs);
    border-radius: var(--radius-full);
    font-size: 11px;
    font-weight: 700;
    text-transform: capitalize;
}

.request-status-pending {
    background: var(--color-bg-brand);
    color: var(--color-text-on-brand);
}

.request-status-accepted {
    background: var(--color-bg-surface-mint);
    color: var(--color-text-positive);
}

.request-status-declined {
    background: var(--color-bg-surface);
    color: var(--color-text-secondary);
}

.request-arrow {
    flex: 0 0 auto;
    color: var(--color-text-secondary);
}

@media (max-width: 600px) {
    .request-entry {
        align-items: flex-start;
        gap: var(--spacing-xs);
    }

    .request-meta {
        align-items: flex-start;
    }

    .request-arrow {
        display: none;
    }
}
</style>