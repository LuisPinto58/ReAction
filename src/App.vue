<script>
import { mapState, mapActions } from 'pinia'
import StoryletModal from '@/components/StoryletModal.vue'
import { useStoryletsStore } from '@/stores/storylets'
import { useUsersStore } from '@/stores/users'
import { useHubStore } from '@/stores/hub'

export default {
  name: 'App',
  components: { StoryletModal },
  computed: {
    ...mapState(useUsersStore, ['currentUser']),
    ...mapState(useHubStore, ['landfillOccupancy', 'diversionGoalReached']),
    currentUserId() {
      return this.currentUser?.id ?? null
    },
    // Storylets: a Re verifica os gatilhos ao mudar de página, de conta ou quando os números do hub mudam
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
      immediate: true, // também ao carregar a página com uma sessão já guardada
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

<style scoped>
</style>
