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
                            {{ exchanges.exchangeProposals.length ? 'No requests match this filter.' : 'No requests yet.' }}
                        </p>
                    </div>
                </section>

                <SwapInboxDetails v-if="selectedProposal" :proposal="selectedProposal"
                    :item="getItem(selectedProposal.itemId)" :offered-item="getItem(selectedProposal.offeredItemId)"
                    :from-user-label="getUserLabel(selectedProposal.fromUserId)" />
            </div>
        </main>
    </div>
</template>

<script>
import AppIcon from '@/components/AppIcon.vue'
import AppNavbar from '@/components/AppNavbar.vue'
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
        SwapInboxDetails,
        SwapInboxEntry,
    },
    data() {
        const exchanges = useExchangesStore()
        return {
            exchanges,
            hub: useHubStore(),
            users: useUsersStore(),
            selectedProposal: exchanges.exchangeProposals[0] ?? null,
            statusFilter: 'all',
        }
    },
    methods: {
        getItem(itemId) {
            return this.exchanges.exchangeItems.find((item) => item.id === itemId)
        },
        getUserLabel(userId) {
            const user = this.users.users.find((entry) => entry.id === userId)
            if (!user) return 'Unknown user'

            const startupName = this.hub.startups.find((startup) => startup.id === user.startupId)?.name
            return [user.name, startupName].filter(Boolean).join(' · ')
        },
        getPendingCount() {
            return this.exchanges.exchangeProposals.filter((proposal) => proposal.status === 'pending').length
        },
        getVisibleProposals() {
            return this.exchanges.exchangeProposals.filter(
                (proposal) => this.statusFilter === 'all' || proposal.status === this.statusFilter
            )
        },
        setStatusFilter(status) {
            this.statusFilter = status
            this.keepSelectionVisible()
        },
        selectProposal(proposal) {
            this.selectedProposal = proposal
        },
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

@media (max-width: 600px) {
    .swaps-inbox-page {
        padding: 22px 16px;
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
