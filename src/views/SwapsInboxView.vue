<template>
    <div class="swaps-inbox-page">
        <AppNavbar page="Swaps" />

        <main class="inbox-content">
            <header class="inbox-header">
                <div class="inbox-title">
                    <p class="eyebrow">SWAP BANK</p>
                    <h1>Inbox</h1>
                    <p class="subtitle">
                        Review requests for your tech equipment, compare offers and choose where to meet.
                    </p>
                </div>
                <RouterLink class="back-link" :to="{ name: 'swaps' }">
                    <AppIcon name="arrow-left" :size="16" />
                    <span>Back to Swaps</span>
                </RouterLink>
            </header>

            <div class="inbox-workspace">
                <section class="requests-panel" aria-label="Received requests">
                    <div class="request-filters" aria-label="Request status">
                        <button type="button" class="request-filter"
                            :class="{ 'request-filter-active': statusFilter === 'all' }"
                            :aria-pressed="statusFilter === 'all'" @click="setStatusFilter('all')">
                            All requests
                        </button>
                        <button type="button" class="request-filter"
                            :class="{ 'request-filter-active': statusFilter === 'pending' }"
                            :aria-pressed="statusFilter === 'pending'" @click="setStatusFilter('pending')">
                            Pending
                        </button>
                        <button type="button" class="request-filter"
                            :class="{ 'request-filter-active': statusFilter === 'accepted' }"
                            :aria-pressed="statusFilter === 'accepted'" @click="setStatusFilter('accepted')">
                            Accepted
                        </button>
                    </div>

                    <div class="request-list-heading">
                        <h2>Received requests</h2>
                        <p>{{ getPendingCount() }} pending</p>
                    </div>

                    <div class="request-list">
                        <SwapInboxEntry v-for="proposal in getVisibleProposals()" :key="proposal.id"
                            :proposal="proposal" :item="getItem(proposal.itemId)"
                            :offered-item="getItem(proposal.offeredItemId)"
                            :from-user-label="getUserLabel(proposal.fromUserId)"
                            :selected="selectedProposal?.id === proposal.id" @select="selectProposal" />
                        <p v-if="!getVisibleProposals().length" class="empty-requests">
                            {{ userProposals.length ? 'No requests match this filter.' : 'No requests yet.' }}
                        </p>
                    </div>
                </section>

                <SwapInboxDetails v-if="selectedProposal" :proposal="selectedProposal"
                    :item="getItem(selectedProposal.itemId)" :offered-item="getItem(selectedProposal.offeredItemId)"
                    :from-user-label="getUserLabel(selectedProposal.fromUserId)"
                    :accept-feedback="acceptFeedback" @accept="acceptProposal" />
            </div>
        </main>
        <BasicBadgeModal
            v-if="showFirstExchangeModal"
            badge-title="Second Life"
            badge-description="Re: “First swap! Thanks for giving your equipment a second life.”"
            :unlock-text="null"
            action-text="See profile"
            :action-to="{ name: 'profile' }"
            @close="showFirstExchangeModal = false"
        />
    </div>
</template>

<script>
import AppIcon from '@/components/AppIcon.vue'
import AppNavbar from '@/components/AppNavbar.vue'
import BasicBadgeModal from '@/components/BasicBadgeModal.vue'
import SwapInboxDetails from '@/components/SwapInboxDetails.vue'
import SwapInboxEntry from '@/components/SwapInboxEntry.vue'
import { useExchangesStore } from '@/stores/exchanges'
import { useHubStore } from '@/stores/hub'
import { useUsersStore } from '@/stores/users'

