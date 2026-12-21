<script>
import { mapState, mapActions } from 'pinia'
import AppNavbar from '@/components/AppNavbar.vue'
import NotificationItem from '@/components/NotificationItem.vue'
import { useNotificationsStore } from '@/stores/notifications'

export default {
  name: 'NotificationsView',
  components: { AppNavbar, NotificationItem },
  computed: {
    ...mapState(useNotificationsStore, ['list', 'unreadCount']),
  },
  methods: {
    ...mapActions(useNotificationsStore, ['markRead', 'markAllRead']),

    open(notification) {
      this.markRead(notification.id)
      if (this.$router.hasRoute(notification.to.name)) this.$router.push(notification.to)
    },
  },
}
</script>

<template>
  <div class="notifications-page">
    <AppNavbar page="" />

    <main class="card">
      <header class="header">
        <div>
          <h1>Notifications</h1>
          <p class="muted">{{ unreadCount ? `${unreadCount} unread` : 'You’re all caught up.' }}</p>
        </div>
        <button v-if="unreadCount" type="button" class="mark-all" @click="markAllRead">Mark all as read</button>
      </header>

      <div class="list">
        <NotificationItem v-for="n in list" :key="n.id" :notification="n" @open="open" />
      </div>
    </main>
  </div>
</template>

<style scoped>
.notifications-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 40px;
  min-height: 100vh;
  padding: 22px 32px 64px;
  background: var(--color-bg-app);
  font-family: var(--font-body);
}

.card {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  max-width: 720px;
  padding: 32px 24px 24px;
  border-radius: var(--radius-lg);
  background: var(--color-bg-page);
  box-shadow: var(--shadow-card);
}

.header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  padding: 0 12px;
}

h1 {
  margin: 0;
  font-family: var(--font-body);
  font-weight: 700;
  font-size: 28px;
  color: var(--color-text-primary);
}

.muted {
  font-size: 14px;
  color: var(--color-text-secondary);
}

.mark-all {
  height: 40px;
  padding: 0 18px;
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-full);
  background: var(--color-bg-page);
  font-family: var(--font-body);
  font-weight: 600;
  font-size: 13px;
  color: var(--color-text-primary);
  cursor: pointer;
}

.list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
</style>
