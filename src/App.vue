<script setup>
import { watch } from 'vue'
import { useRoute } from 'vue-router'
import StoryletModal from '@/components/StoryletModal.vue'
import { useStoryletsStore } from '@/stores/storylets'
import { useUsersStore } from '@/stores/users'
import { useHubStore } from '@/stores/hub'

// Storylets: a Re verifica os gatilhos ao mudar de página, de conta ou quando os números do hub mudam
const route = useRoute()
const storylets = useStoryletsStore()
const users = useUsersStore()
const hub = useHubStore()

watch(
  () => users.currentUser?.id,
  () => storylets.reset(),
)

watch(
  () => [route.name, users.currentUser?.id, hub.landfillOccupancy, hub.diversionGoalReached],
  () => {
    if (route.meta.requiresAuth) storylets.checkTriggers()
  },
  { immediate: true }, // também ao carregar a página com uma sessão já guardada
)
</script>

<template>
  <RouterView />
  <StoryletModal />
</template>

<style scoped>
</style>
