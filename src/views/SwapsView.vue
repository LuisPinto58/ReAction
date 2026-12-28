<template>
    <div class="swaps-page">
        <AppNavbar page="Swaps" />
        <main class="swaps-content">
            <header class="swaps-header">
                <div class="swaps-title">
                    <p class="eyebrow">SWAP BANK</p>
                    <h1>Give it a second life</h1>
                    <p class="subtitle">
                        Give spare laptops, peripherals and lab equipment a second life across the tech hub.
                    </p>
                </div>
                <div class="header-actions">
                    <BrandButton
                        type="button"
                        :arrow-circle="true"
                        class="header-action-button"
                        @click="showAddItemModal = true"
                    >
                        Add item
                    </BrandButton>
                    <BrandButton
                        type="button"
                        :arrow-circle="true"
                        class="header-action-button action-pill-secondary"
                        @click="$router.push({ name: 'swaps-inbox' })"
                    >
                        Inbox
                    </BrandButton>
                </div>
            </header>
            <p v-if="actionError" role="alert">{{ actionError }}</p>

            <section class="filters" aria-label="Filter swaps">
                <div class="filter-group">
                    <button
                        type="button"
                        class="filter-chip"
                        :class="{ 'filter-chip-active': statusFilter === 'all' }"
                        :aria-pressed="statusFilter === 'all'"
                        @click="setStatusFilter('all')"
                    >
                        All
                    </button>
                    <button
                        type="button"
                        class="filter-chip"
                        :class="{ 'filter-chip-active': statusFilter === 'available' }"
                        :aria-pressed="statusFilter === 'available'"
                        @click="setStatusFilter('available')"
                    >
                        Available
                    </button>
                    <button
                        type="button"
                        class="filter-chip"
                        :class="{ 'filter-chip-active': statusFilter === 'swapped' }"
                        :aria-pressed="statusFilter === 'swapped'"
                        @click="setStatusFilter('swapped')"
                    >
                        Swapped
                    </button>
                </div>
                <div class="filter-group">
                    <button
                        v-for="category in ['Computers', 'Peripherals', 'Displays', 'Cables', 'Networking']"
                        :key="category"
                        type="button"
                        class="filter-chip"
                        :class="{ 'filter-chip-active': categoryFilter === category }"
                        :aria-pressed="categoryFilter === category"
                        @click="toggleCategoryFilter(category)"
                    >
                        {{ category }}
                    </button>
                </div>
            </section>

            <div class="swaps-body">
                <section
                    v-if="getFilteredItems().length > 0"
                    class="catalog"
                    aria-label="Swap items"
                >
                    <SwapCard
                        v-for="item in getFilteredItems()"
                        :key="item.id"
                        :item="item"
                        :owner-label="getOwnerLabel(item.ownerId)"
                        :selected="selectedItem?.id === item.id"
                        @select="selectItem"
                    />
                </section>
                <section
                    v-else-if="exchanges.exchangeItems.length === 0"
                    class="catalog-empty"
                    aria-labelledby="catalog-empty-title"
                >
                    <p class="empty-eyebrow">CATALOG IS EMPTY</p>
                    <h2 id="catalog-empty-title">No items to swap yet</h2>
                    <p class="empty-description">
                        Your hub is just getting started. Be the first to give something a second life, or join one of
                        this week's missions.
                    </p>
                    <div class="empty-actions">
                        <BrandButton type="button" :arrow-circle="true">
                            Publish the first item
                        </BrandButton>
                        <BrandButton
                            type="button"
                            :arrow-circle="true"
                            class="empty-action-secondary"
                            @click="$router.push({name: 'missions'})"
                        >
                            See this week's missions
                        </BrandButton>
                    </div>
                    <p class="empty-note">Anyone can join this week's top 3 missions, no badge needed.</p>
                </section>
                <section v-else class="catalog-empty" aria-labelledby="no-filtered-items-title">
                    <h2 id="no-filtered-items-title">No swaps match these filters</h2>
                    <p class="empty-description">Try another status or category to see more items.</p>
                </section>

                <SwapDetails
                    v-if="selectedItem"
                    :item="selectedItem"
                    :owner-label="selectedItem ? getOwnerLabel(selectedItem.ownerId) : ''"
                    @item-deleted="keepSelectionVisible"
                />
            </div>
        </main>
        <SwapsAddItem
            v-if="showAddItemModal"
            @close="showAddItemModal = false"
            @publish="addItem"
        />
    </div>
