<script>
import { mapState } from 'pinia'
import ReMascot from '@/components/ReMascot.vue'
import AppIcon from '@/components/AppIcon.vue'
import { useUsersStore } from '@/stores/users'

export default {
  name: 'NotFoundView',
  components: { ReMascot, AppIcon },
  computed: {
    ...mapState(useUsersStore, ['isUserLogged']),
    back() {
      return this.isUserLogged
        ? { to: { name: 'hub' }, label: 'Back to the hub' }
        : { to: { name: 'login' }, label: 'Go to log in' }
    },
  },
}
</script>

<template>
  <main class="not-found">
    <section class="card">
      <ReMascot medallion="warning" />
      <p class="code">404</p>
      <h1>Page not found</h1>
      <p class="message">Re looked everywhere, but this page doesn’t exist.</p>
      <RouterLink :to="back.to" class="back">
        <span>{{ back.label }}</span>
        <AppIcon name="arrow-right" :size="20" />
      </RouterLink>
    </section>
  </main>
</template>

<style scoped>
.not-found {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 24px;
  background: var(--color-bg-app);
  font-family: var(--font-body);
}

.card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  width: 100%;
  max-width: 460px;
  padding: 40px 32px 32px;
  border-radius: var(--radius-lg);
  background: var(--color-bg-page);
  box-shadow: var(--shadow-card);
  text-align: center;
}

.code {
  margin-top: 8px;
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 56px;
  line-height: 1;
  color: var(--color-text-primary);
}

h1 {
  margin: 0;
  font-family: var(--font-body);
  font-weight: 700;
  font-size: 24px;
  color: var(--color-text-primary);
}

.message {
  max-width: 340px;
  text-wrap: balance;
  font-size: 14px;
  line-height: 20px;
  color: var(--color-text-secondary);
}

.back {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 52px;
  margin-top: 12px;
  padding: 0 24px;
  border-radius: var(--radius-full);
  background: var(--color-bg-brand);
  font-weight: 700;
  font-size: 14px;
  color: var(--color-text-on-brand);
  text-decoration: none;
}

.back:focus-visible {
  outline: 2px solid var(--color-bg-inverse);
  outline-offset: 2px;
}
</style>
