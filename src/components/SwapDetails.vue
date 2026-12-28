<script>
import BrandButton from '@/components/BrandButton.vue'
import { photoDataUrl } from '@/data/photos'
import { useExchangesStore } from '@/stores/exchanges'
import { useUsersStore } from '@/stores/users'

function formatCreatedAt(createdAt) {
    return new Intl.DateTimeFormat(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    }).format(new Date(createdAt))
}

export default {
    name: 'SwapDetails',
    components: {
        BrandButton,
    },
    props: {
        item: { type: Object, default: null },
        ownerLabel: { type: String, default: '' },
    },
    data() {
        // Access the users store to get the current user and their items
        const users = useUsersStore()

        return {
            exchanges: useExchangesStore(),
            users,
            createdAtLabel: '',
            offeredItemId: null,
            proposalMessage: '',
            proposalMessageType: '',
            mobileDetailsOpen: false,
        }
    },
    computed: {
        // Returns the list of available items owned by the current user, excluding the currently selected item
        ownAvailableItems() {
            const userId = this.users.currentUser?.id
            if (userId == null || !this.item) return []

            return this.exchanges.exchangeItems.filter(
                (offer) =>
                    offer.ownerId === userId &&
                    offer.status === 'available' &&
                    offer.id !== this.item.id
            )
        },
        // Checks if the currently selected item is owned by the current user to prevent proposing a swap for one's own item
        ownsSelectedItem() {
            return this.item?.ownerId === this.users.currentUser?.id
        },
        // Returns a label for the proposal recipient, defaulting to 'The owner' if the ownerLabel is empty
        proposalRecipientLabel() {
            return this.ownerLabel.split(' · ')[0] || 'The owner'
        },
    },
    watch: {
        item: {
            immediate: true,
            // When the item prop changes, reset the createdAtLabel, offeredItemId, proposalMessage, proposalMessageType, and mobileDetailsOpen state
            handler(item) {
                this.createdAtLabel = item ? formatCreatedAt(item.createdAt) : ''
                this.offeredItemId = null
                this.proposalMessage = ''
                this.proposalMessageType = ''
                this.mobileDetailsOpen = false
            },
        },
    },
    methods: {
        photoDataUrl,
        async proposeSwap() {
            try {
                await this.exchanges.loadExchanges()
            } catch (error) {
                this.proposalMessage = `Could not load exchange data: ${error.message}`
                this.proposalMessageType = 'error'
                return
            }

            const currentUser = this.users.currentUser
            const offeredItem = this.ownAvailableItems.find((offer) => offer.id === this.offeredItemId)
            // Validate the swap proposal conditions before proceeding
            if (!currentUser || !this.item || this.item.status !== 'available' || this.ownsSelectedItem) {
                this.proposalMessage = 'You can only propose a swap for another member’s available item.'
                this.proposalMessageType = 'error'
                return
            }
            if (!offeredItem) {
                this.proposalMessage = 'Choose one of your available items to offer.'
                this.proposalMessageType = 'error'
                return
            }
            // Check for duplicate proposals to prevent sending multiple proposals for the same item
            const duplicate = this.exchanges.exchangeProposals.some(
                (proposal) =>
                    proposal.itemId === this.item.id &&
                    proposal.offeredItemId === offeredItem.id &&
                    proposal.fromUserId === currentUser.id &&
                    proposal.status === 'pending'
            )
            if (duplicate) {
                this.proposalMessage = 'You have already proposed this swap.'
                this.proposalMessageType = 'error'
                return
            }
            // Create a new proposal object with the necessary details and send it to the exchanges store
            const proposal = {
                itemId: this.item.id,
                offeredItemId: offeredItem.id,
                fromUserId: currentUser.id,
                toUserId: this.item.ownerId,
                status: 'pending',
                meetingSpot: '',
                meetingDateTime: '',
                createdAt: new Date().toISOString(),
                acceptedAt: null,
            }
            // Call the exchanges store's proposeExchange method to handle the proposal logic
            try {
                await this.exchanges.proposeExchange(proposal)
            } catch (error) {
                this.proposalMessage = `Could not send your proposal: ${error.message}`
                this.proposalMessageType = 'error'
                return
            }
            const ownerName = this.ownerLabel.split(' · ')[0] || 'The owner'
            this.proposalMessage = `Your proposal was sent to ${ownerName}.`
            this.proposalMessageType = 'success'
            this.offeredItemId = null
        },
        async deleteItem() {
            if (!this.item || !this.ownsSelectedItem) return
            try {
                if (await this.exchanges.deleteExchangeItem(this.item.id)) {
                    this.$emit('item-deleted')
                }
            } catch (error) {
                this.proposalMessage = `Could not delete the item: ${error.message}`
                this.proposalMessageType = 'error'
            }
        },
    },
}
</script>

