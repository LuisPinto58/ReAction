import { defineStore } from 'pinia'

export const useExchangesStore = defineStore('exchanges', {

    state: () => ({
        exchangeItems: [],
        exchangeProposals: [],


    }),
    getters: {
        getExchangeItems: (state) => state.exchangeItems,
        getExchangeProposals: (state) => state.exchangeProposals
    },
    actions: {
        
    }

})