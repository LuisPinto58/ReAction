<script>
function formatCreatedAt(createdAt) {
    return new Intl.DateTimeFormat(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    }).format(new Date(createdAt))
}

export default {
    name: 'SwapDetails',
    props: {
        item: { type: Object, default: null },
        ownerLabel: { type: String, default: '' },
    },
    data() {
        return {
            createdAtLabel: '',
        }
    },
    watch: {
        item: {
            immediate: true,
            handler(item) {
                this.createdAtLabel = item ? formatCreatedAt(item.createdAt) : ''
            },
        },
    },
}
</script>

<template>
    <aside class="swap-details">
        <template v-if="item">
            <div class="details-heading">
                <p class="eyebrow">SELECTED ITEM</p>
                <span class="item-status" :class="{ 'item-status-swapped': item.status === 'swapped' }">
                    {{ item.status }}
                </span>
            </div>
            <div class="selected-info">
                <p class="item-category">{{ item.category }}</p>
                <h2>{{ item.title }}</h2>
                <p v-if="ownerLabel" class="item-owner">{{ ownerLabel }}</p>
                <p class="item-description">{{ item.description }}</p>
            </div>
            <div class="divider"></div>
            <dl class="item-properties">
                <div>
                    <dt>Condition</dt>
                    <dd>{{ item.condition }}</dd>
                </div>
                <div>
                    <dt>Listed</dt>
                    <dd><time :datetime="item.createdAt">{{ createdAtLabel }}</time></dd>
                </div>
            </dl>
        </template>
        <p v-else class="empty-state">Select an item to see its details.</p>
    </aside>
</template>

<style scoped>
.swap-details {
    display: flex;
    min-width: 260px;
    flex: 0 0 32%;
    flex-direction: column;
    gap: 14px;
    padding: var(--spacing-lg);
    border-radius: var(--radius-lg);
    background: var(--color-bg-page);
    box-shadow: var(--shadow-card);
}

.details-heading,
.item-properties > div {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--spacing-xs);
}

.eyebrow,
.item-category {
    color: var(--color-text-secondary);
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 1.5px;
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

.selected-info {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.selected-info h2 {
    color: var(--color-text-primary);
    font-size: 20px;
    font-weight: 700;
}

.item-owner {
    color: var(--color-text-secondary);
    font-size: 13px;
}

.item-description {
    color: var(--color-text-primary);
    font-size: 13px;
    line-height: 1.5;
}

.divider {
    width: 100%;
    height: 1px;
    background: var(--color-border-default);
}

.item-properties {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-sm);
    margin: 0;
    color: var(--color-text-primary);
    font-size: 13px;
}

.item-properties dt {
    color: var(--color-text-secondary);
}

.item-properties dd {
    margin: 0;
    font-weight: 500;
    text-align: right;
}

.empty-state {
    color: var(--color-text-secondary);
    font-size: 13px;
}

@media (max-width: 1100px) {
    .swap-details {
        flex-basis: 36%;
    }
}

@media (max-width: 768px) {
    .swap-details {
        width: 100%;
        flex-basis: auto;
    }
}
</style>