<template>
    <div
        v-if="mobileDetailsOpen"
        class="details-backdrop"
        aria-hidden="true"
        @click="mobileDetailsOpen = false"
    ></div>
    <aside class="swap-details" :class="{ 'swap-details-expanded': mobileDetailsOpen }" @keydown.esc="mobileDetailsOpen = false">
        <button
            v-if="item"
            type="button"
            class="mobile-details-toggle"
            :aria-expanded="mobileDetailsOpen"
            aria-controls="swap-details-content"
            @click="mobileDetailsOpen = !mobileDetailsOpen"
        >
            <span class="mobile-details-summary">
                <span>Selected item</span>
                <strong>{{ item.title }}</strong>
            </span>
            <span class="mobile-details-action">{{ mobileDetailsOpen ? 'Close details' : 'View details' }}</span>
        </button>
        <div id="swap-details-content" class="swap-details-content">
            <template v-if="item">
                <div class="details-heading">
                    <p class="eyebrow">SELECTED ITEM</p>
                    <span class="item-status" :class="{ 'item-status-swapped': item.status === 'swapped' }">
                        {{ item.status }}
                    </span>
                </div>
                <img v-if="item.photo" class="item-photo" :src="photoDataUrl(item.photo)" alt="" />
                <div class="selected-info">
                    <p class="item-category">{{ item.category }}</p>
                    <h2>{{ item.title }}</h2>
                    <p v-if="ownerLabel" class="item-owner">{{ ownerLabel }}</p>
                    <p class="item-description">{{ item.description }}</p>
                </div>
                <div class="divider"></div>
                <section v-if="item.status === 'available'" class="swap-proposal" aria-label="Propose a swap">
                    <template v-if="!ownsSelectedItem">
                        <label for="offered-item">Offer in exchange</label>
                        <select id="offered-item" v-model="offeredItemId" :disabled="!ownAvailableItems.length">
                            <option :value="null" disabled>Choose an item to offer</option>
                            <option v-for="offer in ownAvailableItems" :key="offer.id" :value="offer.id">
                                {{ offer.title }} · {{ offer.category }}
                            </option>
                        </select>
                        <p class="proposal-hint">
                            {{ ownAvailableItems.length
                                ? 'Choose one of your available tech items.'
                                : 'Add an available item before proposing a swap.' }}
                        </p>
                        <BrandButton
                            type="button"
                            :arrow-circle="true"
                            :disabled="!offeredItemId || !ownAvailableItems.length"
                            @click="proposeSwap"
                        >
                            Propose swap
                        </BrandButton>
                        <p
                            v-if="proposalMessage"
                            class="proposal-message"
                            :class="`proposal-message-${proposalMessageType}`"
                            role="status"
                        >
                            {{ proposalMessage }}
                        </p>
                        <p v-else class="proposal-hint">
                            {{ proposalRecipientLabel }} will get a notification and can accept or decline.
                        </p>
                    </template>
                    <p v-else class="proposal-hint">
                        This is your item. Select another member’s item to propose a swap.
                    </p>
                </section>
                <div v-if="item.status === 'available'" class="divider"></div>
                <BrandButton
                    v-if="ownsSelectedItem && item.status !== 'swapped'"
                    type="button"
                    class="delete-item-button"
                    @click="deleteItem"
                >
                    Delete item
                </BrandButton>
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
        </div>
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