export default {
    name: 'SwapsInboxView',
    components: {
        AppIcon,
        AppNavbar,
        BasicBadgeModal,
        SwapInboxDetails,
        SwapInboxEntry,
    },
    data() {
        const exchanges = useExchangesStore()
        return {
            exchanges,
            hub: useHubStore(),
            users: useUsersStore(),
            selectedProposal: null,
            statusFilter: 'all',
            acceptFeedback: { message: '', type: '' },
            showFirstExchangeModal: false,
        }
    },
    computed: {
        //returns an array of proposals where the current user is the recipient, the sender is not the current user, and both items involved in the proposal are owned by the respective users
        userProposals() {
            const userId = this.users.currentUser?.id
            if (userId == null) return []

            const itemsById = new Map(this.exchanges.exchangeItems.map((item) => [item.id, item]))

            return this.exchanges.exchangeProposals
                .filter((proposal) => {
                    const item = itemsById.get(proposal.itemId)
                    const offeredItem = itemsById.get(proposal.offeredItemId)

                    return (
                        proposal.toUserId === userId &&
                        proposal.fromUserId !== userId &&
                        item?.ownerId === userId &&
                        offeredItem?.ownerId === proposal.fromUserId
                    )
                })
                .sort((left, right) => Number(left.status !== 'pending') - Number(right.status !== 'pending'))
        },
    },
    watch: {
        userProposals(proposals) {
            this.selectedProposal =
                proposals.find((proposal) => proposal.id === this.selectedProposal?.id) ??
                this.getVisibleProposals()[0] ??
                null
        },
    },
    created() {
        //initialize the selected proposal to the first one in the list of user proposals, or null if there are no proposals
        this.selectedProposal = this.userProposals[0] ?? null
    },
    methods: {
        getItem(itemId) {
            return this.exchanges.exchangeItems.find((item) => item.id === itemId)
        },
        //returns a string with the user's name and startup name, separated by a dot, or just the user's name if no startup is found
        getUserLabel(userId) {
            const user = this.users.users.find((entry) => entry.id === userId)
            if (!user) return 'Unknown user'

            const startupName = this.hub.startups.find((startup) => startup.id === user.startupId)?.name
            return [user.name, startupName].filter(Boolean).join(' · ')
        },
        getPendingCount() {
            return this.userProposals.filter((proposal) => proposal.status === 'pending').length
        },
        //returns an array of proposals that match the current status filter; if the filter is 'all', returns all proposals
        getVisibleProposals() {
            return this.userProposals.filter(
                (proposal) => this.statusFilter === 'all' || proposal.status === this.statusFilter
            )
        },
        //sets the status filter to the given value and clears any accept feedback; also ensures that the selected proposal is still visible after applying the filter
        setStatusFilter(status) {
            this.statusFilter = status
            this.acceptFeedback = { message: '', type: '' }
            this.keepSelectionVisible()
        },
        selectProposal(proposal) {
            this.selectedProposal = proposal
            this.acceptFeedback = { message: '', type: '' }
        },
        //accepts a proposal by calling the exchanges store's acceptExchange method with the proposal ID,meeting spot, and meeting date/time;

        async acceptProposal({ proposalId, meetingSpot, meetingDateTime }) {
            const userId = this.users.currentUser?.id
            // check if this is the user's first exchange
            const isFirstExchange =
                userId != null && this.exchanges.getUserExchangedItemsCount(userId) === 0
            let result
            try {
                result = await this.exchanges.acceptExchange(proposalId, { meetingSpot, meetingDateTime })
            } catch (error) {
                this.acceptFeedback = { message: `Could not accept the swap: ${error.message}`, type: 'error' }
                return
            }
            if (!result.ok) {
                this.acceptFeedback = { message: result.message, type: 'error' }
                return
            }
            this.showFirstExchangeModal = isFirstExchange
        // updates the accept feedback message based on the result;
            const previousSelectionId = this.selectedProposal?.id
            this.acceptFeedback = {
                message: 'Swap accepted. Both items are now marked as swapped.',
                type: 'success',
            }
            // if the status filter is 'pending', ensures that the selected proposal is still visible after accepting
            if (this.statusFilter === 'pending') {
                this.keepSelectionVisible()
                if (this.selectedProposal?.id !== previousSelectionId) {
                    this.acceptFeedback = { message: '', type: '' }
                }
            }
        },
        // ensures that the selected proposal is still visible after applying filters; if not, selects the first proposal in the filtered list
        keepSelectionVisible() {
            const visibleProposals = this.getVisibleProposals()
            if (!visibleProposals.some((proposal) => proposal.id === this.selectedProposal?.id)) {
                this.selectedProposal = visibleProposals[0] ?? null
            }
        },
    },
}
</script>