</template>

<script>
import AppNavbar from '@/components/AppNavbar.vue'
import BrandButton from '@/components/BrandButton.vue'
import SwapCard from '@/components/SwapCard.vue'
import SwapDetails from '@/components/SwapDetails.vue'
import SwapsAddItem from '@/components/SwapsAddItem.vue'
import { useExchangesStore } from '@/stores/exchanges'
import { useHubStore } from '@/stores/hub'
import { useUsersStore } from '@/stores/users'

export default {
    name: 'SwapsView',
    components: {
        AppNavbar,
        BrandButton,
        SwapCard,
        SwapsAddItem,
        SwapDetails,
    },
    data() {
        //setting up initial states since reactive variables use them later
        const exchanges = useExchangesStore()
        const users = useUsersStore()
        const currentUserId = users.currentUser?.id
        const initialSelectedItem = exchanges.exchangeItems.find(
            (item) => item.status === 'available' && item.ownerId !== currentUserId
        )

        return {
            exchanges,
            users,
            hub: useHubStore(),
            selectedItem: initialSelectedItem ?? exchanges.exchangeItems[0] ?? null,
            statusFilter: 'all',
            categoryFilter: null,
            showAddItemModal: false,
            actionError: '',
        }
    },
    watch: {
        'exchanges.exchangeItems'(items) {
            const selected = items.find((item) => item.id === this.selectedItem?.id)
            this.selectedItem =
                selected ??
                items.find((item) => item.status === 'available' && item.ownerId !== this.users.currentUser?.id) ??
                items[0] ??
                null
        },
    },
    methods: {
        //returns a string with the owner's name and startup name, separated by a dot, or just the owner's name if no startup is found
        getOwnerLabel(ownerId) {
            const owner = this.users.users.find((user) => user.id === ownerId)
            if (!owner) return ''

            const startupName = this.hub.startups.find((startup) => startup.id === owner.startupId)?.name
            return [owner.name, startupName].filter(Boolean).join(' · ')
        },
        //sets the selected item to the one clicked in the catalog
        selectItem(item) {
            this.selectedItem = item
        },
        //adds a new item to the exchangeItems array in the exchanges store, and sets it as the selected item
        async addItem(itemDetails) {
            const item = {
                ...itemDetails,
                ownerId: this.users.currentUser.id,
            }

            this.actionError = ''
            try {
                this.selectedItem = await this.exchanges.addExchangeItem({
                    ...item,
                    status: 'available',
                    createdAt: new Date().toISOString(),
                })
                this.statusFilter = 'all'
                this.categoryFilter = null
            } catch (error) {
                this.actionError = `Could not add the item: ${error.message}`
            }
        },
        //filtering methods for the catalog
        setStatusFilter(status) {
            this.statusFilter = status
            this.keepSelectionVisible()
        },
        toggleCategoryFilter(category) {
            this.categoryFilter = this.categoryFilter === category ? null : category
            this.keepSelectionVisible()
        },
        //returns an array of items that match the current status and category filters
        getFilteredItems() {
            return this.exchanges.exchangeItems
                .filter((item) => {
                    const matchesStatus = this.statusFilter === 'all' || item.status === this.statusFilter
                    const matchesCategory =
                        !this.categoryFilter || item.category.toLowerCase() === this.categoryFilter.toLowerCase()

                    return matchesStatus && matchesCategory
                })
                .sort((left, right) => Number(left.status === 'swapped') - Number(right.status === 'swapped'))
        },
        //ensures that the selected item is still visible after applying filters; if not, selects the first item in the filtered list
        keepSelectionVisible() {
            const filteredItems = this.getFilteredItems()

            if (!filteredItems.some((item) => item.id === this.selectedItem?.id)) {
                this.selectedItem = filteredItems[0] ?? null
            }
        },
    },
}
</script>

