import { defineStore } from 'pinia'
import { useUsersStore } from './users'
import { get, put } from '@/api/api'

const API_BASE_URL = 'http://localhost:3000'
const EXCHANGE_DATA_ENDPOINT = 'exchangeData'

export const useExchangesStore = defineStore('exchanges', {
    state: () => ({
        exchangeItems: [],
        exchangeProposals: [],
        loaded: false,
    }),
    getters: {
        getExchangeItems: (state) => state.exchangeItems,
        getExchangeProposals: (state) => state.exchangeProposals,
        // Count completed exchanges for a user.
        getUserExchangedItemsCount: (state) => (userId) =>
            userId == null
                ? 0
                : state.exchangeProposals.filter(
                      (proposal) =>
                          proposal.status === 'accepted' &&
                          (proposal.fromUserId === userId || proposal.toUserId === userId)
                  ).length,
    },
    actions: {
        async loadExchanges() {
            if (this.loaded) return

            const data = await get(API_BASE_URL, EXCHANGE_DATA_ENDPOINT)
            if (!Array.isArray(data?.exchangeItems) || !Array.isArray(data?.exchangeProposals)) {
                throw new Error('The exchange data returned by the server is invalid.')
            }

            this.exchangeItems = data.exchangeItems
            this.exchangeProposals = data.exchangeProposals
            this.loaded = true
        },
        async addExchangeItem(item) {
            await this.loadExchanges()
            const newItem = {
                ...item,
                id: Math.max(0, ...this.exchangeItems.map((existingItem) => existingItem.id)) + 1,
            }
            const data = await this.persist([...this.exchangeItems, newItem], this.exchangeProposals)
            return data.exchangeItems.find((entry) => entry.id === newItem.id)
        },
        async deleteExchangeItem(itemId) {
            await this.loadExchanges()
            const userId = useUsersStore().currentUser?.id
            const item = this.exchangeItems.find((entry) => entry.id === itemId)
            if (!item || item.ownerId !== userId || item.status === 'swapped') return false

            const exchangeItems = this.exchangeItems.filter((entry) => entry.id !== itemId)
            const exchangeProposals = this.exchangeProposals.filter(
                (proposal) =>
                    proposal.status !== 'pending' ||
                    (proposal.itemId !== itemId && proposal.offeredItemId !== itemId)
            )
            await this.persist(exchangeItems, exchangeProposals)
            return true
        },
        async proposeExchange(proposal) {
            await this.loadExchanges()
            const newProposal = {
                ...proposal,
                id: Math.max(0, ...this.exchangeProposals.map((entry) => entry.id)) + 1,
            }
            const data = await this.persist(this.exchangeItems, [...this.exchangeProposals, newProposal])
            return data.exchangeProposals.find((entry) => entry.id === newProposal.id)
        },
        async acceptExchange(proposalId, meetingDetails = {}) {
            await this.loadExchanges()
            //check if the proposal exists and is still pending
            const proposal = this.exchangeProposals.find((entry) => entry.id === proposalId)
            if (!proposal || proposal.status !== 'pending') {
                return { ok: false, message: 'This request is no longer pending.' }
            }
            //check if the meeting details are valid
            const meetingSpot =
                typeof meetingDetails?.meetingSpot === 'string' ? meetingDetails.meetingSpot.trim() : ''
            const meetingDateTime =
                typeof meetingDetails?.meetingDateTime === 'string' ? meetingDetails.meetingDateTime : ''
            if (!meetingSpot || !meetingDateTime || Number.isNaN(Date.parse(meetingDateTime))) {
                return { ok: false, message: 'Enter a meeting spot and a valid meeting date and time.' }
            }
            //check if the items in the proposal exist and are available, and that the ownership matches
            const exchangeItems = this.exchangeItems.map((entry) => ({ ...entry }))
            const exchangeProposals = this.exchangeProposals.map((entry) => ({ ...entry }))
            const currentProposal = exchangeProposals.find((entry) => entry.id === proposalId)
            const item = exchangeItems.find((entry) => entry.id === currentProposal.itemId)
            const offeredItem = exchangeItems.find((entry) => entry.id === currentProposal.offeredItemId)
            if (!item || !offeredItem || item.id === offeredItem.id) {
                return { ok: false, message: 'The items in this request could not be found.' }
            }
            if (item.status !== 'available' || offeredItem.status !== 'available') {
                return { ok: false, message: 'One or both items are no longer available.' }
            }
            if (
                proposal.fromUserId === proposal.toUserId ||
                item.ownerId !== proposal.toUserId ||
                offeredItem.ownerId !== proposal.fromUserId
            ) {
                return { ok: false, message: 'The item ownership does not match this request.' }
            }
            //decline any other pending proposals that involve either of the items in this proposal
            const exchangedItemIds = new Set([item.id, offeredItem.id])
            exchangeProposals.forEach((otherProposal) => {
                if (
                    otherProposal.id !== currentProposal.id &&
                    otherProposal.status === 'pending' &&
                    (exchangedItemIds.has(otherProposal.itemId) ||
                        exchangedItemIds.has(otherProposal.offeredItemId))
                ) {
                    otherProposal.status = 'declined'
                }
            })
            //update the status of the items and the proposal to reflect the accepted exchange
            item.status = 'swapped'
            offeredItem.status = 'swapped'
            currentProposal.meetingSpot = meetingSpot
            currentProposal.meetingDateTime = meetingDateTime
            currentProposal.status = 'accepted'
            currentProposal.acceptedAt = new Date().toISOString()
            await this.persist(exchangeItems, exchangeProposals)

            return { ok: true }
        },
        async persist(exchangeItems, exchangeProposals) {
            const data = await put(API_BASE_URL, EXCHANGE_DATA_ENDPOINT, {
                id: 1,
                exchangeItems,
                exchangeProposals,
            })
            if (!Array.isArray(data?.exchangeItems) || !Array.isArray(data?.exchangeProposals)) {
                throw new Error('The exchange data returned by the server is invalid.')
            }

            this.exchangeItems = data.exchangeItems
            this.exchangeProposals = data.exchangeProposals
            return data
        }
    }
})