<style scoped>
.swaps-inbox-page {
    display: flex;
    min-height: 100vh;
    flex-direction: column;
    align-items: center;
    gap: 40px;
    padding: 22px 32px;
    background: var(--color-bg-app);
}

.inbox-content {
    display: flex;
    width: 100%;
    max-width: 1376px;
    flex-direction: column;
    gap: var(--spacing-lg);
}

.inbox-header,
.inbox-workspace {
    display: flex;
}

.inbox-header {
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--spacing-lg);
}

.inbox-title {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-xs);
}

.eyebrow {
    color: var(--color-text-secondary);
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 1.5px;
}

.inbox-title h1 {
    color: var(--color-text-primary);
    font-family: var(--font-display);
    font-size: 40px;
    font-weight: 800;
}

.subtitle {
    max-width: 640px;
    color: var(--color-text-secondary);
    font-size: 14px;
    line-height: 1.5;
}

.back-link {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-xs);
    padding: 10px 16px;
    border: 1px solid var(--color-border-default);
    border-radius: var(--radius-full);
    background: var(--color-bg-page);
    color: var(--color-text-primary);
    font-size: 14px;
    font-weight: 600;
    white-space: nowrap;
}

.inbox-workspace {
    align-items: flex-start;
    gap: var(--spacing-md);
}

.requests-panel {
    min-width: 0;
    flex: 1 1 0;
    padding: var(--spacing-lg);
    border-radius: var(--radius-lg);
    background: var(--color-bg-page);
    box-shadow: var(--shadow-card);
}

.request-filters {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-xs);
    margin-bottom: var(--spacing-lg);
}

.request-filter {
    padding: 10px 16px;
    border: 1px solid var(--color-border-default);
    border-radius: var(--radius-full);
    background: var(--color-bg-page);
    color: var(--color-text-primary);
    cursor: pointer;
    font: inherit;
    font-size: 14px;
}

.request-filter-active {
    border-color: var(--color-bg-inverse);
    background: var(--color-bg-inverse);
    color: var(--color-text-on-inverse);
}

.request-list-heading {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--spacing-md);
    margin-bottom: var(--spacing-sm);
}

.request-list-heading h2 {
    color: var(--color-text-primary);
    font-size: 18px;
    font-weight: 700;
}

.request-list-heading p {
    color: var(--color-text-secondary);
    font-size: 12px;
}

.request-list {
    display: flex;
    flex-direction: column;
}

.empty-requests {
    padding: var(--spacing-lg) 0;
    border-top: 1px solid var(--color-border-default);
    color: var(--color-text-secondary);
    font-size: 13px;
}

@media (max-width: 1000px) {
    .inbox-workspace {
        flex-direction: column;
    }

    .requests-panel {
        width: 100%;
        flex-basis: auto;
    }
}

@media (max-width: 768px) {
    .swaps-inbox-page {
        padding-bottom: calc(96px + env(safe-area-inset-bottom));
    }
}

@media (max-width: 600px) {
    .swaps-inbox-page {
        padding-right: 16px;
        padding-left: 16px;
    }

    .inbox-header {
        align-items: flex-start;
        flex-direction: column;
    }

    .inbox-title h1 {
        font-size: 32px;
    }

    .requests-panel {
        padding: var(--spacing-md);
    }

}
</style>