<style scoped>
.swaps-page {
    display: flex;
    min-height: 100vh;
    flex-direction: column;
    align-items: center;
    gap: 40px;
    padding: 22px 32px;
    background: var(--color-bg-app);
}

.swaps-content {
    display: flex;
    width: 100%;
    max-width: 1376px;
    flex-direction: column;
    gap: var(--spacing-lg);
    margin: 0 auto;
}

.swaps-header,
.filters,
.swaps-body,
.header-actions,
.filter-group {
    display: flex;
    align-items: center;
}

.swaps-header,
.filters {
    justify-content: space-between;
}

.swaps-header {
    align-items: flex-end;
    gap: var(--spacing-lg);
}

.swaps-title {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-xs);
}

.eyebrow,
.empty-eyebrow {
    color: var(--color-text-secondary);
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 1.5px;
}

.swaps-title h1 {
    color: var(--color-text-primary);
    font-family: var(--font-display);
    font-size: 40px;
    font-weight: 800;
}

.subtitle {
    max-width: 560px;
    color: var(--color-text-secondary);
    font-size: 14px;
}

.header-actions {
    gap: var(--spacing-xs);
}

.header-actions :deep(.header-action-button) {
    width: auto;
    min-width: 150px;
}

.header-actions :deep(.action-pill-secondary) {
    border: 1px solid var(--color-border-default);
    background: var(--color-bg-surface);
}

.filters {
    gap: var(--spacing-md);
}

.filter-group {
    flex-wrap: wrap;
    gap: var(--spacing-xs);
}

.filter-chip {
    padding: 10px 16px;
    border: 1px solid var(--color-border-default);
    border-radius: var(--radius-full);
    background: var(--color-bg-page);
    color: var(--color-text-primary);
    font-size: 15px;
    cursor: pointer;
    white-space: nowrap;
}

.filter-chip-active {
    border-color: var(--color-bg-inverse);
    background: var(--color-bg-inverse);
    color: var(--color-text-on-inverse);
}

.swaps-body {
    align-items: flex-start;
    gap: var(--spacing-md);
}

.catalog {
    display: grid;
    flex: 1 1 0;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--spacing-md);
}

.catalog-empty {
    display: flex;
    min-width: 0;
    flex: 1 1 0;
    flex-direction: column;
    align-items: center;
    gap: var(--spacing-md);
    padding: 72px 48px;
    border-radius: var(--radius-lg);
    background: var(--color-bg-page);
    box-shadow: var(--shadow-card);
    text-align: center;
}

.catalog-empty h2 {
    color: var(--color-text-primary);
    font-family: var(--font-display);
    font-size: 28px;
    font-weight: 800;
}

.empty-description {
    max-width: 520px;
    color: var(--color-text-secondary);
    font-size: 14px;
    line-height: 1.5;
}

.empty-actions {
    display: grid;
    width: min(100%, 560px);
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--spacing-sm);
}

.empty-actions :deep(.empty-action-secondary) {
    border: 1px solid var(--color-border-default);
    background: var(--color-bg-surface);
}

.empty-note {
    color: var(--color-text-secondary);
    font-size: 12px;
}

@media (max-width: 1100px) {
    .filters {
        align-items: flex-start;
        flex-direction: column;
    }

    .catalog {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

@media (max-width: 768px) {
    .swaps-page {
        padding-bottom: calc(96px + env(safe-area-inset-bottom));
    }

    .swaps-header {
        align-items: flex-start;
        flex-direction: column;
    }

    .swaps-title h1 {
        font-size: 32px;
    }

    .swaps-body {
        flex-direction: column;
    }

    .catalog {
        width: 100%;
    }

    .catalog-empty {
        width: 100%;
        padding: 48px 24px;
    }
}

@media (max-width: 520px) {
    .catalog {
        grid-template-columns: minmax(0, 1fr);
    }

    .header-actions {
        width: 100%;
    }

    .header-actions :deep(.header-action-button) {
        flex: 1;
        min-width: 0;
    }

    .empty-actions {
        grid-template-columns: minmax(0, 1fr);
    }
}
</style>
