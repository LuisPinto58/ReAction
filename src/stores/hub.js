import { defineStore } from 'pinia'

export const useHubStore = defineStore('hub', {

    state: () => ({
        hubConfig: {
            
        },
        hubZones:[

        ],
        operationalExpenses: [

        ],
        wasteRecords:[

        ],
        startupRanking:[

        ]
    }),
    getters: {
        getHubConfig: (state) => state.hubConfig,
        getHubZones: (state) => state.hubZones,
        getOperationalExpenses: (state) => state.operationalExpenses,
        getWasteRecords: (state) => state.wasteRecords,
        getStartupRanking: (state) => state.startupRanking
    },
    actions: {
        
    }

})
