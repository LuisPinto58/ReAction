import { defineStore } from 'pinia'

export const useExchangesStore = defineStore('exchanges', {
    state: () => ({
        exchangeItems: [
            {
                id: 1,
                ownerId: 1,
                title: 'USB-C docking station',
                description: 'Connects two monitors and wired Ethernet over USB-C. Power adapter included.',
                category: 'Peripherals',
                condition: 'Good',
                photo: null,
                status: 'available',
                createdAt: '2026-12-10T09:00:00.000Z',
            },
            {
                id: 2,
                ownerId: 2,
                title: 'Refurbished laptop',
                description: 'A lightweight laptop suitable for everyday work and browsing.',
                category: 'Computers',
                condition: 'Very good',
                photo: null,
                status: 'available',
                createdAt: '2026-12-11T10:30:00.000Z',
            },
            {
                id: 3,
                ownerId: 1,
                title: 'Wi-Fi test router',
                description: 'Dual-band router used for network testing. Includes power supply.',
                category: 'Networking',
                condition: 'Good',
                photo: null,
                status: 'available',
                createdAt: '2026-12-12T13:15:00.000Z',
            },
            {
                id: 4,
                ownerId: 2,
                title: 'Refurbished keyboard',
                description: 'A cleaned and tested USB keyboard with a standard layout.',
                category: 'Peripherals',
                condition: 'Good',
                photo: null,
                status: 'available',
                createdAt: '2026-12-13T08:45:00.000Z',
            },
            {
                id: 5,
                ownerId: 1,
                title: '24-inch monitor',
                description: 'Full HD display with an adjustable stand and HDMI input.',
                category: 'Displays',
                condition: 'Very good',
                photo: null,
                status: 'available',
                createdAt: '2026-12-14T11:00:00.000Z',
            },
            {
                id: 6,
                ownerId: 2,
                title: 'USB-C cable kit',
                description: 'A set of spare USB-C cables in different lengths.',
                category: 'Cables',
                condition: 'Good',
                photo: null,
                status: 'swapped',
                createdAt: '2026-12-15T14:20:00.000Z',
            },
        ],
        exchangeProposals: [
            {
                id: 1,
                itemId: 1,
                offeredItemId: 2,
                fromUserId: 2,
                toUserId: 1,
                status: 'pending',
                meetingSpot: '',
                meetingDateTime: '',
                createdAt: '2026-12-18T09:00:00.000Z',
                acceptedAt: null,
            },
            {
                id: 2,
                itemId: 3,
                offeredItemId: 4,
                fromUserId: 2,
                toUserId: 1,
                status: 'pending',
                meetingSpot: '',
                meetingDateTime: '',
                createdAt: '2026-12-17T10:30:00.000Z',
                acceptedAt: null,
            },
            {
                id: 3,
                itemId: 5,
                offeredItemId: 2,
                fromUserId: 2,
                toUserId: 1,
                status: 'accepted',
                meetingSpot: 'Hub reception · Main entrance',
                meetingDateTime: '2026-12-19T13:00',
                createdAt: '2026-12-16T13:15:00.000Z',
                acceptedAt: '2026-12-17T08:45:00.000Z',
            },
        ],
    }),
    getters: {
        getExchangeItems: (state) => state.exchangeItems,
        getExchangeProposals: (state) => state.exchangeProposals
    },
    actions: {
        addExchangeItem(item) {
            this.exchangeItems.push(item)
        },
        proposeExchange(proposal) {
            this.exchangeProposals.push(proposal)
        },
        acceptExchange(proposalId) {
        }
    }
})