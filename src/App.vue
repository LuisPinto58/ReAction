<script>
import { mapState, mapActions } from 'pinia'
import StoryletModal from '@/components/StoryletModal.vue'
import { useStoryletsStore } from '@/stores/storylets'
import { useUsersStore } from '@/stores/users'
import { useHubStore } from '@/stores/hub'
import { useExchangesStore } from '@/stores/exchanges'


export default {
  name: 'App',
  components: { StoryletModal },
  data() {
    return {
      exchanges: useExchangesStore(),
      hub: useHubStore(),
    }
  },
  created() {
    this.exchanges.loadExchanges().catch((error) => {
      alert(`Failed to load exchange data: ${error.message}`)
    })
    this.hub.loadWasteRecords().catch((error) => {
      alert(`Failed to load waste records data: ${error.message}`)
    })
  },

  computed: {
    ...mapState(useUsersStore, ['currentUser']),
    ...mapState(useHubStore, ['landfillOccupancy', 'diversionGoalReached']),
    currentUserId() {
      return this.currentUser?.id ?? null
    },
    // Volta a verificar os storylets quando muda a página, a conta ou os números do hub
    storyletTriggers() {
      return [this.$route.name, this.currentUserId, this.landfillOccupancy, this.diversionGoalReached]
    },
  },
  watch: {
    currentUserId() {
      this.reset()
    },
    storyletTriggers: {
      handler() {
        if (this.$route.meta.requiresAuth) this.checkTriggers()
      },
      immediate: true,
    },
  },
  methods: {
    ...mapActions(useStoryletsStore, ['checkTriggers', 'reset']),
  },
}
</script>

<template>
  <RouterView />
  <StoryletModal />
</template>
