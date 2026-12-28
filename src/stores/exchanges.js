import { defineStore } from 'pinia'
import { useUsersStore } from './users'
import { del, get, post, put } from '@/api/api'

const API_BASE_URL = 'http://localhost:3000'
const EXCHANGE_ITEMS_ENDPOINT = 'exchangeItems'
const EXCHANGE_PROPOSALS_ENDPOINT = 'exchangeProposals'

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

            const [exchangeItems, exchangeProposals] = await Promise.all([
                get(API_BASE_URL, EXCHANGE_ITEMS_ENDPOINT),
                get(API_BASE_URL, EXCHANGE_PROPOSALS_ENDPOINT),
            ])
            if (!Array.isArray(exchangeItems) || !Array.isArray(exchangeProposals)) {
                throw new Error('The exchange data returned by the server is invalid.')
            }

            this.exchangeItems = exchangeItems
            this.exchangeProposals = exchangeProposals
            this.loaded = true
        },
        async addExchangeItem(item) {
            await this.loadExchanges()
            const newItem = await post(API_BASE_URL, EXCHANGE_ITEMS_ENDPOINT, item)
            if (!newItem || newItem.id == null) {
                throw new Error('The exchange item returned by the server is invalid.')
            }
            this.exchangeItems.push(newItem)
            return newItem
        },
        async deleteExchangeItem(itemId) {
            await this.loadExchanges()
            const userId = useUsersStore().currentUser?.id
            const item = this.exchangeItems.find((entry) => entry.id === itemId)
            if (!item || item.ownerId !== userId || item.status === 'swapped') return false

            const pendingProposals = this.exchangeProposals.filter(
                (proposal) =>
                    proposal.status === 'pending' &&
                    (proposal.itemId === itemId || proposal.offeredItemId === itemId)
            )
            await Promise.all([
                del(API_BASE_URL, `${EXCHANGE_ITEMS_ENDPOINT}/${itemId}`),
                ...pendingProposals.map((proposal) =>
                    del(API_BASE_URL, `${EXCHANGE_PROPOSALS_ENDPOINT}/${proposal.id}`)
                ),
            ])
            this.exchangeItems = this.exchangeItems.filter((entry) => entry.id !== itemId)
            this.exchangeProposals = this.exchangeProposals.filter(
                (proposal) => !pendingProposals.includes(proposal)
            )
            return true
        },
        async proposeExchange(proposal) {
            await this.loadExchanges()
            const newProposal = await post(API_BASE_URL, EXCHANGE_PROPOSALS_ENDPOINT, proposal)
            if (!newProposal || newProposal.id == null) {
                throw new Error('The exchange proposal returned by the server is invalid.')
            }
            this.exchangeProposals.push(newProposal)
            return newProposal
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
            const proposalsToUpdate = [currentProposal]
            exchangeProposals.forEach((otherProposal) => {
                if (
                    otherProposal.id !== currentProposal.id &&
                    otherProposal.status === 'pending' &&
                    (exchangedItemIds.has(otherProposal.itemId) ||
                        exchangedItemIds.has(otherProposal.offeredItemId))
                ) {
                    otherProposal.status = 'declined'
                    proposalsToUpdate.push(otherProposal)
                }
            })
            //update the status of the items and the proposal to reflect the accepted exchange
            item.status = 'swapped'
            offeredItem.status = 'swapped'
            currentProposal.meetingSpot = meetingSpot
            currentProposal.meetingDateTime = meetingDateTime
            currentProposal.status = 'accepted'
            currentProposal.acceptedAt = new Date().toISOString()
            await Promise.all([
                put(API_BASE_URL, `${EXCHANGE_ITEMS_ENDPOINT}/${item.id}`, item),
                put(API_BASE_URL, `${EXCHANGE_ITEMS_ENDPOINT}/${offeredItem.id}`, offeredItem),
                ...proposalsToUpdate.map((entry) =>
                    put(API_BASE_URL, `${EXCHANGE_PROPOSALS_ENDPOINT}/${entry.id}`, entry)
                ),
            ])
            this.exchangeItems = exchangeItems
            this.exchangeProposals = exchangeProposals

            return { ok: true }
        },
    }
})