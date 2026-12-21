<template>
    <div
        v-if="mobileDetailsOpen"
        class="details-backdrop"
        aria-hidden="true"
        @click="mobileDetailsOpen = false"
    ></div>
    <aside
        class="request-details"
        :class="{ 'request-details-expanded': mobileDetailsOpen }"
        aria-label="Selected request details"
        @keydown.esc="mobileDetailsOpen = false"
    >
        <button
            type="button"
            class="mobile-details-toggle"
            :aria-expanded="mobileDetailsOpen"
            aria-controls="request-details-content"
            @click="mobileDetailsOpen = !mobileDetailsOpen"
        >
            <span class="mobile-details-summary">
                <span>Selected request</span>
                <strong>Swap with {{ fromUserLabel }}</strong>
            </span>
            <span class="request-status" :class="`request-status-${proposal.status}`">
                {{ proposal.status }}
            </span>
            <span class="mobile-details-action">{{ mobileDetailsOpen ? 'Close details' : 'View details' }}</span>
        </button>

        <div id="request-details-content" class="request-details-content">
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
                    <img v-if="item.photo" class="item-photo" :src="photoDataUrl(item.photo)" alt="" />
                    <div class="swap-item-info">
                        <p class="item-label">YOUR ITEM</p>
                        <h3>{{ item.title }}</h3>
                    </div>
                    <p class="item-category">{{ item.category }}</p>
                </article>

                <div class="swap-direction" aria-hidden="true">
                    <AppIcon name="arrow-right" :size="18" />
                </div>

                <article class="swap-item">
                    <img v-if="offeredItem.photo" class="item-photo" :src="photoDataUrl(offeredItem.photo)" alt="" />
                    <div class="swap-item-info">
                        <p class="item-label">{{ fromUserLabel }} OFFERS</p>
                        <h3>{{ offeredItem.title }}</h3>
                    </div>
                    <p class="item-category">{{ offeredItem.category }}</p>
                </article>
            </div>

            <form class="meeting-fields" @submit.prevent="acceptSwap">
                <div class="meeting-field">
                    <label for="meeting-spot">Meeting spot <span>(required)</span></label>
                    <input
                        id="meeting-spot"
                        v-model="meetingSpot"
                        type="text"
                        placeholder="e.g. Hub reception, by the main entrance"
                        required
                        :disabled="proposal.status !== 'pending'"
                    />
                    <p>{{ fromUserLabel }} will see this location when you accept the swap.</p>
                </div>
                <div class="meeting-field">
                    <label for="meeting-time">Meeting date and time <span>(required)</span></label>
                    <input
                        id="meeting-time"
                        v-model="meetingDateTime"
                        type="datetime-local"
                        required
                        :disabled="proposal.status !== 'pending'"
                    />
                    <p>Choose when you would like to meet {{ fromUserLabel }}.</p>
                </div>

                <p v-if="localAcceptError" class="accept-feedback accept-feedback-error" role="alert">
                    {{ localAcceptError }}
                </p>
                <p
                    v-if="acceptFeedback.message"
                    class="accept-feedback"
                    :class="`accept-feedback-${acceptFeedback.type}`"
                    :role="acceptFeedback.type === 'error' ? 'alert' : 'status'"
                >
                    {{ acceptFeedback.message }}
                </p>

                <BrandButton type="submit" :arrow-circle="true" :disabled="proposal.status !== 'pending'">
                    {{ proposal.status === 'pending' ? 'Accept swap' : `Swap ${proposal.status}` }}
                </BrandButton>
            </form>
        </div>
    </aside>
</template>

<script>
import AppIcon from '@/components/AppIcon.vue'
import BrandButton from '@/components/BrandButton.vue'
import { photoDataUrl } from '@/data/photos'

export default {
    name: 'SwapInboxDetails',
    components: {
        AppIcon,
        BrandButton,
    },
    emits: ['accept'],
    props: {
        proposal: { type: Object, required: true },
        item: { type: Object, required: true },
        offeredItem: { type: Object, required: true },
        fromUserLabel: { type: String, required: true },
        acceptFeedback: {
            type: Object,
            default: () => ({ message: '', type: '' }),
        },
    },
    data() {
        return {
            meetingSpot: this.proposal.meetingSpot ?? '',
            meetingDateTime: this.proposal.meetingDateTime ?? '',
            localAcceptError: '', // Error message for local validation
            mobileDetailsOpen: false,
        }
    },
    watch: {
        proposal: {
            // When the proposal prop changes, reset the meeting spot and date/time fields to the new proposal's values
            handler(proposal) {
                this.meetingSpot = proposal.meetingSpot ?? ''
                this.meetingDateTime = proposal.meetingDateTime ?? ''
                this.localAcceptError = ''
                this.mobileDetailsOpen = false
            },
        },
    },
    methods: {
        // Returns the data URL for a given photo ID
        photoDataUrl,
        // Validates the meeting spot and date/time fields and emits an 'accept' event with the proposal ID, meeting spot, and meeting date/time if valid
        acceptSwap() {
            if (this.proposal.status !== 'pending') return

            const meetingSpot = this.meetingSpot.trim()
            if (!meetingSpot || !this.meetingDateTime) {
                this.localAcceptError = 'Complete both meeting details before accepting.'
                return
            }

            this.localAcceptError = ''
            this.$emit('accept', {
                proposalId: this.proposal.id,
                meetingSpot,
                meetingDateTime: this.meetingDateTime,
            })
        },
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

.mobile-details-toggle {
    display: none;
}

.request-details-content {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-md);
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
    align-items: center;
    justify-content: space-between;
    gap: var(--spacing-sm);
    padding: var(--spacing-md);
    border: 1px solid var(--color-border-default);
    border-radius: var(--radius-md);
    background: var(--color-bg-surface);
}

.item-photo {
    width: 32px;
    height: 32px;
    flex: 0 0 32px;
    border-radius: var(--radius-sm);
    object-fit: cover;
}

.swap-item-info {
    min-width: 0;
    flex: 1;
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

.accept-feedback {
    font-size: 13px;
    line-height: 1.4;
}

.accept-feedback-success {
    color: var(--color-text-positive);
}

.accept-feedback-error {
    color: var(--color-text-error);
}

@media (max-width: 1000px) {
    .request-details {
        width: 100%;
        flex-basis: auto;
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

    .request-details {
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

    .mobile-details-toggle {
        display: flex;
        width: 100%;
        min-height: 64px;
        align-items: center;
        justify-content: space-between;
        gap: var(--spacing-xs);
        padding: var(--spacing-sm) var(--spacing-md);
        border: 0;
        background: var(--color-bg-page);
        color: var(--color-text-primary);
        cursor: pointer;
        font: inherit;
        text-align: left;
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

    .request-details-content {
        display: none;
    }

    .request-details-expanded .request-details-content {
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

@media (max-width: 600px) {
    .swap-items {
        flex-direction: column;
    }
}
</style>