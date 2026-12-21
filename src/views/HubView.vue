<script>
// Página temporária: destino do login/registo até o "Hub overview" (Figma) ser implementado.
import { mapState } from 'pinia'
import AppNavbar from '@/components/AppNavbar.vue'
import WelcomeStorylet from '@/components/WelcomeStorylet.vue'
import { useUsersStore } from '@/stores/users'
import { useHubStore } from '@/stores/hub'

export default {
  name: 'HubView',
  components: { AppNavbar, WelcomeStorylet },
  computed: {
    ...mapState(useUsersStore, ['currentUser']),
    ...mapState(useHubStore, { hubName: 'name' }),
  },
}
</script>

<template>
  <div class="hub-page">
    <AppNavbar page="Hub" />
    <main class="placeholder">
      <!-- S05 · Welcome mission (só no primeiro acesso de um colaborador) -->
      <WelcomeStorylet />
      <p class="overline">{{ hubName }}</p>
      <h1>Welcome, {{ currentUser?.name }}</h1>
      <p>The Hub overview is coming soon.</p>
    </main>
  </div>
</template>

<style scoped>
.hub-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 40px;
  min-height: 100vh;
  padding: 22px 32px;
  background: var(--color-bg-app);
  font-family: var(--font-body);
}

.placeholder {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  max-width: 1376px;
}

.overline {
  font-weight: 600;
  font-size: 10px;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  color: var(--color-text-secondary);
}

h1 {
  font-weight: 700;
  font-size: 28px;
}

p {
  color: var(--color-text-secondary);
}
</style>