.mobile-details-toggle {
    display: none;
}

.swap-details-content {
    display: flex;
    flex-direction: column;
    gap: 14px;
}

.details-heading,
.item-properties > div {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--spacing-xs);
}

.item-photo {
    width: 100%;
    aspect-ratio: 2 / 1;
    border-radius: var(--radius-md);
    object-fit: cover;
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

.swap-proposal {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-xs);
}

.swap-proposal label {
    color: var(--color-text-primary);
    font-size: 13px;
    font-weight: 500;
}

.swap-proposal select {
    width: 100%;
    min-height: 44px;
    padding: 0 var(--spacing-sm);
    border: 1px solid var(--color-border-default);
    border-radius: var(--radius-sm);
    background: var(--color-bg-input);
    color: var(--color-text-primary);
    font: inherit;
    font-size: 13px;
}

.swap-proposal select:focus-visible {
    outline: 2px solid var(--color-bg-inverse);
    outline-offset: 2px;
}

.swap-proposal select:disabled {
    background: var(--color-bg-surface);
    cursor: not-allowed;
}

.swap-proposal :deep(.brand-button) {
    margin-top: var(--spacing-2xs);
}

.swap-details-content :deep(.delete-item-button) {
    width: 100%;
    justify-content: center;
    height: auto;
    padding: 12px;
    border: 1.5px solid #f2705c;
    background: none;
    color: var(--color-text-critical);
    font-family: inherit;
}

.swap-details-content :deep(.delete-item-button:hover:not(:disabled)) {
    background: #fdf0ee;
    filter: none;
}

.proposal-hint,
.proposal-message {
    color: var(--color-text-secondary);
    font-size: 12px;
    line-height: 1.4;
}

.proposal-message-success {
    color: var(--color-text-positive);
}

.proposal-message-error {
    color: var(--color-text-error);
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
    .details-backdrop {
        position: fixed;
        z-index: 49;
        inset: 0;
        display: block;
        background: rgb(17 24 39 / 36%);
    }

    .swap-details {
        position: fixed;
        z-index: 50;
        right: var(--spacing-md);
        bottom: calc(var(--spacing-sm) + env(safe-area-inset-bottom));
        left: var(--spacing-md);
        width: auto;
        min-width: 0;
        max-height: 80vh;
        max-height: min(80dvh, 640px);
        flex: none;
        gap: 0;
        overflow: hidden;
        padding: 0;
        border: 1px solid var(--color-border-default);
    }

    .swap-details:not(.swap-details-expanded) {
        bottom: calc(92px + env(safe-area-inset-bottom));
    }

    .mobile-details-toggle {
        display: flex;
        width: 100%;
        min-height: 64px;
        align-items: center;
        justify-content: space-between;
        gap: var(--spacing-sm);
        padding: var(--spacing-sm) var(--spacing-md);
        border: 0;
        background: var(--color-bg-page);
        color: var(--color-text-primary);
        cursor: pointer;
        font: inherit;
        text-align: left;
    }

    .swap-details-content {
        display: none;
        gap: var(--spacing-md);
    }

    .mobile-details-summary {
        display: flex;
        min-width: 0;
        flex-direction: column;
        gap: var(--spacing-2xs);
    }

    .mobile-details-summary > span {
        color: var(--color-text-secondary);
        font-size: 11px;
        letter-spacing: 0.04em;
        text-transform: uppercase;
    }

    .mobile-details-summary strong {
        overflow: hidden;
        font-size: 14px;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .mobile-details-action {
        flex: 0 0 auto;
        color: var(--color-text-positive);
        font-size: 12px;
        font-weight: 700;
        white-space: nowrap;
    }

    .swap-details-expanded .swap-details-content {
        display: flex;
        max-height: calc(80vh - 64px);
        max-height: calc(80dvh - 64px);
        overflow-y: auto;
        padding: var(--spacing-md);
        overscroll-behavior: contain;
    }

    .mobile-details-toggle:focus-visible {
        outline: 2px solid var(--color-bg-inverse);
        outline-offset: -4px;
    }
}
</style>