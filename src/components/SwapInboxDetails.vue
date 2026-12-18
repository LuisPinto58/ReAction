<template>
    <aside class="request-details" aria-label="Selected request details">
        <div class="details-heading">
            <div>
                <p class="eyebrow">SELECTED REQUEST</p>
                <h2>Swap with {{ fromUserLabel }}</h2>
                <p class="request-owner">{{ fromUserLabel }}</p>
            </div>
            <span class="request-status" :class="`request-status-${proposal.status}`">
                {{ proposal.status }}
            </span>
        </div>

        <div class="swap-items">
            <article class="swap-item">
                <div>
                    <p class="item-label">YOUR ITEM</p>
                    <h3>{{ item.title }}</h3>
                </div>
                <p class="item-category">{{ item.category }}</p>
            </article>

            <div class="swap-direction" aria-hidden="true">
                <AppIcon name="arrow-right" :size="18" />
            </div>

            <article class="swap-item">
                <div>
                    <p class="item-label">{{ fromUserLabel }} OFFERS</p>
                    <h3>{{ offeredItem.title }}</h3>
                </div>
                <p class="item-category">{{ offeredItem.category }}</p>
            </article>
        </div>

        <div class="meeting-fields">
            <div class="meeting-field">
                <label for="meeting-spot">Meeting spot <span>(required)</span></label>
                <input
                    id="meeting-spot"
                    type="text"
                    placeholder="e.g. Hub reception, by the main entrance"
                    :value="proposal.meetingSpot"
                    required
                />
                <p>{{ fromUserLabel }} will see this location when you accept the swap.</p>
            </div>
            <div class="meeting-field">
                <label for="meeting-time">Meeting date and time <span>(required)</span></label>
                <input id="meeting-time" type="datetime-local" :value="proposal.meetingDateTime" required />
                <p>Choose when you would like to meet {{ fromUserLabel }}.</p>
            </div>
        </div>

        <BrandButton
            type="button"
            :arrow-circle="true"
            :disabled="proposal.status !== 'pending'"
        >
            {{ proposal.status === 'pending' ? 'Accept swap' : `Swap ${proposal.status}` }}
        </BrandButton>
    </aside>
</template>

<script>
import AppIcon from '@/components/AppIcon.vue'
import BrandButton from '@/components/BrandButton.vue'

export default {
    name: 'SwapInboxDetails',
    components: {
        AppIcon,
        BrandButton,
    },
    props: {
        proposal: { type: Object, required: true },
        item: { type: Object, required: true },
        offeredItem: { type: Object, required: true },
        fromUserLabel: { type: String, required: true },
    },
}
</script>

<style scoped>
.request-details {
    display: flex;
    min-width: 0;
    flex: 0 0 42%;
    flex-direction: column;
    gap: var(--spacing-md);
    padding: var(--spacing-lg);
    border-radius: var(--radius-lg);
    background: var(--color-bg-page);
    box-shadow: var(--shadow-card);
}

.details-heading {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--spacing-sm);
}

.eyebrow,
.item-label {
    color: var(--color-text-secondary);
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 1.5px;
}

.details-heading h2 {
    margin-top: var(--spacing-xs);
    color: var(--color-text-primary);
    font-size: 20px;
    font-weight: 700;
}

.request-owner {
    margin-top: var(--spacing-2xs);
    color: var(--color-text-secondary);
    font-size: 12px;
}

.request-status {
    display: inline-flex;
    align-items: center;
    padding: 4px var(--spacing-xs);
    border-radius: var(--radius-full);
    font-size: 11px;
    font-weight: 700;
    text-transform: capitalize;
    white-space: nowrap;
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

.swap-items {
    display: flex;
    align-items: stretch;
    gap: var(--spacing-xs);
}

.swap-item {
    display: flex;
    min-width: 0;
    flex: 1 1 0;
    flex-direction: column;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--spacing-sm);
    padding: var(--spacing-md);
    border: 1px solid var(--color-border-default);
    border-radius: var(--radius-md);
    background: var(--color-bg-surface);
}

.swap-item h3 {
    margin-top: var(--spacing-xs);
    color: var(--color-text-primary);
    font-size: 15px;
    font-weight: 700;
}

.item-category {
    color: var(--color-text-secondary);
    font-size: 12px;
}

.swap-direction {
    display: flex;
    align-items: center;
    color: var(--color-text-secondary);
}

.meeting-fields {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-md);
}

.meeting-field {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-xs);
}

.meeting-field label {
    color: var(--color-text-primary);
    font-size: 13px;
    font-weight: 600;
}

.meeting-field label span {
    color: var(--color-text-secondary);
    font-weight: 400;
}

.meeting-field input {
    width: 100%;
    min-height: 44px;
    padding: 0 var(--spacing-md);
    border: 1px solid var(--color-border-default);
    border-radius: var(--radius-sm);
    background: var(--color-bg-input);
    color: var(--color-text-primary);
    font: inherit;
    font-size: 14px;
}

.meeting-field input::placeholder {
    color: var(--color-text-placeholder);
}

.meeting-field input:focus-visible {
    outline: 2px solid var(--color-bg-inverse);
    outline-offset: 2px;
}

.meeting-field p {
    color: var(--color-text-secondary);
    font-size: 12px;
    line-height: 1.4;
}

@media (max-width: 1000px) {
    .request-details {
        width: 100%;
        flex-basis: auto;
    }
}

@media (max-width: 600px) {
    .request-details {
        padding: var(--spacing-md);
    }

    .swap-items {
        flex-direction: column;
    }
}
</style>