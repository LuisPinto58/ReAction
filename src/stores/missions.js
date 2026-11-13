import { defineStore } from 'pinia'

export const useMissionsStore = defineStore('missions', {

    state: () => ({
        communityMissions: [],
        missionParticipacions: [],
        missionStatus: {},


    }),
    getters: {
        getCommunityMissions: (state) => state.hubConfig,
        getMissionParticipacions: (state) => state.missionParticipacions,
        getMissionStatus: (state) => state.missionStatus
    },
    actions: {
        
    }

})